import { useState, useCallback } from 'react';
import { CoachingInput, CoachingOutput } from '../types/coaching';
import { generateCoachingGuide as generateGuideApi } from '../services/openai/gptApi';
import { ObservationData } from '../types/team';
import { InterviewData } from '../types/team';

export function useCoachingGuide() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [guide, setGuide] = useState<CoachingOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateGuide = useCallback(
    async (
      teamMemberId: string,
      memberInfo: { name: string; position: string; role: string },
      observations: ObservationData[],
      interviews: InterviewData[],
      categoryMap?: Record<string, string>,
    ) => {
      try {
        setIsGenerating(true);
        setError(null);
        setGuide(null);

        const input: CoachingInput = {
          memberName: memberInfo.name,
          memberPosition: memberInfo.position,
          memberRole: memberInfo.role,
          observations: observations.map((o) => ({
            category: categoryMap?.[o.categoryId] ?? o.categoryId,
            content: o.content,
            date: new Date(o.observationDate).toISOString().split('T')[0],
            rating: o.rating ?? undefined,
          })),
          interviews: interviews.map((i) => ({
            title: i.title,
            content: i.content,
            date: new Date(i.interviewDate).toISOString().split('T')[0],
            keyPoints: i.keyPoints.length > 0 ? i.keyPoints : undefined,
          })),
        };

        const result = await generateGuideApi(input);
        setGuide(result);
        return result;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to generate coaching guide';
        setError(message);
        throw err;
      } finally {
        setIsGenerating(false);
      }
    },
    [],
  );

  return {
    isGenerating,
    guide,
    error,
    generateGuide,
  };
}
