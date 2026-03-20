import { Database, Q } from '@nozbe/watermelondb';
import Meeting from '../models/Meeting';
import MeetingTag from '../models/MeetingTag';

/**
 * Fetch all meetings for a user, sorted by meeting_date descending (newest first).
 */
export async function getMeetings(
  database: Database,
  userId: string,
): Promise<Meeting[]> {
  const collection = database.get<Meeting>('meetings');
  return collection
    .query(
      Q.where('user_id', userId),
      Q.sortBy('meeting_date', Q.desc),
    )
    .fetch();
}

/**
 * Get a single meeting by its ID.
 */
export async function getMeetingById(
  database: Database,
  id: string,
): Promise<Meeting> {
  const collection = database.get<Meeting>('meetings');
  return collection.find(id);
}

/**
 * Search meetings by title or content using a case-insensitive LIKE query.
 */
export async function searchMeetings(
  database: Database,
  userId: string,
  query: string,
): Promise<Meeting[]> {
  const collection = database.get<Meeting>('meetings');
  const sanitized = Q.sanitizeLikeString(query);
  return collection
    .query(
      Q.and(
        Q.where('user_id', userId),
        Q.or(
          Q.where('title', Q.like(`%${sanitized}%`)),
          Q.where('content', Q.like(`%${sanitized}%`)),
        ),
      ),
      Q.sortBy('meeting_date', Q.desc),
    )
    .fetch();
}

/**
 * Get meetings within a date range (inclusive) for a user.
 * startDate and endDate should be epoch timestamps (milliseconds).
 */
export async function getMeetingsByDateRange(
  database: Database,
  userId: string,
  startDate: number,
  endDate: number,
): Promise<Meeting[]> {
  const collection = database.get<Meeting>('meetings');
  return collection
    .query(
      Q.and(
        Q.where('user_id', userId),
        Q.where('meeting_date', Q.gte(startDate)),
        Q.where('meeting_date', Q.lte(endDate)),
      ),
      Q.sortBy('meeting_date', Q.desc),
    )
    .fetch();
}

/**
 * Create a new meeting record.
 * data should contain: title, content, rawTranscript, inputMode, meetingDate,
 * participants (JSON string), summary.
 */
export async function createMeeting(
  database: Database,
  userId: string,
  data: {
    title: string;
    content: string;
    rawTranscript?: string;
    inputMode: string;
    meetingDate: number;
    participants?: string;
    summary?: string;
  },
): Promise<Meeting> {
  const collection = database.get<Meeting>('meetings');
  return database.write(async () => {
    return collection.create((meeting) => {
      meeting.userId = userId;
      meeting.title = data.title;
      meeting.content = data.content;
      meeting.rawTranscript = data.rawTranscript ?? '';
      meeting.inputMode = data.inputMode;
      meeting.meetingDate = data.meetingDate;
      meeting.participants = data.participants ?? '[]';
      meeting.summary = data.summary ?? '';
      meeting.isSynced = false;
    });
  });
}

/**
 * Update an existing meeting with partial data.
 */
export async function updateMeeting(
  meeting: Meeting,
  data: Partial<{
    title: string;
    content: string;
    rawTranscript: string;
    inputMode: string;
    meetingDate: number;
    participants: string;
    summary: string;
    isSynced: boolean;
    syncedAt: number | null;
  }>,
): Promise<Meeting> {
  return meeting.database.write(async () => {
    return meeting.update((m) => {
      if (data.title !== undefined) m.title = data.title;
      if (data.content !== undefined) m.content = data.content;
      if (data.rawTranscript !== undefined) m.rawTranscript = data.rawTranscript;
      if (data.inputMode !== undefined) m.inputMode = data.inputMode;
      if (data.meetingDate !== undefined) m.meetingDate = data.meetingDate;
      if (data.participants !== undefined) m.participants = data.participants;
      if (data.summary !== undefined) m.summary = data.summary;
      if (data.isSynced !== undefined) m.isSynced = data.isSynced;
      if (data.syncedAt !== undefined) m.syncedAt = data.syncedAt;
    });
  });
}

/**
 * Mark a meeting as deleted (WatermelonDB soft-delete).
 */
export async function deleteMeeting(meeting: Meeting): Promise<void> {
  return meeting.database.write(async () => {
    await meeting.markAsDeleted();
  });
}

/**
 * Add a tag to a meeting.
 */
export async function addMeetingTag(
  database: Database,
  meetingId: string,
  tagName: string,
  isAuto: boolean = false,
): Promise<MeetingTag> {
  const collection = database.get<MeetingTag>('meeting_tags');
  return database.write(async () => {
    return collection.create((tag) => {
      tag.meetingId = meetingId;
      tag.tagName = tagName;
      tag.isAuto = isAuto;
    });
  });
}

/**
 * Get all tags for a specific meeting.
 */
export async function getMeetingTags(
  database: Database,
  meetingId: string,
): Promise<MeetingTag[]> {
  const collection = database.get<MeetingTag>('meeting_tags');
  return collection
    .query(Q.where('meeting_id', meetingId))
    .fetch();
}

/**
 * Remove a meeting tag (soft-delete).
 */
export async function removeMeetingTag(tag: MeetingTag): Promise<void> {
  return tag.database.write(async () => {
    await tag.markAsDeleted();
  });
}
