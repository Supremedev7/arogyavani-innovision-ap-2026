"use client";

export function BrandPulseMark({
  className = "h-7 w-7",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="36" height="36" rx="10" fill="#063f46" />
      <rect x="9" y="13" width="3.5" height="10" rx="1.75" fill="#99f6e4" />
      <rect x="16.25" y="8" width="3.5" height="20" rx="1.75" fill="#ffffff" />
      <rect x="23.5" y="11.5" width="3.5" height="13" rx="1.75" fill="#5eead4" />
    </svg>
  );
}

export function VoiceWaveSvg({
  className = "h-6 w-16",
  color = "#0b6e72",
}: {
  className?: string;
  color?: string;
}) {
  const bars = [
    { x: 4, h: 10, delay: "0s" },
    { x: 14, h: 20, delay: "0.12s" },
    { x: 24, h: 28, delay: "0.24s" },
    { x: 34, h: 16, delay: "0.36s" },
    { x: 44, h: 26, delay: "0.16s" },
    { x: 54, h: 18, delay: "0.32s" },
    { x: 64, h: 28, delay: "0.08s" },
    { x: 74, h: 14, delay: "0.28s" },
  ];

  return (
    <svg
      viewBox="0 0 84 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {bars.map((bar) => (
        <rect
          key={bar.x}
          x={bar.x}
          y={(36 - bar.h) / 2}
          width="4"
          height={bar.h}
          rx="2"
          fill={color}
          className="wave-bar"
          style={{ animationDelay: bar.delay }}
        />
      ))}
    </svg>
  );
}

/**
 * Stripe / Linear-inspired horizontal signal conduit pipeline diagram.
 * Zero ECG/heartbeat clichés — crisp geometric vectors with GPU-accelerated
 * traveling light packets moving along curved bezier conduits.
 */
export function VoicePipelineDiagramSvg({
  className = "w-full h-auto",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 880 280"
      fill="none"
      role="img"
      aria-label="ArogyaVani pipeline: Intake or Dial routes into Voice Channels (2G Keypad, Android AI Mic, Twilio Live Call), processed by Trilingual Audio and Gemini 2.5 Flash into Operations Desk and 104/108 transfer"
      className={className}
    >
      <defs>
        <linearGradient id="beamTeal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0b6e72" stopOpacity="0.18" />
          <stop offset="50%" stopColor="#10a39a" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#0b6e72" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id="hubFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#084c54" />
          <stop offset="100%" stopColor="#04292e" />
        </linearGradient>
        <filter id="packetGlow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Subtle technical dot grid backdrop */}
      <pattern id="pipeDots" width="22" height="22" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="1" fill="#073b42" fillOpacity="0.08" />
      </pattern>
      <rect width="880" height="280" rx="24" fill="#f7fbfa" />
      <rect width="880" height="280" rx="24" fill="url(#pipeDots)" />

      {/* Base hairline conduits (left sources -> center hub) */}
      <path
        id="p1"
        d="M210 68 C290 68, 300 140, 366 140"
        stroke="#cbdcd9"
        strokeWidth="2"
      />
      <path
        id="p2"
        d="M210 140 L366 140"
        stroke="#cbdcd9"
        strokeWidth="2"
      />
      <path
        id="p3"
        d="M210 212 C290 212, 300 140, 366 140"
        stroke="#cbdcd9"
        strokeWidth="2"
      />

      {/* Base hairline conduits (center hub -> right destinations) */}
      <path
        id="p4"
        d="M514 140 C584 140, 594 86, 670 86"
        stroke="#cbdcd9"
        strokeWidth="2"
      />
      <path
        id="p5"
        d="M514 140 C584 140, 594 194, 670 194"
        stroke="#cbdcd9"
        strokeWidth="2"
      />

      {/* Animated traveling dash streaks along conduits */}
      <path
        d="M210 68 C290 68, 300 140, 366 140"
        stroke="url(#beamTeal)"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="beam-flow"
      />
      <path
        d="M210 140 L366 140"
        stroke="url(#beamTeal)"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="beam-flow"
        style={{ animationDelay: "-0.8s" }}
      />
      <path
        d="M210 212 C290 212, 300 140, 366 140"
        stroke="url(#beamTeal)"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="beam-flow"
        style={{ animationDelay: "-1.6s" }}
      />
      <path
        d="M514 140 C584 140, 594 86, 670 86"
        stroke="url(#beamTeal)"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="beam-flow"
        style={{ animationDelay: "-0.4s" }}
      />
      <path
        d="M514 140 C584 140, 594 194, 670 194"
        stroke="url(#beamTeal)"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="beam-flow"
        style={{ animationDelay: "-1.2s" }}
      />

      {/* Smooth glowing signal packets traveling across paths */}
      <circle r="4" fill="#10a39a" filter="url(#packetGlow)">
        <animateMotion dur="2.8s" repeatCount="indefinite" path="M210 68 C290 68, 300 140, 366 140" />
      </circle>
      <circle r="4" fill="#0b6e72" filter="url(#packetGlow)">
        <animateMotion dur="2.4s" begin="0.7s" repeatCount="indefinite" path="M210 140 L366 140" />
      </circle>
      <circle r="4" fill="#10a39a" filter="url(#packetGlow)">
        <animateMotion dur="3.0s" begin="1.1s" repeatCount="indefinite" path="M210 212 C290 212, 300 140, 366 140" />
      </circle>
      <circle r="4" fill="#0b6e72" filter="url(#packetGlow)">
        <animateMotion dur="2.6s" begin="0.3s" repeatCount="indefinite" path="M514 140 C584 140, 594 86, 670 86" />
      </circle>
      <circle r="4" fill="#dc2626" filter="url(#packetGlow)">
        <animateMotion dur="2.9s" begin="1.4s" repeatCount="indefinite" path="M514 140 C584 140, 594 194, 670 194" />
      </circle>

      {/* Left Channel Nodes */}
      <g className="pipeline-node">
        <rect x="28" y="42" width="182" height="52" rx="14" fill="#ffffff" stroke="#073b42" strokeOpacity="0.14" />
        <circle cx="52" cy="68" r="8" fill="#e8f1ee" />
        <circle cx="52" cy="68" r="3" fill="#0b6e72" />
        <text x="70" y="64" fill="#073b42" fontSize="13" fontWeight="600">2G Elder Keypad</text>
        <text x="70" y="80" fill="#4f787e" fontSize="10.5">1 TE · 2 HI · 3 EN buttons</text>
      </g>

      <g className="pipeline-node" style={{ animationDelay: "0.12s" }}>
        <rect x="28" y="114" width="182" height="52" rx="14" fill="#ffffff" stroke="#073b42" strokeOpacity="0.14" />
        <circle cx="52" cy="140" r="8" fill="#e5f5ec" />
        <circle cx="52" cy="140" r="3" fill="#15803d" />
        <text x="70" y="136" fill="#073b42" fontSize="13" fontWeight="600">Android Touch AI</text>
        <text x="70" y="152" fill="#4f787e" fontSize="10.5">Mic audio · Live symptoms</text>
      </g>

      <g className="pipeline-node" style={{ animationDelay: "0.24s" }}>
        <rect x="28" y="186" width="182" height="52" rx="14" fill="#ffffff" stroke="#073b42" strokeOpacity="0.14" />
        <circle cx="52" cy="212" r="8" fill="#e0f2fe" />
        <circle cx="52" cy="212" r="3" fill="#0284c7" />
        <text x="70" y="208" fill="#073b42" fontSize="13" fontWeight="600">Twilio Live Call</text>
        <text x="70" y="224" fill="#4f787e" fontSize="10.5">Real outbound PSTN phone</text>
      </g>

      {/* Center Core Engine */}
      <g>
        <rect x="366" y="88" width="148" height="104" rx="22" fill="url(#hubFill)" />
        <rect
          x="366"
          y="88"
          width="148"
          height="104"
          rx="22"
          stroke="#5eead4"
          strokeOpacity="0.4"
          strokeWidth="1.25"
        />
        <g transform="translate(422, 108)">
          <rect x="0" y="8" width="5" height="14" rx="2.5" fill="#99f6e4" className="wave-bar" />
          <rect x="10" y="2" width="5" height="26" rx="2.5" fill="#ffffff" className="wave-bar" style={{ animationDelay: "0.15s" }} />
          <rect x="20" y="6" width="5" height="18" rx="2.5" fill="#5eead4" className="wave-bar" style={{ animationDelay: "0.3s" }} />
          <rect x="30" y="10" width="5" height="10" rx="2.5" fill="#99f6e4" className="wave-bar" style={{ animationDelay: "0.22s" }} />
        </g>
        <text x="440" y="159" textAnchor="middle" fill="#ffffff" fontSize="13.5" fontWeight="600">
          ArogyaVani Core
        </text>
        <text x="440" y="176" textAnchor="middle" fill="#99f6e4" fontSize="10.5">
          WAV Audio + Gemini 3.5
        </text>
      </g>

      {/* Right Outcome Nodes */}
      <g className="pipeline-node" style={{ animationDelay: "0.18s" }}>
        <rect x="670" y="58" width="182" height="56" rx="14" fill="#ffffff" stroke="#073b42" strokeOpacity="0.14" />
        <circle cx="694" cy="86" r="8" fill="#e5f5ec" />
        <circle cx="694" cy="86" r="3" fill="#15803d" />
        <text x="712" y="82" fill="#073b42" fontSize="13" fontWeight="600">Operations Desk</text>
        <text x="712" y="98" fill="#4f787e" fontSize="10.5">Symptoms, meds &amp; alerts</text>
      </g>

      <g className="pipeline-node" style={{ animationDelay: "0.3s" }}>
        <rect x="670" y="166" width="182" height="56" rx="14" fill="#fff5f6" stroke="#9e1b32" strokeOpacity="0.22" />
        <circle cx="694" cy="194" r="8" fill="#fce8ec" />
        <circle cx="694" cy="194" r="3" fill="#9e1b32" />
        <text x="712" y="190" fill="#8f1d2c" fontSize="13" fontWeight="600">104 / 108 Transfer</text>
        <text x="712" y="206" fill="#8f1d2c" fillOpacity="0.78" fontSize="10.5">2-step confirmed escalation</text>
      </g>
    </svg>
  );
}

/**
 * Compact geometric signal flow card for the Hero section.
 * Clean Linear/Vercel aesthetic with staggered card layers and live status bars.
 */
export function HeroSignalArchitectureSvg({
  className = "w-full h-auto",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 540 420"
      fill="none"
      role="img"
      aria-label="Live ArogyaVani voice automation dashboard preview showing trilingual call routing, Gemini symptom extraction, and escalation status"
      className={className}
    >
      <defs>
        <linearGradient id="cardGlass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#f3f9f8" stopOpacity="0.94" />
        </linearGradient>
        <linearGradient id="lineGlow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#10a39a" stopOpacity="0" />
          <stop offset="50%" stopColor="#10a39a" stopOpacity="1" />
          <stop offset="100%" stopColor="#0b6e72" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="darkPanel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#08424a" />
          <stop offset="100%" stopColor="#05262b" />
        </linearGradient>
      </defs>

      {/* Soft ambient architectural grid */}
      <g opacity="0.5">
        {[80, 140, 200, 260, 320, 380, 440].map((x) => (
          <line key={x} x1={x} y1="24" x2={x} y2="396" stroke="#073b42" strokeOpacity="0.06" />
        ))}
        {[70, 130, 190, 250, 310, 370].map((y) => (
          <line key={y} x1="24" y1={y} x2="516" y2={y} stroke="#073b42" strokeOpacity="0.06" />
        ))}
      </g>

      {/* Connecting bezier vector paths */}
      <path d="M168 106 C230 106, 230 182, 270 182" stroke="#cbdcd9" strokeWidth="1.75" />
      <path d="M168 106 C230 106, 230 182, 270 182" stroke="url(#lineGlow)" strokeWidth="2.5" className="beam-flow" />

      <path d="M196 292 C238 292, 240 222, 270 222" stroke="#cbdcd9" strokeWidth="1.75" />
      <path d="M196 292 C238 292, 240 222, 270 222" stroke="url(#lineGlow)" strokeWidth="2.5" className="beam-flow" style={{ animationDelay: "-1s" }} />

      {/* Top-Left Card: Trilingual Outbound Call */}
      <g className="bento-float-a">
        <rect x="26" y="42" width="186" height="118" rx="20" fill="url(#cardGlass)" stroke="#073b42" strokeOpacity="0.1" />
        <rect x="44" y="60" width="66" height="20" rx="10" fill="#e5f5ec" />
        <text x="77" y="74" textAnchor="middle" fill="#115e38" fontSize="10" fontWeight="700">VOICE CALL</text>
        <text x="44" y="102" fill="#073b42" fontSize="14" fontWeight="700">Twilio Voice Call</text>
        <text x="44" y="120" fill="#4f787e" fontSize="11">1 Telugu · 2 Hindi · 3 English</text>
        <g transform="translate(44, 132)">
          {[0, 8, 16, 24, 32, 40, 48, 56, 64, 72].map((dx, i) => (
            <rect
              key={dx}
              x={dx}
              y={i % 3 === 0 ? 4 : i % 2 === 0 ? 0 : 7}
              width="3.5"
              height={i % 3 === 0 ? 10 : i % 2 === 0 ? 16 : 6}
              rx="1.75"
              fill={i < 7 ? "#0b6e72" : "#cbdcd9"}
              className="wave-bar"
              style={{ animationDelay: `${i * 0.08}s` }}
            />
          ))}
        </g>
      </g>

      {/* Bottom-Left Card: 2G Keypad Check */}
      <g className="bento-float-b">
        <rect x="26" y="226" width="178" height="132" rx="20" fill="url(#cardGlass)" stroke="#073b42" strokeOpacity="0.1" />
        <text x="44" y="256" fill="#073b42" fontSize="13.5" fontWeight="700">2G Elder Keypad</text>
        <text x="44" y="274" fill="#4f787e" fontSize="10.5">No smartphone required</text>
        {/* Crisp 3 key pills */}
        <g transform="translate(44, 290)">
          <rect x="0" y="0" width="42" height="44" rx="10" fill="#e5f5ec" />
          <text x="21" y="22" textAnchor="middle" fill="#115e38" fontSize="13" fontWeight="700">1</text>
          <text x="21" y="36" textAnchor="middle" fill="#115e38" fontSize="8.5" fontWeight="600">Taken</text>

          <rect x="50" y="0" width="42" height="44" rx="10" fill="#fef3e4" />
          <text x="71" y="22" textAnchor="middle" fill="#8a3d0a" fontSize="13" fontWeight="700">2</text>
          <text x="71" y="36" textAnchor="middle" fill="#8a3d0a" fontSize="8.5" fontWeight="600">Later</text>

          <rect x="100" y="0" width="42" height="44" rx="10" fill="#fce8ec" />
          <text x="121" y="22" textAnchor="middle" fill="#8f1d2c" fontSize="13" fontWeight="700">3</text>
          <text x="121" y="36" textAnchor="middle" fill="#8f1d2c" fontSize="8.5" fontWeight="600">Urgent</text>
        </g>
      </g>

      {/* Main Right Dark Card: Gemini Extraction & Live Sync */}
      <g className="bento-float-c">
        <rect x="262" y="88" width="252" height="248" rx="24" fill="url(#darkPanel)" />
        <rect x="262" y="88" width="252" height="248" rx="24" stroke="#5eead4" strokeOpacity="0.28" />

        <circle cx="290" cy="118" r="5" fill="#34d399" />
        <text x="303" y="122" fill="#ccfbf1" fontSize="11" fontWeight="600">Gemini 3.5 · Voice AI</text>

        <text x="286" y="154" fill="#ffffff" fontSize="15.5" fontWeight="700">Extracted Intake</text>
        <text x="286" y="172" fill="#99f6e4" fillOpacity="0.78" fontSize="10.5">Chronic &amp; 45-Day voice calls</text>

        {/* Symptom rows */}
        <rect x="286" y="192" width="204" height="36" rx="10" fill="#ffffff" fillOpacity="0.09" />
        <text x="298" y="214" fill="#e6f5f3" fontSize="11.5" fontWeight="600">Symptoms</text>
        <rect x="404" y="201" width="76" height="18" rx="9" fill="#fef3e4" fillOpacity="0.92" />
        <text x="442" y="213" textAnchor="middle" fill="#8a3d0a" fontSize="9.5" fontWeight="700">Mild fatigue</text>

        <rect x="286" y="236" width="204" height="36" rx="10" fill="#ffffff" fillOpacity="0.09" />
        <text x="298" y="258" fill="#e6f5f3" fontSize="11.5" fontWeight="600">Metformin</text>
        <rect x="424" y="245" width="56" height="18" rx="9" fill="#e5f5ec" fillOpacity="0.95" />
        <text x="452" y="257" textAnchor="middle" fill="#115e38" fontSize="9.5" fontWeight="700">TAKEN</text>

        {/* Subtle animated sync progress track */}
        <rect x="286" y="294" width="204" height="6" rx="3" fill="#ffffff" fillOpacity="0.14" />
        <rect x="286" y="294" width="136" height="6" rx="3" fill="#5eead4" className="progress-sweep" />
        <text x="286" y="317" fill="#99f6e4" fillOpacity="0.8" fontSize="10">Synced to Operations Desk</text>
      </g>
    </svg>
  );
}

// Keep legacy exports mapped cleanly for non-nav routes (/hospital, /sanjeevani)
export const StethoscopeHeroSvg = HeroSignalArchitectureSvg;
export const CareXClosedLoopSvg = VoicePipelineDiagramSvg;
