import RNFS from 'react-native-fs';
import { NativeModules, DeviceEventEmitter, EmitterSubscription } from 'react-native';

/**
 * AudioRecorder - react-native-live-audio-stream 기반 실제 녹음 구현
 *
 * NativeModules.RNLiveAudioStream를 직접 사용하고,
 * DeviceEventEmitter로 이벤트를 수신합니다.
 *
 * base64 인코딩된 PCM 오디오 데이터를 메모리에 수집한 후,
 * 녹음 중지 시 WAV 헤더를 붙여 한번에 파일로 저장합니다.
 */

const { RNLiveAudioStream } = NativeModules;

const SAMPLE_RATE = 16000;
const CHANNELS = 1;
const BITS_PER_SAMPLE = 16;

/**
 * WAV 파일 헤더를 base64로 생성 (44 bytes)
 */
function createWavHeaderBase64(dataLength: number): string {
  const header = new Uint8Array(44);
  const view = new DataView(header.buffer);

  // RIFF chunk descriptor
  header[0] = 0x52; // R
  header[1] = 0x49; // I
  header[2] = 0x46; // F
  header[3] = 0x46; // F
  view.setUint32(4, 36 + dataLength, true);
  header[8] = 0x57; // W
  header[9] = 0x41; // A
  header[10] = 0x56; // V
  header[11] = 0x45; // E

  // fmt sub-chunk
  header[12] = 0x66; // f
  header[13] = 0x6d; // m
  header[14] = 0x74; // t
  header[15] = 0x20; // (space)
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, CHANNELS, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * CHANNELS * (BITS_PER_SAMPLE / 8), true);
  view.setUint16(32, CHANNELS * (BITS_PER_SAMPLE / 8), true);
  view.setUint16(34, BITS_PER_SAMPLE, true);

  // data sub-chunk
  header[36] = 0x64; // d
  header[37] = 0x61; // a
  header[38] = 0x74; // t
  header[39] = 0x61; // a
  view.setUint32(40, dataLength, true);

  let binary = '';
  for (let i = 0; i < header.length; i++) {
    binary += String.fromCharCode(header[i]);
  }
  return btoa(binary);
}

/**
 * base64 문자열의 원본 바이트 길이 계산
 */
function base64ByteLength(base64: string): number {
  let len = base64.length;
  if (base64.endsWith('==')) len -= 2;
  else if (base64.endsWith('=')) len -= 1;
  return Math.floor((len * 3) / 4);
}

export class AudioRecorder {
  private currentPath: string | null = null;
  private _isRecording = false;
  private audioChunks: string[] = [];
  private dataSubscription: EmitterSubscription | null = null;
  private chunkCount = 0;

  async startRecording(): Promise<string> {
    const timestamp = Date.now();
    const wavFileName = `recording_${timestamp}.wav`;
    const wavPath = `${RNFS.CachesDirectoryPath}/${wavFileName}`;

    this.currentPath = wavPath;
    this.audioChunks = [];
    this.chunkCount = 0;

    // Initialize native audio stream
    RNLiveAudioStream.init({
      sampleRate: SAMPLE_RATE,
      channels: CHANNELS,
      bitsPerSample: BITS_PER_SAMPLE,
      audioSource: 6, // VOICE_RECOGNITION
    });

    // Remove any previous listeners
    if (this.dataSubscription) {
      this.dataSubscription.remove();
      this.dataSubscription = null;
    }

    // Use DeviceEventEmitter directly (NativeEventEmitter has issues with RN 0.84 New Arch)
    this.dataSubscription = DeviceEventEmitter.addListener(
      'data',
      (base64Data: string) => {
        if (this._isRecording) {
          this.audioChunks.push(base64Data);
          this.chunkCount++;

          // Log periodically for debugging
          if (this.chunkCount === 1 || this.chunkCount % 100 === 0) {
            console.log(
              `[AudioRecorder] 청크 #${this.chunkCount}, 총 청크 수: ${this.audioChunks.length}`,
            );
          }
        }
      },
    );

    this._isRecording = true;
    RNLiveAudioStream.start();
    console.log('[AudioRecorder] 녹음 시작:', wavPath);

    return wavPath;
  }

  async stopRecording(): Promise<string> {
    if (!this.currentPath) {
      throw new Error('No recording in progress');
    }

    this._isRecording = false;
    console.log('[AudioRecorder] 녹음 중지 시작, 총 청크:', this.chunkCount);

    // Stop native recording (fire-and-forget, don't await)
    try {
      RNLiveAudioStream.stop();
    } catch (err) {
      console.warn('[AudioRecorder] 네이티브 중지 오류:', err);
    }

    // Remove event listener
    if (this.dataSubscription) {
      this.dataSubscription.remove();
      this.dataSubscription = null;
    }

    // Small delay to ensure last chunks are captured
    await new Promise((resolve) => setTimeout(resolve, 200));

    const totalChunks = this.audioChunks.length;
    console.log('[AudioRecorder] 최종 청크 수:', totalChunks);

    if (totalChunks === 0) {
      throw new Error('녹음 데이터가 없습니다. 마이크 권한을 확인해주세요.');
    }

    try {
      // Combine all base64 chunks into one binary string, then re-encode
      console.log('[AudioRecorder] 청크 결합 시작...');
      let allBinary = '';
      for (const chunk of this.audioChunks) {
        allBinary += atob(chunk);
      }
      const totalPcmBytes = allBinary.length;
      console.log('[AudioRecorder] 총 PCM 데이터 크기:', totalPcmBytes, 'bytes');

      // Create WAV header
      const wavHeaderBase64 = createWavHeaderBase64(totalPcmBytes);

      // Combine WAV header + PCM data as one base64 string
      const headerBinary = atob(wavHeaderBase64);
      const fullWavBinary = headerBinary + allBinary;
      const fullWavBase64 = btoa(fullWavBinary);

      // Free memory
      allBinary = '';

      // Write entire WAV file at once
      console.log('[AudioRecorder] WAV 파일 쓰기 시작...');
      await RNFS.writeFile(this.currentPath, fullWavBase64, 'base64');

      // Verify WAV file
      const wavStat = await RNFS.stat(this.currentPath);
      console.log(
        '[AudioRecorder] WAV 파일 저장 완료:',
        this.currentPath,
        '크기:',
        wavStat.size,
        'bytes',
      );

      // Clear chunks to free memory
      this.audioChunks = [];

      return this.currentPath;
    } catch (err) {
      console.error('[AudioRecorder] WAV 파일 생성 오류:', err);
      this.audioChunks = [];
      throw err;
    }
  }

  async cancelRecording(): Promise<void> {
    this._isRecording = false;
    this.audioChunks = [];
    if (this.dataSubscription) {
      this.dataSubscription.remove();
      this.dataSubscription = null;
    }
    try {
      RNLiveAudioStream.stop();
    } catch {
      // Ignore
    }
    await this.deleteRecording();
  }

  isRecording(): boolean {
    return this._isRecording;
  }

  async deleteRecording(filePath?: string): Promise<void> {
    const path = filePath || this.currentPath;
    if (path) {
      try {
        const exists = await RNFS.exists(path);
        if (exists) {
          await RNFS.unlink(path);
          console.log('[AudioRecorder] 파일 삭제:', path);
        }
      } catch {
        // Ignore
      }
    }
    this.currentPath = null;
  }
}
