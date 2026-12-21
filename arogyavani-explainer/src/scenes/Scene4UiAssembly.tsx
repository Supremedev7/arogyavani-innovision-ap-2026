import type React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CaptionBar } from "../components/CaptionBar";
import { MaskedLine } from "../components/KineticText";
import { StageBackdrop } from "../components/StageBackdrop";
import { UiAssembly3D } from "../components/UiAssembly3D";
import { CAPTIONS } from "../data/filmData";
import { EASE_OUT_SWISS, PALETTE, SAFE_X, SAFE_Y } from "../lib/theme";

const CALLOUTS = [
  { step: "01", title: "CareX Intake", sub: "Discharge uploaded downstream" },
  { step: "02", title: "Voice Call Engine", sub: "Zero-app automated check-ins" },
  { step: "03", title: "Operations Desk", sub: "Live handoffs & 104 / 108 transfer" },
] as const;

export const Scene4UiAssembly: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  const rowOpacity = interpolate(frame, [105, 138], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });

  return (
    <StageBackdrop mode="paper" showGrid>
      {/* Top crisp editorial header */}
      <div
        style={{
          position: "absolute",
          top: SAFE_Y,
          left: SAFE_X,
          right: SAFE_X,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          zIndex: 10,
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
            04 · Product Architecture
          </div>
          <MaskedLine
            text="Our real interface, assembled into one closed loop."
            startFrame={4}
            style={{
              fontFamily: "var(--font-stix)",
              fontSize: 54,
              fontWeight: 600,
              letterSpacing: "-0.03em",
              color: PALETTE.ink,
            }}
          />
        </div>
      </div>

      {/* Real 3D textured UI screenshot assembly */}
      <div
        style={{
          position: "absolute",
          top: 170,
          left: 0,
          right: 0,
          height: 670,
        }}
      >
        <UiAssembly3D width={width} height={670} />
      </div>

      {/* Clean aligned 3-step Swiss labels directly under the 3 snapped 3D frames */}
      <div
        style={{
          position: "absolute",
          left: SAFE_X + 60,
          right: SAFE_X + 60,
          bottom: 138,
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 56,
          opacity: rowOpacity,
          zIndex: 10,
        }}
      >
        {CALLOUTS.map((c, idx) => (
          <div
            key={c.step}
            style={{
              borderTop: `2px solid ${idx === 1 ? PALETTE.teal : PALETTE.ink}`,
              paddingTop: 12,
              fontFamily: "var(--font-inter)",
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: PALETTE.teal, letterSpacing: "0.08em" }}>
              {c.step}
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: PALETTE.ink, marginTop: 2 }}>
              {c.title}
            </div>
            <div style={{ fontSize: 15, color: PALETTE.muted, marginTop: 2 }}>{c.sub}</div>
          </div>
        ))}
      </div>

      <CaptionBar text={CAPTIONS.s4} durationInFrames={durationInFrames} startFrame={10} />
    </StageBackdrop>
  );
};
