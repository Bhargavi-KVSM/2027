import React from 'react';
import { getThemeById, type ThemeId } from '../../data/themes';

/**
 * Full-bleed atmospheric painted scene backdrop behind frosted-glass cards.
 * Supports built-in offline artwork in public/themes/ plus user-uploaded custom banners.
 */
export function ThemeBackdrop({
  themeId,
  customBannerUrl,
}: {
  themeId: ThemeId;
  customBannerUrl?: string;
}) {
  const theme = getThemeById(themeId);
  const imageSrc = customBannerUrl || theme.bannerImage;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {imageSrc && (
        <>
          <img
            src={imageSrc}
            alt=""
            className={`w-full h-full object-cover object-center transition-opacity duration-500 ${
              theme.isDark ? 'opacity-[0.82]' : 'opacity-[0.78]'
            }`}
          />
          <div
            className="absolute inset-0"
            style={{
              background: theme.isDark
                ? 'linear-gradient(to bottom, rgba(14,12,20,0.34) 0%, rgba(14,12,20,0.48) 50%, rgba(14,12,20,0.68) 100%)'
                : 'linear-gradient(to bottom, rgba(255,250,242,0.16) 0%, rgba(255,250,242,0.28) 55%, rgba(255,250,242,0.46) 100%)',
            }}
          />
        </>
      )}

      {!imageSrc && themeId === 'nostalgic' && (
        <>
          {/* Warm Kodak vintage film light leak */}
          <div className="absolute -top-20 -right-20 w-[28rem] h-[28rem] rounded-full bg-[#C9984F]/18 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-[28rem] h-[28rem] rounded-full bg-[#8B6248]/14 blur-3xl" />
          {/* Subtle vintage frame rule lines */}
          <div className="absolute inset-3 sm:inset-5 border border-[#8B6248]/10 rounded-3xl" />
        </>
      )}

      {!imageSrc && themeId === 'royal_library' && (
        <>
          {/* Warm brass reading-lamp glow */}
          <div className="absolute -top-16 right-16 w-[28rem] h-[28rem] rounded-full bg-[#C9A24B]/16 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-[26rem] h-[26rem] rounded-full bg-[#7D3232]/14 blur-3xl" />
          {/* Grand arched bookshelf pillars watermark */}
          <svg viewBox="0 0 1200 700" className="w-full h-full opacity-[0.18]" preserveAspectRatio="xMidYMid slice">
            <g stroke="#C9A24B" strokeWidth="1.5" fill="none">
              <path d="M90 700V160a140 140 0 01280 0v540" />
              <path d="M460 700V160a140 140 0 01280 0v540" />
              <path d="M830 700V160a140 140 0 01280 0v540" />
              {/* Subtle shelf lines */}
              <line x1="90" y1="300" x2="370" y2="300" />
              <line x1="90" y1="420" x2="370" y2="420" />
              <line x1="90" y1="540" x2="370" y2="540" />
              <line x1="830" y1="300" x2="1110" y2="300" />
              <line x1="830" y1="420" x2="1110" y2="420" />
              <line x1="830" y1="540" x2="1110" y2="540" />
            </g>
            <g fill="#C9A24B" opacity="0.5">
              <circle cx="230" cy="70" r="3" />
              <circle cx="600" cy="70" r="3" />
              <circle cx="970" cy="70" r="3" />
            </g>
          </svg>
        </>
      )}
    </div>
  );
}
