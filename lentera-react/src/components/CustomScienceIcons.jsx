import { motion } from 'framer-motion';

/* ═══════════════════════════════════════════════════
   CustomScienceIcons — Ikon SVG vektor kustom
   berlapis, bergradien, dan beranimasi (framer-motion)
   untuk halaman Praktik / Game LentERA
   ═══════════════════════════════════════════════════ */

/* ────────────── HELPER ────────────── */
const UID = (() => { let c = 0; return (p = 'sci') => `${p}${c++}`; })();

/* ══════════════════════════════════════
   OBJECT ICONS (Draggable Benda)
   ══════════════════════════════════════ */

/* ── 1. Es Batu ── */
export function IceCubeIcon({ size = 64 }) {
  const g1 = UID('icg');
  const g2 = UID('icg');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id={g1} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={g2} x1="10" y1="0" x2="50" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      {/* Back face */}
      <polygon points="32,8 54,20 54,44 32,56 10,44 10,20" fill={`url(#${g1})`} opacity="0.85" />
      {/* Top face */}
      <polygon points="32,8 54,20 32,30 10,20" fill={`url(#${g2})`} opacity="0.9" />
      {/* Left face */}
      <polygon points="10,20 32,30 32,56 10,44" fill="#0ea5e9" opacity="0.5" />
      {/* Right face */}
      <polygon points="54,20 32,30 32,56 54,44" fill="#0284c7" opacity="0.4" />
      {/* Highlight shine */}
      <motion.line x1="18" y1="17" x2="28" y2="12" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"
        animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.line x1="20" y1="22" x2="26" y2="19" stroke="white" strokeWidth="1" strokeLinecap="round" opacity="0.4"
        animate={{ opacity: [0.2, 0.6, 0.2] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }} />
      {/* Water drops */}
      <motion.ellipse cx="22" cy="54" rx="2" ry="2.5" fill="#38bdf8" opacity="0.7"
        animate={{ y: [0, 6, 6], opacity: [0.7, 0.4, 0], scaleY: [1, 1.4, 0.5] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeIn', delay: 0.3 }} />
      <motion.ellipse cx="40" cy="52" rx="1.5" ry="2" fill="#7dd3fc" opacity="0.5"
        animate={{ y: [0, 8, 8], opacity: [0.5, 0.3, 0], scaleY: [1, 1.3, 0.4] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeIn', delay: 1 }} />
    </svg>
  );
}

/* ── 2. Segelas Jus ── */
export function JuiceGlassIcon({ size = 64 }) {
  const gBody = UID('jg');
  const gLiq = UID('jl');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id={gBody} x1="20" y1="10" x2="44" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id={gLiq} x1="22" y1="24" x2="42" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      {/* Glass body */}
      <path d="M20 12 L18 52 Q18 56 22 56 L42 56 Q46 56 46 52 L44 12 Z" fill={`url(#${gBody})`} stroke="#94a3b8" strokeWidth="1" opacity="0.8" />
      {/* Liquid fill */}
      <path d="M19.5 28 L18.5 52 Q18.5 55.5 22 55.5 L42 55.5 Q45.5 55.5 45.5 52 L44.5 28 Z" fill={`url(#${gLiq})`} opacity="0.85" />
      {/* Wavy surface */}
      <motion.path d="M19.5 28 Q25 25 32 28 Q39 31 44.5 28" stroke="#fdba74" strokeWidth="1.5" fill="none" opacity="0.6"
        animate={{ d: ['M19.5 28 Q25 25 32 28 Q39 31 44.5 28', 'M19.5 28 Q25 31 32 28 Q39 25 44.5 28', 'M19.5 28 Q25 25 32 28 Q39 31 44.5 28'] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} />
      {/* Bubbles */}
      <motion.circle cx="28" cy="42" r="1.5" fill="white" opacity="0.4"
        animate={{ y: [0, -12, -12], opacity: [0.4, 0.2, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: 0 }} />
      <motion.circle cx="35" cy="46" r="1" fill="white" opacity="0.3"
        animate={{ y: [0, -14, -14], opacity: [0.3, 0.15, 0] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut', delay: 0.8 }} />
      <motion.circle cx="38" cy="40" r="1.2" fill="white" opacity="0.35"
        animate={{ y: [0, -10, -10], opacity: [0.35, 0.1, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut', delay: 1.5 }} />
      {/* Glass rim highlight */}
      <line x1="22" y1="12" x2="42" y2="12" stroke="white" strokeWidth="1" opacity="0.4" />
    </svg>
  );
}

/* ── 3. Baju Basah ── */
export function WetShirtIcon({ size = 64 }) {
  const gShirt = UID('ws');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id={gShirt} x1="16" y1="10" x2="48" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      {/* T-shirt shape */}
      <path d="M20 14 L12 22 L18 26 L18 52 Q18 54 20 54 L44 54 Q46 54 46 52 L46 26 L52 22 L44 14 L38 18 Q34 22 26 18 Z"
        fill={`url(#${gShirt})`} opacity="0.85" />
      {/* Collar */}
      <path d="M26 18 Q32 24 38 18" stroke="#60a5fa" strokeWidth="1.5" fill="none" opacity="0.6" />
      {/* Water sheen */}
      <motion.path d="M22 30 Q28 28 34 30 Q40 32 44 30" stroke="white" strokeWidth="0.8" fill="none" opacity="0.3"
        animate={{ opacity: [0.15, 0.4, 0.15] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.path d="M22 40 Q30 38 38 40 Q44 42 44 40" stroke="white" strokeWidth="0.6" fill="none" opacity="0.25"
        animate={{ opacity: [0.1, 0.35, 0.1] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }} />
      {/* Water drops */}
      <motion.ellipse cx="26" cy="54" rx="1.5" ry="2" fill="#60a5fa" opacity="0.6"
        animate={{ y: [0, 7, 7], opacity: [0.6, 0.2, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeIn', delay: 0 }} />
      <motion.ellipse cx="38" cy="53" rx="1.2" ry="1.8" fill="#93c5fd" opacity="0.5"
        animate={{ y: [0, 8, 8], opacity: [0.5, 0.15, 0] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeIn', delay: 1.2 }} />
      <motion.ellipse cx="32" cy="55" rx="1" ry="1.5" fill="#bfdbfe" opacity="0.4"
        animate={{ y: [0, 6, 6], opacity: [0.4, 0.1, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeIn', delay: 0.6 }} />
    </svg>
  );
}

/* ── 4. Gelas Es Teh / Embun ── */
export function IcedDrinkIcon({ size = 64 }) {
  const gGlass = UID('id');
  const gTea = UID('it');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id={gGlass} x1="18" y1="8" x2="46" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={gTea} x1="20" y1="22" x2="44" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#92400e" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
      </defs>
      {/* Glass */}
      <path d="M20 10 L18 50 Q18 56 24 56 L40 56 Q46 56 46 50 L44 10 Z" fill={`url(#${gGlass})`} stroke="#94a3b8" strokeWidth="0.8" opacity="0.7" />
      {/* Tea liquid */}
      <path d="M19.5 24 L18.5 50 Q18.5 55 24 55 L40 55 Q45.5 55 45.5 50 L44.5 24 Z" fill={`url(#${gTea})`} opacity="0.8" />
      {/* Ice cubes inside */}
      <rect x="24" y="26" width="7" height="6" rx="1" fill="#bae6fd" opacity="0.5" />
      <rect x="34" y="30" width="6" height="5" rx="1" fill="#e0f2fe" opacity="0.4" />
      {/* Straw */}
      <line x1="36" y1="4" x2="34" y2="30" stroke="#f87171" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
      {/* Condensation drops on outside */}
      <motion.circle cx="17" cy="32" r="1.2" fill="#7dd3fc" opacity="0.6"
        animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.circle cx="16.5" cy="40" r="1" fill="#bae6fd" opacity="0.5"
        animate={{ opacity: [0.2, 0.6, 0.2], y: [0, 1, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }} />
      <motion.circle cx="47" cy="36" r="1.1" fill="#7dd3fc" opacity="0.5"
        animate={{ opacity: [0.25, 0.65, 0.25] }} transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} />
      <motion.circle cx="47.5" cy="44" r="0.9" fill="#bae6fd" opacity="0.4"
        animate={{ opacity: [0.2, 0.55, 0.2], y: [0, 1.5, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }} />
    </svg>
  );
}

/* ── 5. Kapur Barus / Kamper ── */
export function CamphorIcon({ size = 64 }) {
  const gCrystal = UID('cp');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <defs>
        <radialGradient id={gCrystal} cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="60%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </radialGradient>
      </defs>
      {/* Main crystal */}
      <polygon points="32,16 44,24 44,40 32,48 20,40 20,24" fill={`url(#${gCrystal})`} opacity="0.9" />
      {/* Facets */}
      <polygon points="32,16 44,24 32,30 20,24" fill="white" opacity="0.3" />
      <polygon points="20,24 32,30 32,48 20,40" fill="#94a3b8" opacity="0.15" />
      {/* Sparkle */}
      <motion.circle cx="28" cy="22" r="1.5" fill="white" opacity="0.7"
        animate={{ opacity: [0.3, 0.9, 0.3], scale: [0.8, 1.2, 0.8] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.circle cx="38" cy="28" r="1" fill="white" opacity="0.5"
        animate={{ opacity: [0.2, 0.7, 0.2], scale: [0.7, 1.1, 0.7] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }} />
      {/* Sublimation vapor waves */}
      <motion.path d="M24 14 Q28 10 32 14" stroke="#cbd5e1" strokeWidth="1" fill="none" opacity="0.4"
        animate={{ y: [0, -8, -8], opacity: [0.4, 0.15, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeOut' }} />
      <motion.path d="M30 12 Q34 8 38 12" stroke="#e2e8f0" strokeWidth="0.8" fill="none" opacity="0.3"
        animate={{ y: [0, -10, -10], opacity: [0.3, 0.1, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'easeOut', delay: 0.8 }} />
      <motion.path d="M28 10 Q32 6 36 10" stroke="#f1f5f9" strokeWidth="0.7" fill="none" opacity="0.25"
        animate={{ y: [0, -12, -12], opacity: [0.25, 0.05, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeOut', delay: 1.6 }} />
      {/* Small crystal pieces */}
      <polygon points="16,42 22,38 20,46" fill="#e2e8f0" opacity="0.5" />
      <polygon points="42,44 48,40 46,48" fill="#cbd5e1" opacity="0.4" />
    </svg>
  );
}

/* ── 6. Uap Air ── */
export function WaterVaporIcon({ size = 64 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Cloud-like gas clusters */}
      <motion.g animate={{ y: [0, -3, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
        <circle cx="26" cy="34" r="10" fill="#94a3b8" opacity="0.2" />
        <circle cx="38" cy="32" r="11" fill="#64748b" opacity="0.18" />
        <circle cx="32" cy="28" r="9" fill="#cbd5e1" opacity="0.22" />
      </motion.g>
      {/* Rising vapor lines */}
      <motion.path d="M22 44 Q26 38 22 32" stroke="#94a3b8" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.35"
        animate={{ y: [0, -6, -6], opacity: [0.35, 0.1, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeOut' }} />
      <motion.path d="M32 48 Q36 40 32 34" stroke="#64748b" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.3"
        animate={{ y: [0, -8, -8], opacity: [0.3, 0.08, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'easeOut', delay: 0.6 }} />
      <motion.path d="M42 46 Q46 40 42 34" stroke="#94a3b8" strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.25"
        animate={{ y: [0, -7, -7], opacity: [0.25, 0.05, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeOut', delay: 1.2 }} />
      {/* Tiny gas dots */}
      {[{x:20,y:30,d:0},{x:30,y:26,d:0.4},{x:40,y:28,d:0.9},{x:26,y:36,d:1.3},{x:36,y:34,d:1.8}].map((p,i) => (
        <motion.circle key={i} cx={p.x} cy={p.y} r="2" fill="#94a3b8" opacity="0.25"
          animate={{ x: [(Math.random()-0.5)*6, (Math.random()-0.5)*6], y: [(Math.random()-0.5)*6, (Math.random()-0.5)*6] }}
          transition={{ duration: 2+i*0.3, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut', delay: p.d }} />
      ))}
    </svg>
  );
}


/* ══════════════════════════════════════
   ZONE ICONS (Drop Zone Lingkungan)
   ══════════════════════════════════════ */

/* ── Fire / Kompor ── */
export function FireZoneIcon({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <defs>
        <linearGradient id="fz_outer" x1="28" y1="48" x2="28" y2="8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="fz_mid" x1="28" y1="46" x2="28" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#fb923c" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id="fz_core" x1="28" y1="44" x2="28" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      {/* Outer flame */}
      <motion.path d="M28 8 Q38 18 40 28 Q42 38 36 46 Q32 50 28 48 Q24 50 20 46 Q14 38 16 28 Q18 18 28 8Z"
        fill="url(#fz_outer)" opacity="0.8"
        animate={{ scaleY: [1, 1.06, 0.97, 1], skewX: [0, 2, -2, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '28px 48px' }} />
      {/* Mid flame */}
      <motion.path d="M28 14 Q35 22 36 30 Q37 38 33 44 Q30 47 28 45 Q26 47 23 44 Q19 38 20 30 Q21 22 28 14Z"
        fill="url(#fz_mid)" opacity="0.85"
        animate={{ scaleY: [1, 1.08, 0.95, 1], skewX: [0, -1.5, 1.5, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
        style={{ transformOrigin: '28px 46px' }} />
      {/* Core flame */}
      <motion.path d="M28 22 Q32 28 32 34 Q32 40 30 43 Q29 44 28 43 Q27 44 26 43 Q24 40 24 34 Q24 28 28 22Z"
        fill="url(#fz_core)" opacity="0.9"
        animate={{ scaleY: [1, 1.1, 0.93, 1], scaleX: [1, 0.95, 1.05, 1] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.1 }}
        style={{ transformOrigin: '28px 44px' }} />
      {/* Sparks */}
      <motion.circle cx="20" cy="20" r="1.5" fill="#fde047" opacity="0.7"
        animate={{ y: [0, -14, -14], x: [-2, -6, -6], opacity: [0.7, 0.2, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: 0 }} />
      <motion.circle cx="36" cy="18" r="1" fill="#fb923c" opacity="0.5"
        animate={{ y: [0, -12, -12], x: [2, 5, 5], opacity: [0.5, 0.15, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut', delay: 0.8 }} />
    </svg>
  );
}

/* ── Freezer ── */
export function FreezerZoneIcon({ size = 56 }) {
  const gDoor = UID('frd');
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <defs>
        <linearGradient id={gDoor} x1="12" y1="6" x2="44" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      {/* Fridge body */}
      <rect x="12" y="6" width="32" height="44" rx="4" fill={`url(#${gDoor})`} stroke="#38bdf8" strokeWidth="1" opacity="0.8" />
      {/* Door line */}
      <line x1="12" y1="28" x2="44" y2="28" stroke="#0ea5e9" strokeWidth="0.8" opacity="0.4" />
      {/* Handle */}
      <rect x="38" y="14" width="2" height="8" rx="1" fill="#7dd3fc" opacity="0.6" />
      <rect x="38" y="34" width="2" height="8" rx="1" fill="#7dd3fc" opacity="0.6" />
      {/* Snowflake */}
      <motion.g animate={{ rotate: [0, 360] }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        style={{ transformOrigin: '28px 18px' }}>
        <line x1="28" y1="10" x2="28" y2="26" stroke="#bae6fd" strokeWidth="1" opacity="0.5" />
        <line x1="20" y1="18" x2="36" y2="18" stroke="#bae6fd" strokeWidth="1" opacity="0.5" />
        <line x1="22" y1="12" x2="34" y2="24" stroke="#bae6fd" strokeWidth="0.8" opacity="0.35" />
        <line x1="34" y1="12" x2="22" y2="24" stroke="#bae6fd" strokeWidth="0.8" opacity="0.35" />
        {/* Branch tips */}
        <line x1="24" y1="10" x2="26" y2="13" stroke="#bae6fd" strokeWidth="0.6" opacity="0.3" />
        <line x1="32" y1="10" x2="30" y2="13" stroke="#bae6fd" strokeWidth="0.6" opacity="0.3" />
      </motion.g>
      {/* Cold mist */}
      <motion.rect x="14" y="44" width="28" height="6" rx="3" fill="#bae6fd" opacity="0.15"
        animate={{ opacity: [0.08, 0.2, 0.08], scaleX: [0.9, 1.1, 0.9] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '28px 47px' }} />
    </svg>
  );
}

/* ── Sun / Matahari ── */
export function SunZoneIcon({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <defs>
        <radialGradient id="sz_sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="60%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#f97316" stopOpacity="0.6" />
        </radialGradient>
      </defs>
      {/* Rays */}
      <motion.g animate={{ rotate: [0, 360] }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        style={{ transformOrigin: '28px 24px' }}>
        {[0,45,90,135,180,225,270,315].map((angle, i) => (
          <line key={i} x1="28" y1="24" x2={28 + Math.cos(angle * Math.PI / 180) * 22} y2={24 + Math.sin(angle * Math.PI / 180) * 22}
            stroke="#fbbf24" strokeWidth={i % 2 === 0 ? 1.5 : 1} strokeLinecap="round" opacity={i % 2 === 0 ? 0.4 : 0.25} />
        ))}
      </motion.g>
      {/* Sun body */}
      <circle cx="28" cy="24" r="12" fill="url(#sz_sun)" />
      <motion.circle cx="28" cy="24" r="12" fill="none" stroke="#fde047" strokeWidth="1.5" opacity="0.3"
        animate={{ r: [12, 15, 12], opacity: [0.3, 0.1, 0.3] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
      {/* Heat waves below */}
      <motion.path d="M18 42 Q23 39 28 42 Q33 45 38 42" stroke="#f97316" strokeWidth="1" fill="none" opacity="0.3"
        animate={{ y: [0, 3, 0], opacity: [0.2, 0.4, 0.2] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.path d="M20 48 Q25 45 30 48 Q35 51 40 48" stroke="#fb923c" strokeWidth="0.8" fill="none" opacity="0.2"
        animate={{ y: [0, 2, 0], opacity: [0.15, 0.3, 0.15] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }} />
    </svg>
  );
}

/* ── Table / Meja ── */
export function TableZoneIcon({ size = 56 }) {
  const gTop = UID('tt');
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <defs>
        <linearGradient id={gTop} x1="8" y1="20" x2="48" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#78716c" />
          <stop offset="50%" stopColor="#a8a29e" />
          <stop offset="100%" stopColor="#78716c" />
        </linearGradient>
      </defs>
      {/* Table top */}
      <rect x="6" y="22" width="44" height="5" rx="1.5" fill={`url(#${gTop})`} opacity="0.8" />
      <rect x="6" y="22" width="44" height="2" rx="1" fill="#d6d3d1" opacity="0.2" />
      {/* Legs */}
      <rect x="10" y="27" width="3" height="22" rx="1" fill="#78716c" opacity="0.6" />
      <rect x="43" y="27" width="3" height="22" rx="1" fill="#78716c" opacity="0.6" />
      {/* Thermometer */}
      <rect x="27" y="8" width="4" height="14" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="0.5" opacity="0.7" />
      <circle cx="29" cy="22" r="3.5" fill="#1e293b" stroke="#475569" strokeWidth="0.5" opacity="0.7" />
      <rect x="28.2" y="12" width="1.6" height="10" rx="0.8" fill="#4ade80" opacity="0.7" />
      <circle cx="29" cy="22" r="2.2" fill="#4ade80" opacity="0.7" />
    </svg>
  );
}

/* ── Lemari / Cabinet / Wardrobe ── */
export function CabinetZoneIcon({ size = 56 }) {
  const gWood = UID('cb');
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <defs>
        <linearGradient id={gWood} x1="10" y1="4" x2="46" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#92400e" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#78350f" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      {/* Wardrobe body */}
      <rect x="10" y="4" width="36" height="48" rx="3" fill={`url(#${gWood})`} stroke="#a16207" strokeWidth="0.8" opacity="0.8" />
      {/* Door split */}
      <line x1="28" y1="6" x2="28" y2="50" stroke="#78350f" strokeWidth="0.8" opacity="0.5" />
      {/* Handles */}
      <circle cx="25" cy="28" r="1.5" fill="#d97706" opacity="0.6" />
      <circle cx="31" cy="28" r="1.5" fill="#d97706" opacity="0.6" />
      {/* Clothes hanger hint */}
      <path d="M18 16 L22 12 L28 16" stroke="#a16207" strokeWidth="0.8" fill="none" opacity="0.4" />
      <path d="M34 16 L38 12 L42 16" stroke="#a16207" strokeWidth="0.8" fill="none" opacity="0.4" />
      {/* Vapor wisps (for camphor sublimation context) */}
      <motion.path d="M20 8 Q24 4 28 8" stroke="#94a3b8" strokeWidth="0.6" fill="none" opacity="0.2"
        animate={{ y: [0, -4, -4], opacity: [0.2, 0.05, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeOut' }} />
    </svg>
  );
}

/* ── Gelas Es / Iced Glass ── */
export function IcedGlassZoneIcon({ size = 56 }) {
  const gG = UID('ig');
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <defs>
        <linearGradient id={gG} x1="16" y1="8" x2="40" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      {/* Glass body */}
      <path d="M18 8 L16 44 Q16 50 22 50 L34 50 Q40 50 40 44 L38 8 Z" fill={`url(#${gG})`} stroke="#94a3b8" strokeWidth="0.8" opacity="0.7" />
      {/* Tea inside */}
      <path d="M17 20 L16.5 44 Q16.5 49 22 49 L34 49 Q39.5 49 39.5 44 L39 20 Z" fill="#78350f" opacity="0.4" />
      {/* Ice cubes */}
      <rect x="22" y="22" width="6" height="5" rx="1" fill="#bae6fd" opacity="0.45" />
      <rect x="30" y="26" width="5" height="4" rx="1" fill="#e0f2fe" opacity="0.35" />
      {/* Condensation on glass */}
      <motion.circle cx="15" cy="28" r="1" fill="#38bdf8" opacity="0.5"
        animate={{ opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.circle cx="41" cy="34" r="0.8" fill="#7dd3fc" opacity="0.4"
        animate={{ opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }} />
      <motion.circle cx="14.5" cy="38" r="0.9" fill="#bae6fd" opacity="0.35"
        animate={{ opacity: [0.2, 0.5, 0.2], y: [0, 1, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 1 }} />
    </svg>
  );
}

/* ── Panci Panas / Hot Pot ── */
export function HotPotZoneIcon({ size = 56 }) {
  const gPot = UID('hp');
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <defs>
        <linearGradient id={gPot} x1="12" y1="20" x2="44" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#78716c" />
          <stop offset="100%" stopColor="#57534e" />
        </linearGradient>
      </defs>
      {/* Pot body */}
      <path d="M12 24 L12 42 Q12 48 18 48 L38 48 Q44 48 44 42 L44 24 Z" fill={`url(#${gPot})`} opacity="0.8" />
      {/* Rim */}
      <rect x="10" y="22" width="36" height="4" rx="2" fill="#a8a29e" opacity="0.7" />
      {/* Handles */}
      <rect x="6" y="30" width="6" height="3" rx="1.5" fill="#78716c" opacity="0.6" />
      <rect x="44" y="30" width="6" height="3" rx="1.5" fill="#78716c" opacity="0.6" />
      {/* Steam */}
      <motion.path d="M22 18 Q24 14 22 10" stroke="#94a3b8" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.3"
        animate={{ y: [0, -4, -4], opacity: [0.3, 0.1, 0] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut' }} />
      <motion.path d="M28 16 Q30 12 28 8" stroke="#94a3b8" strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.25"
        animate={{ y: [0, -5, -5], opacity: [0.25, 0.08, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeOut', delay: 0.5 }} />
      <motion.path d="M34 18 Q36 14 34 10" stroke="#94a3b8" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.3"
        animate={{ y: [0, -4, -4], opacity: [0.3, 0.1, 0] }} transition={{ duration: 2.8, repeat: Infinity, ease: 'easeOut', delay: 1 }} />
    </svg>
  );
}

/* ── Freezer Wall ── */
export function FreezerWallZoneIcon({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <defs>
        <linearGradient id="fw_wall" x1="8" y1="6" x2="48" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      {/* Wall panel */}
      <rect x="8" y="6" width="40" height="44" rx="3" fill="url(#fw_wall)" stroke="#38bdf8" strokeWidth="0.8" opacity="0.7" />
      {/* Frost patches */}
      <motion.rect x="12" y="10" width="14" height="10" rx="2" fill="#bae6fd" opacity="0.15"
        animate={{ opacity: [0.1, 0.25, 0.1] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.rect x="30" y="22" width="12" height="8" rx="2" fill="#e0f2fe" opacity="0.12"
        animate={{ opacity: [0.08, 0.2, 0.08] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }} />
      {/* Ice crystals forming */}
      <motion.g animate={{ scale: [0.8, 1, 0.8], opacity: [0.4, 0.7, 0.4] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
        <polygon points="20,30 22,26 24,30 22,34" fill="#bae6fd" opacity="0.5" />
        <polygon points="34,16 36,12 38,16 36,20" fill="#e0f2fe" opacity="0.4" />
      </motion.g>
      {/* Small snowflake */}
      <motion.g style={{ transformOrigin: '38px 40px' }} animate={{ rotate: [0, 90] }} transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}>
        <line x1="38" y1="36" x2="38" y2="44" stroke="#bae6fd" strokeWidth="0.6" opacity="0.4" />
        <line x1="34" y1="40" x2="42" y2="40" stroke="#bae6fd" strokeWidth="0.6" opacity="0.4" />
      </motion.g>
    </svg>
  );
}

/* ── Sunlight (for game 6) ── */
export function SunlightZoneIcon({ size = 56 }) {
  return <SunZoneIcon size={size} />;
}

/* ── Air / Ice-water ── */
export function IceWaterZoneIcon({ size = 56 }) {
  const gW = UID('iw');
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <defs>
        <linearGradient id={gW} x1="10" y1="16" x2="46" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      {/* Bowl */}
      <path d="M10 20 L10 38 Q10 48 20 48 L36 48 Q46 48 46 38 L46 20 Z" fill={`url(#${gW})`} opacity="0.7" />
      {/* Water surface */}
      <motion.path d="M12 24 Q20 20 28 24 Q36 28 44 24" stroke="#7dd3fc" strokeWidth="1.2" fill="none" opacity="0.4"
        animate={{ d: ['M12 24 Q20 20 28 24 Q36 28 44 24', 'M12 24 Q20 28 28 24 Q36 20 44 24', 'M12 24 Q20 20 28 24 Q36 28 44 24'] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} />
      {/* Ice cubes floating */}
      <motion.rect x="18" y="22" width="6" height="4" rx="1" fill="#bae6fd" opacity="0.5"
        animate={{ y: [0, -1, 0], rotate: [0, 2, 0] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.rect x="32" y="24" width="5" height="3.5" rx="1" fill="#e0f2fe" opacity="0.4"
        animate={{ y: [0, -1.5, 0], rotate: [0, -2, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }} />
    </svg>
  );
}

/* ── Lamp ── */
export function LampZoneIcon({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <defs>
        <radialGradient id="lmp_glow" cx="50%" cy="40%" r="45%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Glow */}
      <motion.circle cx="28" cy="22" r="18" fill="url(#lmp_glow)"
        animate={{ r: [16, 20, 16], opacity: [0.5, 0.8, 0.5] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }} />
      {/* Lamp shade */}
      <path d="M18 18 L22 8 L34 8 L38 18 Z" fill="#78716c" opacity="0.6" />
      {/* Bulb */}
      <circle cx="28" cy="22" r="6" fill="#fde047" opacity="0.7" />
      <circle cx="28" cy="22" r="3" fill="white" opacity="0.4" />
      {/* Stand */}
      <rect x="26" y="28" width="4" height="16" rx="1" fill="#78716c" opacity="0.5" />
      <rect x="20" y="44" width="16" height="3" rx="1.5" fill="#57534e" opacity="0.6" />
      {/* Light rays */}
      <motion.line x1="28" y1="22" x2="14" y2="34" stroke="#fbbf24" strokeWidth="0.6" opacity="0.2"
        animate={{ opacity: [0.1, 0.25, 0.1] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.line x1="28" y1="22" x2="42" y2="34" stroke="#fbbf24" strokeWidth="0.6" opacity="0.2"
        animate={{ opacity: [0.1, 0.25, 0.1] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }} />
    </svg>
  );
}

/* ── Cold Air / Night ── */
export function ColdAirZoneIcon({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      {/* Cloud */}
      <motion.g animate={{ x: [0, 2, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
        <circle cx="22" cy="18" r="8" fill="#334155" opacity="0.5" />
        <circle cx="32" cy="16" r="9" fill="#1e293b" opacity="0.6" />
        <circle cx="40" cy="20" r="7" fill="#334155" opacity="0.45" />
        <rect x="14" y="18" width="34" height="10" rx="5" fill="#1e293b" opacity="0.5" />
      </motion.g>
      {/* Wind lines */}
      <motion.line x1="12" y1="34" x2="30" y2="34" stroke="#38bdf8" strokeWidth="1" strokeLinecap="round" opacity="0.3"
        animate={{ x: [0, 8, 0], opacity: [0.2, 0.4, 0.2] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.line x1="18" y1="38" x2="38" y2="38" stroke="#7dd3fc" strokeWidth="0.8" strokeLinecap="round" opacity="0.25"
        animate={{ x: [0, 6, 0], opacity: [0.15, 0.35, 0.15] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }} />
      {/* Tiny ice crystals */}
      <motion.text x="20" y="44" fontSize="8" opacity="0.3" animate={{ y: [0, 4, 0], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>❄</motion.text>
      <motion.text x="34" y="48" fontSize="6" opacity="0.25" animate={{ y: [0, 3, 0], opacity: [0.15, 0.35, 0.15] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}>❄</motion.text>
    </svg>
  );
}


/* ══════════════════════════════════════
   LOOKUP MAPS
   ══════════════════════════════════════ */

const OBJECT_ICON_MAP = {
  'ice-cube':     IceCubeIcon,
  'juice-glass':  JuiceGlassIcon,
  'wet-shirt':    WetShirtIcon,
  'iced-drink':   IcedDrinkIcon,
  'mothball':     CamphorIcon,
  'water-vapor':  WaterVaporIcon,
};

const ZONE_ICON_MAP = {
  'fire':           FireZoneIcon,
  'freezer':        FreezerZoneIcon,
  'table':          TableZoneIcon,
  'sun-clothesline': SunZoneIcon,
  'cabinet':        CabinetZoneIcon,
  'wardrobe':       CabinetZoneIcon,
  'iced-glass':     IcedGlassZoneIcon,
  'hot-pot':        HotPotZoneIcon,
  'freezer-wall':   FreezerWallZoneIcon,
  'sunlight':       SunlightZoneIcon,
  'ice-water':      IceWaterZoneIcon,
  'lamp':           LampZoneIcon,
  'cold-air':       ColdAirZoneIcon,
  'meja':           TableZoneIcon,
};

/* Title emoji map — now returns React components instead of emoji */
const TITLE_ICON_MAP = {
  mencair:     IceCubeIcon,
  membeku:     JuiceGlassIcon,
  menguap:     WetShirtIcon,
  mengembun:   IcedDrinkIcon,
  menyublim:   CamphorIcon,
  mengkristal: WaterVaporIcon,
};

/**
 * Render object (draggable) icon by iconType string
 */
export function ObjectIcon({ type, size = 64 }) {
  const Comp = OBJECT_ICON_MAP[type];
  if (!Comp) return <span style={{ fontSize: size * 0.6 }}>🔬</span>;
  return <Comp size={size} />;
}

/**
 * Render zone (drop target) icon by iconType string
 */
export function ZoneIcon({ type, size = 56 }) {
  const Comp = ZONE_ICON_MAP[type];
  if (!Comp) return <span style={{ fontSize: size * 0.5 }}>📦</span>;
  return <Comp size={size} />;
}

/**
 * Render title icon by phaseType string
 */
export function TitleIcon({ phaseType, size = 40 }) {
  const Comp = TITLE_ICON_MAP[phaseType];
  if (!Comp) return <span style={{ fontSize: size * 0.7 }}>🔬</span>;
  return <Comp size={size} />;
}
