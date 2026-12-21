import type React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { EASE_OUT_SWISS, PALETTE, SAFE_X } from "../lib/theme";

interface CaptionBarProps {
  text: string;
  durationInFrames: number;
  dark?: boolean;
  startFrame?: number;
}

/**
 * Clean top-YouTuber word-by-word active highlight caption bar.
 * Zero glow, zero neon, crisp flat Swiss readability.
 */
export const CaptionBar: React.FC<CaptionBarProps> = ({
  text,
  durationInFrames,
  dark = false,
  startFrame = 10,
}) => {
  const frame = useCurrentFrame();
  const words = text.split(/\s+/);
  const usable = Math.max(1, durationInFrames - startFrame - 24);
  const exactWordIndex = ((frame - startFrame) / usable) * words.length;

  // Group into clean 9-word pages so the bar stays compact like Vox / MKBHD captions
  const PAGE_SIZE = 10;
  const clampedIdx = Math.max(0, Math.min(words.length - 1, Math.floor(exactWordIndex)));
  const page = Math.floor(clampedIdx / PAGE_SIZE);
  const pageWords = words.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const localActive = clampedIdx - page * PAGE_SIZE;

  const entryOpacity = interpolate(frame, [startFrame - 6, startFrame + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });
  const exitOpacity = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames - 4],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_X,
        right: SAFE_X,
        bottom: 42,
        display: "flex",
        justifyContent: "center",
        opacity: Math.min(entryOpacity, exitOpacity),
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "6px 10px",
          padding: "14px 26px",
          borderRadius: 8,
          backgroundColor: dark
            ? "rgba(24, 33, 35, 0.94)"
            : "rgba(255, 255, 255, 0.96)",
          border: `1px solid ${dark ? PALETTE.ruleDark : PALETTE.rule}`,
          maxWidth: 1320,
        }}
      >
        {pageWords.map((word, idx) => {
          const isCurrent = idx === localActive;
          const isPast = idx < localActive;
          return (
            <span
              key={`${page}-${idx}`}
              style={{
                fontSize: 25,
                lineHeight: 1.32,
                fontWeight: isCurrent ? 700 : 500,
                color: isCurrent
                  ? dark
                    ? "#FFFFFF"
                    : PALETTE.ink
                  : isPast
                    ? dark
                      ? "#D3DFE1"
                      : PALETTE.ink
                    : dark
                      ? "#718689"
                      : "#8A9B9E",
                borderBottom: isCurrent
                  ? `2.5px solid ${dark ? "#56BFAE" : PALETTE.teal}`
                  : "2.5px solid transparent",
                paddingBottom: 1,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
