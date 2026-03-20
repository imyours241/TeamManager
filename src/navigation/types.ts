import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';

// Root
export type RootStackParamList = {
  Auth: undefined;
  Main: NavigatorScreenParams<MainTabParamList>;
};

// Auth
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

// Main Tabs
export type MainTabParamList = {
  MeetingTab: NavigatorScreenParams<MeetingStackParamList>;
  TeamTab: NavigatorScreenParams<TeamStackParamList>;
  TaskTab: NavigatorScreenParams<TaskStackParamList>;
  SettingsTab: NavigatorScreenParams<SettingsStackParamList>;
};

// Meeting Stack
export type MeetingStackParamList = {
  MeetingList: undefined;
  MeetingCreate: { meetingId?: string };
  MeetingDetail: { meetingId: string };
  MeetingSearch: undefined;
  VoiceRecording: {
    mode: 'meeting' | 'interview';
    returnScreenName: string;
    associatedId?: string;
  };
};

// Team Stack
export type TeamStackParamList = {
  TeamMemberList: undefined;
  TeamMemberCreate: { memberId?: string };
  TeamMemberDetail: { memberId: string };
  ObservationList: { memberId: string };
  ObservationCreate: { memberId: string; categoryId?: string; observationId?: string };
  ObservationCategory: undefined;
  InterviewList: { memberId: string };
  InterviewCreate: { memberId: string; interviewId?: string };
  InterviewDetail: { interviewId: string };
  CoachingGuide: { memberId: string };
  CoachingTemplate: undefined;
};

// Task Stack
export type TaskStackParamList = {
  TaskDashboard: undefined;
  TaskList: { status?: string };
  TaskCreate: { taskId?: string };
  TaskDetail: { taskId: string };
  SubtaskCreate: { taskId: string; subtaskId?: string };
};

// Settings Stack
export type SettingsStackParamList = {
  Settings: undefined;
  Profile: undefined;
  SyncSettings: undefined;
  SttSettings: undefined;
};

// Screen Props Types
export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type MeetingScreenProps<T extends keyof MeetingStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<MeetingStackParamList, T>,
    BottomTabScreenProps<MainTabParamList>
  >;

export type TeamScreenProps<T extends keyof TeamStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<TeamStackParamList, T>,
    BottomTabScreenProps<MainTabParamList>
  >;

export type TaskScreenProps<T extends keyof TaskStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<TaskStackParamList, T>,
    BottomTabScreenProps<MainTabParamList>
  >;

export type SettingsScreenProps<T extends keyof SettingsStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<SettingsStackParamList, T>,
    BottomTabScreenProps<MainTabParamList>
  >;
