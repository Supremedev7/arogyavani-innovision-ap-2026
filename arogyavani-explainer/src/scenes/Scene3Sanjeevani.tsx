import type React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CaptionBar } from "../components/CaptionBar";
import { HairlineRule, MaskedLine } from "../components/KineticText";
import { SourceBadge } from "../components/SourceBadge";
import { StageBackdrop } from "../components/StageBackdrop";
import {
  CAPTIONS,
  GO_185_BARS,
  SANJEEVANI_DISAMBIGUATION,
  SANJEEVANI_KPIS,
} from "../data/filmData";
import { EASE_OUT_SWISS, PALETTE, SAFE_X, SAFE_Y } from "../lib/theme";

export const Scene3Sanjeevani: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const noteOpacity = interpolate(frame, [160, 195], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <StageBackdrop mode="chalk">
      <div
        style={{
          position: "absolute",
          inset: `${SAFE_Y}px ${SAFE_X}px 140px ${SAFE_X}px`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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
            03 · Project Sanjeevani Context
          </div>
          <SourceBadge kind="public" label="G.O. No. 185 · Dec 2026" />
        </div>

        {/* Title */}
        <div>
          <MaskedLine
            text="Built downstream of Project Sanjeevani."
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

        {/* 3-Column Disambiguation Strip */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 24,
          }}
        >
          {SANJEEVANI_DISAMBIGUATION.map((item, idx) => {
            const op = interpolate(frame, [18 + idx * 10, 42 + idx * 10], [0, item.highlighted ? 1 : 0.48], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(...EASE_OUT_SWISS),
            });
            return (
              <div
                key={item.name}
                style={{
                  borderTop: `${item.highlighted ? 3 : 1}px solid ${item.highlighted ? PALETTE.teal : PALETTE.rule}`,
                  paddingTop: 18,
                  paddingRight: 16,
                  opacity: op,
                }}
              >
                <div style={{ fontFamily: "var(--font-stix)", fontSize: 28, fontWeight: 600, color: PALETTE.ink }}>
                  {item.name}
                </div>
                <div style={{ fontFamily: "var(--font-inter)", fontSize: 14, fontWeight: 600, color: item.highlighted ? PALETTE.teal : PALETTE.muted, marginTop: 4 }}>
                  {item.org}
                </div>
                <div style={{ fontFamily: "var(--font-inter)", fontSize: 15, color: PALETTE.muted, marginTop: 8, lineHeight: 1.45 }}>
                  {item.role}
                </div>
              </div>
            );
          })}
        </div>

        <HairlineRule startFrame={44} color={PALETTE.rule} />

        {/* Bottom 2-part row: 4 KPI cells + G.O. 185 Bar Chart */}
        <div style={{ display: "grid", gridTemplateColumns: "0.95fr 1.05fr", gap: 60, alignItems: "end" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
            {SANJEEVANI_KPIS.map((kpi, idx) => {
              const p = interpolate(frame, [52 + idx * 10, 78 + idx * 10], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(...EASE_OUT_SWISS),
              });
              return (
                <div
                  key={kpi.label}
                  style={{
                    borderLeft: `2px solid ${idx === 0 ? PALETTE.teal : PALETTE.rule}`,
                    paddingLeft: 18,
                    opacity: p,
                    translate: `0px ${(1 - p) * 14}px`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-stix)",
                      fontSize: 54,
                      fontWeight: 600,
                      lineHeight: 1,
                      fontVariantNumeric: "tabular-nums",
                      color: PALETTE.ink,
                    }}
                  >
                    {kpi.value}
                  </div>
                  <div style={{ fontFamily: "var(--font-inter)", fontSize: 15, color: PALETTE.muted, marginTop: 8 }}>
                    {kpi.label}
                  </div>
                </div>
              );
            })}
          </div>

          {/* G.O. 185 5-year outlay vertical SVG chart */}
          <div
            style={{
              backgroundColor: PALETTE.paper,
              border: `1px solid ${PALETTE.rule}`,
              borderRadius: 6,
              padding: "28px 36px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 20 }}>
              <div style={{ fontFamily: "var(--font-inter)", fontSize: 18, fontWeight: 700, color: PALETTE.ink }}>
                5-Year Sanctioned Funding (₹ Crore)
              </div>
              <div
                style={{
                  fontFamily: "var(--font-inter)",
                  fontSize: 14,
                  fontWeight: 700,
                  color: PALETTE.ochre,
                  opacity: noteOpacity,
                }}
              >
                Excludes AI / LLM / cloud compute
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 36, alignItems: "end", height: 170 }}>
              {GO_185_BARS.map((bar, idx) => {
                const start = 80 + idx * 24;
                const t = interpolate(frame, [start, start + 34], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.bezier(...EASE_OUT_SWISS),
                });
                const h = Math.round((bar.value / 460) * 125 * t);
                return (
                  <div key={bar.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                    <div
                      style={{
                        fontFamily: "var(--font-inter)",
                        fontSize: 22,
                        fontWeight: 700,
                        fontVariantNumeric: "tabular-nums",
                        color: bar.color,
                        opacity: t,
                      }}
                    >
                      ₹{bar.value}
                    </div>
                    <div
                      style={{
                        width: "76%",
                        height: h,
                        backgroundColor: bar.color,
                        borderRadius: "2px 2px 0 0",
                      }}
                    />
                    <div style={{ textAlign: "center", fontFamily: "var(--font-inter)" }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: PALETTE.ink }}>{bar.label}</div>
                      <div style={{ fontSize: 12, color: PALETTE.muted }}>{bar.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <CaptionBar text={CAPTIONS.s3} durationInFrames={durationInFrames} startFrame={10} />
    </StageBackdrop>
  );
};
