import { create } from 'zustand';
import { SyncStatus } from '../types/common';

interface SyncState {
  status: SyncStatus;
  lastSyncedAt: number | null;
  errorMessage: string | null;
  pendingChanges: number;
  setStatus: (status: SyncStatus) => void;
  setLastSynced: (timestamp: number) => void;
  setError: (msg: string | null) => void;
  setPendingChanges: (count: number) => void;
}

export const useSyncStore = create<SyncState>((set) => ({
  status: 'idle',
  lastSyncedAt: null,
  errorMessage: null,
  pendingChanges: 0,
  setStatus: (status) => set({ status }),
  setLastSynced: (lastSyncedAt) => set({ lastSyncedAt, status: 'success' }),
  setError: (errorMessage) => set({ errorMessage, status: 'error' }),
  setPendingChanges: (pendingChanges) => set({ pendingChanges }),
}));
