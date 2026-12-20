"use client";

export function BrandPulseMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="36" height="36" rx="11" fill="#0b6e72" />
      <path
        d="M6 19.5h5.2l2.6-6.2 3.8 11.4 3.4-7.8 2.2 2.6H30"
        stroke="#f4faf9"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function VoiceWaveSvg({
  className = "h-8 w-24",
  color = "#0b6e72",
}: {
  className?: string;
  color?: string;
}) {
  const bars = [
    { x: 4, h: 12, delay: "0s" },
    { x: 14, h: 22, delay: "0.14s" },
    { x: 24, h: 30, delay: "0.28s" },
    { x: 34, h: 18, delay: "0.42s" },
    { x: 44, h: 28, delay: "0.18s" },
    { x: 54, h: 20, delay: "0.36s" },
    { x: 64, h: 32, delay: "0.08s" },
    { x: 74, h: 16, delay: "0.3s" },
    { x: 84, h: 24, delay: "0.22s" },
    { x: 94, h: 12, delay: "0.4s" },
  ];

  return (
    <svg
      viewBox="0 0 102 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {bars.map((bar) => (
        <rect
          key={bar.x}
          x={bar.x}
          y={(36 - bar.h) / 2}
          width="4.5"
          height={bar.h}
          rx="2.25"
          fill={color}
          className="wave-bar"
          style={{ animationDelay: bar.delay }}
        />
      ))}
    </svg>
  );
}

export function StethoscopeHeroSvg({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 220"
      fill="none"
      role="img"
      aria-label="Animated stethoscope and live heartbeat signal"
      className={className}
    >
      {/* Subtle concentric calm halo rings */}
      <circle cx="242" cy="142" r="28" stroke="#10a39a" strokeOpacity="0.35" strokeWidth="1.5" className="pulse-ring" />
      <circle
        cx="242"
        cy="142"
        r="28"
        stroke="#0b6e72"
        strokeOpacity="0.28"
        strokeWidth="1.5"
        className="pulse-ring"
        style={{ animationDelay: "1.4s" }}
      />

      {/* Flowing ECG baseline ribbon */}
      <path
        d="M12 146 H74 L89 112 L106 174 L124 94 L142 162 L156 146 H204"
        stroke="#d7e6e2"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 146 H74 L89 112 L106 174 L124 94 L142 162 L156 146 H204"
        stroke="#10a39a"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ecg-trace"
      />

      {/* Crisp animated stethoscope continuous linework */}
      <path
        d="M124 28 C110 28 104 38 104 54 V74 C104 98 122 114 146 114 C170 114 188 98 188 74 V54 C188 38 182 28 168 28"
        stroke="#064d52"
        strokeWidth="4.5"
        strokeLinecap="round"
        className="svg-draw"
      />
      {/* Earpieces */}
      <circle cx="128" cy="28" r="6" fill="#0b6e72" />
      <circle cx="164" cy="28" r="6" fill="#0b6e72" />

      {/* Flexible acoustic tube curving smoothly to chest piece */}
      <path
        d="M146 114 V156 C146 184 166 198 196 198 C224 198 242 182 242 158 V156"
        stroke="#0b6e72"
        strokeWidth="4.5"
        strokeLinecap="round"
        className="svg-draw"
        style={{ animationDelay: "0.35s" }}
      />

      {/* Chest piece diaphragm */}
      <circle cx="242" cy="142" r="22" fill="#e8f1ee" stroke="#064d52" strokeWidth="4" />
      <circle cx="242" cy="142" r="9" fill="#10a39a" />
      <circle cx="242" cy="142" r="3.5" fill="#f7fbfa" />

      {/* Floating gentle secondary dot */}
      <circle cx="64" cy="58" r="5" fill="#56bfae" opacity="0.7" />
      <circle cx="272" cy="60" r="3.5" fill="#0b6e72" opacity="0.45" />
    </svg>
  );
}

export function CareXClosedLoopSvg({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 360"
      fill="none"
      role="img"
      aria-label="Closed-loop flow from Sanjeevani CareX to ArogyaVani voice outreach, caretaker or ASHA fallback, and 104 or 108 helpline"
      className={className}
    >
      {/* Background soft organic rings */}
      <circle cx="320" cy="180" r="142" fill="#10a39a" fillOpacity="0.06" />
      <circle cx="320" cy="180" r="106" stroke="#0b6e72" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="6 8" />

      {/* Curved closed-loop flow paths */}
      <path
        d="M150 96 C235 34, 405 34, 490 96"
        stroke="#0b6e72"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="loop-dash"
      />
      <path
        d="M506 138 C538 202, 514 268, 456 292"
        stroke="#10a39a"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="loop-dash"
      />
      <path
        d="M412 308 C350 328, 286 328, 224 308"
        stroke="#0b6e72"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="loop-dash"
      />
      <path
        d="M180 290 C118 264, 102 198, 134 136"
        stroke="#10a39a"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="loop-dash"
      />

      {/* Central ArogyaVani Engine Hub */}
      <circle cx="320" cy="180" r="58" fill="#063f46" />
      <circle cx="320" cy="180" r="58" stroke="#14b8a6" strokeOpacity="0.45" strokeWidth="2" className="pulse-ring" />
      <path
        d="M286 180h16l7-17 10 34 9-23 6 6h18"
        stroke="#99f6e4"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ecg-trace"
      />
      <text x="320" y="218" textAnchor="middle" fill="#e6f5f3" fontSize="11.5" fontWeight="600">
        ArogyaVani
      </text>

      {/* Node 1: Sanjeevani CareX */}
      <g>
        <rect x="44" y="68" width="144" height="68" rx="18" fill="#ffffff" stroke="#0b6e72" strokeOpacity="0.24" />
        <text x="116" y="97" textAnchor="middle" fill="#073b42" fontSize="13.5" fontWeight="700">
          Sanjeevani CareX
        </text>
        <text x="116" y="117" textAnchor="middle" fill="#39666d" fontSize="11.5">
          Upstream data source
        </text>
      </g>

      {/* Node 2: Telugu Voice Call */}
      <g>
        <rect x="452" y="68" width="144" height="68" rx="18" fill="#ffffff" stroke="#0b6e72" strokeOpacity="0.24" />
        <text x="524" y="97" textAnchor="middle" fill="#073b42" fontSize="13.5" fontWeight="700">
          Telugu Voice Call
        </text>
        <text x="524" y="117" textAnchor="middle" fill="#39666d" fontSize="11.5">
          Any 2G keypad phone
        </text>
      </g>

      {/* Node 3: Caretaker / ASHA */}
      <g>
        <rect x="412" y="254" width="152" height="68" rx="18" fill="#e8f1ee" stroke="#0b6e72" strokeOpacity="0.2" />
        <text x="488" y="283" textAnchor="middle" fill="#073b42" fontSize="13.5" fontWeight="700">
          Caretaker &amp; ASHA
        </text>
        <text x="488" y="303" textAnchor="middle" fill="#39666d" fontSize="11.5">
          No-phone fallback
        </text>
      </g>

      {/* Node 4: 104 / 108 Escalation */}
      <g>
        <rect x="76" y="254" width="152" height="68" rx="18" fill="#fce8ec" stroke="#9e1b32" strokeOpacity="0.28" />
        <text x="152" y="283" textAnchor="middle" fill="#8f1d2c" fontSize="13.5" fontWeight="700">
          104 / 108 Helpline
        </text>
        <text x="152" y="303" textAnchor="middle" fill="#8f1d2c" fillOpacity="0.82" fontSize="11.5">
          2-step live transfer
        </text>
      </g>
    </svg>
  );
}
