import type React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CaptionBar } from "../components/CaptionBar";
import { MaskedLine } from "../components/KineticText";
import { StageBackdrop } from "../components/StageBackdrop";
import { CAPTIONS } from "../data/filmData";
import { EASE_OUT_SWISS, PALETTE, SAFE_X, SAFE_Y } from "../lib/theme";

export const Scene6SafetyFlow: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const d1 = interpolate(frame, [28, 68], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });
  const d2 = interpolate(frame, [85, 130], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });
  const d3 = interpolate(frame, [135, 180], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });

  return (
    <StageBackdrop mode="paper">
      <div
        style={{
          position: "absolute",
          inset: `${SAFE_Y}px ${SAFE_X}px 140px ${SAFE_X}px`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "var(--font-inter)",
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: PALETTE.teal,
              marginBottom: 10,
            }}
          >
            06 · Clinical Safety Architecture
          </div>
          <MaskedLine
            text="Negation-aware triage & two-step rescue."
            startFrame={6}
            style={{
              fontFamily: "var(--font-stix)",
              fontSize: 60,
              fontWeight: 600,
              letterSpacing: "-0.03em",
              color: PALETTE.ink,
            }}
          />
        </div>

        {/* Crisp right-angle architectural SVG decision tree */}
        <svg width="100%" height="520" viewBox="0 0 1760 520" fill="none">
          {/* Connectors */}
          <path d="M295 260 H390" stroke={PALETTE.ink} strokeWidth="2.5" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d1} />
          {/* Negated safe exit */}
          <path d="M585 170 V90 H980" stroke={PALETTE.muted} strokeWidth="2" strokeDasharray="7 7" opacity={d2} />
          {/* Critical forward */}
          <path d="M780 260 H870" stroke={PALETTE.teal} strokeWidth="2.5" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d2} />
          {/* Split to Cancel vs Escalate */}
          <path d="M1135 260 H1190 V175 H1245" stroke={PALETTE.green} strokeWidth="2.5" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d3} />
          <path d="M1135 260 H1190 V385 H1245" stroke={PALETTE.crimson} strokeWidth="3" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d3} />

          {/* Node 1: Input */}
          <g opacity={d1}>
            <rect x="16" y="185" width="279" height="150" rx="6" fill={PALETTE.chalk} stroke={PALETTE.ink} strokeWidth="1.5" />
            <text x="44" y="232" fill={PALETTE.teal} fontSize="14" fontWeight="700" fontFamily="var(--font-inter)" letterSpacing="1.2">
              PATIENT REPLY
            </text>
            <text x="44" y="274" fill={PALETTE.ink} fontSize="29" fontWeight="700" fontFamily="var(--font-stix)">
              Key 3 or Speech
            </text>
            <text x="44" y="308" fill={PALETTE.muted} fontSize="16" fontFamily="var(--font-inter)">
              English or local language
            </text>
          </g>

          {/* Node 2: Negation Guard */}
          <g opacity={d1}>
            <rect x="390" y="170" width="390" height="180" rx="6" fill={PALETTE.chalk} stroke={PALETTE.teal} strokeWidth="2" />
            <text x="422" y="218" fill={PALETTE.teal} fontSize="14" fontWeight="700" fontFamily="var(--font-inter)" letterSpacing="1.2">
              DETERMINISTIC GUARD
            </text>
            <text x="422" y="262" fill={PALETTE.ink} fontSize="29" fontWeight="700" fontFamily="var(--font-stix)">
              Negation-aware check
            </text>
            <text x="422" y="298" fill={PALETTE.muted} fontSize="16" fontFamily="var(--font-inter)">
              Separates “no fever” from “high fever”
            </text>
            <text x="422" y="324" fill={PALETTE.muted} fontSize="14" fontFamily="var(--font-inter)">
              + Gemini 2.5 Flash only for open speech
            </text>
          </g>

          {/* Filtered safe pill */}
          <g opacity={d2}>
            <rect x="980" y="42" width="380" height="90" rx="6" fill="#EEF0EC" stroke={PALETTE.rule} strokeWidth="1.5" />
            <text x="1008" y="80" fill={PALETTE.ink} fontSize="19" fontWeight="700" fontFamily="var(--font-inter)">
              “No fever / feeling fine”
            </text>
            <text x="1008" y="108" fill={PALETTE.muted} fontSize="15" fontFamily="var(--font-inter)">
              Filtered safely — no false alarm
            </text>
          </g>

          {/* Node 3: 2-Step Confirmation */}
          <g opacity={d2}>
            <rect x="870" y="185" width="265" height="150" rx="6" fill={PALETTE.chalk} stroke={PALETTE.ink} strokeWidth="1.5" />
            <text x="896" y="232" fill={PALETTE.ochre} fontSize="14" fontWeight="700" fontFamily="var(--font-inter)" letterSpacing="1.2">
              2-STEP CHECK
            </text>
            <text x="896" y="274" fill={PALETTE.ink} fontSize="27" fontWeight="700" fontFamily="var(--font-stix)">
              Confirm urgent?
            </text>
            <text x="896" y="306" fill={PALETTE.muted} fontSize="15" fontFamily="var(--font-inter)">
              1 = Connect · 2 = Cancel
            </text>
          </g>

          {/* Outcome A: Cancelled */}
          <g opacity={d3}>
            <rect x="1245" y="128" width="490" height="114" rx="6" fill={PALETTE.greenSoft} stroke={PALETTE.green} strokeWidth="1.5" />
            <text x="1276" y="176" fill={PALETTE.green} fontSize="22" fontWeight="700" fontFamily="var(--font-inter)">
              Key 3 → 2 · False Alarm Cancelled
            </text>
            <text x="1276" y="210" fill={PALETTE.ink} fontSize="16" fontFamily="var(--font-inter)">
              Helpline stays free for true emergencies
            </text>
          </g>

          {/* Outcome B: Escalated */}
          <g opacity={d3}>
            <rect x="1245" y="310" width="490" height="150" rx="6" fill={PALETTE.crimsonSoft} stroke={PALETTE.crimson} strokeWidth="2.5" />
            <text x="1276" y="358" fill={PALETTE.crimson} fontSize="22" fontWeight="700" fontFamily="var(--font-inter)">
              Key 3 → 1 · Live 104 / 108 Transfer
            </text>
            <text x="1276" y="394" fill={PALETTE.ink} fontSize="17" fontWeight="500" fontFamily="var(--font-inter)">
              Forwards patient diagnosis, medicines
            </text>
            <text x="1276" y="422" fill={PALETTE.ink} fontSize="17" fontWeight="500" fontFamily="var(--font-inter)">
              &amp; symptom directly to Care Desk
            </text>
          </g>
        </svg>

        <div style={{ height: 1 }} />
      </div>

      <CaptionBar text={CAPTIONS.s6} durationInFrames={durationInFrames} startFrame={10} />
    </StageBackdrop>
  );
};
