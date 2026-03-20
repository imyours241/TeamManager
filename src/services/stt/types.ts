export interface SttResult {
  text: string;
  confidence?: number;
  durationMs: number;
  language: string;
}

export interface SttProgress {
  state: 'recording' | 'processing' | 'completed' | 'error';
  partialText?: string;
  elapsedMs?: number;
}

export type SttProgressCallback = (progress: SttProgress) => void;

export interface ISttService {
  startRecording(): Promise<void>;
  stopRecording(): Promise<SttResult>;
  cancelRecording(): Promise<void>;
  isRecording(): boolean;
  onProgress(callback: SttProgressCallback): void;
  destroy(): void;
}
