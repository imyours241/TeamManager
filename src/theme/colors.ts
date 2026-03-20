export const colors = {
  // Primary
  primary: '#4A90D9',
  primaryLight: '#7BB3E8',
  primaryDark: '#2E6AB0',

  // Secondary
  secondary: '#6C757D',
  secondaryLight: '#ADB5BD',
  secondaryDark: '#495057',

  // Status
  success: '#28A745',
  warning: '#FFC107',
  danger: '#DC3545',
  info: '#17A2B8',

  // Background
  background: '#F8F9FA',
  surface: '#FFFFFF',
  surfaceVariant: '#F1F3F5',

  // Text
  textPrimary: '#212529',
  textSecondary: '#6C757D',
  textDisabled: '#ADB5BD',
  textInverse: '#FFFFFF',

  // Border
  border: '#DEE2E6',
  borderLight: '#E9ECEF',
  borderDark: '#CED4DA',

  // Task Status Colors
  statusNotStarted: '#ADB5BD',
  statusInProgress: '#FFC107',
  statusCompleted: '#28A745',
  statusIssue: '#DC3545',

  // Priority Colors
  priorityHigh: '#DC3545',
  priorityMedium: '#FFC107',
  priorityLow: '#28A745',

  // Recording
  recording: '#FF4444',
  recordingBackground: '#FFF0F0',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',

  // Aliases (backward compatibility)
  text: '#212529',
  white: '#FFFFFF',
  gray: '#ADB5BD',
  error: '#DC3545',
} as const;

export type ColorKey = keyof typeof colors;
