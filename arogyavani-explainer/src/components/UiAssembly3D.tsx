import type React from "react";
import {
  CanvasImage,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { EASE_IN_OUT_SWISS, EASE_OUT_SWISS, PALETTE } from "../lib/theme";

interface UiCardSpec {
  src: string;
  title: string;
  startX: number;
  startY: number;
  startZ: number;
  midX: number;
  midZ: number;
  midRotY: number;
  endX: number;
}

const CARDS: UiCardSpec[] = [
  {
    src: "screenshots/03-carex-intake.png",
    title: "CareX Intake",
    startX: -640,
    startY: 160,
    startZ: 220,
    midX: -545,
    midZ: -80,
    midRotY: 22,
    endX: -560,
  },
  {
    src: "screenshots/04-voice-line.png",
    title: "Voice Call Engine",
    startX: 0,
    startY: -180,
    startZ: 260,
    midX: 0,
    midZ: 90,
    midRotY: 0,
    endX: 0,
  },
  {
    src: "screenshots/05-operations-desk.png",
    title: "Operations Desk",
    startX: 640,
    startY: 140,
    startZ: 220,
    midX: 545,
    midZ: -80,
    midRotY: -22,
    endX: 560,
  },
];

export const UiAssembly3D: React.FC<{ width: number; height: number }> = ({
  width,
  height,
}) => {
  const frame = useCurrentFrame();

  const settleT = interpolate(frame, [160, 275], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_IN_OUT_SWISS),
  });

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1800,
        perspectiveOrigin: "50% 48%",
      }}
    >
      {/* Clean hairline SVG connectors appearing as frames snap into alignment */}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: interpolate(frame, [120, 165], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <line
          x1={width / 2 - 285}
          y1={height / 2}
          x2={width / 2 - 255}
          y2={height / 2}
          stroke={PALETTE.teal}
          strokeWidth="2.5"
        />
        <line
          x1={width / 2 + 255}
          y1={height / 2}
          x2={width / 2 + 285}
          y2={height / 2}
          stroke={PALETTE.teal}
          strokeWidth="2.5"
        />
      </svg>

      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          transformStyle: "preserve-3d",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {CARDS.map((card, idx) => {
          const enterStart = 8 + idx * 14;
          const enterT = interpolate(frame, [enterStart, enterStart + 58], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(...EASE_OUT_SWISS),
          });

          const x = interpolate(
            settleT,
            [0, 1],
            [interpolate(enterT, [0, 1], [card.startX, card.midX]), card.endX]
          );
          const y =
            interpolate(enterT, [0, 1], [card.startY, 0]) +
            Math.sin((frame + idx * 24) * 0.03) * 7 * (1 - settleT);
          const z = interpolate(
            settleT,
            [0, 1],
            [interpolate(enterT, [0, 1], [card.startZ, card.midZ]), idx === 1 ? 16 : 0]
          );
          const rotY = interpolate(settleT, [0, 1], [card.midRotY, 0]);
          const rotX = interpolate(settleT, [0, 1], [10, 0]);
          const opacity = interpolate(enterT, [0, 0.25], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          return (
            <div
              key={card.src}
              style={{
                position: "absolute",
                width: 510,
                borderRadius: 10,
                backgroundColor: PALETTE.chalk,
                border: `1px solid ${idx === 1 ? PALETTE.teal : PALETTE.rule}`,
                padding: 8,
                transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
                boxShadow: "0 24px 50px -28px rgba(13, 31, 34, 0.24)",
                opacity,
                zIndex: idx === 1 ? 3 : 1,
              }}
            >
              {/* Minimalist flat window chrome strip */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "4px 6px 8px 6px",
                  fontFamily: "var(--font-inter)",
                  fontSize: 12,
                  fontWeight: 600,
                  color: PALETTE.muted,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                <span>{card.title}</span>
                <span style={{ color: PALETTE.teal }}>Live Route</span>
              </div>
              <div
                style={{
                  width: "100%",
                  aspectRatio: "16 / 10",
                  overflow: "hidden",
                  borderRadius: 4,
                  border: `1px solid ${PALETTE.rule}`,
                  backgroundColor: PALETTE.paper,
                }}
              >
                <CanvasImage
                  src={staticFile(card.src)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
