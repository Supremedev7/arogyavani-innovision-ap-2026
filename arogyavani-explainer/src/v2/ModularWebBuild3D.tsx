import type React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { EASE_IN_OUT_SWISS, EASE_OUT_SWISS, PALETTE } from "../lib/theme";
import { BehindTextWord } from "./KineticReelType";

interface PieceTiming {
  snapFrame: number;
  from: { x: number; y: number; z: number; rx: number; ry: number; rz: number };
}

const PIECES: Record<string, PieceTiming> = {
  header: { snapFrame: 46, from: { x: 0, y: -320, z: 220, rx: -28, ry: 0, rz: -3 } },
  kpis: { snapFrame: 70, from: { x: -480, y: -120, z: 260, rx: 14, ry: 32, rz: -5 } },
  intake: { snapFrame: 94, from: { x: -560, y: 200, z: 320, rx: 22, ry: 38, rz: -6 } },
  meds: { snapFrame: 116, from: { x: 120, y: 340, z: 290, rx: -24, ry: -12, rz: 4 } },
  schemes: { snapFrame: 138, from: { x: 580, y: -140, z: 260, rx: 18, ry: -35, rz: 5 } },
  keypad: { snapFrame: 160, from: { x: -160, y: 320, z: 380, rx: -18, ry: 22, rz: -4 } },
  desk: { snapFrame: 182, from: { x: 560, y: 260, z: 340, rx: 20, ry: -32, rz: 6 } },
};

export const SNAP_FRAMES = Object.values(PIECES).map((p) => p.snapFrame);

function usePieceTransform(piece: PieceTiming, frame: number): React.CSSProperties {
  const start = piece.snapFrame - 34;
  const t = interpolate(frame, [start, piece.snapFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_OUT_SWISS),
  });
  const bounce = interpolate(
    frame,
    [piece.snapFrame, piece.snapFrame + 5, piece.snapFrame + 12],
    [1, 0.975, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const x = interpolate(t, [0, 1], [piece.from.x, 0]);
  const y = interpolate(t, [0, 1], [piece.from.y, 0]);
  const z = interpolate(t, [0, 1], [piece.from.z, 0]);
  const rx = interpolate(t, [0, 1], [piece.from.rx, 0]);
  const ry = interpolate(t, [0, 1], [piece.from.ry, 0]);
  const rz = interpolate(t, [0, 1], [piece.from.rz, 0]);

  return {
    transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${bounce})`,
    opacity: interpolate(t, [0, 0.25], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  };
}

/**
 * True modular 3D website build: 7 separate real ArogyaVani UI components
 * fly in from separate 3D angles and stitch live into the complete app shell!
 */
export const ModularWebBuild3D: React.FC = () => {
  const frame = useCurrentFrame();

  // Stage rotates from dramatic tilted isometric view into razor-flat final web page
  const flattenT = interpolate(frame, [188, 255], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...EASE_IN_OUT_SWISS),
  });
  const stageRotX = interpolate(flattenT, [0, 1], [15, 0]);
  const stageRotY = interpolate(flattenT, [0, 1], [-14, 0]);
  const stageScale = interpolate(flattenT, [0, 1], [0.84, 1.0]);

  const shellOpacity = interpolate(frame, [20, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulseDone = frame >= 186;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1850,
        overflow: "hidden",
      }}
    >
      {/* HUGE DISPLAY TEXT BEHIND THE 3D STITCHED WEBSITE */}
      <BehindTextWord
        word="CLOSED LOOP"
        size={250}
        top="24%"
        driftX={[-70, 50]}
        color="rgba(11, 110, 114, 0.085)"
      />
      <BehindTextWord
        word="ONE SYSTEM"
        size={220}
        top="79%"
        driftX={[60, -55]}
        color="rgba(13, 31, 34, 0.065)"
      />

      {/* 3D Assembling Website Container */}
      <div
        style={{
          position: "relative",
          width: 1220,
          height: 690,
          borderRadius: 14,
          backgroundColor: "rgba(247,246,242,0.96)",
          border: `1.5px solid ${pulseDone ? PALETTE.teal : PALETTE.rule}`,
          padding: 20,
          display: "flex",
          flexDirection: "column",
          gap: 14,
          transformStyle: "preserve-3d",
          transform: `rotateX(${stageRotX}deg) rotateY(${stageRotY}deg) scale(${stageScale})`,
          opacity: shellOpacity,
          boxShadow: "0 38px 80px -36px rgba(13,31,34,0.28)",
          zIndex: 2,
          fontFamily: "var(--font-inter)",
        }}
      >
        {/* PIECE 1: SiteHeader Pill */}
        <div
          style={{
            height: 54,
            borderRadius: 99,
            backgroundColor: PALETTE.chalk,
            border: `1px solid ${PALETTE.rule}`,
            padding: "0 22px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            ...usePieceTransform(PIECES.header, frame),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 18, color: PALETTE.ink }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: PALETTE.teal, display: "inline-block" }} />
            arogyavani
          </div>
          <div style={{ display: "flex", gap: 22, fontSize: 14, color: PALETTE.muted, fontWeight: 500 }}>
            <span>Overview</span>
            <span style={{ color: PALETTE.ink, fontWeight: 700 }}>CareX Intake</span>
            <span>Live Call</span>
            <span>Operations</span>
          </div>
          <div style={{ backgroundColor: PALETTE.teal, color: "#FFFFFF", padding: "8px 18px", borderRadius: 99, fontSize: 13, fontWeight: 700 }}>
            Start demo
          </div>
        </div>

        {/* PIECE 2: Live KPI Row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 12,
            ...usePieceTransform(PIECES.kpis, frame),
          }}
        >
          {[
            { v: "1,800", l: "PHCs & UPHCs", c: PALETTE.ink },
            { v: "41", l: "Free Blood Tests", c: PALETTE.teal },
            { v: "100%", l: "No-Phone Routed", c: PALETTE.green },
            { v: "104/108", l: "2-Step Transfer", c: PALETTE.crimson },
          ].map((k) => (
            <div
              key={k.l}
              style={{
                backgroundColor: PALETTE.chalk,
                border: `1px solid ${PALETTE.rule}`,
                borderRadius: 10,
                padding: "12px 16px",
              }}
            >
              <div style={{ fontFamily: "var(--font-stix)", fontSize: 28, fontWeight: 700, color: k.c, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
                {k.v}
              </div>
              <div style={{ fontSize: 12, color: PALETTE.muted, marginTop: 4, fontWeight: 600 }}>
                {k.l}
              </div>
            </div>
          ))}
        </div>

        {/* Main 3-column Modular Workspace */}
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1.15fr 0.85fr 0.95fr", gap: 14 }}>
          {/* LEFT: Intake + Meds */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* PIECE 3: CareX Intake Form Card */}
            <div
              style={{
                flex: 1,
                backgroundColor: PALETTE.chalk,
                border: `1px solid ${PALETTE.rule}`,
                borderRadius: 10,
                padding: 18,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                ...usePieceTransform(PIECES.intake, frame),
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", color: PALETTE.teal, textTransform: "uppercase" }}>
                CareX Discharge Record
              </div>
              <div style={{ fontSize: 20, fontFamily: "var(--font-stix)", fontWeight: 700, color: PALETTE.ink }}>
                Patient Intake · Mummidivaram
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 4 }}>
                <div style={{ backgroundColor: PALETTE.paper, border: `1px solid ${PALETTE.rule}`, borderRadius: 6, padding: "8px 10px", fontSize: 12, color: PALETTE.ink }}>
                  Smt. Satyavati Devi, 68
                </div>
                <div style={{ backgroundColor: PALETTE.paper, border: `1px solid ${PALETTE.rule}`, borderRadius: 6, padding: "8px 10px", fontSize: 12, color: PALETTE.teal, fontWeight: 700 }}>
                  Daily Medicine Track
                </div>
              </div>
              <div style={{ backgroundColor: PALETTE.paper, border: `1px solid ${PALETTE.rule}`, borderRadius: 6, padding: "8px 10px", fontSize: 12, color: PALETTE.muted }}>
                White Rice Card · Has 2G keypad phone
              </div>
            </div>

            {/* PIECE 4: Prescribed Medicines Card */}
            <div
              style={{
                backgroundColor: PALETTE.chalk,
                border: `1px solid ${PALETTE.rule}`,
                borderRadius: 10,
                padding: 16,
                display: "flex",
                flexDirection: "column",
                gap: 8,
                ...usePieceTransform(PIECES.meds, frame),
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: PALETTE.muted, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Schedule · Days 1, 2, 3, 7, 14, 30
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: PALETTE.ink, padding: "6px 0", borderBottom: `1px solid ${PALETTE.rule}` }}>
                <strong>Amlodipine 5mg</strong><span>Morning</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: PALETTE.ink, paddingTop: 2 }}>
                <strong>Metformin 500mg</strong><span>Morning &amp; Night</span>
              </div>
            </div>
          </div>

          {/* CENTER: PIECE 5 - Keypad Voice Card */}
          <div
            style={{
              backgroundColor: PALETTE.charcoal,
              borderRadius: 12,
              padding: 18,
              color: "#FFFFFF",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              ...usePieceTransform(PIECES.keypad, frame),
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: "#56BFAE", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              2G Voice Check-In
            </div>
            <div style={{ backgroundColor: PALETTE.greenSoft, color: PALETTE.ink, borderRadius: 8, padding: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: PALETTE.green }}>CALL CONNECTED</div>
              <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>Press 1 · Fine</div>
              <div style={{ fontSize: 12, color: PALETTE.muted, marginTop: 2 }}>2 · Mild   |   3 · Urgent</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                <div
                  key={d}
                  style={{
                    height: 36,
                    borderRadius: 6,
                    backgroundColor: d === "1" ? PALETTE.green : d === "2" ? "#4A3A20" : d === "3" ? "#52252C" : "#243032",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  {d}
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Schemes + Escalation Desk */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* PIECE 6: Schemes Panel */}
            <div
              style={{
                backgroundColor: PALETTE.charcoalCard,
                color: "#FFFFFF",
                borderRadius: 10,
                padding: 16,
                display: "flex",
                flexDirection: "column",
                gap: 8,
                ...usePieceTransform(PIECES.schemes, frame),
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: "#56BFAE", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Matched AP Schemes
              </div>
              <div style={{ fontSize: 13, display: "flex", justifyContent: "space-between" }}>
                <span>Dr. NTR Vaidya Seva</span><strong style={{ color: "#9CB0B3" }}>104</strong>
              </div>
              <div style={{ fontSize: 13, display: "flex", justifyContent: "space-between" }}>
                <span>Project Sanjeevani</span><strong style={{ color: "#9CB0B3" }}>155337</strong>
              </div>
              <div style={{ fontSize: 13, display: "flex", justifyContent: "space-between" }}>
                <span>Tele-MANAS</span><strong style={{ color: "#9CB0B3" }}>14416</strong>
              </div>
            </div>

            {/* PIECE 7: Live Escalation Desk */}
            <div
              style={{
                flex: 1,
                backgroundColor: PALETTE.chalk,
                border: `1.5px solid ${PALETTE.teal}`,
                borderRadius: 10,
                padding: 16,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                ...usePieceTransform(PIECES.desk, frame),
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: PALETTE.teal, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Live Operations Desk
              </div>
              <div style={{ backgroundColor: PALETTE.greenSoft, borderRadius: 6, padding: "10px 12px", fontSize: 12, color: PALETTE.green, fontWeight: 700 }}>
                Key 1 logged · Caretaker alerted: OK
              </div>
              <div style={{ backgroundColor: PALETTE.crimsonSoft, borderRadius: 6, padding: "10px 12px", fontSize: 12, color: PALETTE.crimson, fontWeight: 700 }}>
                104 / 108 Transfer · Standing by
              </div>
              <div style={{ fontSize: 11, color: PALETTE.muted }}>
                Synced via Private Vercel Blob · 0.0s reload
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
