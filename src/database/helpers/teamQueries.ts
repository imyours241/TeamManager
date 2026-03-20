import { Database, Q } from '@nozbe/watermelondb';
import TeamMember from '../models/TeamMember';
import Observation from '../models/Observation';
import ObservationCategory from '../models/ObservationCategory';
import Interview from '../models/Interview';
import CoachingGuide from '../models/CoachingGuide';
import CoachingTemplate from '../models/CoachingTemplate';

// ---------------------------------------------------------------------------
// Team Members
// ---------------------------------------------------------------------------

/**
 * Fetch all active team members for a user, sorted by name ascending.
 */
export async function getTeamMembers(
  database: Database,
  userId: string,
): Promise<TeamMember[]> {
  const collection = database.get<TeamMember>('team_members');
  return collection
    .query(
      Q.and(
        Q.where('user_id', userId),
        Q.where('is_active', true),
      ),
      Q.sortBy('name', Q.asc),
    )
    .fetch();
}

/**
 * Get a single team member by ID.
 */
export async function getTeamMemberById(
  database: Database,
  id: string,
): Promise<TeamMember> {
  const collection = database.get<TeamMember>('team_members');
  return collection.find(id);
}

/**
 * Create a new team member.
 */
export async function createTeamMember(
  database: Database,
  userId: string,
  data: {
    name: string;
    position: string;
    role: string;
    department?: string;
    email?: string;
    phone?: string;
    joinDate?: number | null;
    profileNote?: string;
  },
): Promise<TeamMember> {
  const collection = database.get<TeamMember>('team_members');
  return database.write(async () => {
    return collection.create((member) => {
      member.userId = userId;
      member.name = data.name;
      member.position = data.position;
      member.role = data.role;
      member.department = data.department ?? '';
      member.email = data.email ?? '';
      member.phone = data.phone ?? '';
      member.joinDate = data.joinDate ?? null;
      member.profileNote = data.profileNote ?? '';
      member.isActive = true;
      member.isSynced = false;
    });
  });
}

/**
 * Update an existing team member with partial data.
 */
export async function updateTeamMember(
  member: TeamMember,
  data: Partial<{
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
  }>,
): Promise<TeamMember> {
  return member.database.write(async () => {
    return member.update((m) => {
      if (data.name !== undefined) m.name = data.name;
      if (data.position !== undefined) m.position = data.position;
      if (data.role !== undefined) m.role = data.role;
      if (data.department !== undefined) m.department = data.department;
      if (data.email !== undefined) m.email = data.email;
      if (data.phone !== undefined) m.phone = data.phone;
      if (data.joinDate !== undefined) m.joinDate = data.joinDate;
      if (data.profileNote !== undefined) m.profileNote = data.profileNote;
      if (data.isActive !== undefined) m.isActive = data.isActive;
      if (data.isSynced !== undefined) m.isSynced = data.isSynced;
      if (data.syncedAt !== undefined) m.syncedAt = data.syncedAt;
    });
  });
}

/**
 * Deactivate a team member (soft-deactivate, keeps the record).
 */
export async function deactivateTeamMember(
  member: TeamMember,
): Promise<TeamMember> {
  return member.database.write(async () => {
    return member.update((m) => {
      m.isActive = false;
      m.isSynced = false;
    });
  });
}

// ---------------------------------------------------------------------------
// Observations
// ---------------------------------------------------------------------------

/**
 * Get all observations for a team member, sorted by observation_date descending.
 */
export async function getObservations(
  database: Database,
  teamMemberId: string,
): Promise<Observation[]> {
  const collection = database.get<Observation>('observations');
  return collection
    .query(
      Q.where('team_member_id', teamMemberId),
      Q.sortBy('observation_date', Q.desc),
    )
    .fetch();
}

/**
 * Create a new observation.
 */
export async function createObservation(
  database: Database,
  userId: string,
  data: {
    teamMemberId: string;
    categoryId: string;
    content: string;
    rating?: number | null;
    observationDate: number;
  },
): Promise<Observation> {
  const collection = database.get<Observation>('observations');
  return database.write(async () => {
    return collection.create((obs) => {
      obs.userId = userId;
      obs.teamMemberId = data.teamMemberId;
      obs.categoryId = data.categoryId;
      obs.content = data.content;
      obs.rating = data.rating ?? null;
      obs.observationDate = data.observationDate;
      obs.isSynced = false;
    });
  });
}

// ---------------------------------------------------------------------------
// Observation Categories
// ---------------------------------------------------------------------------

/**
 * Get all active observation categories for a user, sorted by sort_order ascending.
 */
export async function getObservationCategories(
  database: Database,
  userId: string,
): Promise<ObservationCategory[]> {
  const collection = database.get<ObservationCategory>('observation_categories');
  return collection
    .query(
      Q.and(
        Q.where('user_id', userId),
        Q.where('is_active', true),
      ),
      Q.sortBy('sort_order', Q.asc),
    )
    .fetch();
}

/**
 * Create a new observation category.
 */
export async function createObservationCategory(
  database: Database,
  userId: string,
  data: {
    name: string;
    description?: string;
    sortOrder: number;
    isDefault?: boolean;
  },
): Promise<ObservationCategory> {
  const collection = database.get<ObservationCategory>('observation_categories');
  return database.write(async () => {
    return collection.create((cat) => {
      cat.userId = userId;
      cat.name = data.name;
      cat.description = data.description ?? '';
      cat.sortOrder = data.sortOrder;
      cat.isDefault = data.isDefault ?? false;
      cat.isActive = true;
      cat.isSynced = false;
    });
  });
}

// ---------------------------------------------------------------------------
// Interviews
// ---------------------------------------------------------------------------

/**
 * Get all interviews for a team member, sorted by interview_date descending.
 */
export async function getInterviews(
  database: Database,
  teamMemberId: string,
): Promise<Interview[]> {
  const collection = database.get<Interview>('interviews');
  return collection
    .query(
      Q.where('team_member_id', teamMemberId),
      Q.sortBy('interview_date', Q.desc),
    )
    .fetch();
}

/**
 * Create a new interview.
 */
export async function createInterview(
  database: Database,
  userId: string,
  data: {
    teamMemberId: string;
    title: string;
    content: string;
    rawTranscript?: string;
    inputMode: string;
    interviewDate: number;
    durationMinutes?: number | null;
    keyPoints?: string;
    actionItems?: string;
  },
): Promise<Interview> {
  const collection = database.get<Interview>('interviews');
  return database.write(async () => {
    return collection.create((interview) => {
      interview.userId = userId;
      interview.teamMemberId = data.teamMemberId;
      interview.title = data.title;
      interview.content = data.content;
      interview.rawTranscript = data.rawTranscript ?? '';
      interview.inputMode = data.inputMode;
      interview.interviewDate = data.interviewDate;
      interview.durationMinutes = data.durationMinutes ?? null;
      interview.keyPoints = data.keyPoints ?? '[]';
      interview.actionItems = data.actionItems ?? '[]';
      interview.isSynced = false;
    });
  });
}

// ---------------------------------------------------------------------------
// Coaching Guides
// ---------------------------------------------------------------------------

/**
 * Get all coaching guides for a team member, sorted by created_at descending.
 */
export async function getCoachingGuides(
  database: Database,
  teamMemberId: string,
): Promise<CoachingGuide[]> {
  const collection = database.get<CoachingGuide>('coaching_guides');
  return collection
    .query(
      Q.where('team_member_id', teamMemberId),
      Q.sortBy('created_at', Q.desc),
    )
    .fetch();
}

/**
 * Create a new coaching guide.
 */
export async function createCoachingGuide(
  database: Database,
  userId: string,
  data: {
    teamMemberId: string;
    templateId?: string | null;
    title: string;
    content: string;
    sourceData: string;
    generationMode: string;
  },
): Promise<CoachingGuide> {
  const collection = database.get<CoachingGuide>('coaching_guides');
  return database.write(async () => {
    return collection.create((guide) => {
      guide.userId = userId;
      guide.teamMemberId = data.teamMemberId;
      guide.templateId = data.templateId ?? null;
      guide.title = data.title;
      guide.content = data.content;
      guide.sourceData = data.sourceData;
      guide.generationMode = data.generationMode;
      guide.isSynced = false;
    });
  });
}

// ---------------------------------------------------------------------------
// Coaching Templates
// ---------------------------------------------------------------------------

/**
 * Get all coaching templates (system-wide and user-created).
 */
export async function getCoachingTemplates(
  database: Database,
): Promise<CoachingTemplate[]> {
  const collection = database.get<CoachingTemplate>('coaching_templates');
  return collection
    .query(Q.sortBy('category', Q.asc))
    .fetch();
}
