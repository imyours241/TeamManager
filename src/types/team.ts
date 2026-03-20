import { InputMode } from './common';

export interface TeamMemberData {
  id: string;
  userId: string;
  name: string;
  position: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  joinDate: number | null;
  profileNote: string;
  isActive: boolean;
  isSynced: boolean;
  syncedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface ObservationCategoryData {
  id: string;
  userId: string;
  name: string;
  description: string;
  sortOrder: number;
  isDefault: boolean;
  isActive: boolean;
}

export interface ObservationData {
  id: string;
  userId: string;
  teamMemberId: string;
  categoryId: string;
  content: string;
  rating: number | null;
  observationDate: number;
  isSynced: boolean;
  syncedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface InterviewData {
  id: string;
  userId: string;
  teamMemberId: string;
  title: string;
  content: string;
  rawTranscript: string;
  inputMode: InputMode;
  interviewDate: number;
  durationMinutes: number | null;
  keyPoints: string[];
  actionItems: string[];
  isSynced: boolean;
  syncedAt: number | null;
  createdAt: number;
  updatedAt: number;
}
