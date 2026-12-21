import type React from "react";
import {
  CanvasImage,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CaptionBar } from "../components/CaptionBar";
import { HairlineRule, MaskedLine } from "../components/KineticText";
import { StageBackdrop } from "../components/StageBackdrop";
import { CAPTIONS } from "../data/filmData";
import { EASE_OUT_SWISS, PALETTE, SAFE_X, SAFE_Y } from "../lib/theme";

export const Scene1ProblemGap: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const pulseDraw = interpolate(frame, [45, 130], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });
  const photoScale = interpolate(frame, [0, durationInFrames], [1.06, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const photoOpacity = interpolate(frame, [10, 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });
  const labelOpacity = interpolate(frame, [110, 138], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <StageBackdrop mode="paper">
      <div
        style={{
          position: "absolute",
          inset: `${SAFE_Y}px ${SAFE_X}px 140px ${SAFE_X}px`,
          display: "grid",
          gridTemplateColumns: "1.18fr 0.82fr",
          gap: 72,
          alignItems: "center",
        }}
      >
        {/* Left editorial thesis */}
        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          <div
            style={{
              fontFamily: "var(--font-inter)",
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: PALETTE.teal,
            }}
          >
            01 · The Problem
          </div>

          <div
            style={{
              fontFamily: "var(--font-stix)",
              fontSize: 82,
              fontWeight: 600,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              color: PALETTE.ink,
            }}
          >
            <MaskedLine text="Care doesn't end" startFrame={6} durationFrames={26} />
            <MaskedLine text="at discharge." startFrame={16} durationFrames={26} />
            <MaskedLine
              text="For millions, follow-up does."
              startFrame={58}
              durationFrames={28}
              style={{ color: PALETTE.muted, fontSize: 56, marginTop: 18 }}
            />
          </div>

          <HairlineRule startFrame={30} color={PALETTE.rule} height={1.5} />

          {/* Clean architectural SVG gap diagram */}
          <div style={{ paddingTop: 6 }}>
            <svg width="100%" height="120" viewBox="0 0 760 120" fill="none">
              {/* Solid pulse leaving hospital */}
              <path
                d="M10 66 H120 L144 30 L170 96 L194 18 L216 66 H295"
                stroke={PALETTE.teal}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - pulseDraw}
              />
              {/* Fractured quiet gap */}
              <line
                x1="312"
                y1="66"
                x2="510"
                y2="66"
                stroke={PALETTE.crimson}
                strokeWidth="2.5"
                strokeDasharray="8 10"
                opacity={labelOpacity}
              />
              {/* Resume line at late emergency */}
              <path
                d="M526 66 H585 L605 26 L628 96 L650 66 H750"
                stroke={PALETTE.ink}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={labelOpacity}
              />
              {/* Nodes */}
              <circle cx="10" cy="66" r="6" fill={PALETTE.teal} />
              <circle cx="295" cy="66" r="6" fill={PALETTE.teal} />
              <circle cx="526" cy="66" r="6" fill={PALETTE.crimson} opacity={labelOpacity} />

              <text x="10" y="112" fill={PALETTE.ink} fontSize="16" fontWeight="600" fontFamily="var(--font-inter)">
                Hospital discharge
              </text>
              <text
                x="412"
                y="42"
                textAnchor="middle"
                fill={PALETTE.crimson}
                fontSize="16"
                fontWeight="700"
                fontFamily="var(--font-inter)"
                opacity={labelOpacity}
              >
                Unmonitored at home
              </text>
              <text
                x="750"
                y="112"
                textAnchor="end"
                fill={PALETTE.muted}
                fontSize="16"
                fontWeight="500"
                fontFamily="var(--font-inter)"
                opacity={labelOpacity}
              >
                Late readmission
              </text>
            </svg>
          </div>
        </div>

        {/* Right crisp unrounded editorial portrait */}
        <div
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: "4 / 4.8",
            overflow: "hidden",
            borderRadius: 6,
            border: `1px solid ${PALETTE.rule}`,
            backgroundColor: PALETTE.chalk,
            opacity: photoOpacity,
          }}
        >
          <CanvasImage
            src={staticFile("images/hero-sanjeevani.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              scale: photoScale,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              padding: "16px 20px",
              backgroundColor: "rgba(255,255,255,0.94)",
              borderTop: `1px solid ${PALETTE.rule}`,
              fontFamily: "var(--font-inter)",
              fontSize: 15,
              color: PALETTE.muted,
            }}
          >
            Rural households rely on basic voice phones — not smartphone apps.
          </div>
        </div>
      </div>

      <CaptionBar text={CAPTIONS.s1} durationInFrames={durationInFrames} startFrame={12} />
    </StageBackdrop>
  );
};
