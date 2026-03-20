export type CoachingGenerationMode = 'ai' | 'template' | 'hybrid';

export interface CoachingTemplateData {
  id: string;
  userId: string | null;
  title: string;
  category: string;
  content: string;
  isSystem: boolean;
}

export interface CoachingGuideData {
  id: string;
  userId: string;
  teamMemberId: string;
  templateId: string | null;
  title: string;
  content: string;
  sourceData: string;
  generationMode: CoachingGenerationMode;
  isSynced: boolean;
  syncedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface CoachingInput {
  memberName: string;
  memberPosition: string;
  memberRole: string;
  observations: Array<{
    category: string;
    content: string;
    date: string;
    rating?: number;
  }>;
  interviews: Array<{
    title: string;
    content: string;
    date: string;
    keyPoints?: string[];
  }>;
  templateContent?: string;
}

export interface CoachingOutput {
  title: string;
  content: string;
  keyStrengths: string[];
  developmentAreas: string[];
  actionItems: string[];
}
