import React from 'react';
import type { ThemeId } from '../../data/themes';

/**
 * 100% offline, ultra-lightweight atmospheric SVG backdrops for all 10 themes.
 * Kept softly tucked behind frosted-glass cards so text stays crisp and calm.
 */
export function ThemeBackdrop({ themeId }: { themeId: ThemeId }) {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {themeId === 'new_york' && (
        <>
          {/* Golden avenue ambient light */}
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#D9A026]/14 blur-3xl" />
          <div className="absolute bottom-0 inset-x-0 h-[42vh] opacity-[0.14]">
            <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
              {/* Manhattan Skyline Silhouette */}
              <path
                d="M0 420V310h36v-60h28v-40h18v40h22v60h34v-95h22v-35h10v-55h6v-30h4v30h6v55h10v35h22v95h28v-70h42v70h30v-120h26v-32h18v32h14v120h34v-85h24v85h22v-155h12v-48h8v-38h4v38h8v48h12v155h34v-95h38v95h24v-130h34v130h28v-78h38v78h22v-160h22v-50h10v-42h4v42h10v50h22v160h26v-105h36v105h26v-65h38v65h32v-125h28v125h36v-80h36v80h38v-110h30v110h42V420z"
                fill="#2B3A4A"
              />
              {/* Brooklyn Bridge Towers & Cables */}
              <g stroke="#2B3A4A" strokeWidth="2.5" fill="none">
                <path d="M210 420V145h42v275M220 215v-42a10 10 0 0122 0v42" fill="#2B3A4A" />
                <path d="M760 420V145h42v275M770 215v-42a10 10 0 0122 0v42" fill="#2B3A4A" />
                <path d="M0 305 Q105 225 210 155 Q506 320 760 155 Q980 265 1200 315" strokeWidth="3" />
                <path d="M252 160L420 350M252 160L350 350M252 160L510 350M760 160L580 350M760 160L650 350M760 160L490 350M210 160L70 350M210 160L135 350M802 160L950 350M802 160L1060 350" opacity="0.65" />
                <line x1="0" y1="350" x2="1200" y2="350" strokeWidth="5" />
              </g>
              {/* Warm taxi-gold city lights */}
              <g fill="#D9A026" opacity="0.75">
                <circle cx="115" cy="370" r="3" />
                <circle cx="185" cy="370" r="3" />
                <circle cx="315" cy="370" r="3" />
                <circle cx="445" cy="370" r="3" />
                <circle cx="575" cy="370" r="3" />
                <circle cx="705" cy="370" r="3" />
                <circle cx="885" cy="370" r="3" />
                <circle cx="1015" cy="370" r="3" />
              </g>
            </svg>
          </div>
        </>
      )}

      {themeId === 'autumn' && (
        <>
          <div className="absolute -top-20 right-0 w-96 h-96 rounded-full bg-[#E6A23C]/12 blur-3xl" />
          <svg viewBox="0 0 800 600" className="w-full h-full opacity-[0.14]" preserveAspectRatio="xMidYMid slice">
            <g fill="#C86D3B">
              <path d="M680 70c22-18 52-12 58 14-24 22-48 24-66 10 2-8 4-16 8-24z" />
              <path d="M120 140c18-16 44-10 48 12-20 18-40 20-54 8 2-6 4-14 6-20z" transform="rotate(-22 140 150)" />
              <path d="M710 380c18-14 42-8 46 12-18 16-36 18-50 6 2-6 2-12 4-18z" transform="rotate(30 730 390)" />
              <path d="M90 480c24-18 54-10 60 16-24 22-50 24-68 8 2-8 4-16 8-24z" transform="rotate(15 115 495)" />
            </g>
            <g fill="#E6A23C">
              <circle cx="620" cy="140" r="4" />
              <circle cx="200" cy="95" r="3" />
              <circle cx="690" cy="260" r="3.5" />
              <circle cx="150" cy="360" r="3" />
            </g>
          </svg>
        </>
      )}

      {themeId === 'christmas' && (
        <>
          <div className="absolute top-0 inset-x-0 h-44 bg-gradient-to-b from-[#2E5A44]/10 to-transparent" />
          <svg viewBox="0 0 1200 700" className="w-full h-full opacity-[0.18]" preserveAspectRatio="xMidYMid slice">
            {/* Soft hanging fairy lights along top */}
            <path d="M0 30 Q200 95 400 35 T800 40 T1200 25" stroke="#2E5A44" strokeWidth="2" fill="none" />
            <g fill="#C99A2E">
              <circle cx="120" cy="56" r="5" />
              <circle cx="260" cy="62" r="4" />
              <circle cx="520" cy="52" r="5" />
              <circle cx="690" cy="66" r="4" />
              <circle cx="940" cy="54" r="5" />
              <circle cx="1080" cy="48" r="4" />
            </g>
            {/* Delicate falling snow */}
            <g fill="#9E3232" opacity="0.35">
              <circle cx="150" cy="190" r="3" />
              <circle cx="380" cy="260" r="2.5" />
              <circle cx="840" cy="180" r="3" />
              <circle cx="1020" cy="310" r="2.5" />
              <circle cx="220" cy="520" r="3" />
              <circle cx="960" cy="540" r="3.5" />
            </g>
            {/* Subtle pine silhouette bottom corners */}
            <path d="M0 700L70 540l30 50 40-80 45 95 35-35 45 130H0z" fill="#2E5A44" opacity="0.55" />
            <path d="M1200 700l-75-155-35 50-40-90-45 100-35-30-45 125h275z" fill="#2E5A44" opacity="0.55" />
          </svg>
        </>
      )}

      {themeId === 'telugu' && (
        <>
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[36rem] h-48 rounded-full bg-[#E09F1F]/16 blur-3xl" />
          <svg viewBox="0 0 1200 700" className="w-full h-full opacity-[0.16]" preserveAspectRatio="xMidYMid slice">
            {/* Marigold toranam festoon across the top */}
            <g fill="#E09F1F">
              {Array.from({ length: 18 }).map((_, i) => (
                <circle key={i} cx={i * 72 + 24} cy={i % 2 === 0 ? 18 : 28} r={i % 2 === 0 ? 9 : 7} />
              ))}
            </g>
            <g fill="#2F7560">
              {Array.from({ length: 18 }).map((_, i) => (
                <path key={i} d={`M${i * 72 + 18} 34 Q${i * 72 + 24} 66 ${i * 72 + 30} 34z`} />
              ))}
            </g>
            {/* Soft Kolam / Lotus mandala watermark bottom-right */}
            <g transform="translate(1010 560)" stroke="#B8422B" strokeWidth="1.5" fill="none">
              <circle r="130" />
              <circle r="96" strokeDasharray="6 6" />
              <circle r="60" />
              {Array.from({ length: 12 }).map((_, i) => (
                <ellipse key={i} rx="22" ry="72" transform={`rotate(${i * 30})`} />
              ))}
            </g>
          </svg>
        </>
      )}

      {themeId === 'harry_potter' && (
        <>
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[#C99A2E]/16 blur-3xl" />
          <svg viewBox="0 0 1200 700" className="w-full h-full opacity-[0.16]" preserveAspectRatio="xMidYMid slice">
            {/* Arched gothic library window silhouette */}
            <path d="M900 700V220C900 100 1030 40 1030 40S1160 100 1160 220v480z" fill="none" stroke="#6E2626" strokeWidth="3" />
            <line x1="1030" y1="45" x2="1030" y2="700" stroke="#6E2626" strokeWidth="2" />
            <line x1="900" y1="300" x2="1160" y2="300" stroke="#6E2626" strokeWidth="2" />
            {/* Floating golden candlelight flecks */}
            <g fill="#C99A2E">
              <circle cx="190" cy="110" r="4" />
              <circle cx="310" cy="70" r="3" />
              <circle cx="520" cy="130" r="3.5" />
              <circle cx="710" cy="80" r="4" />
              <circle cx="820" cy="210" r="3" />
              <circle cx="140" cy="390" r="3" />
            </g>
            {/* Subtle star sparkles */}
            <g stroke="#6E2626" strokeWidth="1.5">
              <path d="M240 200l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#C99A2E" />
              <path d="M640 155l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#C99A2E" />
            </g>
          </svg>
        </>
      )}

      {themeId === 'stranger_things' && (
        <>
          {/* Crimson horizon neon glow */}
          <div className="absolute bottom-0 inset-x-0 h-[45vh] bg-gradient-to-t from-[#E0434B]/22 via-[#E8A838]/6 to-transparent" />
          <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-[#4EA39A]/12 blur-3xl" />
          {/* Subtle Hawkins pine treeline */}
          <div className="absolute bottom-0 inset-x-0 h-[28vh] opacity-35">
            <svg viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
              <path
                d="M0 220V145l25-45 15 35 20-60 22 65 18-30 22 45 25-80 28 85 18-45 22 50 25-55 24 65 20-75 28 80 22-45 24 55 22-65 26 70 20-40 24 50 25-70 26 75 22-50 28 60 22-85 26 80 20-40 28 55 22-60 28 65 24-50 26 60 22-75 28 80 24-45 26 55 22-60 28 65 25-45 28 60 24-70 28 75 26-45 30 55V220z"
                fill="#0D0B14"
              />
            </svg>
          </div>
          {/* Ultra-faint retro CRT scanline overlay */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, #FFFFFF 0px, #FFFFFF 1px, transparent 1px, transparent 4px)',
            }}
          />
        </>
      )}

      {themeId === 'halloween' && (
        <>
          <div className="absolute top-12 right-12 w-72 h-72 rounded-full bg-[#E87A2E]/16 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-[#B58AE0]/14 blur-3xl" />
          <svg viewBox="0 0 1200 700" className="w-full h-full opacity-[0.26]" preserveAspectRatio="xMidYMid slice">
            {/* Crescent moon */}
            <path
              d="M990 120a68 68 0 11-72 104 54 54 0 0072-104z"
              fill="#E87A2E"
              opacity="0.7"
            />
            {/* Tiny distant bats */}
            <g fill="#F4EDF7" opacity="0.45">
              <path d="M840 165c8-8 16-8 22 0 6-8 14-8 22 0-10-2-16 2-22 8-6-6-12-10-22-8z" />
              <path d="M910 215c6-6 12-6 16 0 4-6 10-6 16 0-7-1-12 2-16 6-4-4-9-7-16-6z" />
            </g>
            {/* Autumn twilight stars */}
            <g fill="#B58AE0" opacity="0.6">
              <circle cx="140" cy="110" r="2.5" />
              <circle cx="310" cy="190" r="2" />
              <circle cx="560" cy="80" r="2.5" />
              <circle cx="720" cy="150" r="2" />
              <circle cx="1100" cy="270" r="2.5" />
            </g>
          </svg>
        </>
      )}

      {themeId === 'comfort' && (
        <>
          <div className="absolute -top-24 -left-16 w-96 h-96 rounded-full bg-[#C28A82]/14 blur-3xl" />
          <div className="absolute bottom-0 right-0 w-[30rem] h-96 rounded-full bg-[#809E8C]/14 blur-3xl" />
          <svg viewBox="0 0 1200 700" className="w-full h-full opacity-[0.16]" preserveAspectRatio="xMidYMid slice">
            <g fill="#C28A82">
              <ellipse cx="180" cy="130" rx="110" ry="38" />
              <ellipse cx="1010" cy="220" rx="130" ry="42" />
              <ellipse cx="260" cy="560" rx="140" ry="45" />
            </g>
          </svg>
        </>
      )}

      {themeId === 'nostalgic' && (
        <>
          {/* Warm Kodak vintage film light leak */}
          <div className="absolute -top-20 -right-20 w-[28rem] h-[28rem] rounded-full bg-[#C9984F]/18 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-[28rem] h-[28rem] rounded-full bg-[#8B6248]/14 blur-3xl" />
          {/* Subtle vintage frame rule lines */}
          <div className="absolute inset-3 sm:inset-5 border border-[#8B6248]/10 rounded-3xl" />
        </>
      )}

      {themeId === 'royal_library' && (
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
