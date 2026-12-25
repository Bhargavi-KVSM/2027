import React, { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, Trash2, Loader2 } from 'lucide-react';
import type { HobbyEntry, PhotoRecord } from '../../types';
import { Modal } from '../ui/Modal';
import { PhotoLightbox } from '../ui/PhotoLightbox';
import { compressImageFile, formatBytes } from '../../utils/imageUtils';
import { generateId } from '../../utils/dateUtils';
import { useToast } from '../ui/Toast';

interface HobbyEntryModalProps {
  open: boolean;
  onClose: () => void;
  date: string;
  hobbyCategories: string[];
  editingEntry: HobbyEntry | null;
  existingPhotos: PhotoRecord[];
  onSave: (entry: HobbyEntry, newPhotos: PhotoRecord[], removedPhotoIds: string[]) => Promise<void>;
}

export function HobbyEntryModal({
  open,
  onClose,
  date,
  hobbyCategories,
  editingEntry,
  existingPhotos,
  onSave,
}: HobbyEntryModalProps) {
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(hobbyCategories[0] ?? 'Everyday Moments');
  const [status, setStatus] = useState<'doing' | 'done'>('done');
  const [notes, setNotes] = useState('');
  const [keptPhotos, setKeptPhotos] = useState<PhotoRecord[]>([]);
  const [newPhotos, setNewPhotos] = useState<PhotoRecord[]>([]);
  const [removedPhotoIds, setRemovedPhotoIds] = useState<string[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const wasOpenRef = useRef(false);
  const lastEntryIdRef = useRef<string | null>(null);

  useEffect(() => {
    const currentEntryId = editingEntry?.id ?? null;
    const justOpened = open && !wasOpenRef.current;
    const entryChanged = open && currentEntryId !== lastEntryIdRef.current;
    wasOpenRef.current = open;

    if (!open) {
      lastEntryIdRef.current = null;
      return;
    }

    if (!justOpened && !entryChanged) {
      return;
    }

    lastEntryIdRef.current = currentEntryId;

    if (editingEntry) {
      setTitle(editingEntry.title);
      setCategory(editingEntry.category);
      setStatus(editingEntry.status);
      setNotes(editingEntry.notes);
      setKeptPhotos(existingPhotos);
    } else {
      setTitle('');
      setCategory(hobbyCategories[0] ?? 'Everyday Moments');
      setStatus('done');
      setNotes('');
      setKeptPhotos([]);
    }
    setNewPhotos([]);
    setRemovedPhotoIds([]);
    setError('');
    setLightboxIndex(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingEntry?.id]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setCompressing(true);
    setError('');
    try {
      const entryId = editingEntry?.id ?? 'pending';
      const added: PhotoRecord[] = [];
      for (const file of Array.from(files)) {
        const compressed = await compressImageFile(file);
        added.push({
          id: generateId('photo'),
          hobbyEntryId: entryId,
          date: editingEntry?.date ?? date,
          category,
          dataUrl: compressed.dataUrl,
          mimeType: compressed.mimeType,
          sizeBytes: compressed.sizeBytes,
          width: compressed.width,
          height: compressed.height,
          createdAt: new Date().toISOString(),
        });
      }
      setNewPhotos((prev) => [...prev, ...added]);
      showToast(
        `Added ${added.length} compressed photo${added.length > 1 ? 's' : ''}`,
        'info',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process photograph.');
    } finally {
      setCompressing(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please give this memory or hobby entry a title.');
      return;
    }

    setSaving(true);
    try {
      const now = new Date().toISOString();
      const entryId = editingEntry?.id ?? generateId('hobby');
      const normalizedNewPhotos = newPhotos.map((p) => ({
        ...p,
        hobbyEntryId: entryId,
        category,
      }));
      const photoIds = [
        ...keptPhotos.map((p) => p.id),
        ...normalizedNewPhotos.map((p) => p.id),
      ];
      const entry: HobbyEntry = {
        id: entryId,
        date: editingEntry?.date ?? date,
        title: trimmed,
        category,
        status,
        notes: notes.trim(),
        photoIds,
        createdAt: editingEntry?.createdAt ?? now,
        updatedAt: now,
      };
      await onSave(entry, normalizedNewPhotos, removedPhotoIds);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save entry.');
    } finally {
      setSaving(false);
    }
  };

  const allPreviewPhotos = [...keptPhotos, ...newPhotos];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingEntry ? 'Edit Hobby & Memory' : 'New Hobby & Memory'}
      subtitle="Save a joyful moment with notes and compressed offline photos."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#6E5D5D] mb-1.5">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Sunday masala chai & autumn movie"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F] focus:outline-none focus:ring-2 focus:ring-[#E6A23C]/50"
            autoFocus
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#6E5D5D] mb-1.5">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F]"
            >
              {hobbyCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6E5D5D] mb-1.5">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'doing' | 'done')}
              className="w-full px-3 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F]"
            >
              <option value="doing">What I’m Doing</option>
              <option value="done">What I’ve Done</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E5D5D] mb-1.5">
            Personal Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Write down a thought, a recipe tweak, a movie rating, or how it felt..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F] focus:outline-none focus:ring-2 focus:ring-[#E6A23C]/50 resize-none"
          />
        </div>

        {/* Photo upload & camera capture */}
        <div>
          <label className="block text-xs font-medium text-[#6E5D5D] mb-2">
            Photographs (auto-compressed for offline storage)
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <button
              type="button"
              disabled={compressing}
              onClick={() => galleryInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#F3ECE1] border border-[#E8DEC8] text-[#3B2F2F] hover:bg-[#E8DEC8] transition disabled:opacity-50"
            >
              <ImagePlus className="w-4 h-4 text-[#C86D3B]" /> Upload from Gallery
            </button>
            <button
              type="button"
              disabled={compressing}
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#F3ECE1] border border-[#E8DEC8] text-[#3B2F2F] hover:bg-[#E8DEC8] transition disabled:opacity-50"
            >
              <Camera className="w-4 h-4 text-[#6F8F72]" /> Take Photo
            </button>
            {compressing && (
              <span className="inline-flex items-center gap-1 text-xs text-[#6E5D5D] py-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Compressing...
              </span>
            )}
          </div>

          {allPreviewPhotos.length > 0 && (
            <div className="grid grid-cols-3 gap-2.5 mt-3">
              {allPreviewPhotos.map((photo, idx) => {
                const isExisting = keptPhotos.some((k) => k.id === photo.id);
                return (
                  <div
                    key={photo.id}
                    className="relative group rounded-xl overflow-hidden border border-[#E8DEC8] aspect-square bg-[#F3ECE1]"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className="w-full h-full block cursor-zoom-in"
                      aria-label="Preview photo full screen"
                    >
                      <img
                        src={photo.dataUrl}
                        alt="Hobby memory"
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <span className="pointer-events-none absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-[#3B2F2F]/70 text-[9px] text-[#FAF6F0]">
                      {formatBytes(photo.sizeBytes)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (isExisting) {
                          setKeptPhotos((prev) => prev.filter((p) => p.id !== photo.id));
                          setRemovedPhotoIds((prev) => [...prev, photo.id]);
                        } else {
                          setNewPhotos((prev) => prev.filter((p) => p.id !== photo.id));
                        }
                      }}
                      className="absolute top-1 right-1 p-1.5 rounded-full bg-[#3B2F2F]/75 text-[#FAF6F0] hover:bg-[#A64032] transition"
                      aria-label="Remove photo"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {error && (
          <p className="text-xs text-[#A64032] bg-[#A64032]/10 px-3 py-2 rounded-xl">{error}</p>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-medium bg-[#F3ECE1] text-[#3B2F2F]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || compressing}
            className="px-5 py-2.5 rounded-xl text-sm font-medium bg-[#C86D3B] text-[#FAF6F0] hover:bg-[#A9572B] transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : editingEntry ? 'Save Changes' : 'Save Memory'}
          </button>
        </div>
      </form>
      <PhotoLightbox
        photos={allPreviewPhotos.map((p) => ({
          id: p.id,
          dataUrl: p.dataUrl,
          title: title || 'Preview',
          category,
          date: editingEntry?.date ?? date,
        }))}
        index={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </Modal>
  );
}
