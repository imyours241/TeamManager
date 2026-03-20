import { InputMode } from './common';

export interface MeetingData {
  id: string;
  userId: string;
  title: string;
  content: string;
  rawTranscript: string;
  inputMode: InputMode;
  meetingDate: number;
  participants: string[];
  summary: string;
  tags: string[];
  isSynced: boolean;
  syncedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface MeetingSearchFilters {
  keyword?: string;
  tags?: string[];
  dateFrom?: number;
  dateTo?: number;
}

export interface MeetingFormData {
  title: string;
  content: string;
  rawTranscript: string;
  inputMode: InputMode;
  meetingDate: Date;
  participants: string[];
  tags: string[];
}
