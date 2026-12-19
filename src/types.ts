export type DayKind = 'learn' | 'practice' | 'revision' | 'mock';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';
export type ViewMode = 'journey' | 'list' | 'board' | 'week';
export type StatusFilter = 'all' | 'pending' | 'done' | 'revision';
export type ResourceType = 'youtube' | 'hackerrank' | 'docs';
export type TrackCategory = 'languages' | 'careers' | 'exams';

export interface ResourceLink {
  label: string;
  type: ResourceType;
  url: string;
}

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
  resources: ResourceLink[];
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
  category?: TrackCategory;
  source: 'groq' | 'gemini' | 'curated' | 'smart-local';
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

export interface RoadmapModuleDef {
  subject: string;
  topic: string;
  kind: DayKind;
  tasks: string[];
  ytQuery?: string;
  hrUrl?: string;
  hrLabel?: string;
  docUrl?: string;
  docLabel?: string;
}

export interface RoadmapTrack {
  id: string;
  title: string;
  shortDesc: string;
  category: TrackCategory;
  aliases: string[];
  level: DifficultyLevel;
  defaultHours: number;
  accent: string;
  badge: string;
  youtubeChannel: { label: string; url: string };
  hackerrankUrl: string;
  hackerrankLabel: string;
  docsUrl: string;
  docsLabel: string;
  modules: RoadmapModuleDef[];
}
