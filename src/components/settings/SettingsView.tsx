import React, { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Download,
  Upload,
  Smartphone,
  Database,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  HardDrive,
  Palette,
  ImagePlus,
  RotateCcw,
} from 'lucide-react';
import { db, resetDatabaseWithDefaults } from '../../db/database';
import { APP_VERSION } from '../../data/seeds';
import { APP_THEMES, applyThemeToDocument, getThemeById } from '../../data/themes';
import {
  exportFullBackup,
  restoreFromBackup,
  validateBackupJson,
  type BackupValidationResult,
} from '../../utils/backup';
import { compressImageFile, formatBytes } from '../../utils/imageUtils';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { useToast } from '../ui/Toast';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function SettingsView() {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const customBannerInputRef = useRef<HTMLInputElement>(null);

  const settings = useLiveQuery(() => db.settings.get('app'), []);
  const counts = useLiveQuery(async () => {
    const [tasks, timeLogs, journals, moods, hobbies, photos, studyLogs, templates] =
      await Promise.all([
        db.tasks.count(),
        db.timeLogs.count(),
        db.journals.count(),
        db.moods.count(),
        db.hobbyEntries.count(),
        db.photos.count(),
        db.studyLogs.count(),
        db.templates.count(),
      ]);
    const allPhotos = await db.photos.toArray();
    const photoBytes = allPhotos.reduce((s, p) => s + (p.sizeBytes || 0), 0);
    return { tasks, timeLogs, journals, moods, hobbies, photos, studyLogs, templates, photoBytes };
  }, []);

  const [storageEstimate, setStorageEstimate] = useState<{ usage?: number; quota?: number }>({});
  const [isPersisted, setIsPersisted] = useState<boolean | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<BackupValidationResult | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearConfirmText, setClearConfirmText] = useState('');

  useEffect(() => {
    if (navigator.storage && navigator.storage.estimate) {
      navigator.storage
        .estimate()
        .then((est) => setStorageEstimate({ usage: est.usage, quota: est.quota }))
        .catch(() => {});
    }
    if (navigator.storage && typeof navigator.storage.persisted === 'function') {
      navigator.storage
        .persisted()
        .then((persisted) => setIsPersisted(persisted))
        .catch(() => {});
    }

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setIsInstalled(true);
      showToast('Dear 2027 installed! Enjoy it from your home screen.');
    }
    setInstallPrompt(null);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const result = await exportFullBackup();
      showToast(
        `Exported ${result.fileName} (${formatBytes(result.sizeBytes)})`,
        'success',
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to export backup.',
        'error',
      );
    } finally {
      setExporting(false);
    }
  };

  const handleImportFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const validation = validateBackupJson(text);
      if (!validation.valid) {
        showToast(validation.error ?? 'Invalid backup file.', 'error');
        return;
      }
      setPendingRestore(validation);
    } catch {
      showToast('Could not read the selected file.', 'error');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestore?.payload) return;
    setImporting(true);
    try {
      await restoreFromBackup(pendingRestore.payload);
      showToast('Backup restored successfully! All data and photos are back.');
      setPendingRestore(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to restore backup.',
        'error',
      );
    } finally {
      setImporting(false);
    }
  };

  const handleClearAllData = async () => {
    if (clearConfirmText.trim().toUpperCase() !== 'DELETE') {
      showToast('Please type DELETE to confirm.', 'error');
      return;
    }
    await resetDatabaseWithDefaults();
    setConfirmClearOpen(false);
    setClearConfirmText('');
    showToast('All data cleared. Default templates & vision restored.', 'info');
  };

  const currentTheme = getThemeById(settings?.themeId);

  const handleSelectTheme = async (themeId: string) => {
    const chosen = applyThemeToDocument(themeId);
    const existing = await db.settings.get('app');
    if (existing) {
      await db.settings.put({
        ...existing,
        themeId: chosen.id,
        updatedAt: new Date().toISOString(),
      });
    }
    showToast(`${chosen.emoji} Switched to ${chosen.name} theme`);
  };

  const handleUploadCustomBanner = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 1400, 0.8);
      const existing = await db.settings.get('app');
      if (!existing) return;
      await db.settings.put({
        ...existing,
        customThemeBanners: {
          ...(existing.customThemeBanners ?? {}),
          [currentTheme.id]: compressed.dataUrl,
        },
        updatedAt: new Date().toISOString(),
      });
      showToast(`Custom background set for ${currentTheme.name}!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not set background.', 'error');
    } finally {
      if (customBannerInputRef.current) customBannerInputRef.current.value = '';
    }
  };

  const handleResetCustomBanner = async () => {
    const existing = await db.settings.get('app');
    if (!existing?.customThemeBanners?.[currentTheme.id]) return;
    const next = { ...existing.customThemeBanners };
    delete next[currentTheme.id];
    await db.settings.put({
      ...existing,
      customThemeBanners: next,
      updatedAt: new Date().toISOString(),
    });
    showToast(`Restored built-in ${currentTheme.name} artwork.`, 'info');
  };

  return (
    <div className="space-y-5 animate-fade-in-up">
      <section>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3B2F2F]">
          Settings & Backup
        </h1>
        <p className="text-xs sm:text-sm text-[#6E5D5D] mt-1">
          Everything in Dear 2027 lives privately on your device inside IndexedDB.
        </p>
      </section>

      {/* App Theme Picker */}
      <section className="rounded-3xl bg-[#F3ECE1] border border-[#E8DEC8] p-5 shadow-warm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FAECE3] text-[#C86D3B] flex items-center justify-center shrink-0">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#3B2F2F]">App Theme</h2>
              <p className="text-xs text-[#6E5D5D]">
                {currentTheme.emoji} {currentTheme.name} — {currentTheme.tagline}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {APP_THEMES.map((theme) => {
            const active = currentTheme.id === theme.id;
            const previewImg = settings?.customThemeBanners?.[theme.id] || theme.bannerImage;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => handleSelectTheme(theme.id)}
                className={`rounded-2xl border overflow-hidden text-left transition-all flex flex-col ${
                  active
                    ? 'border-[#C86D3B] bg-[#FAF6F0] ring-2 ring-[#C86D3B]/35 shadow-warm'
                    : 'border-[#E8DEC8] bg-[#FAF6F0]/70 hover:bg-[#FAF6F0]'
                }`}
              >
                <div className="relative h-16 w-full bg-[#E8DEC8] overflow-hidden">
                  {previewImg ? (
                    <img
                      src={previewImg}
                      alt={theme.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-full h-full"
                      style={{
                        background: `linear-gradient(135deg, ${theme.swatches[0]} 0%, ${theme.swatches[2]} 65%, ${theme.swatches[3]} 100%)`,
                      }}
                    />
                  )}
                  {active && (
                    <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#C86D3B] ring-2 ring-white" />
                  )}
                </div>
                <div className="p-2.5 flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#3B2F2F] truncate">
                    {theme.emoji} {theme.name}
                  </span>
                  <div className="flex items-center gap-1">
                    {theme.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="w-3.5 h-3.5 rounded-full border border-black/10"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Wallpaper Upload */}
        <div className="pt-2 border-t border-[#E8DEC8] flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-[#6E5D5D]">
            Want your own photo for <strong>{currentTheme.name}</strong>?
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={customBannerInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleUploadCustomBanner}
            />
            <button
              type="button"
              onClick={() => customBannerInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#FAF6F0] border border-[#E8DEC8] text-[#3B2F2F] hover:bg-[#E8DEC8]/70 transition"
            >
              <ImagePlus className="w-3.5 h-3.5 text-[#C86D3B]" /> Custom Background
            </button>
            {settings?.customThemeBanners?.[currentTheme.id] && (
              <button
                type="button"
                onClick={handleResetCustomBanner}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium text-[#6E5D5D] hover:bg-[#FAF6F0]"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Data Backup & Restore */}
      <section className="rounded-3xl bg-[#F3ECE1] border border-[#E8DEC8] p-5 shadow-warm space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#FAECE3] text-[#C86D3B] flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#3B2F2F]">Data Backup</h2>
            <p className="text-xs text-[#6E5D5D]">
              Export everything—including tasks, journals, moods, study logs, and all photographs.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            disabled={exporting}
            onClick={handleExport}
            className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#C86D3B] text-[#FAF6F0] font-medium text-sm hover:bg-[#A9572B] transition shadow-warm disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {exporting ? 'Preparing Backup...' : 'Export Full Backup (JSON)'}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImportFileSelect}
          />
          <button
            type="button"
            disabled={importing}
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#FAF6F0] text-[#3B2F2F] border border-[#E8DEC8] font-medium text-sm hover:bg-[#E8DEC8]/70 transition disabled:opacity-50"
          >
            <Upload className="w-4 h-4 text-[#6F8F72]" />
            Import Backup (JSON)
          </button>
        </div>

        <p className="text-[11px] text-[#6E5D5D] bg-[#FBF2E0] px-3 py-2 rounded-xl border border-[#E6A23C]/35 leading-relaxed">
          <strong>Safety note:</strong> Updates install automatically — never uninstall the app or
          clear Chrome site data without exporting a JSON backup first.
        </p>

        {settings?.lastBackupAt ? (
          <p className="text-xs text-[#6F8F72] inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Last backup exported: {new Date(settings.lastBackupAt).toLocaleString()}
          </p>
        ) : (
          <p className="text-xs text-[#B57B1C] bg-[#FBF2E0] px-3 py-2 rounded-xl border border-[#E6A23C]/35">
            Tip: Export a JSON backup every 2–4 weeks to keep your 2027 logs and photos safe.
          </p>
        )}

        {/* Daily Hydration Goal */}
        <div className="pt-3 border-t border-[#E8DEC8] flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#3B2F2F]">Daily Hydration Goal</p>
            <p className="text-[11px] text-[#6E5D5D]">Recommended: 2.5 – 3.0 litres</p>
          </div>
          <div className="flex items-center gap-1.5">
            {[2.5, 2.75, 3.0].map((val) => {
              const active = (settings?.dailyWaterGoalLitres ?? 2.75) === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={async () => {
                    const existing = await db.settings.get('app');
                    if (!existing) return;
                    await db.settings.put({
                      ...existing,
                      dailyWaterGoalLitres: val,
                      updatedAt: new Date().toISOString(),
                    });
                    showToast(`Daily hydration goal set to ${val}L.`);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                    active
                      ? 'bg-[#6F8F72] text-[#FAF6F0] border-[#6F8F72]'
                      : 'bg-[#FAF6F0] text-[#3B2F2F] border-[#E8DEC8]'
                  }`}
                >
                  {val}L
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Install PWA */}
      <section className="rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] p-5 shadow-warm space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#EBF2EC] text-[#6F8F72] flex items-center justify-center">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#3B2F2F]">
              Install Dear 2027
            </h2>
            <p className="text-xs text-[#6E5D5D]">
              Works completely offline after the first load.
            </p>
          </div>
        </div>

        {isInstalled ? (
          <p className="text-xs font-medium text-[#6F8F72] bg-[#EBF2EC] px-3.5 py-2.5 rounded-xl">
            ✓ Dear 2027 is installed on this device.
          </p>
        ) : installPrompt ? (
          <button
            type="button"
            onClick={handleInstallClick}
            className="px-4 py-2.5 rounded-xl text-sm font-medium bg-[#6F8F72] text-[#FAF6F0] hover:bg-[#567359] transition"
          >
            Install App Now
          </button>
        ) : (
          <div className="text-xs text-[#6E5D5D] space-y-1.5 bg-[#F3ECE1]/60 p-3.5 rounded-2xl border border-[#E8DEC8] leading-relaxed">
            <p>
              <strong className="text-[#3B2F2F]">Android (Chrome):</strong> Tap the three-dot menu
              (⋮) and choose <em>Install app</em> or <em>Add to Home screen</em>.
            </p>
            <p>
              <strong className="text-[#3B2F2F]">iPhone / iPad (Safari):</strong> Tap the Share
              button and choose <em>Add to Home Screen</em>.
            </p>
          </div>
        )}
      </section>

      {/* Storage Overview */}
      <section className="rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] p-5 shadow-warm space-y-3">
        <div className="flex items-center gap-2.5">
          <HardDrive className="w-5 h-5 text-[#C86D3B]" />
          <h2 className="font-serif text-lg font-semibold text-[#3B2F2F]">Storage Information</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="p-3 rounded-2xl bg-[#F3ECE1]">
            <p className="text-[#6E5D5D]">Tasks</p>
            <p className="font-semibold text-base text-[#3B2F2F]">{counts?.tasks ?? 0}</p>
          </div>
          <div className="p-3 rounded-2xl bg-[#F3ECE1]">
            <p className="text-[#6E5D5D]">Time Logs</p>
            <p className="font-semibold text-base text-[#3B2F2F]">{counts?.timeLogs ?? 0}</p>
          </div>
          <div className="p-3 rounded-2xl bg-[#F3ECE1]">
            <p className="text-[#6E5D5D]">Journals & Moods</p>
            <p className="font-semibold text-base text-[#3B2F2F]">
              {(counts?.journals ?? 0) + (counts?.moods ?? 0)}
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-[#F3ECE1]">
            <p className="text-[#6E5D5D]">Photos</p>
            <p className="font-semibold text-base text-[#3B2F2F]">
              {counts?.photos ?? 0} ({formatBytes(counts?.photoBytes ?? 0)})
            </p>
          </div>
        </div>
        {storageEstimate.usage !== undefined && (
          <p className="text-xs text-[#6E5D5D]">
            Estimated browser storage used: <strong>{formatBytes(storageEstimate.usage)}</strong>
            {storageEstimate.quota ? ` of ${formatBytes(storageEstimate.quota)}` : ''}.
          </p>
        )}
        {isPersisted !== null && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className={isPersisted ? 'text-[#6F8F72] font-medium' : 'text-[#B57B1C]'}>
              {isPersisted
                ? '✓ Storage protection active (persistent IndexedDB)'
                : 'Storage protection is not locked yet on this browser.'}
            </span>
            {!isPersisted && (
              <button
                type="button"
                onClick={async () => {
                  if (!navigator.storage?.persist) return;
                  const granted = await navigator.storage.persist();
                  setIsPersisted(granted);
                  showToast(
                    granted
                      ? 'Persistent storage protection enabled!'
                      : 'Browser kept default storage policy — export backups regularly.',
                    granted ? 'success' : 'info',
                  );
                }}
                className="px-3 py-1 rounded-lg bg-[#6F8F72] text-[#FAF6F0] font-medium"
              >
                Enable Protection
              </button>
            )}
          </div>
        )}
        <p className="text-[11px] text-[#6E5D5D]/80">
          App version: <strong>{APP_VERSION}</strong> • Database: IndexedDB (Dear2027DB)
        </p>
      </section>

      {/* Danger Zone */}
      <section className="rounded-3xl bg-[#FAF6F0] border border-[#A64032]/30 p-5 space-y-3">
        <div className="flex items-center gap-2 text-[#A64032]">
          <AlertTriangle className="w-4 h-4" />
          <h2 className="font-serif text-lg font-semibold">Clear All Data</h2>
        </div>
        <p className="text-xs text-[#6E5D5D] leading-relaxed">
          Permanently removes all tasks, journals, moods, study logs, memories, and photos from this
          device. Export a JSON backup first if you want to keep anything.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={clearConfirmText}
            onChange={(e) => setClearConfirmText(e.target.value)}
            placeholder="Type DELETE to unlock"
            className="px-3.5 py-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F] w-44"
          />
          <button
            type="button"
            disabled={clearConfirmText.trim().toUpperCase() !== 'DELETE'}
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-[#A64032] text-[#FAF6F0] hover:bg-[#8E3327] transition disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear All Data
          </button>
        </div>
      </section>

      {/* Confirm Restore */}
      <ConfirmDialog
        open={Boolean(pendingRestore)}
        onClose={() => setPendingRestore(null)}
        onConfirm={handleConfirmRestore}
        title="Restore Full Backup?"
        busy={importing}
        confirmLabel="Replace & Restore"
        message={
          pendingRestore?.summary
            ? `Importing this backup will REPLACE all current data on this device with the saved records:\n\n• Tasks: ${pendingRestore.summary.tasks}\n• Time logs: ${pendingRestore.summary.timeLogs}\n• Journals: ${pendingRestore.summary.journals}\n• Moods: ${pendingRestore.summary.moods}\n• Hobby entries: ${pendingRestore.summary.hobbyEntries}\n• Photographs: ${pendingRestore.summary.photos}\n• Study logs: ${pendingRestore.summary.studyLogs}\n• Exported: ${new Date(pendingRestore.summary.exportedAt).toLocaleString()}`
            : ''
        }
      />

      {/* Confirm Clear */}
      <ConfirmDialog
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={handleClearAllData}
        title="Reset Dear 2027?"
        message="This will permanently erase all your saved records and photos and restore the default templates and 2027 Vision cards. This cannot be undone."
        confirmLabel="Yes, Erase Everything"
        danger
      />
    </div>
  );
}
