import type React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { EASE_OUT_SWISS } from "../lib/theme";

interface MaskedLineProps {
  text: string;
  startFrame: number;
  durationFrames?: number;
  style?: React.CSSProperties;
}

export const MaskedLine: React.FC<MaskedLineProps> = ({
  text,
  startFrame,
  durationFrames = 22,
  style,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(
    frame,
    [startFrame, startFrame + durationFrames],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(...EASE_OUT_SWISS),
    }
  );

  return (
    <div style={{ overflow: "hidden", paddingBottom: 8 }}>
      <div
        style={{
          translate: `0px ${(1 - progress) * 112}%`,
          opacity: interpolate(progress, [0, 0.35], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          ...style,
        }}
      >
        {text}
      </div>
    </div>
  );
};

interface HairlineRuleProps {
  startFrame: number;
  durationFrames?: number;
  color: string;
  width?: number | string;
  height?: number;
}

export const HairlineRule: React.FC<HairlineRuleProps> = ({
  startFrame,
  durationFrames = 24,
  color,
  width = "100%",
  height = 1,
}) => {
  const frame = useCurrentFrame();
  const scaleX = interpolate(
    frame,
    [startFrame, startFrame + durationFrames],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(...EASE_OUT_SWISS),
    }
  );

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: color,
        transformOrigin: "left center",
        scale: `${scaleX} 1`,
      }}
    />
  );
};
