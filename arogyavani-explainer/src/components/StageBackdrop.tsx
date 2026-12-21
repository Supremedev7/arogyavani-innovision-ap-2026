import type React from "react";
import { AbsoluteFill } from "remotion";
import { PALETTE } from "../lib/theme";

interface StageBackdropProps {
  mode?: "paper" | "chalk" | "charcoal";
  showGrid?: boolean;
  children: React.ReactNode;
}

export const StageBackdrop: React.FC<StageBackdropProps> = ({
  mode = "paper",
  showGrid = false,
  children,
}) => {
  const bg =
    mode === "charcoal"
      ? PALETTE.charcoal
      : mode === "chalk"
        ? PALETTE.chalk
        : PALETTE.paper;

  const dotColor =
    mode === "charcoal" ? "rgba(255,255,255,0.06)" : "rgba(13,31,34,0.055)";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        color: mode === "charcoal" ? PALETTE.inkOnDark : PALETTE.ink,
        overflow: "hidden",
      }}
    >
      {showGrid && (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(to right, ${dotColor} 1px, transparent 1px), linear-gradient(to bottom, ${dotColor} 1px, transparent 1px)`,
            backgroundSize: "96px 96px",
            pointerEvents: "none",
          }}
        />
      )}
      {children}
    </AbsoluteFill>
  );
};
