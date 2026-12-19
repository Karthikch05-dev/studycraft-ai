export type DayKind = 'learn' | 'practice' | 'revision' | 'mock';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';
export type ViewMode = 'list' | 'board' | 'week';
export type StatusFilter = 'all' | 'pending' | 'done' | 'revision';

export interface StudyTask {
  id: string;
  text: string;
  done: boolean;
}

export interface StudyDay {
  id: string;
  day: number;
  subject: string;
  topic: string;
  kind: DayKind;
  hours: number;
  tasks: StudyTask[];
  notes: string;
}

export interface StudyPlan {
  id: string;
  exam: string;
  subjects: string[];
  dailyHours: number;
  duration: number;
  level: DifficultyLevel;
  goal?: string;
  source: 'groq' | 'gemini' | 'smart-local';
  createdAt: string;
  startDate: string; // YYYY-MM-DD
  focusMinutesLogged: number;
  days: StudyDay[];
}

export interface PlanInput {
  exam: string;
  subjects: string[];
  hours: number;
  duration: number;
  level: DifficultyLevel;
  includeRevision: boolean;
  goal?: string;
}

export interface PlanTemplate {
  id: string;
  label: string;
  badge: string;
  input: PlanInput;
}
