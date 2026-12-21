import type React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CaptionBar } from "../components/CaptionBar";
import { HairlineRule, MaskedLine } from "../components/KineticText";
import { SourceBadge } from "../components/SourceBadge";
import { StageBackdrop } from "../components/StageBackdrop";
import { AGENCY_SURVEY_BARS, CAPTIONS } from "../data/filmData";
import { EASE_OUT_SWISS, PALETTE, SAFE_X, SAFE_Y } from "../lib/theme";

export const Scene2SurveyData: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const lakhCount = Math.round(
    interpolate(frame, [16, 78], [0, 80], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(...EASE_OUT_SWISS),
    })
  );

  const ncdCount = interpolate(frame, [42, 108], [0, 2.86], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });

  return (
    <StageBackdrop mode="paper">
      <div
        style={{
          position: "absolute",
          inset: `${SAFE_Y}px ${SAFE_X}px 140px ${SAFE_X}px`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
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
            02 · Andhra Pradesh Field Data
          </div>
          <SourceBadge kind="public" label="AP Public Data · Dec 2026" />
        </div>

        {/* Main 2-column Swiss spread */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "0.92fr 1.08fr",
            gap: 80,
            alignItems: "center",
          }}
        >
          {/* Left hero scale stat */}
          <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
            <div style={{ fontFamily: "var(--font-inter)", fontSize: 18, color: PALETTE.muted }}>
              Residents managing severe chronic illness (CM statement)
            </div>
            <div
              style={{
                fontFamily: "var(--font-stix)",
                fontSize: 128,
                fontWeight: 600,
                lineHeight: 0.94,
                letterSpacing: "-0.04em",
                fontVariantNumeric: "tabular-nums",
                color: PALETTE.ink,
              }}
            >
              {lakhCount} Lakh
            </div>
            <HairlineRule startFrame={30} color={PALETTE.rule} height={1.5} />
            <div style={{ display: "flex", gap: 48, paddingTop: 4 }}>
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-stix)",
                    fontSize: 48,
                    fontWeight: 600,
                    fontVariantNumeric: "tabular-nums",
                    color: PALETTE.teal,
                  }}
                >
                  {ncdCount.toFixed(2)} Cr
                </div>
                <div style={{ fontFamily: "var(--font-inter)", fontSize: 16, color: PALETTE.muted, marginTop: 4 }}>
                  Adults screened in NCD 4.0
                </div>
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-stix)",
                    fontSize: 48,
                    fontWeight: 600,
                    fontVariantNumeric: "tabular-nums",
                    color: PALETTE.ink,
                  }}
                >
                  11,873
                </div>
                <div style={{ fontFamily: "var(--font-inter)", fontSize: 16, color: PALETTE.muted, marginTop: 4 }}>
                  Operational AAM clinics
                </div>
              </div>
            </div>
          </div>

          {/* Right SVG Survey Bar Chart */}
          <div
            style={{
              backgroundColor: PALETTE.chalk,
              border: `1px solid ${PALETTE.rule}`,
              borderRadius: 6,
              padding: "44px 48px",
              display: "flex",
              flexDirection: "column",
              gap: 32,
            }}
          >
            <div>
              <MaskedLine
                text="Visakhapatnam Tribal Agency Survey"
                startFrame={20}
                style={{
                  fontFamily: "var(--font-stix)",
                  fontSize: 34,
                  fontWeight: 600,
                  color: PALETTE.ink,
                }}
              />
              <div
                style={{
                  fontFamily: "var(--font-inter)",
                  fontSize: 16,
                  color: PALETTE.muted,
                  marginTop: 6,
                }}
              >
                2024–26 field study · 150 beneficiaries, 80 hospital staff, 40 officials
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
              {AGENCY_SURVEY_BARS.map((bar, idx) => {
                const start = 52 + idx * 32;
                const progress = interpolate(frame, [start, start + 38], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.bezier(...EASE_OUT_SWISS),
                });
                const barWidth = Math.max(bar.value === 0 ? 1.5 : 0, bar.value * progress);
                return (
                  <div key={bar.label} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        fontFamily: "var(--font-inter)",
                      }}
                    >
                      <span style={{ fontSize: 19, fontWeight: 600, color: PALETTE.ink }}>
                        {bar.label}
                      </span>
                      <span
                        style={{
                          fontSize: 28,
                          fontWeight: 700,
                          fontVariantNumeric: "tabular-nums",
                          color: bar.color,
                          opacity: interpolate(progress, [0, 0.25], [0, 1], {
                            extrapolateLeft: "clamp",
                            extrapolateRight: "clamp",
                          }),
                        }}
                      >
                        {bar.display}
                      </span>
                    </div>
                    <div
                      style={{
                        width: "100%",
                        height: 18,
                        backgroundColor: "#EEF0EC",
                        borderRadius: 2,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${barWidth}%`,
                          height: "100%",
                          backgroundColor: bar.color,
                        }}
                      />
                    </div>
                    <div style={{ fontFamily: "var(--font-inter)", fontSize: 14, color: PALETTE.muted }}>
                      {bar.note}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quiet bottom line */}
        <div style={{ height: 1 }} />
      </div>

      <CaptionBar text={CAPTIONS.s2} durationInFrames={durationInFrames} startFrame={10} />
    </StageBackdrop>
  );
};
