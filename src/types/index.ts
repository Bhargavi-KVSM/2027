export type NavTab = 'today' | 'calendar' | 'vision' | 'gallery' | 'summary' | 'settings';

export type DayTagType = 'normal' | 'travelling' | 'exam' | 'college_heavy';

export type MoodType = 'energized' | 'calm' | 'tired' | 'low';

export type TaskPriority = 'low' | 'medium' | 'high';

export type CategorySlug =
  | 'health'
  | 'hygiene'
  | 'ssc_cgl'
  | 'software'
  | 'hobbies'
  | string;

export interface Category {
  id: string;
  name: string;
  shortName: string;
  color: string;
  softBg: string;
  icon: string;
  description: string;
  isDefault: boolean;
  sortOrder: number;
}

export interface Task {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  description?: string;
  categoryId: string;
  priority: TaskPriority;
  plannedMinutes: number;
  completed: boolean;
  completedAt?: string;
  isRestDayTask?: boolean;
  sourceTemplateId?: string;
  sourceTemplateItemKey?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TimeLog {
  id: string;
  taskId: string;
  date: string; // YYYY-MM-DD
  categoryId: string;
  minutes: number; // can be fractional (e.g. 0.5 min for 30s) or whole minutes
  seconds: number; // exact logged seconds for accuracy
  source: 'manual' | 'timer';
  sessionKey?: string; // prevents duplicate timer logging
  note?: string;
  createdAt: string;
}

export interface TemplateTaskItem {
  key: string;
  title: string;
  description?: string;
  categoryId: string;
  priority: TaskPriority;
  plannedMinutes: number;
  isRestDayTask?: boolean;
}

export interface TaskTemplate {
  id: string;
  name: string;
  description: string;
  isDefault: boolean;
  items: TemplateTaskItem[];
  createdAt: string;
  updatedAt: string;
}

export interface DayMeta {
  date: string; // YYYY-MM-DD (primary key)
  tag: DayTagType;
  isPlannedRestDay?: boolean;
  waterIntakeMl?: number;
  updatedAt: string;
}

export interface ExamMilestone {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
}

export interface JournalEntry {
  date: string; // YYYY-MM-DD (primary key)
  content: string;
  promptUsed?: string;
  updatedAt: string;
}

export interface MoodRecord {
  date: string; // YYYY-MM-DD (primary key)
  mood: MoodType;
  note?: string;
  updatedAt: string;
}

export interface HobbyEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: string; // e.g., Cooking, Movie Watching, Reading, etc.
  status: 'doing' | 'done';
  notes: string;
  photoIds: string[];
  isFavorite?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PhotoRecord {
  id: string;
  hobbyEntryId: string;
  date: string; // YYYY-MM-DD
  category: string;
  dataUrl: string; // compressed JPEG data URL
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  createdAt: string;
}

export interface VisionChecklistItem {
  id: string;
  text: string;
  done: boolean;
  scheduleNote?: string;
}

export interface VisionCard {
  id: string;
  categoryId: string;
  sectionTitle: string;
  subtitle?: string;
  items: VisionChecklistItem[];
  updatedAt: string;
  sortOrder: number;
}

export interface StudyLog {
  id: string;
  date: string; // YYYY-MM-DD
  subject: 'Quantitative Aptitude' | 'Reasoning' | 'English' | 'General Studies' | 'Vocabulary' | 'Current Affairs' | 'Bharat Breakdown' | 'Mock Test';
  durationMinutes: number;
  chaptersCompleted: string;
  questionsPracticed: number;
  mockScore?: string;
  mistakes: string;
  createdAt: string;
}

export interface SoftwareItem {
  id: string;
  title: string;
  area: 'Java' | 'SQL' | 'DSA & Aptitude' | 'Core CS' | 'Resume' | 'Portfolio' | 'Project' | string;
  status: 'active' | 'planned' | 'completed';
  progressNote: string;
  link?: string;
  updatedAt: string;
}

export interface MonthlyReflection {
  monthKey: string; // YYYY-MM (primary key)
  wentWell: string;
  couldImprove: string;
  learned: string;
  favouriteMemory: string;
  nextMonthGoals: string;
  updatedAt: string;
}

export interface AppSettings {
  id: 'app';
  appVersion: string;
  dailyWaterGoalLitres: number;
  dailySoftwareTargetMinutes: number;
  consistencyRuleNoteSeen: boolean;
  customHobbyCategories: string[];
  activeTimer: ActiveTimerState | null;
  examMilestones?: ExamMilestone[];
  themeId?: string;
  customThemeBanners?: Record<string, string>;
  lastBackupAt?: string;
  updatedAt: string;
}

export interface ActiveTimerState {
  sessionKey: string;
  taskId: string;
  taskTitle: string;
  categoryId: string;
  date: string;
  startedAtMs: number | null; // null when paused
  accumulatedMs: number; // ms accumulated before current running segment
  isRunning: boolean;
}

export interface BackupPayload {
  appName: 'Dear 2027';
  backupVersion: 1;
  exportedAt: string;
  data: {
    categories: Category[];
    tasks: Task[];
    timeLogs: TimeLog[];
    templates: TaskTemplate[];
    dayMeta: DayMeta[];
    journals: JournalEntry[];
    moods: MoodRecord[];
    hobbyEntries: HobbyEntry[];
    photos: PhotoRecord[];
    visionCards: VisionCard[];
    studyLogs: StudyLog[];
    softwareItems: SoftwareItem[];
    monthlyReflections: MonthlyReflection[];
    settings: AppSettings[];
  };
}
