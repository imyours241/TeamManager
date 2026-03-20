import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SttProvider } from '../types/common';

interface SettingsState {
  sttProvider: SttProvider;
  autoSync: boolean;
  syncIntervalMinutes: number;
  setSttProvider: (provider: SttProvider) => void;
  setAutoSync: (enabled: boolean) => void;
  setSyncInterval: (minutes: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      sttProvider: 'android',
      autoSync: true,
      syncIntervalMinutes: 15,
      setSttProvider: (sttProvider) => set({ sttProvider }),
      setAutoSync: (autoSync) => set({ autoSync }),
      setSyncInterval: (syncIntervalMinutes) => set({ syncIntervalMinutes }),
    }),
    {
      name: 'team-manager-settings',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
