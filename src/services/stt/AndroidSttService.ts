import {
  NativeModules,
  NativeEventEmitter,
  DeviceEventEmitter,
  Platform,
} from 'react-native';
import { ISttService, SttResult, SttProgressCallback } from './types';

/**
 * AndroidSttService - Android 내장 STT (음성인식) 서비스
 *
 * @react-native-voice/voice 라이브러리의 네이티브 모듈을 직접 사용합니다.
 * New Architecture(bridgeless) 모드에서 NativeModules.Voice가 null일 수 있으므로
 * RCTVoice 이름으로도 접근을 시도합니다.
 */

// 네이티브 모듈 찾기 (RCT prefix가 strip되는 경우와 안되는 경우 모두 처리)
const VoiceNative: any =
  NativeModules.Voice ||
  NativeModules.RCTVoice ||
  null;

// 이벤트 이미터 설정
let voiceEmitter: NativeEventEmitter | null = null;
try {
  if (VoiceNative && Platform.OS !== 'web') {
    voiceEmitter = new NativeEventEmitter(VoiceNative);
  }
} catch (_e) {
  console.warn('[AndroidSTT] NativeEventEmitter 생성 실패, DeviceEventEmitter 사용');
}

console.log('[AndroidSTT] VoiceNative module:', VoiceNative ? 'found' : 'NULL');

export class AndroidSttService implements ISttService {
  private _isRecording = false;
  private progressCallback: SttProgressCallback | null = null;
  private accumulatedText = '';
  private startTime = 0;
  private subscriptions: any[] = [];

  constructor() {
    if (VoiceNative) {
      this.setupListeners();
    }
  }

  private setupListeners(): void {
    const emitter = voiceEmitter;

    if (emitter) {
      this.subscriptions.push(
        emitter.addListener('onSpeechResults', this.onSpeechResults.bind(this)),
        emitter.addListener('onSpeechPartialResults', this.onSpeechPartialResults.bind(this)),
        emitter.addListener('onSpeechError', this.onSpeechError.bind(this)),
        emitter.addListener('onSpeechEnd', this.onSpeechEnd.bind(this)),
      );
    } else {
      // Fallback: DeviceEventEmitter 사용
      this.subscriptions.push(
        DeviceEventEmitter.addListener('onSpeechResults', this.onSpeechResults.bind(this)),
        DeviceEventEmitter.addListener('onSpeechPartialResults', this.onSpeechPartialResults.bind(this)),
        DeviceEventEmitter.addListener('onSpeechError', this.onSpeechError.bind(this)),
        DeviceEventEmitter.addListener('onSpeechEnd', this.onSpeechEnd.bind(this)),
      );
    }
    console.log('[AndroidSTT] 이벤트 리스너 등록 완료');
  }

  async startRecording(): Promise<void> {
    if (!VoiceNative) {
      console.error('[AndroidSTT] Voice 네이티브 모듈을 찾을 수 없습니다.');
      throw new Error(
        '기기 내장 음성인식을 사용할 수 없습니다. ' +
          '이 기능은 New Architecture 모드와 호환되지 않을 수 있습니다. ' +
          '설정에서 Whisper API 모드로 전환해 주세요.',
      );
    }

    // 음성인식 사용 가능 여부 확인
    try {
      if (typeof VoiceNative.isSpeechAvailable === 'function') {
        const available = await VoiceNative.isSpeechAvailable();
        if (!available) {
          throw new Error(
            '이 기기에서 음성인식 서비스를 사용할 수 없습니다. ' +
              '설정에서 Whisper API 모드로 전환해 주세요.',
          );
        }
      }
    } catch (err: any) {
      if (err.message?.includes('음성인식')) {
        throw err;
      }
      console.warn('[AndroidSTT] isSpeechAvailable 확인 실패:', err);
    }

    this.accumulatedText = '';
    this.startTime = Date.now();
    this._isRecording = true;

    try {
      await VoiceNative.startSpeech('ko-KR', {});
      console.log('[AndroidSTT] 음성인식 시작');
      this.progressCallback?.({ state: 'recording' });
    } catch (error: any) {
      this._isRecording = false;
      console.error('[AndroidSTT] 음성인식 시작 실패:', error);
      throw new Error(
        '음성인식 시작에 실패했습니다: ' + (error?.message || '알 수 없는 오류'),
      );
    }
  }

  async stopRecording(): Promise<SttResult> {
    if (VoiceNative) {
      try {
        await VoiceNative.stopSpeech();
      } catch (error) {
        console.warn('[AndroidSTT] 음성인식 중지 오류:', error);
      }
    }

    this._isRecording = false;
    const durationMs = Date.now() - this.startTime;
    console.log(
      `[AndroidSTT] 음성인식 중지, 시간: ${durationMs}ms, 텍스트: ${this.accumulatedText}`,
    );

    return {
      text: this.accumulatedText,
      durationMs,
      language: 'ko',
    };
  }

  async cancelRecording(): Promise<void> {
    this._isRecording = false;
    if (!VoiceNative) return;

    try {
      await VoiceNative.cancelSpeech();
    } catch (error) {
      console.warn('[AndroidSTT] 음성인식 취소 오류:', error);
    }
  }

  isRecording(): boolean {
    return this._isRecording;
  }

  onProgress(callback: SttProgressCallback): void {
    this.progressCallback = callback;
  }

  private onSpeechResults(event: any): void {
    const values = event?.value || [];
    this.accumulatedText = values[0] ?? '';
    console.log('[AndroidSTT] 최종 결과:', this.accumulatedText);
    this.progressCallback?.({
      state: 'completed',
      partialText: this.accumulatedText,
    });
  }

  private onSpeechPartialResults(event: any): void {
    const values = event?.value || [];
    const partialText = values[0] ?? '';
    console.log('[AndroidSTT] 부분 결과:', partialText);
    this.progressCallback?.({
      state: 'recording',
      partialText,
      elapsedMs: Date.now() - this.startTime,
    });
  }

  private onSpeechError(event: any): void {
    const errorMsg = event?.error?.message || '알 수 없는 오류';
    console.error('[AndroidSTT] 음성인식 오류:', errorMsg);
    this.progressCallback?.({
      state: 'error',
      partialText: `음성인식 오류: ${errorMsg}`,
    });
  }

  private onSpeechEnd(_event: any): void {
    console.log('[AndroidSTT] 음성인식 종료 이벤트');
  }

  destroy(): void {
    for (const sub of this.subscriptions) {
      try {
        sub.remove();
      } catch (_e) {
        // ignore
      }
    }
    this.subscriptions = [];

    if (VoiceNative) {
      try {
        VoiceNative.destroySpeech();
      } catch (error) {
        console.warn('[AndroidSTT] destroy 오류:', error);
      }
    }
  }
}
