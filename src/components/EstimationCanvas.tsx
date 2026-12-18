"use client";

import { createContext, memo, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Edges, Grid, Line } from "@react-three/drei";
import { Mesh, PerspectiveCamera, Plane, Vector3, type Group, type Material, type Object3D } from "three";

export type EstimateSnapshot = {
  progress: number;
  cost: number;
  area: number;
  steel: number;
  mep: number;
};

type ScenePalette = {
  wire: string;
  elec: string;
  fire: string;
  plumb: string;
  glass: string;
  glassEmissive: string;
  glassEmissiveIntensity: number;
  envMapIntensity: number;
  grid: string;
  sky: string;
  ground: string;
  fill: string;
  key: string;
  spot: string;
  shadow: string;
  concrete: string;
  concreteDark: string;
  pillar: string;
  pillarLarge: string;
  frame: string;
  metal: string;
  mullion: string;
  halo: string;
  exposure: number;
  ambient: number;
  hemi: number;
  keyIntensity: number;
  fillIntensity: number;
  spotIntensity: number;
  pointIntensity: number;
  shadowOpacity: number;
};

const DARK_PALETTE: ScenePalette = {
  wire: "#ff6a13",
  elec: "#ffffff",
  fire: "#ff6a13",
  plumb: "#ffffff",
  glass: "#ffffff",
  glassEmissive: "#ff6a13",
  glassEmissiveIntensity: 0.11,
  envMapIntensity: 1.1,
  grid: "#1f2a44",
  sky: "#0b1220",
  ground: "#0b1220",
  fill: "#1f2a44",
  key: "#ffffff",
  spot: "#ff6a13",
  shadow: "#0b1220",
  concrete: "#1f2a44",
  concreteDark: "#1f2a44",
  pillar: "#0c1018",
  pillarLarge: "#05070b",
  frame: "#ffffff",
  metal: "#ffffff",
  mullion: "#1f2a44",
  halo: "#ff6a13",
  exposure: 1.05,
  ambient: 0.14,
  hemi: 0.24,
  keyIntensity: 0.7,
  fillIntensity: 0.2,
  spotIntensity: 0.85,
  pointIntensity: 0.42,
  shadowOpacity: 0.4,
};

const LIGHT_PALETTE: ScenePalette = {
  wire: "#ff6a13",
  elec: "#1f2a44",
  fire: "#ff6a13",
  plumb: "#1f2a44",
  glass: "#ffffff",
  glassEmissive: "#ff6a13",
  glassEmissiveIntensity: 0.16,
  envMapIntensity: 0.85,
  grid: "#1f2a44",
  sky: "#f4f6f8",
  ground: "#f4f6f8",
  fill: "#1f2a44",
  key: "#ffffff",
  spot: "#ff6a13",
  shadow: "#1f2a44",
  concrete: "#1f2a44",
  concreteDark: "#152238",
  pillar: "#1f2a44",
  pillarLarge: "#152238",
  frame: "#1f2a44",
  metal: "#1f2a44",
  mullion: "#1f2a44",
  halo: "#ff6a13",
  exposure: 1.04,
  ambient: 0.4,
  hemi: 0.42,
  keyIntensity: 1.35,
  fillIntensity: 0.24,
  spotIntensity: 0.7,
  pointIntensity: 0.32,
  shadowOpacity: 0.18,
};

const PaletteContext = createContext<ScenePalette>(DARK_PALETTE);

function readIsDark() {
  if (typeof window === "undefined") return false;
  const theme = document.documentElement.getAttribute("data-theme");
  if (theme === "dark") return true;
  if (theme === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function useScenePalette(): ScenePalette {
  const [dark, setDark] = useState(readIsDark);

  useEffect(() => {
    const update = () => setDark(readIsDark());
    update();
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", update);
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => {
      media.removeEventListener("change", update);
      observer.disconnect();
    };
  }, []);

  return dark ? DARK_PALETTE : LIGHT_PALETTE;
}

const CYCLE_SEC = 5.4;
const COST_MAX = 18.4;
const AREA_MAX = 12400;
const STEEL_MAX = 86;
const MEP_MAX = 1240;
const PHI = 1.6180339887;
const FLOOR_COUNT = 6;
const FLOOR_H = 1 / (PHI * PHI);
const FLOOR_W0 = 1.2;
const FLOOR_D0 = 1.2;
const COL_INSET = 0.12;
const COL_X = [-FLOOR_W0 / 2 + COL_INSET, 0, FLOOR_W0 / 2 - COL_INSET] as const;
const COL_Z = [-FLOOR_D0 / 2 + COL_INSET, 0, FLOOR_D0 / 2 - COL_INSET] as const;
const BAY_X = [-FLOOR_W0 / 3, 0, FLOOR_W0 / 3] as const;
const STAIR_X = -FLOOR_W0 / 4;
const CORE_X = FLOOR_W0 / 4;
const SHAFT_Z = 0;
const LIFT_W = 0.145;
const LIFT_D = 0.17;
const STAIR_W = 0.09;
const STAIR_D = 0.11;
const SLAB_T = 0.04;
const BEAM_T = 0.02;
const COL_BASE = 0.12;
const PLINTH_MID = 0.08;
const PLINTH_T = 0.08;
const PLINTH_PAD = 0.14;
const COL_H = FLOOR_COUNT * FLOOR_H;
const COL_MID = COL_BASE + COL_H / 2;
const FINISH_START = 3.8;
const FINISH_SEC = 1.05;
const SPIN_RAD = 0.24;
const SPIN_IN = 2.1;
const CW_BAYS = 6;

function storeyBand(index: number) {
  const y0 = COL_BASE + index * FLOOR_H;
  const y1 = COL_BASE + (index + 1) * FLOOR_H;
  const bottom = y0 + (index === 0 ? 0 : SLAB_T / 2);
  const top = y1 - SLAB_T / 2;
  return { h: Math.max(0.05, top - bottom), mid: (bottom + top) / 2 };
}

function bindClip(object: Object3D | null, planes: Plane[], dim = 1) {
  if (!object) return;
  object.traverse((child) => {
    const material = (child as Mesh).material;
    if (!material) return;
    const materials = Array.isArray(material) ? material : [material];
    for (const mat of materials) {
      const clipMat = mat as Material & { clipping?: boolean; opacity: number; depthWrite: boolean };
      clipMat.clippingPlanes = planes;
      clipMat.clipping = true;
      if (clipMat.userData.baseOpacity == null) clipMat.userData.baseOpacity = clipMat.opacity;
      clipMat.opacity = clipMat.userData.baseOpacity * dim;
      clipMat.transparent = clipMat.userData.baseOpacity < 0.999 || dim < 0.999;
      clipMat.depthWrite = clipMat.userData.baseOpacity > 0.95 && dim > 0.95;
    }
  });
}

function floorSize() {
  return { w: FLOOR_W0, d: FLOOR_D0 };
}

function constructionProgress(elapsed: number) {
  return Math.min(1, elapsed / CYCLE_SEC);
}

function floorReveal(cycle: number, index: number) {
  const start = index * 0.04;
  return Math.min(1, Math.max(0, (cycle - start) / 0.42));
}

function easeOutCubic(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return 1 - (1 - x) ** 3;
}

function smoothstep(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

const FLY = 1.15;

function flyDir(index: number): [number, number, number] {
  switch (index % 6) {
    case 0:
      return [-FLY, 0.15, 0.35];
    case 1:
      return [FLY, 0.12, -0.3];
    case 2:
      return [0.25, 0.2, FLY * 0.9];
    case 3:
      return [-0.2, 0.18, -FLY * 0.9];
    case 4:
      return [0.4, FLY * 0.85, 0.15];
    default:
      return [-0.35, -FLY * 0.75, 0.2];
  }
}

function flyIn(
  object: Object3D,
  progress: number,
  rest: [number, number, number],
  dir: [number, number, number],
  spin = 0,
  squash = 0.28,
) {
  const e = easeOutCubic(progress);
  const u = 1 - e;
  object.visible = progress > 0.03;
  object.position.set(rest[0] + dir[0] * u, rest[1] + dir[1] * u, rest[2] + dir[2] * u);
  object.rotation.y = spin * u;
  const s = squash + e * (1 - squash);
  object.scale.setScalar(s);
}

function FloorPlate({ y, w, d }: { y: number; w: number; d: number }) {
  const { wire } = useContext(PaletteContext);
  return (
    <mesh position={[0, y, 0]}>
      <boxGeometry args={[w, SLAB_T, d]} />
      <meshBasicMaterial color={wire} transparent opacity={0.07} />
      <Edges color={wire} threshold={15} />
    </mesh>
  );
}

function WireGlass({
  position,
  rotation,
  size,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  size: [number, number, number];
}) {
  const { wire } = useContext(PaletteContext);
  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={size} />
      <meshBasicMaterial color={wire} transparent opacity={0.18} />
      <Edges color={wire} threshold={15} />
    </mesh>
  );
}

function FloorCurtainWall({ h }: { h: number }) {
  const unitW = FLOOR_W0 / CW_BAYS;
  const unitD = FLOOR_D0 / CW_BAYS;
  const zF = FLOOR_D0 / 2;
  const zB = -FLOOR_D0 / 2;
  const xL = -FLOOR_W0 / 2;
  const xR = FLOOR_W0 / 2;

  return (
    <>
      <group>
        {Array.from({ length: CW_BAYS }, (_, i) => (
          <WireGlass
            key={`f${i}`}
            position={[-FLOOR_W0 / 2 + unitW * (i + 0.5), 0, zF]}
            size={[unitW * 0.97, h, 0.008]}
          />
        ))}
      </group>
      <group>
        {Array.from({ length: CW_BAYS }, (_, i) => (
          <WireGlass
            key={`b${i}`}
            position={[-FLOOR_W0 / 2 + unitW * (i + 0.5), 0, zB]}
            size={[unitW * 0.97, h, 0.008]}
          />
        ))}
      </group>
      <group>
        {Array.from({ length: CW_BAYS }, (_, i) => (
          <WireGlass
            key={`l${i}`}
            position={[xL, 0, -FLOOR_D0 / 2 + unitD * (i + 0.5)]}
            rotation={[0, Math.PI / 2, 0]}
            size={[unitD * 0.97, h, 0.008]}
          />
        ))}
      </group>
      <group>
        {Array.from({ length: CW_BAYS }, (_, i) => (
          <WireGlass
            key={`r${i}`}
            position={[xR, 0, -FLOOR_D0 / 2 + unitD * (i + 0.5)]}
            rotation={[0, Math.PI / 2, 0]}
            size={[unitD * 0.97, h, 0.008]}
          />
        ))}
      </group>
    </>
  );
}

function RoofCap() {
  const { wire, elec, fire, plumb } = useContext(PaletteContext);
  const slabW = FLOOR_W0;
  const slabD = FLOOR_D0;
  const hw = slabW / 2;
  const hd = slabD / 2;
  const parapetT = 0.03;
  const parapet: [number, number, number][] = [
    [-hw, 0.12, -hd],
    [hw, 0.12, -hd],
    [hw, 0.12, hd],
    [-hw, 0.12, hd],
    [-hw, 0.12, -hd],
  ];

  return (
    <group>
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[slabW, 0.04, slabD]} />
        <meshBasicMaterial color={wire} transparent opacity={0.16} />
        <Edges color={wire} threshold={15} />
      </mesh>
      <mesh position={[0, 0.1, hd - parapetT / 2]}>
        <boxGeometry args={[slabW, 0.12, parapetT]} />
        <meshBasicMaterial color={wire} transparent opacity={0.28} />
        <Edges color={wire} threshold={15} />
      </mesh>
      <mesh position={[0, 0.1, -hd + parapetT / 2]}>
        <boxGeometry args={[slabW, 0.12, parapetT]} />
        <meshBasicMaterial color={wire} transparent opacity={0.28} />
        <Edges color={wire} threshold={15} />
      </mesh>
      <mesh position={[hw - parapetT / 2, 0.1, 0]}>
        <boxGeometry args={[parapetT, 0.12, slabD]} />
        <meshBasicMaterial color={wire} transparent opacity={0.28} />
        <Edges color={wire} threshold={15} />
      </mesh>
      <mesh position={[-hw + parapetT / 2, 0.1, 0]}>
        <boxGeometry args={[parapetT, 0.12, slabD]} />
        <meshBasicMaterial color={wire} transparent opacity={0.28} />
        <Edges color={wire} threshold={15} />
      </mesh>
      {COL_X.map((x) =>
        COL_Z.map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.14, z]}>
            <boxGeometry args={[0.04, 0.16, 0.04]} />
            <meshBasicMaterial color={wire} transparent opacity={0.88} />
          </mesh>
        )),
      )}
      <mesh position={[0, 0.24, -0.12]}>
        <boxGeometry args={[0.46, 0.36, 0.38]} />
        <meshBasicMaterial color={wire} transparent opacity={0.1} />
        <Edges color={wire} threshold={15} />
      </mesh>
      <mesh position={[0, 0.43, -0.12]}>
        <boxGeometry args={[0.5, 0.03, 0.42]} />
        <meshBasicMaterial color={wire} transparent opacity={0.2} />
        <Edges color={wire} threshold={15} />
      </mesh>
      <mesh position={[STAIR_X, 0.1, hd - 0.14]}>
        <boxGeometry args={[0.1, 0.09, 0.11]} />
        <meshBasicMaterial color={wire} transparent opacity={0.16} />
        <Edges color={wire} threshold={15} />
      </mesh>
      <mesh position={[CORE_X, 0.12, hd - 0.14]}>
        <boxGeometry args={[0.13, 0.12, 0.13]} />
        <meshBasicMaterial color={wire} transparent opacity={0.16} />
        <Edges color={wire} threshold={15} />
      </mesh>
      <group position={[0, 0.445, -0.12]} scale={[1, 0.5, 1]}>
        <mesh position={[0, 0.01, 0]}>
          <cylinderGeometry args={[0.028, 0.034, 0.02, 10]} />
          <meshBasicMaterial color={wire} transparent opacity={0.85} />
          <Edges color={wire} threshold={15} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.0055, 0.008, 0.36, 8]} />
          <meshBasicMaterial color={wire} transparent opacity={0.95} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 0.016, 8]} />
          <meshBasicMaterial color={wire} transparent opacity={0.9} />
        </mesh>
        {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle) => (
          <mesh
            key={angle}
            position={[Math.sin(angle) * 0.02, 0.23, Math.cos(angle) * 0.02]}
            rotation={[0, angle, 0]}
          >
            <boxGeometry args={[0.01, 0.1, 0.036]} />
            <meshBasicMaterial color={wire} transparent opacity={0.55} />
            <Edges color={wire} threshold={15} />
          </mesh>
        ))}
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.013, 0.013, 0.09, 12]} />
          <meshBasicMaterial color={wire} transparent opacity={0.28} />
          <Edges color={wire} threshold={15} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.015, 0.009, 0.012, 12]} />
          <meshBasicMaterial color={wire} transparent opacity={0.7} />
        </mesh>
        <mesh position={[0, 0.49, 0]}>
          <cylinderGeometry args={[0.0012, 0.0035, 0.06, 6]} />
          <meshBasicMaterial color={wire} transparent opacity={0.95} />
        </mesh>
      </group>
      <Line points={parapet} color={elec} lineWidth={1.6} transparent opacity={0.9} />
      <Line
        points={[
          [STAIR_X, 0.16, SHAFT_Z],
          [STAIR_X, 0.16, hd - 0.18],
          [0, 0.16, hd - 0.18],
          [0, 0.24, -0.12],
        ]}
        color={fire}
        lineWidth={1.25}
        transparent
        opacity={0.8}
      />
      <Line
        points={[
          [CORE_X, 0.16, SHAFT_Z],
          [CORE_X, 0.16, hd - 0.18],
          [0, 0.16, hd - 0.18],
        ]}
        color={elec}
        lineWidth={1.2}
        transparent
        opacity={0.75}
      />
      <Line
        points={[
          [STAIR_X, 0.1, SHAFT_Z],
          [0, 0.1, SHAFT_Z],
          [CORE_X, 0.1, SHAFT_Z],
        ]}
        color={plumb}
        lineWidth={1.2}
        transparent
        opacity={0.8}
      />
    </group>
  );
}

function FloorServices({ y, w, d }: { y: number; w: number; d: number }) {
  const { elec, fire, plumb } = useContext(PaletteContext);
  const hw = w / 2 - 0.08;
  const hd = d / 2 - 0.08;
  const soffit = y + 0.14;
  const fireY = soffit - 0.05;
  const plumbY = soffit - 0.1;
  const fhw = hw - 0.12;
  const fhd = hd - 0.12;
  const elecLoop: [number, number, number][] = [
    [-hw, soffit, -hd],
    [hw, soffit, -hd],
    [hw, soffit, hd],
    [-hw, soffit, hd],
    [-hw, soffit, -hd],
  ];
  const fireLoop: [number, number, number][] = [
    [-fhw, fireY, -fhd],
    [fhw, fireY, -fhd],
    [fhw, fireY, fhd],
    [-fhw, fireY, fhd],
    [-fhw, fireY, -fhd],
  ];

  return (
    <group>
      <Line points={elecLoop} color={elec} lineWidth={1.4} transparent opacity={0.88} />
      {COL_Z.map((z) => (
        <Line
          key={`light${z}`}
          points={[
            [BAY_X[0], soffit, z * 0.5],
            [BAY_X[2], soffit, z * 0.5],
          ]}
          color={elec}
          lineWidth={1.15}
          transparent
          opacity={0.78}
        />
      ))}
      {BAY_X.map((x) => (
        <Line
          key={`drop${x}`}
          points={[
            [x, soffit, hd],
            [x, y - 0.04, hd],
          ]}
          color={elec}
          lineWidth={1.1}
          transparent
          opacity={0.75}
        />
      ))}
      <Line
        points={[
          [CORE_X, y + 0.02, SHAFT_Z],
          [CORE_X, soffit, SHAFT_Z],
          [hw, soffit, SHAFT_Z],
        ]}
        color={elec}
        lineWidth={1.2}
        transparent
        opacity={0.82}
      />
      <Line points={fireLoop} color={fire} lineWidth={1.4} transparent opacity={0.86} />
      <Line
        points={[
          [STAIR_X, fireY, -fhd],
          [STAIR_X, fireY, fhd],
        ]}
        color={fire}
        lineWidth={1.25}
        transparent
        opacity={0.82}
      />
      <Line
        points={[
          [-fhw, fireY, SHAFT_Z],
          [fhw, fireY, SHAFT_Z],
        ]}
        color={fire}
        lineWidth={1.2}
        transparent
        opacity={0.78}
      />
      {BAY_X.filter((x) => x !== 0).map((x) =>
        COL_Z.map((z) => (
          <Line
            key={`spr${x}${z}`}
            points={[
              [x, fireY, z * 0.5],
              [x, fireY - 0.08, z * 0.5],
            ]}
            color={fire}
            lineWidth={1.05}
            transparent
            opacity={0.72}
          />
        )),
      )}
      <Line
        points={[
          [STAIR_X, plumbY, -hd * 0.55],
          [STAIR_X, plumbY, hd * 0.55],
        ]}
        color={plumb}
        lineWidth={1.3}
        transparent
        opacity={0.86}
      />
      <Line
        points={[
          [STAIR_X, plumbY, SHAFT_Z],
          [CORE_X, plumbY, SHAFT_Z],
        ]}
        color={plumb}
        lineWidth={1.25}
        transparent
        opacity={0.82}
      />
      {COL_Z.map((z) => (
        <Line
          key={`pw${z}`}
          points={[
            [0, plumbY, SHAFT_Z],
            [0, plumbY, z * 0.5],
            [0, y - 0.02, z * 0.5],
          ]}
          color={plumb}
          lineWidth={1.1}
          transparent
          opacity={0.75}
        />
      ))}
    </group>
  );
}

function StairRun({ x, z, y0, y1 }: { x: number; z: number; y0: number; y1: number }) {
  const { wire } = useContext(PaletteContext);
  const rail = 0.032;
  return (
    <group>
      <Line
        points={[
          [x - rail, y0, z],
          [x - rail, y1, z],
        ]}
        color={wire}
        lineWidth={1.05}
        transparent
        opacity={0.8}
      />
      <Line
        points={[
          [x + rail, y0, z],
          [x + rail, y1, z],
        ]}
        color={wire}
        lineWidth={1.05}
        transparent
        opacity={0.8}
      />
      {Array.from({ length: 7 }, (_, step) => {
        const ty = y0 + ((step + 1) / 8) * (y1 - y0);
        return (
          <Line
            key={step}
            points={[
              [x - rail, ty, z],
              [x + rail, ty, z],
            ]}
            color={wire}
            lineWidth={0.85}
            transparent
            opacity={0.62}
          />
        );
      })}
    </group>
  );
}

function PillarMaterial({ large = false }: { large?: boolean }) {
  const { pillar, pillarLarge, envMapIntensity } = useContext(PaletteContext);
  return (
    <meshPhysicalMaterial
      color={large ? pillarLarge : pillar}
      metalness={large ? 0.96 : 0.84}
      roughness={large ? 0.06 : 0.16}
      clearcoat={large ? 1 : 0.55}
      clearcoatRoughness={large ? 0.05 : 0.18}
      envMapIntensity={envMapIntensity}
    />
  );
}

function GlassSeam({
  position,
  size,
}: {
  position: [number, number, number];
  size: [number, number, number];
}) {
  const { mullion, envMapIntensity } = useContext(PaletteContext);
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshPhysicalMaterial
        color={mullion}
        metalness={0.55}
        roughness={0.22}
        transmission={0.12}
        thickness={0.08}
        transparent
        opacity={0.28}
        envMapIntensity={envMapIntensity}
      />
    </mesh>
  );
}

function GlassPane({
  position,
  rotation,
  size,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  size: [number, number, number];
}) {
  const { glass, glassEmissive, envMapIntensity, glassEmissiveIntensity } = useContext(PaletteContext);
  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={size} />
      <meshPhysicalMaterial
        color={glass}
        roughness={0.02}
        metalness={0.05}
        transmission={0.94}
        thickness={0.35}
        ior={1.5}
        transparent
        opacity={0.22}
        envMapIntensity={envMapIntensity}
        emissive={glassEmissive}
        emissiveIntensity={glassEmissiveIntensity}
        clearcoat={1}
        clearcoatRoughness={0.04}
        attenuationColor="#ffffff"
        attenuationDistance={6}
        specularIntensity={1.4}
      />
    </mesh>
  );
}

function SpandrelBand({
  position,
  size,
}: {
  position: [number, number, number];
  size: [number, number, number];
}) {
  const { concreteDark, envMapIntensity } = useContext(PaletteContext);
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshPhysicalMaterial
        color={concreteDark}
        metalness={0.42}
        roughness={0.28}
        transmission={0.04}
        thickness={0.12}
        transparent
        opacity={0.62}
        envMapIntensity={envMapIntensity}
      />
    </mesh>
  );
}

function GlassEnvelope({ floorYs, roofY }: { floorYs: number[]; roofY: number }) {
  const wallW = FLOOR_W0;
  const wallD = FLOOR_D0;
  const wallBottom = COL_BASE;
  const wallTop = roofY + SLAB_T / 2;
  const wallH = wallTop - wallBottom;
  const wallMid = wallBottom + wallH / 2;
  const frontZ = wallD / 2 + 0.01;
  const backZ = -wallD / 2 - 0.01;
  const leftX = -wallW / 2 - 0.01;
  const rightX = wallW / 2 + 0.01;
  const slabYs = floorYs;
  const spandrelH = SLAB_T;

  return (
    <>
      <group>
        <GlassPane position={[0, wallMid, frontZ]} size={[wallW + 0.02, wallH, 0.014]} />
        {Array.from({ length: CW_BAYS + 1 }, (_, i) => {
          const x = -wallW / 2 + (i / CW_BAYS) * wallW;
          return <GlassSeam key={`vf${i}`} position={[x, wallMid, frontZ + 0.004]} size={[0.0035, wallH, 0.008]} />;
        })}
        {slabYs.map((y) => (
          <SpandrelBand key={`hf${y}`} position={[0, y, frontZ + 0.006]} size={[wallW + 0.02, spandrelH, 0.01]} />
        ))}
      </group>
      <group>
        <GlassPane position={[0, wallMid, backZ]} size={[wallW + 0.02, wallH, 0.014]} />
        {Array.from({ length: CW_BAYS + 1 }, (_, i) => {
          const x = -wallW / 2 + (i / CW_BAYS) * wallW;
          return <GlassSeam key={`vb${i}`} position={[x, wallMid, backZ - 0.004]} size={[0.0035, wallH, 0.008]} />;
        })}
        {slabYs.map((y) => (
          <SpandrelBand key={`hb${y}`} position={[0, y, backZ - 0.006]} size={[wallW + 0.02, spandrelH, 0.01]} />
        ))}
      </group>
      <group>
        <GlassPane
          position={[leftX, wallMid, 0]}
          rotation={[0, Math.PI / 2, 0]}
          size={[wallD + 0.02, wallH, 0.014]}
        />
        {Array.from({ length: CW_BAYS + 1 }, (_, i) => {
          const z = -wallD / 2 + (i / CW_BAYS) * wallD;
          return <GlassSeam key={`vl${i}`} position={[leftX - 0.004, wallMid, z]} size={[0.008, wallH, 0.0035]} />;
        })}
        {slabYs.map((y) => (
          <SpandrelBand key={`hl${y}`} position={[leftX - 0.006, y, 0]} size={[0.01, spandrelH, wallD + 0.02]} />
        ))}
      </group>
      <group>
        <GlassPane
          position={[rightX, wallMid, 0]}
          rotation={[0, Math.PI / 2, 0]}
          size={[wallD + 0.02, wallH, 0.014]}
        />
        {Array.from({ length: CW_BAYS + 1 }, (_, i) => {
          const z = -wallD / 2 + (i / CW_BAYS) * wallD;
          return <GlassSeam key={`vr${i}`} position={[rightX + 0.004, wallMid, z]} size={[0.008, wallH, 0.0035]} />;
        })}
        {slabYs.map((y) => (
          <SpandrelBand key={`hr${y}`} position={[rightX + 0.006, y, 0]} size={[0.01, spandrelH, wallD + 0.02]} />
        ))}
      </group>
    </>
  );
}

function FinishedShell({
  floorYs,
  fade,
}: {
  floorYs: number[];
  fade: { current: number };
}) {
  const { concrete, concreteDark, metal, frame, glass, halo } = useContext(PaletteContext);
  const group = useRef<Group>(null);
  const top = floorSize();
  const roofY = floorYs[FLOOR_COUNT - 1];
  const colH = COL_H;
  const colMid = COL_MID;

  useFrame(() => {
    const t = fade.current;
    if (!group.current) return;
    group.current.visible = t > 0.01;
    group.current.children.forEach((child, index) => {
      const local = Math.min(1, Math.max(0, t * 3.8 - index * 0.12));
      flyIn(
        child,
        local,
        [0, 0, 0],
        flyDir(index + 1),
        index % 2 === 0 ? 0.16 : -0.16,
        0.58,
      );
    });
  });

  return (
    <group ref={group} visible={false}>
      <group>
        <mesh position={[0, PLINTH_MID, 0]}>
          <boxGeometry args={[FLOOR_W0 + PLINTH_PAD * 2, PLINTH_T, FLOOR_D0 + PLINTH_PAD * 2]} />
          <meshStandardMaterial color={concrete} roughness={0.9} metalness={0.04} />
        </mesh>
      </group>
      {floorYs.map((y) => {
        const { w, d } = floorSize();
        return (
          <group key={`slab${y}`}>
            <mesh position={[0, y, 0]}>
              <boxGeometry args={[w, SLAB_T, d]} />
              <meshStandardMaterial
                color={concrete}
                roughness={0.86}
                metalness={0.05}
                emissive="#c85a1e"
                emissiveIntensity={0.09}
              />
            </mesh>
            <mesh position={[0, y + SLAB_T / 2 + 0.006, 0]}>
              <boxGeometry args={[w * 0.78, 0.01, d * 0.78]} />
              <meshStandardMaterial
                color="#c85a1e"
                emissive="#c85a1e"
                emissiveIntensity={0.68}
                toneMapped={false}
              />
            </mesh>
            <pointLight
              position={[0, y + FLOOR_H * 0.42, 0]}
              color="#c85a1e"
              intensity={0.36}
              distance={1.45}
              decay={2}
            />
          </group>
        );
      })}
      <group>
        {COL_X.map((x) =>
          COL_Z.map((z) => (
            <mesh key={`col${x}${z}`} position={[x, colMid, z]}>
              <boxGeometry args={[0.075, colH, 0.075]} />
              <PillarMaterial />
            </mesh>
          )),
        )}
        <mesh position={[STAIR_X, colMid, SHAFT_Z]}>
          <boxGeometry args={[STAIR_W, colH, STAIR_D]} />
          <PillarMaterial large />
        </mesh>
        <mesh position={[CORE_X, colMid, SHAFT_Z]}>
          <boxGeometry args={[LIFT_W, colH, LIFT_D]} />
          <PillarMaterial large />
        </mesh>
      </group>
      <GlassEnvelope floorYs={floorYs} roofY={roofY} />
      <group>
      <mesh position={[0, roofY + 0.1, top.d / 2 - 0.02]}>
        <boxGeometry args={[top.w, 0.12, 0.04]} />
        <meshStandardMaterial color={concreteDark} roughness={0.8} />
      </mesh>
      <mesh position={[0, roofY + 0.1, -top.d / 2 + 0.02]}>
        <boxGeometry args={[top.w, 0.12, 0.04]} />
        <meshStandardMaterial color={concreteDark} roughness={0.8} />
      </mesh>
      <mesh position={[-top.w / 2 + 0.02, roofY + 0.1, 0]}>
        <boxGeometry args={[0.04, 0.12, top.d]} />
        <meshStandardMaterial color={concreteDark} roughness={0.8} />
      </mesh>
      <mesh position={[top.w / 2 - 0.02, roofY + 0.1, 0]}>
        <boxGeometry args={[0.04, 0.12, top.d]} />
        <meshStandardMaterial color={concreteDark} roughness={0.8} />
      </mesh>
      {COL_X.map((x) =>
        COL_Z.map((z) => (
          <mesh key={`rcap${x}${z}`} position={[x, roofY + 0.12, z]}>
            <boxGeometry args={[0.075, 0.16, 0.075]} />
            <PillarMaterial />
          </mesh>
        )),
      )}
      <mesh position={[0, roofY + 0.26, -0.12]}>
        <boxGeometry args={[0.46, 0.36, 0.38]} />
        <meshPhysicalMaterial
          color={glass}
          roughness={0.02}
          metalness={0.05}
          transmission={0.92}
          thickness={0.28}
          ior={1.5}
          transparent
          opacity={0.24}
          clearcoat={1}
          clearcoatRoughness={0.04}
        />
      </mesh>
      <mesh position={[0, roofY + 0.45, -0.12]}>
        <boxGeometry args={[0.5, 0.03, 0.42]} />
        <meshStandardMaterial color={concrete} roughness={0.82} />
      </mesh>
      <mesh position={[STAIR_X, roofY + 0.12, top.d / 2 - 0.14]}>
        <boxGeometry args={[0.1, 0.09, 0.11]} />
        <meshStandardMaterial color={metal} roughness={0.28} metalness={0.7} />
      </mesh>
      <mesh position={[CORE_X, roofY + 0.14, top.d / 2 - 0.14]}>
        <boxGeometry args={[0.13, 0.12, 0.13]} />
        <meshStandardMaterial color={metal} roughness={0.22} metalness={0.78} />
      </mesh>
      <group position={[0, roofY + 0.465, -0.12]} scale={[1, 0.5, 1]}>
        <mesh position={[0, 0.01, 0]}>
          <cylinderGeometry args={[0.028, 0.034, 0.02, 10]} />
          <meshStandardMaterial color={metal} roughness={0.35} metalness={0.65} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.0055, 0.008, 0.36, 8]} />
          <meshStandardMaterial color={metal} roughness={0.3} metalness={0.7} />
        </mesh>
        {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle) => (
          <mesh
            key={angle}
            position={[Math.sin(angle) * 0.02, 0.23, Math.cos(angle) * 0.02]}
            rotation={[0, angle, 0]}
          >
            <boxGeometry args={[0.01, 0.1, 0.036]} />
            <meshStandardMaterial color={frame} roughness={0.4} metalness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.013, 0.013, 0.09, 12]} />
          <meshStandardMaterial
            color={glass}
            roughness={0.12}
            metalness={0.2}
            transparent
            opacity={0.5}
            emissive={halo}
            emissiveIntensity={0.2}
          />
        </mesh>
        <mesh position={[0, 0.49, 0]}>
          <cylinderGeometry args={[0.0012, 0.0035, 0.06, 6]} />
          <meshStandardMaterial color={metal} roughness={0.25} metalness={0.75} />
        </mesh>
      </group>
      </group>
    </group>
  );
}

function Building({ onProgress }: { onProgress?: (snapshot: EstimateSnapshot) => void }) {
  const { wire, elec, fire, plumb, grid } = useContext(PaletteContext);
  const root = useRef<Group>(null);
  const wireGroup = useRef<Group>(null);
  const floors = useRef<Group>(null);
  const columns = useRef<Group>(null);
  const facade = useRef<Group>(null);
  const beams = useRef<Group>(null);
  const electrical = useRef<Group>(null);
  const stairs = useRef<Group>(null);
  const risers = useRef<Group>(null);
  const roof = useRef<Group>(null);
  const lastSent = useRef(-1);
  const elapsed = useRef(0);
  const finish = useRef(0);
  const spin = useRef(0);
  const localWire = useMemo(() => new Plane(new Vector3(1, 0, 0), 0), []);
  const wireClip = useMemo(() => new Plane(new Vector3(1, 0, 0), 0), []);
  const wirePlanes = useMemo(() => [wireClip], [wireClip]);

  const floorYs = Array.from({ length: FLOOR_COUNT }, (_, index) => COL_BASE + (index + 1) * FLOOR_H);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30);
    elapsed.current += dt;
    const cycle = constructionProgress(elapsed.current);
    finish.current = smoothstep((elapsed.current - FINISH_START) / FINISH_SEC);
    spin.current = easeOutCubic(Math.min(1, elapsed.current / SPIN_IN));
    if (root.current) {
      root.current.rotation.y += dt * SPIN_RAD * (0.28 + 0.72 * spin.current);
      root.current.updateWorldMatrix(true, false);
      wireClip.copy(localWire).applyMatrix4(root.current.matrixWorld);
    }
    if (finish.current >= 1) {
      if (wireGroup.current) wireGroup.current.visible = false;
    } else if (finish.current > 0.02) {
      if (wireGroup.current) wireGroup.current.visible = true;
      bindClip(wireGroup.current, wirePlanes, 1 - finish.current);
    } else {
      if (wireGroup.current) wireGroup.current.visible = true;
      bindClip(wireGroup.current, [], 1);
    }

    floors.current?.children.forEach((child, index) => {
      const rise = floorReveal(cycle, index);
      flyIn(child, rise, [0, floorYs[index], 0], flyDir(index), index % 2 === 0 ? 0.22 : -0.22);
    });
    beams.current?.children.forEach((child, index) => {
      const rise = floorReveal(cycle, index);
      const t = Math.max(0, (rise - 0.12) / 0.88);
      flyIn(child, t, [0, floorYs[index] + SLAB_T / 2 + BEAM_T / 2, 0], flyDir(index + 2), index % 2 === 0 ? -0.16 : 0.16);
    });
    facade.current?.children.forEach((child, index) => {
      const rise = floorReveal(cycle, index);
      const t = Math.max(0, (rise - 0.22) / 0.78);
      const fromZ: [number, number, number] = index % 2 === 0 ? [0.2, 0.1, FLY] : [-0.2, 0.1, -FLY];
      flyIn(child, t, [0, storeyBand(index).mid, 0], fromZ, index % 2 === 0 ? 0.08 : -0.08);
      const inward = 1 - easeOutCubic(t);
      const [front, back, left, right] = child.children;
      if (front) front.position.z = inward * 0.55;
      if (back) back.position.z = -inward * 0.55;
      if (left) left.position.x = -inward * 0.65;
      if (right) right.position.x = inward * 0.65;
    });
    electrical.current?.children.forEach((child, index) => {
      const rise = floorReveal(cycle, index);
      const t = Math.max(0, (rise - 0.35) / 0.65);
      flyIn(child, t, [0, 0, 0], flyDir(index + 4), 0);
      child.scale.set(1, 1, 1);
    });
    stairs.current?.children.forEach((child, index) => {
      const rise = floorReveal(cycle, index);
      const t = Math.max(0, (rise - 0.18) / 0.82);
      const fromX = index % 2 === 0 ? -FLY : FLY;
      flyIn(child, t, [0, 0, 0], [fromX, 0.25, 0.15], index % 2 === 0 ? 0.18 : -0.18);
    });
    if (columns.current) {
      columns.current.scale.y = 1;
      const homes = [
        ...COL_X.flatMap((x) => COL_Z.map((z) => [x, COL_H / 2, z] as [number, number, number])),
        [STAIR_X, COL_H / 2, SHAFT_Z] as [number, number, number],
        [CORE_X, COL_H / 2, SHAFT_Z] as [number, number, number],
      ];
      columns.current.children.forEach((child, index) => {
        const t = Math.min(1, Math.max(0, cycle * 1.35 - index * 0.05));
        const home = homes[index] ?? [0, COL_H / 2, 0];
        const outward: [number, number, number] = [
          Math.sign(home[0] || 1) * FLY * 0.7,
          -0.55,
          Math.sign(home[2] || 1) * FLY * 0.55,
        ];
        flyIn(child, t, home, outward, 0);
        child.scale.set(1, Math.max(0.08, easeOutCubic(t)), 1);
      });
    }
    if (risers.current) {
      const t = Math.min(1, Math.max(0, (cycle - 0.1) / 0.72));
      const e = easeOutCubic(t);
      risers.current.visible = t > 0.03;
      risers.current.scale.set(1, Math.max(0.06, e), 1);
      risers.current.position.set((1 - e) * 0.9, COL_BASE, (1 - e) * -0.7);
    }
    if (roof.current) {
      const roofRise = Math.min(1, Math.max(0, (cycle - 0.48) / 0.28));
      flyIn(
        roof.current,
        roofRise,
        [0, floorYs[FLOOR_COUNT - 1], 0],
        [0.15, FLY * 1.05, -0.2],
        0.1,
      );
    }

    const quantized = cycle >= 1 ? 1 : Math.round(cycle * 50) / 50;
    if (onProgress && quantized !== lastSent.current) {
      lastSent.current = quantized;
      onProgress({
        progress: quantized,
        cost: quantized * COST_MAX,
        area: quantized * AREA_MAX,
        steel: quantized * STEEL_MAX,
        mep: quantized * MEP_MAX,
      });
    }
  });

  return (
    <group ref={root} position={[0.56, -1.02, 0]} scale={0.9975}>
      <Grid
        args={[6, 6]}
        cellSize={0.5}
        cellThickness={0.22}
        cellColor={grid}
        sectionSize={2}
        sectionThickness={0.4}
        sectionColor={grid}
        fadeDistance={6.5}
        fadeStrength={2.4}
        infiniteGrid={false}
        position={[0, 0, 0]}
      />

      <FinishedShell floorYs={floorYs} fade={finish} />

      <group ref={wireGroup}>
      <mesh position={[0, PLINTH_MID, 0]}>
        <boxGeometry args={[FLOOR_W0 + PLINTH_PAD * 2, PLINTH_T, FLOOR_D0 + PLINTH_PAD * 2]} />
        <meshBasicMaterial color={wire} transparent opacity={0.12} />
        <Edges color={wire} />
      </mesh>

      <group ref={columns} position={[0, COL_BASE, 0]} scale={[1, 0.04, 1]}>
        {COL_X.map((x) =>
          COL_Z.map((z) => (
            <mesh key={`${x}${z}`} position={[x, COL_H / 2, z]}>
              <boxGeometry args={[0.04, COL_H, 0.04]} />
              <meshBasicMaterial color={wire} transparent opacity={0.85} />
            </mesh>
          )),
        )}
        <mesh position={[STAIR_X, COL_H / 2, SHAFT_Z]}>
          <boxGeometry args={[STAIR_W, COL_H, STAIR_D]} />
          <PillarMaterial large />
        </mesh>
        <mesh position={[CORE_X, COL_H / 2, SHAFT_Z]}>
          <boxGeometry args={[LIFT_W, COL_H, LIFT_D]} />
          <PillarMaterial large />
        </mesh>
      </group>

      <group ref={floors}>
        {floorYs.map((y, index) => {
          const { w, d } = floorSize();
          return <FloorPlate key={y} y={0} w={w} d={d} />;
        })}
      </group>

      <group ref={beams}>
        {floorYs.map((y, index) => {
          const { w, d } = floorSize();
          return (
            <group key={y} position={[0, y + SLAB_T / 2 + BEAM_T / 2, 0]} scale={0.04}>
              {COL_Z.map((z) => (
                <mesh key={`x${z}`} position={[0, 0, z]}>
                  <boxGeometry args={[w - 0.16, 0.02, 0.02]} />
                  <meshBasicMaterial color={wire} transparent opacity={0.55} />
                </mesh>
              ))}
              {COL_X.map((x) => (
                <mesh key={`z${x}`} position={[x, 0, 0]}>
                  <boxGeometry args={[0.02, 0.02, d - 0.16]} />
                  <meshBasicMaterial color={wire} transparent opacity={0.55} />
                </mesh>
              ))}
            </group>
          );
        })}
      </group>

      <group ref={facade}>
        {floorYs.map((y, index) => (
          <group key={y} position={[0, storeyBand(index).mid, 0]}>
            <FloorCurtainWall h={storeyBand(index).h} />
          </group>
        ))}
      </group>

      <group ref={risers} position={[0, COL_BASE, 0]} scale={[1, 0.04, 1]}>
        <Line
          points={[
            [CORE_X + 0.045, 0, SHAFT_Z],
            [CORE_X + 0.045, COL_H, SHAFT_Z],
          ]}
          color={elec}
          lineWidth={1.5}
          transparent
          opacity={0.92}
        />
        <Line
          points={[
            [CORE_X - 0.045, 0, SHAFT_Z],
            [CORE_X - 0.045, COL_H, SHAFT_Z],
          ]}
          color={elec}
          lineWidth={1.25}
          transparent
          opacity={0.8}
        />
        <Line
          points={[
            [STAIR_X + 0.028, 0, SHAFT_Z],
            [STAIR_X + 0.028, COL_H, SHAFT_Z],
          ]}
          color={fire}
          lineWidth={1.5}
          transparent
          opacity={0.9}
        />
        <Line
          points={[
            [CORE_X, 0, SHAFT_Z + 0.055],
            [CORE_X, COL_H, SHAFT_Z + 0.055],
          ]}
          color={fire}
          lineWidth={1.35}
          transparent
          opacity={0.84}
        />
        <Line
          points={[
            [STAIR_X - 0.028, 0, SHAFT_Z],
            [STAIR_X - 0.028, COL_H, SHAFT_Z],
          ]}
          color={plumb}
          lineWidth={1.45}
          transparent
          opacity={0.9}
        />
        <Line
          points={[
            [STAIR_X, 0, SHAFT_Z + 0.035],
            [STAIR_X, COL_H, SHAFT_Z + 0.035],
          ]}
          color={plumb}
          lineWidth={1.25}
          transparent
          opacity={0.8}
        />
      </group>

      <group ref={stairs}>
        {floorYs.slice(0, -1).map((y, index) => (
          <group key={y}>
            <StairRun x={STAIR_X} z={SHAFT_Z} y0={y} y1={floorYs[index + 1]} />
            <StairRun x={CORE_X} z={SHAFT_Z} y0={y} y1={floorYs[index + 1]} />
          </group>
        ))}
      </group>

      <group ref={electrical}>
        {floorYs.map((y, index) => {
          const { w, d } = floorSize();
          return <FloorServices key={y} y={y - 0.08} w={w} d={d} />;
        })}
      </group>

      <group ref={roof} position={[0, floorYs[FLOOR_COUNT - 1], 0]}>
        <RoofCap />
      </group>
      </group>
    </group>
  );
}

function CameraRig() {
  const camera = useThree((state) => state.camera as PerspectiveCamera);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const target = useMemo(() => new Vector3(-0.7, 0.22, 0), []);
  const home = useMemo(() => new Vector3(), []);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useLayoutEffect(() => {
    const aspect = width / Math.max(1, height);
    const fovDeg = aspect >= PHI ? 28 : aspect < 0.9 ? 34 : 30;
    camera.fov = fovDeg;
    const fov = (fovDeg * Math.PI) / 180;
    const pad = 1.28;
    const dist = Math.max(
      (1.70 * pad) / Math.tan(fov / 2),
      (1.30 * pad) / (Math.tan(fov / 2) * aspect),
    );
    const yaw = 0.68;
    const pitch = 0.28;
    home.set(
      target.x + dist * Math.sin(yaw) * Math.cos(pitch),
      target.y + dist * Math.sin(pitch),
      target.z + dist * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.position.copy(home);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }, [camera, height, home, target, width]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const px = pointer.current.x;
    camera.position.set(
      home.x + Math.sin(t * 0.16) * 0.02 + px * 0.05,
      home.y + Math.sin(t * 0.12) * 0.004,
      home.z + Math.cos(t * 0.16) * 0.015 - Math.abs(px) * 0.015,
    );
    camera.lookAt(target.x + px * 0.015, target.y, target.z);
  });

  return null;
}

function SceneAtmosphere() {
  const palette = useContext(PaletteContext);
  const { gl } = useThree();

  useLayoutEffect(() => {
    gl.setClearColor(0x000000, 0);
    gl.toneMappingExposure = palette.exposure;
  }, [gl, palette.exposure]);

  return (
    <>
      <hemisphereLight args={[palette.sky, palette.ground, palette.hemi]} />
      <ambientLight intensity={palette.ambient} />
      <directionalLight position={[4.8, 6.6, 3.8]} intensity={palette.keyIntensity} color={palette.key} />
      <directionalLight position={[-3.6, 2.2, -2.1]} intensity={palette.fillIntensity} color={palette.fill} />
      <spotLight
        position={[0.6, 3.2, 2.2]}
        angle={0.48}
        penumbra={0.85}
        intensity={palette.spotIntensity}
        color={palette.spot}
      />
      <ContactShadows
        position={[0.56, -1.06, 0]}
        opacity={palette.shadowOpacity}
        color={palette.shadow}
        scale={10}
        blur={2.6}
        far={6}
      />
    </>
  );
}

function EstimationCanvas({ onProgress }: { onProgress?: (snapshot: EstimateSnapshot) => void }) {
  const palette = useScenePalette();

  return (
    <Canvas
      dpr={[1, 2]}
      frameloop="always"
      resize={{ scroll: false, debounce: 0 }}
      camera={{ position: [PHI * 1.7, PHI * 0.92, PHI * 2.1], fov: 38, near: 0.1, far: 40 }}
      style={{ pointerEvents: "none", width: "100%", height: "100%" }}
      gl={{ antialias: true, alpha: true, powerPreference: "default", localClippingEnabled: true }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.localClippingEnabled = true;
        gl.toneMappingExposure = palette.exposure;
      }}
    >
      <PaletteContext.Provider value={palette}>
        <CameraRig />
        <SceneAtmosphere />
        <Building onProgress={onProgress} />
      </PaletteContext.Provider>
    </Canvas>
  );
}

export default memo(EstimationCanvas);
