import { db } from '../db/database';
import type { BackupPayload } from '../types';
import { toLocalDateKey } from './dateUtils';

export async function buildBackupPayload(): Promise<BackupPayload> {
  const [
    categories,
    tasks,
    timeLogs,
    templates,
    dayMeta,
    journals,
    moods,
    hobbyEntries,
    photos,
    visionCards,
    studyLogs,
    softwareItems,
    monthlyReflections,
    settings,
  ] = await Promise.all([
    db.categories.toArray(),
    db.tasks.toArray(),
    db.timeLogs.toArray(),
    db.templates.toArray(),
    db.dayMeta.toArray(),
    db.journals.toArray(),
    db.moods.toArray(),
    db.hobbyEntries.toArray(),
    db.photos.toArray(),
    db.visionCards.toArray(),
    db.studyLogs.toArray(),
    db.softwareItems.toArray(),
    db.monthlyReflections.toArray(),
    db.settings.toArray(),
  ]);

  return {
    appName: 'Dear 2027',
    backupVersion: 1,
    exportedAt: new Date().toISOString(),
    data: {
      categories,
      tasks,
      timeLogs,
      templates,
      dayMeta,
      journals,
      moods,
      hobbyEntries,
      photos,
      visionCards,
      studyLogs,
      softwareItems,
      monthlyReflections,
      settings,
    },
  };
}

export async function exportFullBackup(): Promise<{ fileName: string; sizeBytes: number; counts: Record<string, number> }> {
  const payload = await buildBackupPayload();
  const json = JSON.stringify(payload);
  const blob = new Blob([json], { type: 'application/json' });
  const fileName = `dear-2027-backup-${toLocalDateKey(new Date())}.json`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  // Record last backup timestamp
  const existing = await db.settings.get('app');
  if (existing) {
    await db.settings.put({
      ...existing,
      lastBackupAt: payload.exportedAt,
      updatedAt: new Date().toISOString(),
    });
  }

  return {
    fileName,
    sizeBytes: blob.size,
    counts: {
      tasks: payload.data.tasks.length,
      timeLogs: payload.data.timeLogs.length,
      journals: payload.data.journals.length,
      hobbyEntries: payload.data.hobbyEntries.length,
      photos: payload.data.photos.length,
      templates: payload.data.templates.length,
    },
  };
}

export interface BackupValidationResult {
  valid: boolean;
  error?: string;
  payload?: BackupPayload;
  summary?: {
    exportedAt: string;
    backupVersion: number;
    tasks: number;
    timeLogs: number;
    journals: number;
    moods: number;
    hobbyEntries: number;
    photos: number;
    templates: number;
    studyLogs: number;
  };
}

export function validateBackupJson(rawText: string): BackupValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: false, error: 'This file is not valid JSON.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { valid: false, error: 'Backup structure is invalid.' };
  }

  const obj = parsed as Partial<BackupPayload>;
  if (obj.appName !== 'Dear 2027') {
    return { valid: false, error: 'This file is not a Dear 2027 backup.' };
  }

  if (obj.backupVersion !== 1) {
    return { valid: false, error: `Unsupported backup version: ${String(obj.backupVersion)}.` };
  }

  if (!obj.data || typeof obj.data !== 'object') {
    return { valid: false, error: 'Backup data section is missing.' };
  }

  const requiredArrays: Array<keyof BackupPayload['data']> = [
    'categories',
    'tasks',
    'timeLogs',
    'templates',
    'dayMeta',
    'journals',
    'moods',
    'hobbyEntries',
    'photos',
  ];

  for (const key of requiredArrays) {
    if (!Array.isArray(obj.data[key])) {
      return { valid: false, error: `Backup is missing valid "${key}" records.` };
    }
  }

  return {
    valid: true,
    payload: obj as BackupPayload,
    summary: {
      exportedAt: obj.exportedAt ?? 'Unknown',
      backupVersion: obj.backupVersion,
      tasks: obj.data.tasks.length,
      timeLogs: obj.data.timeLogs.length,
      journals: obj.data.journals.length,
      moods: obj.data.moods.length,
      hobbyEntries: obj.data.hobbyEntries.length,
      photos: obj.data.photos.length,
      templates: obj.data.templates.length,
      studyLogs: Array.isArray(obj.data.studyLogs) ? obj.data.studyLogs.length : 0,
    },
  };
}

export async function restoreFromBackup(payload: BackupPayload): Promise<void> {
  const d = payload.data;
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

      if (d.categories?.length) await db.categories.bulkPut(d.categories);
      if (d.tasks?.length) await db.tasks.bulkPut(d.tasks);
      if (d.timeLogs?.length) await db.timeLogs.bulkPut(d.timeLogs);
      if (d.templates?.length) await db.templates.bulkPut(d.templates);
      if (d.dayMeta?.length) await db.dayMeta.bulkPut(d.dayMeta);
      if (d.journals?.length) await db.journals.bulkPut(d.journals);
      if (d.moods?.length) await db.moods.bulkPut(d.moods);
      if (d.hobbyEntries?.length) await db.hobbyEntries.bulkPut(d.hobbyEntries);
      // Restore photos in chunks to handle large backups smoothly
      if (d.photos?.length) {
        const chunkSize = 25;
        for (let i = 0; i < d.photos.length; i += chunkSize) {
          await db.photos.bulkPut(d.photos.slice(i, i + chunkSize));
        }
      }
      if (d.visionCards?.length) await db.visionCards.bulkPut(d.visionCards);
      if (d.studyLogs?.length) await db.studyLogs.bulkPut(d.studyLogs);
      if (d.softwareItems?.length) await db.softwareItems.bulkPut(d.softwareItems);
      if (d.monthlyReflections?.length) await db.monthlyReflections.bulkPut(d.monthlyReflections);
      if (d.settings?.length) await db.settings.bulkPut(d.settings);
    },
  );
}
