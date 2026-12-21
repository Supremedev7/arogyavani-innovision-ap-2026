import type React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MaskedLine } from "../components/KineticText";
import { StageBackdrop } from "../components/StageBackdrop";
import { EASE_OUT_SWISS, PALETTE } from "../lib/theme";

export const Scene8Finale: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const pulseDraw = interpolate(frame, [8, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });
  const urlOpacity = interpolate(frame, [52, 82], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <StageBackdrop mode="charcoal">
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          opacity: fadeOut,
        }}
      >
        {/* Minimal crisp pulse mark */}
        <svg width="160" height="54" viewBox="0 0 160 54" fill="none">
          <path
            d="M8 29 H48 L62 11 L78 44 L94 17 L106 29 H152"
            stroke="#56BFAE"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - pulseDraw}
          />
        </svg>

        <MaskedLine
          text="arogyavani"
          startFrame={18}
          style={{
            fontFamily: "var(--font-stix)",
            fontSize: 96,
            fontWeight: 600,
            letterSpacing: "-0.04em",
            color: PALETTE.inkOnDark,
          }}
        />

        <div
          style={{
            fontFamily: "var(--font-inter)",
            fontSize: 26,
            fontWeight: 400,
            color: PALETTE.mutedOnDark,
            opacity: urlOpacity,
          }}
        >
          Closed-loop voice follow-up for Project Sanjeevani.
        </div>

        <div
          style={{
            marginTop: 18,
            padding: "16px 32px",
            borderRadius: 6,
            border: `1px solid ${PALETTE.ruleDark}`,
            backgroundColor: PALETTE.charcoalCard,
            fontFamily: "var(--font-inter)",
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: "0.01em",
            color: "#FFFFFF",
            opacity: urlOpacity,
          }}
        >
          arogyavani-innovision-ap-2026.vercel.app/live-call
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 48,
            fontFamily: "var(--font-inter)",
            fontSize: 15,
            color: "#718689",
            opacity: urlOpacity,
          }}
        >
          Innovision AP 2026 · Team SwarnaCare · Hackathon prototype using fictional patient records
        </div>
      </div>
    </StageBackdrop>
  );
};
