import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-lg',
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#3B2F2F]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[88dvh] flex flex-col bg-[#FAF6F0] rounded-t-3xl sm:rounded-3xl shadow-warm-lg border border-[#E8DEC8] animate-fade-in-up`}
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3 border-b border-[#E8DEC8]/80 shrink-0">
          <div className="min-w-0">
            <h2 className="font-serif text-xl font-semibold text-[#3B2F2F] leading-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#6E5D5D] mt-0.5 leading-snug">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-[#6E5D5D] hover:text-[#3B2F2F] hover:bg-[#F3ECE1] transition shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4 pb-8 sm:pb-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
