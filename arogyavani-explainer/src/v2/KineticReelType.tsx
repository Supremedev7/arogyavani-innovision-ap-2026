import type React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { EASE_OUT_SWISS } from "../lib/theme";

interface ReelStatementProps {
  lines: Array<{
    text: string;
    color?: string;
    italic?: boolean;
    delay?: number;
  }>;
  startFrame: number;
  size?: number;
  align?: "left" | "center" | "right";
  font?: "serif" | "sans";
  lineHeight?: number;
  letterSpacing?: string;
  style?: React.CSSProperties;
}

/**
 * Full-frame top-explainer-reel typography (NO caption box).
 * Crisp masked baseline rise with staggered line rhythm.
 */
export const ReelStatement: React.FC<ReelStatementProps> = ({
  lines,
  startFrame,
  size = 104,
  align = "left",
  font = "serif",
  lineHeight = 0.96,
  letterSpacing = "-0.035em",
  style,
}) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems:
          align === "center"
            ? "center"
            : align === "right"
              ? "flex-end"
              : "flex-start",
        textAlign: align,
        fontFamily: font === "serif" ? "var(--font-stix)" : "var(--font-inter)",
        fontSize: size,
        fontWeight: 700,
        lineHeight,
        letterSpacing,
        ...style,
      }}
    >
      {lines.map((line, idx) => {
        const s = startFrame + (line.delay ?? idx * 10);
        const t = interpolate(frame, [s, s + 22], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(...EASE_OUT_SWISS),
        });
        return (
          <div key={line.text} style={{ overflow: "hidden", paddingBottom: 10 }}>
            <div
              style={{
                color: line.color,
                fontStyle: line.italic ? "italic" : "normal",
                translate: `0px ${(1 - t) * 112}%`,
                opacity: interpolate(t, [0, 0.3], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              {line.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};

interface BehindTextWordProps {
  word: string;
  color?: string;
  size?: number;
  startFrame?: number;
  driftX?: [number, number];
  top?: number | string;
}

/**
 * Giant editorial display text layered BEHIND 3D foreground objects/UI modules.
 * Gives authentic Apple / Linear launch-reel spatial depth without glows or blur.
 */
export const BehindTextWord: React.FC<BehindTextWordProps> = ({
  word,
  color = "rgba(13, 31, 34, 0.075)",
  size = 290,
  startFrame = 0,
  driftX = [-48, 48],
  top = "50%",
}) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [startFrame, startFrame + 320], driftX, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const op = interpolate(frame, [startFrame, startFrame + 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        display: "flex",
        justifyContent: "center",
        transform: `translateY(-50%) translateX(${x}px)`,
        pointerEvents: "none",
        userSelect: "none",
        opacity: op,
        zIndex: 0,
      }}
    >
      <span
        style={{
          fontFamily: "var(--font-inter)",
          fontSize: size,
          fontWeight: 800,
          letterSpacing: "-0.06em",
          lineHeight: 0.85,
          color,
          whiteSpace: "nowrap",
        }}
      >
        {word}
      </span>
    </div>
  );
};
