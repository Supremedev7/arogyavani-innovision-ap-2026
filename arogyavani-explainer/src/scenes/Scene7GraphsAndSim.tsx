import type React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CaptionBar } from "../components/CaptionBar";
import { HairlineRule } from "../components/KineticText";
import { SourceBadge } from "../components/SourceBadge";
import { StageBackdrop } from "../components/StageBackdrop";
import { AP_BUDGET_BARS, CAPTIONS } from "../data/filmData";
import { EASE_OUT_SWISS, PALETTE, SAFE_X, SAFE_Y } from "../lib/theme";

export const Scene7GraphsAndSim: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const funnel1 = interpolate(frame, [30, 72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });
  const funnel2 = interpolate(frame, [70, 118], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });
  const slopeT = interpolate(frame, [110, 165], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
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
          07 · Budget Scale &amp; Simulated Cost Efficiency
        </div>

        {/* Strict 2-column split: REAL PUBLIC DATA vs ILLUSTRATIVE SIMULATION */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1px 1fr",
            gap: 56,
            alignItems: "stretch",
            flex: 1,
            paddingTop: 28,
            paddingBottom: 16,
          }}
        >
          {/* LEFT: REAL AP PUBLIC DATA */}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: "var(--font-stix)", fontSize: 34, fontWeight: 600, color: PALETTE.ink }}>
                FY 2026–27 Health Budget
              </div>
              <SourceBadge kind="public" label="AP Public Data" />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {AP_BUDGET_BARS.map((bar, idx) => {
                const t = interpolate(frame, [16 + idx * 14, 52 + idx * 14], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.bezier(...EASE_OUT_SWISS),
                });
                return (
                  <div key={bar.label} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontFamily: "var(--font-inter)",
                        fontSize: 17,
                      }}
                    >
                      <span style={{ fontWeight: 600, color: PALETTE.ink }}>{bar.label}</span>
                      <span style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums", color: bar.color }}>
                        ₹{bar.value.toLocaleString()} Cr
                      </span>
                    </div>
                    <div style={{ width: "100%", height: 14, backgroundColor: "#EEF0EC", borderRadius: 2 }}>
                      <div
                        style={{
                          width: `${(bar.value / bar.max) * 100 * t}%`,
                          height: "100%",
                          backgroundColor: bar.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Compact internal self-review slope note */}
            <div
              style={{
                borderTop: `1px solid ${PALETTE.rule}`,
                paddingTop: 18,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontFamily: "var(--font-inter)", fontSize: 14, fontWeight: 700, color: PALETTE.ochre, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Internal Pilot Self-Review · Not External Audit
                </div>
                <div style={{ fontFamily: "var(--font-inter)", fontSize: 17, color: PALETTE.ink, marginTop: 4 }}>
                  Diabetes follow-up: <strong>44.9%</strong> → <strong style={{ color: PALETTE.green }}>60.53%</strong> (+15.63 pp)
                </div>
              </div>
              <svg width="110" height="44" viewBox="0 0 110 44">
                <line x1="8" y1="36" x2="102" y2="8" stroke={PALETTE.green} strokeWidth="3" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - slopeT} />
                <circle cx="8" cy="36" r="4.5" fill={PALETTE.muted} />
                <circle cx="102" cy="8" r="5" fill={PALETTE.green} opacity={slopeT} />
              </svg>
            </div>
          </div>

          {/* 1px Swiss Divider */}
          <div style={{ backgroundColor: PALETTE.rule }} />

          {/* RIGHT: CLEARLY LABELED ILLUSTRATIVE SIMULATION */}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: "var(--font-stix)", fontSize: 34, fontWeight: 600, color: PALETTE.ink }}>
                10,000-Patient Cost Model
              </div>
              <SourceBadge kind="simulation" label="Illustrative Simulation" />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--font-inter)", fontSize: 18, marginBottom: 8 }}>
                  <span style={{ fontWeight: 600, color: PALETTE.muted }}>Baseline: Live LLM on every call</span>
                  <span style={{ fontWeight: 700, color: PALETTE.muted, fontVariantNumeric: "tabular-nums" }}>100% compute</span>
                </div>
                <div style={{ width: "100%", height: 28, backgroundColor: "#EEF0EC", borderRadius: 2 }}>
                  <div style={{ width: `${100 * funnel1}%`, height: "100%", backgroundColor: "#B7C1C2" }} />
                </div>
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--font-inter)", fontSize: 18, marginBottom: 8 }}>
                  <span style={{ fontWeight: 700, color: PALETTE.ink }}>ArogyaVani Rules + Cached Voice</span>
                  <span style={{ fontWeight: 700, color: PALETTE.green, fontVariantNumeric: "tabular-nums" }}>~90% zero AI tokens</span>
                </div>
                <div style={{ width: "100%", height: 34, backgroundColor: "#EEF0EC", borderRadius: 2, display: "flex" }}>
                  <div style={{ width: `${90 * funnel2}%`, height: "100%", backgroundColor: PALETTE.green }} />
                  <div style={{ width: `${10 * funnel2}%`, height: "100%", backgroundColor: PALETTE.teal }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--font-inter)", fontSize: 14, color: PALETTE.muted, marginTop: 8 }}>
                  <span>Green: Keypad 1/2/3 &amp; cached audio (₹0 AI)</span>
                  <span>Teal: ~10% open speech (Gemini)</span>
                </div>
              </div>
            </div>

            <HairlineRule startFrame={95} color={PALETTE.rule} />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
              <div>
                <div style={{ fontFamily: "var(--font-stix)", fontSize: 54, fontWeight: 600, color: PALETTE.teal, lineHeight: 1 }}>
                  100%
                </div>
                <div style={{ fontFamily: "var(--font-inter)", fontSize: 16, color: PALETTE.muted, marginTop: 6 }}>
                  No-phone seniors routed to caretaker &amp; ASHA
                </div>
              </div>
              <div>
                <div style={{ fontFamily: "var(--font-stix)", fontSize: 54, fontWeight: 600, color: PALETTE.ink, lineHeight: 1 }}>
                  2-Step
                </div>
                <div style={{ fontFamily: "var(--font-inter)", fontSize: 16, color: PALETTE.muted, marginTop: 6 }}>
                  Confirmation guard preventing accidental 104/108 dials
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CaptionBar text={CAPTIONS.s7} durationInFrames={durationInFrames} startFrame={10} />
    </StageBackdrop>
  );
};
