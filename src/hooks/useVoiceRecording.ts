import { useCallback, useRef, useEffect } from 'react';
import { useRecordingStore } from '../store/useRecordingStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { ISttService, SttProgress } from '../services/stt/types';
import { WhisperSttService } from '../services/stt/WhisperSttService';
import { AndroidSttService } from '../services/stt/AndroidSttService';

function createSttService(provider: 'whisper' | 'android'): ISttService {
  switch (provider) {
    case 'android':
      return new AndroidSttService();
    case 'whisper':
    default:
      return new WhisperSttService();
  }
}

export function useVoiceRecording() {
  const sttProvider = useSettingsStore((s) => s.sttProvider);
  const {
    state,
    partialText,
    finalText,
    elapsedMs,
    errorMessage,
    setState,
    setPartialText,
    setFinalText,
    setElapsedMs,
    setError,
    reset,
  } = useRecordingStore();

  const sttRef = useRef<ISttService | null>(null);

  useEffect(() => {
    return () => {
      sttRef.current?.destroy();
      sttRef.current = null;
    };
  }, []);

  const handleProgress = useCallback(
    (progress: SttProgress) => {
      if (progress.elapsedMs !== undefined) {
        setElapsedMs(progress.elapsedMs);
      }
      if (progress.partialText !== undefined) {
        setPartialText(progress.partialText);
      }
      if (progress.state === 'processing') {
        setState('processing');
      }
      if (progress.state === 'error') {
        setError(progress.partialText ?? 'Unknown recording error');
      }
    },
    [setState, setPartialText, setElapsedMs, setError],
  );

  const startRecording = useCallback(async () => {
    try {
      reset();
      const service = createSttService(sttProvider);
      sttRef.current = service;
      service.onProgress(handleProgress);
      setState('recording');
      await service.startRecording();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start recording');
    }
  }, [sttProvider, handleProgress, setState, setError, reset]);

  const stopRecording = useCallback(async () => {
    const service = sttRef.current;
    if (!service) return;
    try {
      setState('processing');
      const result = await service.stopRecording();
      setFinalText(result.text);
      setState('completed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to stop recording');
    } finally {
      service.destroy();
      sttRef.current = null;
    }
  }, [setState, setFinalText, setError]);

  const cancelRecording = useCallback(async () => {
    const service = sttRef.current;
    if (!service) return;
    try {
      await service.cancelRecording();
    } catch {
      // Ignore errors on cancel
    } finally {
      service.destroy();
      sttRef.current = null;
      reset();
    }
  }, [reset]);

  return {
    isRecording: state === 'recording',
    partialText,
    finalText,
    elapsedTime: elapsedMs,
    startRecording,
    stopRecording,
    cancelRecording,
    error: errorMessage,
  };
}
