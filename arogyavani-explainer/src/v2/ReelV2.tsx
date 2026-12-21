import type React from "react";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadStix } from "@remotion/google-fonts/STIXTwoText";
import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import {
  AbsoluteFill,
  CanvasImage,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Handset3D } from "../components/Handset3D";
import { HairlineRule } from "../components/KineticText";
import { SourceBadge } from "../components/SourceBadge";
import { StageBackdrop } from "../components/StageBackdrop";
import {
  AGENCY_SURVEY_BARS,
  AP_BUDGET_BARS,
  GO_185_BARS,
  SANJEEVANI_KPIS,
} from "../data/filmData";
import { EASE_OUT_SWISS, PALETTE, SAFE_X, SAFE_Y } from "../lib/theme";
import { BehindTextWord, ReelStatement } from "./KineticReelType";
import { ModularWebBuild3D, SNAP_FRAMES } from "./ModularWebBuild3D";

const { fontFamily: stixFamily } = loadStix("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});
loadStix("italic", { weights: ["400", "500"], subsets: ["latin"] });
const { fontFamily: interFamily } = loadInter("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const Sfx: React.FC<{ file: string; from: number; volume?: number }> = ({
  file,
  from,
  volume = 0.55,
}) => (
  <Sequence from={from} layout="none">
    <Audio src={staticFile(`audio/${file}`)} volume={volume} />
  </Sequence>
);

// --- REEL SCENE 1: KINETIC HOOK + BEHIND TEXT ---
const R1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const imgScale = interpolate(frame, [0, 180], [1.08, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const imgOp = interpolate(frame, [18, 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });
  const lineDraw = interpolate(frame, [52, 118], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });

  return (
    <StageBackdrop mode="paper">
      <Sfx file="sfx_whoosh.wav" from={4} volume={0.35} />
      <Sfx file="sfx_tick.wav" from={52} volume={0.35} />
      <BehindTextWord
        word="HOME CARE"
        size={270}
        top="50%"
        driftX={[-60, 60]}
        color="rgba(13,31,34,0.055)"
      />

      <div
        style={{
          position: "absolute",
          inset: `${SAFE_Y}px ${SAFE_X}px`,
          display: "grid",
          gridTemplateColumns: "1.15fr 0.85fr",
          gap: 64,
          alignItems: "center",
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
          <ReelStatement
            startFrame={4}
            size={104}
            lines={[
              { text: "Recovery starts" },
              { text: "at home.", color: PALETTE.teal, italic: true },
              { text: "Follow-up stops.", color: PALETTE.muted, delay: 44 },
            ]}
          />
          <svg width="100%" height="84" viewBox="0 0 680 84" fill="none">
            <path
              d="M6 44 H110 L132 14 L156 72 L178 12 L198 44 H270"
              stroke={PALETTE.teal}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - lineDraw}
            />
            <line
              x1="286"
              y1="44"
              x2="450"
              y2="44"
              stroke={PALETTE.crimson}
              strokeWidth="3"
              strokeDasharray="9 10"
              opacity={interpolate(frame, [90, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
            />
            <circle cx="458" cy="44" r="6" fill={PALETTE.crimson} opacity={interpolate(frame, [100, 125], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
            <text
              x="476"
              y="50"
              fill={PALETTE.crimson}
              fontSize="20"
              fontWeight="700"
              fontFamily="var(--font-inter)"
              opacity={interpolate(frame, [100, 125], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
            >
              Silent gap
            </text>
          </svg>
        </div>

        <div
          style={{
            width: "100%",
            aspectRatio: "4 / 4.8",
            borderRadius: 10,
            overflow: "hidden",
            border: `1px solid ${PALETTE.rule}`,
            backgroundColor: PALETTE.chalk,
            opacity: imgOp,
            boxShadow: "0 30px 60px -30px rgba(13,31,34,0.28)",
          }}
        >
          <CanvasImage
            src={staticFile("images/hero-sanjeevani.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover", scale: imgScale }}
          />
        </div>
      </div>
    </StageBackdrop>
  );
};

// --- REEL SCENE 2: SURVEY SHOCKWAVE (NO BOXED CAPTIONS) ---
const R2Survey: React.FC = () => {
  const frame = useCurrentFrame();
  const count = Math.round(
    interpolate(frame, [12, 62], [0, 80], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(...EASE_OUT_SWISS),
    })
  );

  return (
    <StageBackdrop mode="paper">
      <Sfx file="sfx_tick.wav" from={32} volume={0.35} />
      <Sfx file="sfx_tick.wav" from={58} volume={0.35} />
      <Sfx file="sfx_tick.wav" from={84} volume={0.35} />
      <BehindTextWord
        word="80 LAKH"
        size={310}
        top="50%"
        driftX={[55, -55]}
        color="rgba(13,31,34,0.05)"
      />

      <div
        style={{
          position: "absolute",
          inset: `${SAFE_Y}px ${SAFE_X}px`,
          display: "grid",
          gridTemplateColumns: "0.86fr 1.14fr",
          gap: 72,
          alignItems: "center",
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <SourceBadge kind="public" label="AP Public Data · Dec 2026" />
          <div
            style={{
              fontFamily: "var(--font-stix)",
              fontSize: 152,
              fontWeight: 700,
              lineHeight: 0.9,
              letterSpacing: "-0.045em",
              color: PALETTE.ink,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {count}L
          </div>
          <div style={{ fontFamily: "var(--font-inter)", fontSize: 28, fontWeight: 600, color: PALETTE.muted, lineHeight: 1.3 }}>
            Residents managing severe chronic illness across Andhra Pradesh.
          </div>
        </div>

        <div
          style={{
            backgroundColor: PALETTE.chalk,
            border: `1px solid ${PALETTE.rule}`,
            borderRadius: 10,
            padding: "46px 50px",
            display: "flex",
            flexDirection: "column",
            gap: 32,
          }}
        >
          <ReelStatement
            startFrame={10}
            size={40}
            font="serif"
            lines={[{ text: "Visakhapatnam Tribal Agency Survey" }]}
          />
          {AGENCY_SURVEY_BARS.map((bar, idx) => {
            const p = interpolate(frame, [32 + idx * 24, 68 + idx * 24], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(...EASE_OUT_SWISS),
            });
            return (
              <div key={bar.label} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: "var(--font-inter)" }}>
                  <span style={{ fontSize: 20, fontWeight: 600, color: PALETTE.ink }}>{bar.label}</span>
                  <span style={{ fontSize: 34, fontWeight: 800, color: bar.color, fontVariantNumeric: "tabular-nums" }}>{bar.display}</span>
                </div>
                <div style={{ width: "100%", height: 22, backgroundColor: "#EEF0EC", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ width: `${Math.max(bar.value === 0 ? 2 : 0, bar.value * p)}%`, height: "100%", backgroundColor: bar.color }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </StageBackdrop>
  );
};

// --- REEL SCENE 3: PROJECT SANJEEVANI + G.O. 185 ---
const R3Sanjeevani: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <StageBackdrop mode="chalk">
      <Sfx file="sfx_whoosh.wav" from={2} volume={0.32} />
      <Sfx file="sfx_tick.wav" from={60} volume={0.35} />
      <BehindTextWord
        word="SANJEEVANI"
        size={260}
        top="50%"
        driftX={[-50, 50]}
        color="rgba(11,110,114,0.06)"
      />

      <div
        style={{
          position: "absolute",
          inset: `${SAFE_Y}px ${SAFE_X}px`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <ReelStatement
            startFrame={4}
            size={84}
            lines={[
              { text: "One backbone." },
              { text: "Zero room for AI bloat.", color: PALETTE.teal, italic: true },
            ]}
          />
          <SourceBadge kind="public" label="G.O. No. 185 · Dec 2026" />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "end" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 36 }}>
            {SANJEEVANI_KPIS.map((k, idx) => {
              const p = interpolate(frame, [18 + idx * 10, 42 + idx * 10], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(...EASE_OUT_SWISS),
              });
              return (
                <div key={k.label} style={{ borderLeft: `3px solid ${idx === 0 ? PALETTE.teal : PALETTE.rule}`, paddingLeft: 20, opacity: p, translate: `0px ${(1 - p) * 18}px` }}>
                  <div style={{ fontFamily: "var(--font-stix)", fontSize: 70, fontWeight: 700, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{k.value}</div>
                  <div style={{ fontFamily: "var(--font-inter)", fontSize: 18, color: PALETTE.muted, marginTop: 8 }}>{k.label}</div>
                </div>
              );
            })}
          </div>

          <div style={{ backgroundColor: PALETTE.paper, border: `1px solid ${PALETTE.rule}`, borderRadius: 10, padding: "34px 40px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 24, fontFamily: "var(--font-inter)" }}>
              <span style={{ fontSize: 21, fontWeight: 700 }}>5-Year Outlay (₹ Cr)</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: PALETTE.ochre }}>Excludes AI / LLM compute</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 32, alignItems: "end", height: 220 }}>
              {GO_185_BARS.map((bar, idx) => {
                const t = interpolate(frame, [46 + idx * 18, 82 + idx * 18], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.bezier(...EASE_OUT_SWISS),
                });
                return (
                  <div key={bar.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                    <span style={{ fontFamily: "var(--font-inter)", fontSize: 26, fontWeight: 800, color: bar.color, fontVariantNumeric: "tabular-nums" }}>₹{bar.value}</span>
                    <div style={{ width: "80%", height: Math.round((bar.value / 460) * 155 * t), backgroundColor: bar.color, borderRadius: "3px 3px 0 0" }} />
                    <span style={{ fontFamily: "var(--font-inter)", fontSize: 15, fontWeight: 600, textAlign: "center" }}>{bar.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </StageBackdrop>
  );
};

// --- REEL SCENE 4: LIVE MODULAR 3D WEBSITE BUILD WITH SNAP SFX ---
const R4ModularBuild: React.FC = () => (
  <StageBackdrop mode="paper" showGrid>
    <Sfx file="sfx_whoosh.wav" from={6} volume={0.4} />
    {SNAP_FRAMES.map((sf) => (
      <Sfx key={sf} file="sfx_snap.wav" from={sf} volume={0.5} />
    ))}
    <Sfx file="sfx_chime.wav" from={210} volume={0.28} />
    <ModularWebBuild3D />
  </StageBackdrop>
);

// --- REEL SCENE 5: 3D HANDSET + BEHIND TEXT + REAL DTMF SFX ---
const R5Handset: React.FC = () => {
  const frame = useCurrentFrame();
  const pressAt = 96;
  const ok = frame >= pressAt + 8;

  return (
    <StageBackdrop mode="charcoal">
      <Sfx file="sfx_whoosh.wav" from={4} volume={0.35} />
      <Sfx file="sfx_dtmf_1.wav" from={pressAt} volume={0.5} />
      <Sfx file="sfx_chime.wav" from={pressAt + 12} volume={0.25} />
      <BehindTextWord
        word="NO APPS"
        size={320}
        top="50%"
        driftX={[-40, 40]}
        color="rgba(255,255,255,0.045)"
      />

      <div
        style={{
          position: "absolute",
          inset: `${SAFE_Y}px ${SAFE_X}px`,
          display: "grid",
          gridTemplateColumns: "0.78fr 1.22fr",
          gap: 64,
          alignItems: "center",
          zIndex: 2,
        }}
      >
        <div style={{ width: "100%", height: 740 }}>
          <Handset3D
            width={620}
            height={740}
            pressKey1At={pressAt}
            screenState={ok ? "ok" : "incoming"}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
          <ReelStatement
            startFrame={6}
            size={96}
            lines={[
              { text: "One call.", color: "#FFFFFF" },
              { text: "Press 1, 2, or 3.", color: "#56BFAE", italic: true },
              { text: "Or route to ASHA.", color: "#9CB0B3", delay: 32 },
            ]}
          />
          <HairlineRule startFrame={40} color={PALETTE.ruleDark} />
          <div style={{ fontFamily: "var(--font-inter)", fontSize: 28, color: ok ? "#56BFAE" : "#D3DFE1", fontWeight: 600 }}>
            {ok
              ? "Key 1 confirmed — caretaker updated automatically."
              : "Works on any 2G keypad phone in the patient’s own language."}
          </div>
        </div>
      </div>
    </StageBackdrop>
  );
};

// --- REEL SCENE 6: 2-STEP SAFETY + REAL ALERT SFX ---
const R6Safety: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [16, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });
  return (
    <StageBackdrop mode="paper">
      <Sfx file="sfx_dtmf_3.wav" from={18} volume={0.35} />
      <Sfx file="sfx_alert.wav" from={66} volume={0.38} />
      <BehindTextWord
        word="SAFETY"
        size={330}
        top="50%"
        driftX={[55, -55]}
        color="rgba(158,27,50,0.05)"
      />

      <div
        style={{
          position: "absolute",
          inset: `${SAFE_Y}px ${SAFE_X}px`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          zIndex: 2,
        }}
      >
        <ReelStatement
          startFrame={4}
          size={84}
          lines={[
            { text: "Zero blind panic." },
            { text: "Verified in two steps.", color: PALETTE.crimson, italic: true },
          ]}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 32, opacity: t, translate: `0px ${(1 - t) * 24}px` }}>
          <div style={{ backgroundColor: PALETTE.chalk, border: `1.5px solid ${PALETTE.teal}`, borderRadius: 10, padding: "40px 36px" }}>
            <div style={{ fontFamily: "var(--font-inter)", fontSize: 15, fontWeight: 700, color: PALETTE.teal, letterSpacing: "0.08em" }}>NEGATION GUARD</div>
            <div style={{ fontFamily: "var(--font-stix)", fontSize: 44, fontWeight: 700, marginTop: 12 }}>“No fever”</div>
            <div style={{ fontFamily: "var(--font-inter)", fontSize: 20, color: PALETTE.muted, marginTop: 12 }}>Filtered safely — never escalates falsely.</div>
          </div>
          <div style={{ backgroundColor: PALETTE.greenSoft, border: `1.5px solid ${PALETTE.green}`, borderRadius: 10, padding: "40px 36px" }}>
            <div style={{ fontFamily: "var(--font-inter)", fontSize: 15, fontWeight: 700, color: PALETTE.green, letterSpacing: "0.08em" }}>KEY 3 → 2</div>
            <div style={{ fontFamily: "var(--font-stix)", fontSize: 44, fontWeight: 700, marginTop: 12 }}>Cancelled</div>
            <div style={{ fontFamily: "var(--font-inter)", fontSize: 20, color: PALETTE.ink, marginTop: 12 }}>Accidental presses cleared before transfer.</div>
          </div>
          <div style={{ backgroundColor: PALETTE.crimsonSoft, border: `2px solid ${PALETTE.crimson}`, borderRadius: 10, padding: "40px 36px" }}>
            <div style={{ fontFamily: "var(--font-inter)", fontSize: 15, fontWeight: 700, color: PALETTE.crimson, letterSpacing: "0.08em" }}>KEY 3 → 1</div>
            <div style={{ fontFamily: "var(--font-stix)", fontSize: 44, fontWeight: 700, marginTop: 12, color: PALETTE.crimson }}>104 / 108</div>
            <div style={{ fontFamily: "var(--font-inter)", fontSize: 20, color: PALETTE.ink, marginTop: 12 }}>Warm transfer with full diagnosis &amp; meds.</div>
          </div>
        </div>
      </div>
    </StageBackdrop>
  );
};

// --- REEL SCENE 7: REAL DATA VS SIMULATED COST ---
const R7Data: React.FC = () => {
  const frame = useCurrentFrame();
  const f = interpolate(frame, [20, 72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });
  return (
    <StageBackdrop mode="chalk">
      <Sfx file="sfx_tick.wav" from={22} volume={0.32} />
      <Sfx file="sfx_tick.wav" from={52} volume={0.32} />
      <div
        style={{
          position: "absolute",
          inset: `${SAFE_Y}px ${SAFE_X}px`,
          display: "grid",
          gridTemplateColumns: "1fr 1px 1fr",
          gap: 64,
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <SourceBadge kind="public" label="AP Public Data · FY 2026–27" />
          <div style={{ fontFamily: "var(--font-stix)", fontSize: 64, fontWeight: 700, lineHeight: 1 }}>₹19,306 Cr</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {AP_BUDGET_BARS.map((b) => (
              <div key={b.label}>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--font-inter)", fontSize: 17, marginBottom: 6 }}>
                  <strong>{b.label}</strong>
                  <span style={{ fontVariantNumeric: "tabular-nums", color: b.color, fontWeight: 700 }}>₹{b.value.toLocaleString()} Cr</span>
                </div>
                <div style={{ height: 14, backgroundColor: "#EEF0EC", borderRadius: 2 }}>
                  <div style={{ width: `${(b.value / b.max) * 100 * f}%`, height: "100%", backgroundColor: b.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ height: "75%", backgroundColor: PALETTE.rule }} />

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <SourceBadge kind="simulation" label="Illustrative Simulation" />
          <div style={{ fontFamily: "var(--font-stix)", fontSize: 88, fontWeight: 700, color: PALETTE.green, lineHeight: 0.96 }}>
            ~90% off AI
          </div>
          <div style={{ fontFamily: "var(--font-inter)", fontSize: 22, color: PALETTE.muted, lineHeight: 1.4 }}>
            Routine keypad &amp; cached-audio calls run with zero LLM tokens; Gemini handles only ~10% open speech.
          </div>
          <div style={{ height: 42, display: "flex", borderRadius: 4, overflow: "hidden", backgroundColor: "#EEF0EC" }}>
            <div style={{ width: `${90 * f}%`, height: "100%", backgroundColor: PALETTE.green }} />
            <div style={{ width: `${10 * f}%`, height: "100%", backgroundColor: PALETTE.teal }} />
          </div>
        </div>
      </div>
    </StageBackdrop>
  );
};

// --- REEL SCENE 8: FINALE ---
const R8Finale: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [6, 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });
  return (
    <StageBackdrop mode="charcoal">
      <Sfx file="sfx_chime.wav" from={16} volume={0.45} />
      <BehindTextWord
        word="LIVE"
        size={380}
        top="50%"
        driftX={[-25, 25]}
        color="rgba(255,255,255,0.035)"
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          zIndex: 2,
        }}
      >
        <svg width="160" height="52" viewBox="0 0 160 52" fill="none">
          <path
            d="M8 28 H48 L62 10 L78 44 L94 16 L106 28 H152"
            stroke="#56BFAE"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - draw}
          />
        </svg>
        <ReelStatement
          startFrame={14}
          size={110}
          align="center"
          lines={[{ text: "arogyavani", color: "#FFFFFF" }]}
        />
        <div style={{ fontFamily: "var(--font-inter)", fontSize: 24, fontWeight: 600, color: "#56BFAE", padding: "14px 28px", border: `1px solid ${PALETTE.ruleDark}`, borderRadius: 6, backgroundColor: PALETTE.charcoalCard }}>
          arogyavani-innovision-ap-2026.vercel.app/live-call
        </div>
      </div>
    </StageBackdrop>
  );
};

export const REEL_V2_TOTAL = 180 + 210 + 210 + 280 + 220 + 200 + 210 + 140 - 7 * 14;

export const ReelV2: React.FC = () => (
  <AbsoluteFill
    style={
      {
        "--font-stix": stixFamily,
        "--font-inter": interFamily,
        fontFamily: interFamily,
      } as React.CSSProperties
    }
  >
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={180}><R1Hook /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: 14 })} />
      <TransitionSeries.Sequence durationInFrames={210}><R2Survey /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 14 })} />
      <TransitionSeries.Sequence durationInFrames={210}><R3Sanjeevani /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: 14 })} />
      <TransitionSeries.Sequence durationInFrames={280}><R4ModularBuild /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: 14 })} />
      <TransitionSeries.Sequence durationInFrames={220}><R5Handset /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 14 })} />
      <TransitionSeries.Sequence durationInFrames={200}><R6Safety /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: 14 })} />
      <TransitionSeries.Sequence durationInFrames={210}><R7Data /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 14 })} />
      <TransitionSeries.Sequence durationInFrames={140}><R8Finale /></TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
