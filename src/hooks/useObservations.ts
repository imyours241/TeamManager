import { useState, useCallback } from 'react';
import { ObservationData, ObservationCategoryData } from '../types/team';
import { useAuthStore } from '../store/useAuthStore';

// TODO: Replace with actual database helpers once DB is connected
// import * as observationQueries from '../database/helpers/observationQueries';

export interface CreateObservationInput {
  teamMemberId: string;
  categoryId: string;
  content: string;
  rating: number | null;
  observationDate: Date;
}

export function useObservations() {
  const user = useAuthStore((s) => s.user);
  const [observations, setObservations] = useState<ObservationData[]>([]);
  const [categories, setCategories] = useState<ObservationCategoryData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadObservations = useCallback(
    async (teamMemberId: string) => {
      if (!user) return;
      try {
        setIsLoading(true);
        setError(null);
        // TODO: const data = await observationQueries.getObservations(user.uid, teamMemberId);
        // setObservations(data);
        setObservations([]);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load observations',
        );
      } finally {
        setIsLoading(false);
      }
    },
    [user],
  );

  const loadCategories = useCallback(async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      setError(null);
      // TODO: const data = await observationQueries.getCategories(user.uid);
      // setCategories(data);
      setCategories([]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load categories',
      );
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const createObservation = useCallback(
    async (input: CreateObservationInput) => {
      if (!user) throw new Error('User not authenticated');
      try {
        setIsLoading(true);
        setError(null);
        const now = Date.now();
        const newObservation: ObservationData = {
          id: `obs_${now}`,
          userId: user.uid,
          teamMemberId: input.teamMemberId,
          categoryId: input.categoryId,
          content: input.content,
          rating: input.rating,
          observationDate: input.observationDate.getTime(),
          isSynced: false,
          syncedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        // TODO: await observationQueries.insertObservation(newObservation);
        setObservations((prev) => [newObservation, ...prev]);
        return newObservation;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to create observation',
        );
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [user],
  );

  return {
    observations,
    categories,
    isLoading,
    error,
    createObservation,
    loadObservations,
    loadCategories,
  };
}
