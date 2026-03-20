import { ISttService, SttResult, SttProgressCallback } from './types';
import { AudioRecorder } from '../audio/AudioRecorder';
import { transcribeAudio } from '../openai/whisperApi';

export class WhisperSttService implements ISttService {
  private audioRecorder: AudioRecorder;
  private _isRecording = false;
  private progressCallback: SttProgressCallback | null = null;
  private startTime = 0;
  private timerInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.audioRecorder = new AudioRecorder();
  }

  async startRecording(): Promise<void> {
    this.startTime = Date.now();
    this._isRecording = true;
    await this.audioRecorder.startRecording();

    this.timerInterval = setInterval(() => {
      this.progressCallback?.({
        state: 'recording',
        elapsedMs: Date.now() - this.startTime,
      });
    }, 100);

    this.progressCallback?.({ state: 'recording', elapsedMs: 0 });
  }

  async stopRecording(): Promise<SttResult> {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }

    this._isRecording = false;
    const filePath = await this.audioRecorder.stopRecording();
    const durationMs = Date.now() - this.startTime;

    this.progressCallback?.({ state: 'processing' });

    try {
      const response = await transcribeAudio(filePath);
      const result: SttResult = {
        text: response.text,
        durationMs,
        language: response.language || 'ko',
      };

      this.progressCallback?.({
        state: 'completed',
        partialText: result.text,
      });

      return result;
    } catch (error) {
      // Clean up audio file on error too
      await this.audioRecorder.deleteRecording(filePath);
      this.progressCallback?.({
        state: 'error',
        partialText: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      });
      throw error;
    }
  }

  async cancelRecording(): Promise<void> {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this._isRecording = false;
    await this.audioRecorder.cancelRecording();
  }

  isRecording(): boolean {
    return this._isRecording;
  }

  onProgress(callback: SttProgressCallback): void {
    this.progressCallback = callback;
  }

  destroy(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }
}
