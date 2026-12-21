import type React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CaptionBar } from "../components/CaptionBar";
import { Handset3D } from "../components/Handset3D";
import { MaskedLine } from "../components/KineticText";
import { StageBackdrop } from "../components/StageBackdrop";
import { CAPTIONS } from "../data/filmData";
import { EASE_OUT_SWISS, PALETTE, SAFE_X, SAFE_Y } from "../lib/theme";

export const Scene5VoiceCall: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const press1Frame = 155;
  const screenState = frame >= press1Frame + 8 ? "ok" : "incoming";

  const rows = [
    {
      key: "1",
      title: "Taken / Feeling fine",
      desc: "Logs NORMAL status and sends a calm green update to the family caretaker.",
      accent: "#56BFAE",
      at: 65,
      active: frame >= press1Frame + 6,
    },
    {
      key: "2",
      title: "Missed dose / Mild issue",
      desc: "Schedules a follow-up reminder and alerts the caretaker to check in.",
      accent: "#D9923B",
      at: 90,
      active: false,
    },
    {
      key: "NP",
      title: "No phone in household?",
      desc: "Automatically bypasses calling and routes straight to caretaker + ASHA/ANM worker.",
      accent: "#9CB0B3",
      at: 115,
      active: false,
    },
  ];

  return (
    <StageBackdrop mode="charcoal">
      <div
        style={{
          position: "absolute",
          inset: `${SAFE_Y}px ${SAFE_X}px 140px ${SAFE_X}px`,
          display: "grid",
          gridTemplateColumns: "0.78fr 1.22fr",
          gap: 64,
          alignItems: "center",
        }}
      >
        {/* Left: Matte anodized 3D 2G keypad handset */}
        <div style={{ width: "100%", height: 700, position: "relative" }}>
          <Handset3D
            width={620}
            height={700}
            pressKey1At={press1Frame}
            screenState={screenState}
          />
        </div>

        {/* Right: Crisp English call flow */}
        <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
          <div
            style={{
              fontFamily: "var(--font-inter)",
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#56BFAE",
            }}
          >
            05 · Inside One Automated Check-In
          </div>

          <MaskedLine
            text="No apps. Any keypad phone."
            startFrame={8}
            style={{
              fontFamily: "var(--font-stix)",
              fontSize: 64,
              fontWeight: 600,
              letterSpacing: "-0.03em",
              color: PALETTE.inkOnDark,
            }}
          />

          <div
            style={{
              backgroundColor: PALETTE.charcoalCard,
              border: `1px solid ${PALETTE.ruleDark}`,
              borderRadius: 6,
              padding: "22px 28px",
              fontFamily: "var(--font-stix)",
              fontSize: 28,
              fontStyle: "italic",
              color: "#E2EAEB",
              opacity: interpolate(frame, [28, 52], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            “Have you taken your morning and night medicines on time?”
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {rows.map((r) => {
              const p = interpolate(frame, [r.at, r.at + 26], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(...EASE_OUT_SWISS),
              });
              return (
                <div
                  key={r.key}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 22,
                    padding: "18px 24px",
                    borderRadius: 6,
                    backgroundColor: r.active ? "#173127" : PALETTE.charcoalCard,
                    border: `1px solid ${r.active ? "#2E8A5E" : PALETTE.ruleDark}`,
                    opacity: p,
                    translate: `${(1 - p) * 20}px 0px`,
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 4,
                      backgroundColor: r.active ? "#1A6B45" : "#222E30",
                      border: `1px solid ${r.accent}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: "var(--font-inter)",
                      fontSize: 20,
                      fontWeight: 700,
                      color: "#FFFFFF",
                      flexShrink: 0,
                    }}
                  >
                    {r.key}
                  </div>
                  <div style={{ fontFamily: "var(--font-inter)" }}>
                    <div style={{ fontSize: 21, fontWeight: 700, color: "#FFFFFF" }}>
                      {r.title}
                    </div>
                    <div style={{ fontSize: 16, color: PALETTE.mutedOnDark, marginTop: 3 }}>
                      {r.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <CaptionBar text={CAPTIONS.s5} durationInFrames={durationInFrames} startFrame={10} dark />
    </StageBackdrop>
  );
};
