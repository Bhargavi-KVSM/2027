import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Camera, Images, Trash2, Calendar, Search, Star, BookOpen, X } from 'lucide-react';
import { db } from '../../db/database';
import type { HobbyEntry, PhotoRecord } from '../../types';
import { DEFAULT_HOBBY_CATEGORIES } from '../../data/seeds';
import { formatShortDate, getMonthKey, getSupportedMonths } from '../../utils/dateUtils';
import { Modal } from '../ui/Modal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { HobbyEntryModal } from '../today/HobbyEntryModal';
import { PhotoLightbox } from '../ui/PhotoLightbox';
import { useToast } from '../ui/Toast';

export function GalleryView({
  selectedDate,
  onOpenDate,
}: {
  selectedDate: string;
  onOpenDate: (date: string) => void;
}) {
  const { showToast } = useToast();
  const entries = useLiveQuery(() => db.hobbyEntries.reverse().toArray(), []) ?? [];
  const photos = useLiveQuery(() => db.photos.toArray(), []) ?? [];
  const journals = useLiveQuery(() => db.journals.toArray(), []) ?? [];
  const settings = useLiveQuery(() => db.settings.get('app'), []);

  const hobbyCategories = settings?.customHobbyCategories?.length
    ? settings.customHobbyCategories
    : DEFAULT_HOBBY_CATEGORIES;

  const months = useMemo(() => getSupportedMonths(), []);
  const [viewMode, setViewMode] = useState<'memories' | 'journals'>('memories');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [viewingEntry, setViewingEntry] = useState<HobbyEntry | null>(null);
  const [newMemoryOpen, setNewMemoryOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<HobbyEntry | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const photosByEntry = useMemo(() => {
    const map = new Map<string, PhotoRecord[]>();
    for (const p of photos) {
      const list = map.get(p.hobbyEntryId) ?? [];
      list.push(p);
      map.set(p.hobbyEntryId, list);
    }
    return map;
  }, [photos]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      if (categoryFilter !== 'all' && e.category !== categoryFilter) return false;
      if (monthFilter !== 'all' && getMonthKey(e.date) !== monthFilter) return false;
      if (favoritesOnly && !e.isFavorite) return false;
      if (normalizedQuery) {
        const hay = `${e.title} ${e.notes} ${e.category} ${e.date}`.toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [entries, categoryFilter, monthFilter, favoritesOnly, normalizedQuery]);

  const filteredJournals = useMemo(() => {
    return journals
      .filter((j) => {
        if (!j.content.trim()) return false;
        if (monthFilter !== 'all' && getMonthKey(j.date) !== monthFilter) return false;
        if (normalizedQuery) {
          const hay = `${j.content} ${j.promptUsed ?? ''} ${j.date}`.toLowerCase();
          if (!hay.includes(normalizedQuery)) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [journals, monthFilter, normalizedQuery]);

  const toggleFavorite = async (entry: HobbyEntry, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const nextFav = !entry.isFavorite;
    const updated: HobbyEntry = {
      ...entry,
      isFavorite: nextFav,
      updatedAt: new Date().toISOString(),
    };
    await db.hobbyEntries.put(updated);
    if (viewingEntry?.id === entry.id) {
      setViewingEntry(updated);
    }
    showToast(nextFav ? 'Pinned to favourites.' : 'Removed from favourites.', 'info');
  };

  const handleSaveNew = async (
    entry: HobbyEntry,
    newPhotos: PhotoRecord[],
    removedIds: string[],
  ) => {
    await db.transaction('rw', [db.hobbyEntries, db.photos], async () => {
      await db.hobbyEntries.put(entry);
      if (newPhotos.length) await db.photos.bulkPut(newPhotos);
      if (removedIds.length) await db.photos.bulkDelete(removedIds);
    });
    showToast('Memory added to your scrapbook.');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await db.transaction('rw', [db.hobbyEntries, db.photos], async () => {
      await db.photos.where('hobbyEntryId').equals(deleteTarget.id).delete();
      await db.hobbyEntries.delete(deleteTarget.id);
    });
    setViewingEntry(null);
    setDeleteTarget(null);
    showToast('Memory deleted.', 'info');
  };

  return (
    <div className="space-y-5 animate-fade-in-up">
      <section className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3B2F2F]">
            Memory Gallery
          </h1>
          <p className="text-xs sm:text-sm text-[#6E5D5D] mt-1">
            {entries.length} entries • {photos.length} offline photographs saved.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNewMemoryOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-medium bg-[#E6A23C] text-[#3B2F2F] hover:bg-[#D4922A] transition shadow-warm"
        >
          <Camera className="w-4 h-4" /> New Memory
        </button>
      </section>

      {/* Search & Mode Toggle */}
      <section className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6E5D5D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search memories, notes, movies, or journals..."
            className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F] placeholder:text-[#6E5D5D]/70 focus:outline-none focus:ring-2 focus:ring-[#C86D3B]/35"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#6E5D5D] hover:bg-[#FAF6F0]"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#F3ECE1] p-0.5 border border-[#E8DEC8]">
            <button
              type="button"
              onClick={() => setViewMode('memories')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                viewMode === 'memories'
                  ? 'bg-[#3B2F2F] text-[#FAF6F0]'
                  : 'text-[#6E5D5D] hover:text-[#3B2F2F]'
              }`}
            >
              <Images className="w-3.5 h-3.5" /> Memories
            </button>
            <button
              type="button"
              onClick={() => setViewMode('journals')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                viewMode === 'journals'
                  ? 'bg-[#3B2F2F] text-[#FAF6F0]'
                  : 'text-[#6E5D5D] hover:text-[#3B2F2F]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Journals ({filteredJournals.length})
            </button>
          </div>

          {viewMode === 'memories' && (
            <>
              <button
                type="button"
                onClick={() => setFavoritesOnly((v) => !v)}
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium border transition ${
                  favoritesOnly
                    ? 'bg-[#FBF2E0] text-[#B57B1C] border-[#E6A23C]/60'
                    : 'bg-[#F3ECE1] text-[#6E5D5D] border-[#E8DEC8]'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-[#E6A23C] text-[#E6A23C]' : ''}`} />
                Favourites
              </button>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs font-medium text-[#3B2F2F]"
              >
                <option value="all">All Categories</option>
                {hobbyCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </>
          )}

          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs font-medium text-[#3B2F2F]"
          >
            <option value="all">All Months</option>
            {months.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Content Grid */}
      {viewMode === 'journals' ? (
        filteredJournals.length === 0 ? (
          <div className="py-14 px-6 text-center rounded-3xl bg-[#F3ECE1]/60 border border-dashed border-[#E8DEC8]">
            <BookOpen className="w-10 h-10 text-[#C86D3B]/60 mx-auto mb-3" />
            <p className="font-serif text-lg text-[#3B2F2F]">No matching journal entries</p>
            <p className="text-xs text-[#6E5D5D] mt-1">
              Write daily thoughts on the Today tab and search them anytime here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredJournals.map((j) => (
              <button
                key={j.date}
                type="button"
                onClick={() => onOpenDate(j.date)}
                className="w-full text-left rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] p-4 shadow-warm hover:border-[#C86D3B]/45 transition space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#C86D3B]">
                    {formatShortDate(j.date)}
                  </span>
                  <span className="text-[11px] text-[#6E5D5D]">Open Day →</span>
                </div>
                {j.promptUsed && (
                  <p className="font-serif italic text-[11px] text-[#6E5D5D]">{j.promptUsed}</p>
                )}
                <p className="text-sm text-[#3B2F2F] leading-relaxed line-clamp-3 whitespace-pre-wrap">
                  {j.content}
                </p>
              </button>
            ))}
          </div>
        )
      ) : filteredEntries.length === 0 ? (
        <div className="py-14 px-6 text-center rounded-3xl bg-[#F3ECE1]/60 border border-dashed border-[#E8DEC8]">
          <Images className="w-10 h-10 text-[#E6A23C]/70 mx-auto mb-3" />
          <p className="font-serif text-lg text-[#3B2F2F]">Your scrapbook is waiting</p>
          <p className="text-xs text-[#6E5D5D] mt-1 max-w-xs mx-auto">
            Capture cozy meals, movies, books, and quiet moments. Photos are compressed and stored
            right on your device.
          </p>
          <button
            type="button"
            onClick={() => setNewMemoryOpen(true)}
            className="mt-4 px-4 py-2 rounded-xl text-xs font-medium bg-[#C86D3B] text-[#FAF6F0]"
          >
            Add First Memory
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          {filteredEntries.map((entry) => {
            const entryPhotos = photosByEntry.get(entry.id) ?? [];
            const cover = entryPhotos[0];
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => setViewingEntry(entry)}
                className="text-left rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] overflow-hidden shadow-warm hover:shadow-warm-md transition-all group flex flex-col"
              >
                <div className="aspect-square bg-[#F3ECE1] relative overflow-hidden">
                  {cover ? (
                    <img
                      src={cover.dataUrl}
                      alt={entry.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                      <span className="font-serif italic text-xs text-[#6E5D5D] line-clamp-4">
                        {entry.notes || 'A quiet note saved in your journal.'}
                      </span>
                    </div>
                  )}
                  {entryPhotos.length > 1 && (
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#3B2F2F]/75 text-[#FAF6F0] text-[10px] font-medium">
                      {entryPhotos.length} photos
                    </span>
                  )}
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(ev) => toggleFavorite(entry, ev)}
                    onKeyDown={(ev) => {
                      if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        ev.stopPropagation();
                        toggleFavorite(entry);
                      }
                    }}
                    className={`absolute top-2 left-2 p-1.5 rounded-full backdrop-blur-sm transition ${
                      entry.isFavorite
                        ? 'bg-[#FBF2E0]/95 text-[#E6A23C] shadow-warm'
                        : 'bg-[#3B2F2F]/45 text-[#FAF6F0] hover:bg-[#3B2F2F]/70'
                    }`}
                    aria-label={entry.isFavorite ? 'Remove favourite' : 'Star as favourite'}
                  >
                    <Star className={`w-3.5 h-3.5 ${entry.isFavorite ? 'fill-[#E6A23C]' : ''}`} />
                  </span>
                </div>
                <div className="p-3 space-y-1">
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#FBF2E0] text-[#B57B1C]">
                    {entry.category}
                  </span>
                  <h3 className="font-serif text-sm font-semibold text-[#3B2F2F] line-clamp-1">
                    {entry.title}
                  </h3>
                  <p className="text-[10px] text-[#6E5D5D]">{formatShortDate(entry.date)}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        open={Boolean(viewingEntry)}
        onClose={() => {
          setLightboxIndex(null);
          setViewingEntry(null);
        }}
        title={viewingEntry?.title ?? ''}
        subtitle={
          viewingEntry
            ? `${viewingEntry.category} • ${formatShortDate(viewingEntry.date)} • ${
                viewingEntry.status === 'doing' ? 'What I’m Doing' : 'What I’ve Done'
              }`
            : ''
        }
        maxWidthClass="max-w-xl"
      >
        {viewingEntry && (
          <div className="space-y-4">
            {(photosByEntry.get(viewingEntry.id) ?? []).map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="block w-full rounded-2xl overflow-hidden border border-[#E8DEC8] cursor-zoom-in"
                aria-label="Open full-screen photo"
              >
                <img
                  src={p.dataUrl}
                  alt={viewingEntry.title}
                  className="w-full object-cover max-h-96 hover:scale-[1.01] transition"
                />
              </button>
            ))}
            {viewingEntry.notes && (
              <p className="text-sm text-[#3B2F2F] leading-relaxed whitespace-pre-wrap bg-[#F3ECE1]/60 p-4 rounded-2xl border border-[#E8DEC8]">
                {viewingEntry.notes}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleFavorite(viewingEntry)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
                    viewingEntry.isFavorite
                      ? 'bg-[#FBF2E0] text-[#B57B1C] border-[#E6A23C]/60'
                      : 'bg-[#F3ECE1] text-[#3B2F2F] border-[#E8DEC8]'
                  }`}
                >
                  <Star
                    className={`w-3.5 h-3.5 ${
                      viewingEntry.isFavorite ? 'fill-[#E6A23C] text-[#E6A23C]' : ''
                    }`}
                  />
                  {viewingEntry.isFavorite ? 'Favourited' : 'Favourite'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const d = viewingEntry.date;
                    setViewingEntry(null);
                    onOpenDate(d);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#F3ECE1] text-[#3B2F2F] hover:bg-[#E8DEC8] transition"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#C86D3B]" /> Open Day
                </button>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(viewingEntry)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#A64032] hover:bg-[#A64032]/10 transition"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        )}
      </Modal>

      <HobbyEntryModal
        open={newMemoryOpen}
        onClose={() => setNewMemoryOpen(false)}
        date={selectedDate}
        hobbyCategories={hobbyCategories}
        editingEntry={null}
        existingPhotos={[]}
        onSave={handleSaveNew}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Memory"
        message={`Delete "${deleteTarget?.title ?? ''}" and all attached photographs?`}
        confirmLabel="Delete"
        danger
      />

      <PhotoLightbox
        photos={
          viewingEntry
            ? (photosByEntry.get(viewingEntry.id) ?? []).map((p) => ({
                id: p.id,
                dataUrl: p.dataUrl,
                title: viewingEntry.title,
                category: viewingEntry.category,
                date: viewingEntry.date,
              }))
            : []
        }
        index={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </div>
  );
}
