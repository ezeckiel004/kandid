/* Illustrations en trait pour les tuiles du tableau de bord.
   Palette Kandid : encre, marine, royal, lime, blanc. */

const INK = "#0B0F14";
const NAVY = "#0B1A5C";
const ROYAL = "#2F5BFF";
const LIME = "#D4F53C";
const WHITE = "#FFFFFF";
const SOFT = "#EEF2FF";
const PAPER = "#F1F3F7";

export function ArtOrganized() {
  return (
    <svg className="kb-art" viewBox="0 0 180 112" fill="none" aria-hidden="true">
      <g transform="rotate(-8 60 60)">
        <rect x="26" y="26" width="52" height="66" rx="9" fill={ROYAL} stroke={INK} strokeWidth="2.4" />
        <path d="M36 44h28M36 54h20M36 64h24" stroke={WHITE} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="36" cy="78" r="4" fill={LIME} stroke={INK} strokeWidth="2" />
      </g>
      <g transform="rotate(3 104 54)">
        <rect x="66" y="16" width="70" height="76" rx="10" fill={WHITE} stroke={INK} strokeWidth="2.4" />
        <path d="M66 34h70" stroke={INK} strokeWidth="2.4" />
        <rect x="78" y="8" width="7" height="16" rx="3.5" fill={LIME} stroke={INK} strokeWidth="2.2" />
        <rect x="94" y="8" width="7" height="16" rx="3.5" fill={LIME} stroke={INK} strokeWidth="2.2" />
        <rect x="110" y="8" width="7" height="16" rx="3.5" fill={LIME} stroke={INK} strokeWidth="2.2" />
        <rect x="77" y="44" width="15" height="15" rx="4" fill={LIME} stroke={INK} strokeWidth="2.2" />
        <path d="M81 51.5l3 3 5-6" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="98" y="44" width="15" height="15" rx="4" fill={PAPER} stroke={INK} strokeWidth="2.2" />
        <rect x="119" y="44" width="10" height="15" rx="4" fill={PAPER} stroke={INK} strokeWidth="2.2" />
        <path d="M78 70h28M78 79h18" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <rect x="112" y="66" width="15" height="15" rx="4" fill={NAVY} stroke={INK} strokeWidth="2.2" />
      </g>
      <g transform="rotate(9 146 78)">
        <rect x="128" y="64" width="40" height="32" rx="8" fill={LIME} stroke={INK} strokeWidth="2.4" />
        <path d="M136 75h22M136 84h14" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <path
        d="M34 12l2.4 5.6 5.6 2.4-5.6 2.4L34 28l-2.4-5.6L26 20l5.6-2.4z"
        fill={LIME}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="152" cy="30" r="4.5" fill={NAVY} stroke={INK} strokeWidth="2.2" />
    </svg>
  );
}

export function ArtRelances() {
  return (
    <svg className="kb-art" viewBox="0 0 180 112" fill="none" aria-hidden="true">
      <g transform="rotate(-10 60 62)">
        <rect x="20" y="34" width="56" height="64" rx="9" fill={WHITE} stroke={INK} strokeWidth="2.4" />
        <path d="M30 50h34M30 60h24M30 70h30" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <rect x="30" y="80" width="22" height="8" rx="4" fill={ROYAL} stroke={INK} strokeWidth="2.2" />
      </g>
      <g transform="rotate(9 118 58)">
        <rect x="90" y="22" width="58" height="66" rx="9" fill={SOFT} stroke={INK} strokeWidth="2.4" />
        <rect x="100" y="36" width="26" height="14" rx="5" fill={WHITE} stroke={INK} strokeWidth="2.2" />
        <rect x="112" y="54" width="26" height="14" rx="5" fill={ROYAL} stroke={INK} strokeWidth="2.2" />
        <path d="M100 78h30" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <circle cx="84" cy="60" r="23" fill={LIME} stroke={INK} strokeWidth="2.6" />
      <path
        d="M84 47c-6.5 0-10 4.6-10 10.5 0 4.2-1.6 6.6-3.4 8.2h26.8c-1.8-1.6-3.4-4-3.4-8.2C94 51.6 90.5 47 84 47z"
        fill={WHITE}
        stroke={INK}
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path d="M80.4 69.5a3.8 3.8 0 0 0 7.2 0" stroke={INK} strokeWidth="2.3" strokeLinecap="round" />
      <path d="M84 43v4" stroke={INK} strokeWidth="2.3" strokeLinecap="round" />
      <path
        d="M44 16l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2z"
        fill={LIME}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="152" cy="16" r="4" fill={ROYAL} stroke={INK} strokeWidth="2.2" />
    </svg>
  );
}

export function ArtAssistant() {
  return (
    <svg className="kb-art" viewBox="0 0 180 112" fill="none" aria-hidden="true">
      <g transform="rotate(-6 52 66)">
        <rect x="20" y="50" width="58" height="38" rx="12" fill={ROYAL} stroke={INK} strokeWidth="2.4" />
        <path d="M34 88l-4 10 14-8" fill={ROYAL} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M32 62h34M32 72h22" stroke={WHITE} strokeWidth="2.6" strokeLinecap="round" />
      </g>
      <g transform="rotate(4 108 52)">
        <rect x="72" y="14" width="66" height="78" rx="10" fill={WHITE} stroke={INK} strokeWidth="2.4" />
        <rect x="84" y="26" width="30" height="10" rx="5" fill={LIME} stroke={INK} strokeWidth="2.2" />
        <path d="M84 48h42M84 58h34M84 68h38M84 78h24" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <path
        d="M156 28l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"
        fill={LIME}
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M44 24l2.4 5.6 5.6 2.4-5.6 2.4L44 40l-2.4-5.6L36 32l5.6-2.4z"
        fill={NAVY}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="152" cy="84" r="5" fill={ROYAL} stroke={INK} strokeWidth="2.2" />
    </svg>
  );
}

export function ArtPremium() {
  return (
    <svg viewBox="0 0 200 120" fill="none" aria-hidden="true">
      <circle cx="100" cy="60" r="48" fill="rgba(255,255,255,0.14)" />
      <g transform="rotate(-5 100 58)">
        <rect x="66" y="20" width="70" height="78" rx="10" fill={WHITE} stroke={INK} strokeWidth="2.6" />
        <rect x="78" y="32" width="28" height="9" rx="4.5" fill={LIME} stroke={INK} strokeWidth="2.2" />
        <path d="M78 52h44M78 62h36M78 72h40M78 82h22" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      </g>
      <g transform="rotate(6 48 76)">
        <rect x="20" y="62" width="44" height="30" rx="10" fill={LIME} stroke={INK} strokeWidth="2.4" />
        <path d="M30 72h24M30 81h15" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <path
        d="M160 20l3.4 7.8 7.8 3.4-7.8 3.4-3.4 7.8-3.4-7.8-7.8-3.4 7.8-3.4z"
        fill={LIME}
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M164 76l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4z"
        fill={WHITE}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="38" cy="34" r="6" fill={WHITE} stroke={INK} strokeWidth="2.2" />
    </svg>
  );
}
