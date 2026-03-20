import { create } from 'zustand';
import { RecordingState, SttProvider } from '../types/common';

interface RecordingStoreState {
  state: RecordingState;
  sttProvider: SttProvider;
  partialText: string;
  finalText: string;
  elapsedMs: number;
  errorMessage: string | null;
  setState: (state: RecordingState) => void;
  setSttProvider: (provider: SttProvider) => void;
  setPartialText: (text: string) => void;
  setFinalText: (text: string) => void;
  setElapsedMs: (ms: number) => void;
  setError: (msg: string | null) => void;
  reset: () => void;
}

export const useRecordingStore = create<RecordingStoreState>((set) => ({
  state: 'idle',
  sttProvider: 'whisper',
  partialText: '',
  finalText: '',
  elapsedMs: 0,
  errorMessage: null,
  setState: (state) => set({ state }),
  setSttProvider: (sttProvider) => set({ sttProvider }),
  setPartialText: (partialText) => set({ partialText }),
  setFinalText: (finalText) => set({ finalText }),
  setElapsedMs: (elapsedMs) => set({ elapsedMs }),
  setError: (errorMessage) => set({ errorMessage, state: 'error' }),
  reset: () =>
    set({
      state: 'idle',
      partialText: '',
      finalText: '',
      elapsedMs: 0,
      errorMessage: null,
    }),
}));
