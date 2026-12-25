import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatShortDate } from '../../utils/dateUtils';

export interface LightboxPhoto {
  id: string;
  dataUrl: string;
  title?: string;
  category?: string;
  date?: string;
}

interface PhotoLightboxProps {
  photos: LightboxPhoto[];
  index: number | null;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

export function PhotoLightbox({
  photos,
  index,
  onChangeIndex,
  onClose,
}: PhotoLightboxProps) {
  const isOpen = index !== null && photos[index] !== undefined;
  const current = isOpen ? photos[index] : null;
  const hasMultiple = photos.length > 1;

  useEffect(() => {
    if (!isOpen || index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && hasMultiple) {
        onChangeIndex((index + 1) % photos.length);
      }
      if (e.key === 'ArrowLeft' && hasMultiple) {
        onChangeIndex((index - 1 + photos.length) % photos.length);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, index, hasMultiple, photos.length, onChangeIndex, onClose]);

  if (!isOpen || !current || index === null) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      className="fixed inset-0 z-[120] bg-[#1F1818]/92 backdrop-blur-sm flex flex-col items-center justify-center p-4 animate-fade-in-up"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Top Bar */}
      <div className="absolute top-0 inset-x-0 flex items-center justify-between px-4 pt-safe pb-3 text-[#FAF6F0]">
        <div className="min-w-0">
          {(current.title || current.category) && (
            <p className="font-serif text-sm sm:text-base font-medium truncate">
              {current.title || current.category}
            </p>
          )}
          <p className="text-[11px] text-[#FAF6F0]/75">
            {current.date ? `${formatShortDate(current.date)}` : ''}
            {current.date && hasMultiple ? ' • ' : ''}
            {hasMultiple ? `${index + 1} / ${photos.length}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2.5 rounded-full bg-[#FAF6F0]/12 hover:bg-[#FAF6F0]/25 text-[#FAF6F0] transition shrink-0"
          aria-label="Close photo viewer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Image */}
      <div className="relative flex items-center justify-center w-full max-w-4xl max-h-[82dvh] my-auto">
        {hasMultiple && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((index - 1 + photos.length) % photos.length);
            }}
            className="absolute left-1 sm:left-3 z-10 p-2.5 rounded-full bg-[#3B2F2F]/75 hover:bg-[#3B2F2F] text-[#FAF6F0] transition"
            aria-label="Previous photo"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <img
          src={current.dataUrl}
          alt={current.title || current.category || 'Saved memory'}
          className="max-w-full max-h-[82dvh] object-contain rounded-2xl shadow-warm-lg select-none"
          onClick={(e) => e.stopPropagation()}
        />

        {hasMultiple && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((index + 1) % photos.length);
            }}
            className="absolute right-1 sm:right-3 z-10 p-2.5 rounded-full bg-[#3B2F2F]/75 hover:bg-[#3B2F2F] text-[#FAF6F0] transition"
            aria-label="Next photo"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>,
    document.body,
  );
}
