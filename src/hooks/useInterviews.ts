import { useState, useCallback } from 'react';
import { InterviewData } from '../types/team';
import { InputMode } from '../types/common';
import { useAuthStore } from '../store/useAuthStore';

// TODO: Replace with actual database helpers once DB is connected
// import * as interviewQueries from '../database/helpers/interviewQueries';

export interface CreateInterviewInput {
  teamMemberId: string;
  title: string;
  content: string;
  rawTranscript: string;
  inputMode: InputMode;
  interviewDate: Date;
  durationMinutes: number | null;
  keyPoints: string[];
  actionItems: string[];
}

export function useInterviews() {
  const user = useAuthStore((s) => s.user);
  const [interviews, setInterviews] = useState<InterviewData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadInterviews = useCallback(
    async (teamMemberId: string) => {
      if (!user) return;
      try {
        setIsLoading(true);
        setError(null);
        // TODO: const data = await interviewQueries.getInterviews(user.uid, teamMemberId);
        // setInterviews(data);
        setInterviews([]);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load interviews',
        );
      } finally {
        setIsLoading(false);
      }
    },
    [user],
  );

  const createInterview = useCallback(
    async (input: CreateInterviewInput) => {
      if (!user) throw new Error('User not authenticated');
      try {
        setIsLoading(true);
        setError(null);
        const now = Date.now();
        const newInterview: InterviewData = {
          id: `interview_${now}`,
          userId: user.uid,
          teamMemberId: input.teamMemberId,
          title: input.title,
          content: input.content,
          rawTranscript: input.rawTranscript,
          inputMode: input.inputMode,
          interviewDate: input.interviewDate.getTime(),
          durationMinutes: input.durationMinutes,
          keyPoints: input.keyPoints,
          actionItems: input.actionItems,
          isSynced: false,
          syncedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        // TODO: await interviewQueries.insertInterview(newInterview);
        setInterviews((prev) => [newInterview, ...prev]);
        return newInterview;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to create interview',
        );
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [user],
  );

  return {
    interviews,
    isLoading,
    error,
    createInterview,
    loadInterviews,
  };
}
