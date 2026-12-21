import type React from "react";
import { PALETTE } from "../lib/theme";

interface SourceBadgeProps {
  kind: "public" | "simulation" | "self-review";
  label: string;
  dark?: boolean;
}

export const SourceBadge: React.FC<SourceBadgeProps> = ({
  kind,
  label,
  dark = false,
}) => {
  const dot =
    kind === "public"
      ? PALETTE.teal
      : kind === "simulation"
        ? PALETTE.green
        : PALETTE.ochre;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 16px",
        borderRadius: 4,
        border: `1px solid ${dark ? PALETTE.ruleDark : PALETTE.rule}`,
        backgroundColor: dark ? PALETTE.charcoalCard : PALETTE.chalk,
        fontSize: 15,
        fontWeight: 600,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color: dark ? PALETTE.mutedOnDark : PALETTE.muted,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: 99,
          backgroundColor: dot,
          display: "inline-block",
        }}
      />
      <span>{label}</span>
    </div>
  );
};
