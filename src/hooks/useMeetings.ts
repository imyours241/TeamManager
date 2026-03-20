import { useState, useCallback } from 'react';
import { MeetingData, MeetingFormData, MeetingSearchFilters } from '../types/meeting';
import { useAuthStore } from '../store/useAuthStore';

// TODO: Replace with actual database helpers once DB is connected
// import * as meetingQueries from '../database/helpers/meetingQueries';

export function useMeetings() {
  const user = useAuthStore((s) => s.user);
  const [meetings, setMeetings] = useState<MeetingData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMeetings = useCallback(async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      setError(null);
      // TODO: const data = await meetingQueries.getAllMeetings(user.uid);
      // setMeetings(data);
      setMeetings([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load meetings');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const createMeeting = useCallback(
    async (formData: MeetingFormData) => {
      if (!user) throw new Error('User not authenticated');
      try {
        setIsLoading(true);
        setError(null);
        const now = Date.now();
        const newMeeting: MeetingData = {
          id: `meeting_${now}`,
          userId: user.uid,
          title: formData.title,
          content: formData.content,
          rawTranscript: formData.rawTranscript,
          inputMode: formData.inputMode,
          meetingDate: formData.meetingDate.getTime(),
          participants: formData.participants,
          summary: '',
          tags: formData.tags,
          isSynced: false,
          syncedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        // TODO: await meetingQueries.insertMeeting(newMeeting);
        setMeetings((prev) => [newMeeting, ...prev]);
        return newMeeting;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create meeting');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [user],
  );

  const updateMeeting = useCallback(
    async (id: string, updates: Partial<MeetingFormData>) => {
      try {
        setIsLoading(true);
        setError(null);
        // TODO: await meetingQueries.updateMeeting(id, updates);
        setMeetings((prev: MeetingData[]) =>
          prev.map((m) =>
            m.id === id ? ({ ...m, ...updates, updatedAt: Date.now() } as MeetingData) : m,
          ),
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update meeting');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const deleteMeeting = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
      // TODO: await meetingQueries.deleteMeeting(id);
      setMeetings((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete meeting');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const searchMeetings = useCallback(
    async (filters: MeetingSearchFilters) => {
      if (!user) return;
      try {
        setIsLoading(true);
        setError(null);
        // TODO: const data = await meetingQueries.searchMeetings(user.uid, filters);
        // setMeetings(data);
        const filtered = meetings.filter((m) => {
          if (filters.keyword) {
            const kw = filters.keyword.toLowerCase();
            if (
              !m.title.toLowerCase().includes(kw) &&
              !m.content.toLowerCase().includes(kw)
            ) {
              return false;
            }
          }
          if (filters.dateFrom && m.meetingDate < filters.dateFrom) return false;
          if (filters.dateTo && m.meetingDate > filters.dateTo) return false;
          if (
            filters.tags?.length &&
            !filters.tags.some((t) => m.tags.includes(t))
          ) {
            return false;
          }
          return true;
        });
        setMeetings(filtered);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Search failed');
      } finally {
        setIsLoading(false);
      }
    },
    [user, meetings],
  );

  return {
    meetings,
    isLoading,
    error,
    loadMeetings,
    createMeeting,
    updateMeeting,
    deleteMeeting,
    searchMeetings,
  };
}
