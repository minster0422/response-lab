export type SessionRecord = {
  id: string;
  participantId: string;
  sessionType: string;
  engagementScore: number;
  repeatCount: number;
  immersionScore: number;
  assistanceNeeded: boolean;
  difficultyPoint: string;
  notes: string;
  timestamp: string;
};

export type SessionDraft = Omit<SessionRecord, 'id'>;

export type ScoreKey = 'engagementScore' | 'immersionScore';

export type ChartDatum = {
  label: string;
  value: number;
  colorClassName: string;
};

export type Insight = {
  title: string;
  headline: string;
  description: string;
};
