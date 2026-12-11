/**
 * Card backdrop for Simmer on the Fun page: a dim cottage wall with an arched
 * hearth and a flickering firelight glow. Decoration only (aria-hidden); the
 * card reads the same without it. The flicker stops under reduced motion.
 */
export function SimmerArt() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
      {/* wood-plank wall */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "repeating-linear-gradient(90deg, rgba(0,0,0,0.18) 0 2px, transparent 2px 56px), linear-gradient(180deg, #2a1c14 0%, #1b120d 100%)",
        }}
      />
      {/* firelight spilling up from below */}
      <div
        className="simmer-card-glow absolute inset-x-0 bottom-0 h-3/4"
        style={{ background: "radial-gradient(ellipse 70% 90% at 70% 100%, rgba(255,140,50,0.55), rgba(255,140,50,0) 70%)" }}
      />
      {/* stone arch with a little fire and a pot */}
      <svg viewBox="0 0 200 160" preserveAspectRatio="xMaxYMax meet" className="absolute bottom-0 right-0 h-[85%] w-auto opacity-90">
        <path d="M30 160 V74 Q30 18 100 18 Q170 18 170 74 V160" fill="none" stroke="#6f5a4b" strokeWidth="12" strokeDasharray="14 3" />
        <path d="M44 160 V76 Q44 32 100 32 Q156 32 156 76 V160 Z" fill="#150e0a" />
        <path d="M100 32 V70" stroke="#4a3e36" strokeWidth="1.5" strokeDasharray="2 3" />
        <path d="M68 92 Q68 128 100 128 Q132 128 132 92 Z" fill="#3a302a" />
        <ellipse cx="100" cy="92" rx="32" ry="7" fill="#e6b95b" />
        <g className="simmer-card-flame" style={{ transformOrigin: "100px 158px" }}>
          <path d="M100 158 C76 154 80 130 94 116 C94 128 106 130 104 118 C122 130 128 152 100 158 Z" fill="#ff7a22" />
          <path d="M100 158 C88 156 90 142 98 134 C98 142 106 142 104 136 C113 142 114 154 100 158 Z" fill="#ffd36b" />
        </g>
      </svg>
      {/* keep the label readable */}
      <div className="absolute inset-0 bg-gradient-to-tr from-black/70 via-black/20 to-transparent" />
      <style>{`
        @keyframes simmer-card-flicker { 0%,100% { transform: scaleY(1) } 30% { transform: scaleY(1.08) skewX(1deg) } 60% { transform: scaleY(0.95) skewX(-1deg) } }
        @keyframes simmer-card-pulse { 0%,100% { opacity: 0.85 } 50% { opacity: 1 } }
        .simmer-card-flame { animation: simmer-card-flicker 1.4s ease-in-out infinite }
        .simmer-card-glow { animation: simmer-card-pulse 2.8s ease-in-out infinite }
        @media (prefers-reduced-motion: reduce) { .simmer-card-flame, .simmer-card-glow { animation: none } }
      `}</style>
    </div>
  );
}
