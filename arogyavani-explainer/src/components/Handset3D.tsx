import type React from "react";
import { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";

interface Handset3DProps {
  width: number;
  height: number;
  pressKey1At?: number;
  pressKey2At?: number;
  screenState?: "incoming" | "ok" | "mild";
}

function makeScreenCanvas(state: "incoming" | "ok" | "mild"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext("2d")!;

  // Matte chalk monochrome LCD background (zero glow)
  ctx.fillStyle = state === "ok" ? "#E7F3EC" : state === "mild" ? "#FBF1E4" : "#E5EBE9";
  ctx.fillRect(0, 0, 512, 384);

  // Top status strip
  ctx.fillStyle = state === "ok" ? "#1A6B45" : state === "mild" ? "#9A5B13" : "#0B6E72";
  ctx.fillRect(0, 0, 512, 54);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "600 22px Inter, sans-serif";
  ctx.fillText("2G VOICE", 24, 35);
  ctx.textAlign = "right";
  ctx.fillText("SIGNAL 94%", 488, 35);

  ctx.textAlign = "left";
  ctx.fillStyle = "#0D1F22";
  if (state === "incoming") {
    ctx.font = "600 22px Inter, sans-serif";
    ctx.fillStyle = "#4A5F62";
    ctx.fillText("AUTOMATED CHECK-IN", 28, 118);
    ctx.fillStyle = "#0D1F22";
    ctx.font = "700 38px Inter, sans-serif";
    ctx.fillText("Health Desk (104)", 28, 168);
    ctx.font = "500 24px Inter, sans-serif";
    ctx.fillStyle = "#4A5F62";
    ctx.fillText("Have you taken your", 28, 232);
    ctx.fillText("medicines on time?", 28, 266);
    ctx.fillStyle = "#0D1F22";
    ctx.font = "700 22px Inter, sans-serif";
    ctx.fillText("1 OK    2 Later    3 Urgent", 28, 344);
  } else if (state === "ok") {
    ctx.fillStyle = "#1A6B45";
    ctx.font = "700 42px Inter, sans-serif";
    ctx.fillText("Confirmed OK", 28, 164);
    ctx.fillStyle = "#0D1F22";
    ctx.font = "500 26px Inter, sans-serif";
    ctx.fillText("Key 1 recorded.", 28, 224);
    ctx.fillText("Caretaker notified: Stable.", 28, 262);
    ctx.fillStyle = "#4A5F62";
    ctx.font = "600 22px Inter, sans-serif";
    ctx.fillText("Thank you. Stay well.", 28, 342);
  } else {
    ctx.fillStyle = "#9A5B13";
    ctx.font = "700 38px Inter, sans-serif";
    ctx.fillText("Follow-Up Sent", 28, 164);
    ctx.fillStyle = "#0D1F22";
    ctx.font = "500 25px Inter, sans-serif";
    ctx.fillText("Key 2 recorded.", 28, 224);
    ctx.fillText("Family & ASHA alerted.", 28, 262);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const HandsetMesh: React.FC<{
  pressKey1At: number;
  pressKey2At: number;
  screenState: "incoming" | "ok" | "mild";
}> = ({ pressKey1At, pressKey2At, screenState }) => {
  const frame = useCurrentFrame();

  const enterT = interpolate(frame, [0, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Measured, Dieter-Rams rotation showing side bevel then crisp front view
  const rotY = interpolate(frame, [0, 120, 320], [-0.52, -0.14, 0.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const rotX = interpolate(frame, [0, 120], [0.18, 0.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const posY = interpolate(enterT, [0, 1], [-1.1, 0]) + Math.sin(frame * 0.025) * 0.04;

  // Physical key press depression along -Z
  const k1Press = interpolate(
    frame,
    [pressKey1At - 4, pressKey1At + 4, pressKey1At + 14],
    [0, -0.075, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const k2Press = interpolate(
    frame,
    [pressKey2At - 4, pressKey2At + 4, pressKey2At + 14],
    [0, -0.075, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const screenTex = useMemo(() => makeScreenCanvas(screenState), [screenState]);

  const bodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#222E30",
        roughness: 0.42,
        metalness: 0.32,
      }),
    []
  );
  const bezelMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#151D1F",
        roughness: 0.35,
        metalness: 0.25,
      }),
    []
  );

  const keys: Array<{ row: number; col: number; label: string; color: string; zOffset: number }> = [
    { row: 0, col: -1, label: "1", color: screenState === "ok" ? "#1A6B45" : "#3A4E52", zOffset: k1Press },
    { row: 0, col: 0, label: "2", color: screenState === "mild" ? "#9A5B13" : "#3A4E52", zOffset: k2Press },
    { row: 0, col: 1, label: "3", color: "#543238", zOffset: 0 },
    { row: 1, col: -1, label: "4", color: "#344447", zOffset: 0 },
    { row: 1, col: 0, label: "5", color: "#344447", zOffset: 0 },
    { row: 1, col: 1, label: "6", color: "#344447", zOffset: 0 },
    { row: 2, col: -1, label: "7", color: "#344447", zOffset: 0 },
    { row: 2, col: 0, label: "8", color: "#344447", zOffset: 0 },
    { row: 2, col: 1, label: "9", color: "#344447", zOffset: 0 },
    { row: 3, col: -1, label: "*", color: "#2D3B3E", zOffset: 0 },
    { row: 3, col: 0, label: "0", color: "#2D3B3E", zOffset: 0 },
    { row: 3, col: 1, label: "#", color: "#2D3B3E", zOffset: 0 },
  ];

  const keyTextures = useMemo(() => {
    return keys.reduce<Record<string, THREE.CanvasTexture>>((acc, k) => {
      const c = document.createElement("canvas");
      c.width = 128;
      c.height = 80;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = k.color;
      ctx.fillRect(0, 0, 128, 80);
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, 124, 76);
      ctx.fillStyle = "#F4F7F6";
      ctx.font = "700 40px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(k.label, 64, 42);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      acc[k.label] = tex;
      return acc;
    }, {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenState]);

  return (
    <group position={[0, posY, 0]} rotation={[rotX, rotY, 0]}>
      {/* Main machined dark anodized handset body */}
      <mesh material={bodyMat}>
        <boxGeometry args={[2.08, 4.18, 0.36]} />
      </mesh>
      {/* Front recessed bezel */}
      <mesh position={[0, 0, 0.16]} material={bezelMat}>
        <boxGeometry args={[1.92, 3.98, 0.08]} />
      </mesh>
      {/* Earpiece slot */}
      <mesh position={[0, 1.72, 0.21]}>
        <boxGeometry args={[0.56, 0.06, 0.04]} />
        <meshStandardMaterial color="#3A4B4E" roughness={0.6} />
      </mesh>
      {/* Crisp flat LCD screen */}
      <mesh position={[0, 0.88, 0.205]}>
        <planeGeometry args={[1.66, 1.24]} />
        <meshBasicMaterial map={screenTex} toneMapped={false} />
      </mesh>
      {/* Call & End bars */}
      <mesh position={[-0.58, -0.02, 0.22]}>
        <boxGeometry args={[0.52, 0.22, 0.08]} />
        <meshStandardMaterial color="#1A6B45" roughness={0.45} />
      </mesh>
      <mesh position={[0, -0.02, 0.22]}>
        <boxGeometry args={[0.42, 0.22, 0.08]} />
        <meshStandardMaterial color="#37484B" roughness={0.45} />
      </mesh>
      <mesh position={[0.58, -0.02, 0.22]}>
        <boxGeometry args={[0.52, 0.22, 0.08]} />
        <meshStandardMaterial color="#9E1B32" roughness={0.45} />
      </mesh>
      {/* Tactile 12-key grid with crisp printed keycap labels */}
      {keys.map((k) => (
        <group
          key={k.label}
          position={[k.col * 0.56, -0.48 - k.row * 0.36, 0.22 + k.zOffset]}
        >
          <mesh>
            <boxGeometry args={[0.48, 0.28, 0.09]} />
            <meshStandardMaterial color={k.color} roughness={0.42} metalness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.046]}>
            <planeGeometry args={[0.46, 0.26]} />
            <meshBasicMaterial map={keyTextures[k.label]} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const Handset3D: React.FC<Handset3DProps> = ({
  width,
  height,
  pressKey1At = 160,
  pressKey2At = 9999,
  screenState = "incoming",
}) => {
  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [0, 0, 6.2], fov: 38 }}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={1.2} />
      <directionalLight position={[4, 6, 7]} intensity={1.5} color="#FFFFFF" />
      <directionalLight position={[-5, -2, 5]} intensity={0.7} color="#C7DCDA" />
      <HandsetMesh
        pressKey1At={pressKey1At}
        pressKey2At={pressKey2At}
        screenState={screenState}
      />
    </ThreeCanvas>
  );
};
