// Firebase is auto-initialized from google-services.json (Android) and
// GoogleService-Info.plist (iOS). This file provides configuration constants.

export const FIREBASE_COLLECTIONS = {
  users: 'users',
  meetings: 'meetings',
  meetingTags: 'meeting_tags',
  teamMembers: 'team_members',
  observationCategories: 'observation_categories',
  observations: 'observations',
  interviews: 'interviews',
  coachingTemplates: 'coaching_templates',
  coachingGuides: 'coaching_guides',
  tasks: 'tasks',
  subtasks: 'subtasks',
} as const;

export const SYNCABLE_TABLES = [
  'meetings',
  'meeting_tags',
  'team_members',
  'observation_categories',
  'observations',
  'interviews',
  'coaching_templates',
  'coaching_guides',
  'tasks',
  'subtasks',
] as const;
