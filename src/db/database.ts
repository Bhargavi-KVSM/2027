import Dexie, { type Table } from 'dexie';
import type {
  AppSettings,
  Category,
  DayMeta,
  HobbyEntry,
  JournalEntry,
  MonthlyReflection,
  MoodRecord,
  PhotoRecord,
  SoftwareItem,
  StudyLog,
  Task,
  TaskTemplate,
  TimeLog,
  VisionCard,
} from '../types';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  DEFAULT_SOFTWARE_ITEMS,
  DEFAULT_TEMPLATES,
  DEFAULT_VISION_CARDS,
} from '../data/seeds';

export class Dear2027Database extends Dexie {
  categories!: Table<Category, string>;
  tasks!: Table<Task, string>;
  timeLogs!: Table<TimeLog, string>;
  templates!: Table<TaskTemplate, string>;
  dayMeta!: Table<DayMeta, string>;
  journals!: Table<JournalEntry, string>;
  moods!: Table<MoodRecord, string>;
  hobbyEntries!: Table<HobbyEntry, string>;
  photos!: Table<PhotoRecord, string>;
  visionCards!: Table<VisionCard, string>;
  studyLogs!: Table<StudyLog, string>;
  softwareItems!: Table<SoftwareItem, string>;
  monthlyReflections!: Table<MonthlyReflection, string>;
  settings!: Table<AppSettings, string>;

  constructor() {
    super('Dear2027DB');

    this.version(1).stores({
      categories: 'id, sortOrder',
      tasks: 'id, date, categoryId, completed, [date+categoryId], sourceTemplateId',
      timeLogs: 'id, taskId, date, categoryId, sessionKey, [date+categoryId]',
      templates: 'id, name',
      dayMeta: 'date, tag',
      journals: 'date',
      moods: 'date, mood',
      hobbyEntries: 'id, date, category, status',
      photos: 'id, hobbyEntryId, date, category',
      visionCards: 'id, categoryId, sortOrder',
      studyLogs: 'id, date, subject',
      softwareItems: 'id, area, status',
      monthlyReflections: 'monthKey',
      settings: 'id',
    });

    // Future schema migration hook ready
    this.version(2).stores({
      categories: 'id, sortOrder',
      tasks: 'id, date, categoryId, completed, [date+categoryId], sourceTemplateId',
      timeLogs: 'id, taskId, date, categoryId, sessionKey, [date+categoryId]',
      templates: 'id, name',
      dayMeta: 'date, tag',
      journals: 'date',
      moods: 'date, mood',
      hobbyEntries: 'id, date, category, status',
      photos: 'id, hobbyEntryId, date, category',
      visionCards: 'id, categoryId, sortOrder',
      studyLogs: 'id, date, subject',
      softwareItems: 'id, area, status',
      monthlyReflections: 'monthKey',
      settings: 'id',
    });
  }
}

export const db = new Dear2027Database();

let initPromise: Promise<void> | null = null;

export async function initializeDatabase(): Promise<void> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    await db.open();

    const catCount = await db.categories.count();
    if (catCount === 0) {
      await db.categories.bulkPut(DEFAULT_CATEGORIES);
    }

    const templateCount = await db.templates.count();
    if (templateCount === 0) {
      await db.templates.bulkPut(DEFAULT_TEMPLATES);
    }

    const visionCount = await db.visionCards.count();
    if (visionCount === 0) {
      await db.visionCards.bulkPut(DEFAULT_VISION_CARDS);
    }

    const softwareCount = await db.softwareItems.count();
    if (softwareCount === 0) {
      await db.softwareItems.bulkPut(DEFAULT_SOFTWARE_ITEMS);
    }

    const existingSettings = await db.settings.get('app');
    if (!existingSettings) {
      await db.settings.put(DEFAULT_SETTINGS);
    }
  })();

  return initPromise;
}

export async function resetDatabaseWithDefaults(): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.categories,
      db.tasks,
      db.timeLogs,
      db.templates,
      db.dayMeta,
      db.journals,
      db.moods,
      db.hobbyEntries,
      db.photos,
      db.visionCards,
      db.studyLogs,
      db.softwareItems,
      db.monthlyReflections,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.categories.clear(),
        db.tasks.clear(),
        db.timeLogs.clear(),
        db.templates.clear(),
        db.dayMeta.clear(),
        db.journals.clear(),
        db.moods.clear(),
        db.hobbyEntries.clear(),
        db.photos.clear(),
        db.visionCards.clear(),
        db.studyLogs.clear(),
        db.softwareItems.clear(),
        db.monthlyReflections.clear(),
        db.settings.clear(),
      ]);

      await db.categories.bulkPut(DEFAULT_CATEGORIES);
      await db.templates.bulkPut(DEFAULT_TEMPLATES);
      await db.visionCards.bulkPut(DEFAULT_VISION_CARDS);
      await db.softwareItems.bulkPut(DEFAULT_SOFTWARE_ITEMS);
      await db.settings.put({
        ...DEFAULT_SETTINGS,
        updatedAt: new Date().toISOString(),
      });
    },
  );
}
