"use client";

import { createContext, memo, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Edges, Grid, Line } from "@react-three/drei";
import { Mesh, Plane, Vector3, type Group, type Material, type Object3D } from "three";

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
};

const DARK_PALETTE: ScenePalette = {
  wire: "#9db0e8",
  elec: "#c9d1e6",
  fire: "#ff8a3d",
  plumb: "#6e80b3",
  glass: "#c9d1e6",
  glassEmissive: "#121f4b",
};

const LIGHT_PALETTE: ScenePalette = {
  wire: "#2d4291",
  elec: "#4a5d96",
  fire: "#ff6501",
  plumb: "#6e80b3",
  glass: "#c9d1e6",
  glassEmissive: "#121f4b",
};

const PaletteContext = createContext<ScenePalette>(DARK_PALETTE);

function readIsDark() {
  if (typeof window === "undefined") return true;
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

const CYCLE_SEC = 9;
const COST_MAX = 18.4;
const AREA_MAX = 12400;
const STEEL_MAX = 86;
const MEP_MAX = 1240;
const FLOOR_COUNT = 6;
const FLOOR_H = 0.38;
const BASE_Y = 0.34;
const FLOOR_W0 = 1.78;
const FLOOR_D0 = 1.32;
const COL_X = [-0.78, 0, 0.78] as const;
const COL_Z = [-0.54, 0.54] as const;
const BAY_X = [-0.52, 0, 0.52] as const;
const STAIR_X = -0.52;
const CORE_X = 0.52;
const SHAFT_Z = 0;
const CONCRETE = "#d2c6b6";
const CONCRETE_DARK = "#b7aea4";
const GLASS = "#9fd4e0";
const FRAME = "#5c6770";
const METAL = "#8a939c";
const FINISH_SEC = 1.2;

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

function floorSize(index: number) {
  return { w: FLOOR_W0 - index * 0.03, d: FLOOR_D0 - index * 0.02 };
}

function constructionProgress(elapsed: number) {
  return Math.min(1, elapsed / CYCLE_SEC);
}

function floorReveal(cycle: number, index: number) {
  const start = index / 9;
  return Math.min(1, Math.max(0, (cycle - start) / 0.12));
}

function FloorPlate({ y, w, d }: { y: number; w: number; d: number }) {
  const { wire } = useContext(PaletteContext);
  return (
    <mesh position={[0, y, 0]}>
      <boxGeometry args={[w, 0.025, d]} />
      <meshBasicMaterial color={wire} transparent opacity={0.07} />
      <Edges color={wire} threshold={15} />
    </mesh>
  );
}

function WindowBay({ x, y, z }: { x: number; y: number; z: number }) {
  const { wire } = useContext(PaletteContext);
  return (
    <mesh position={[x, y, z]}>
      <boxGeometry args={[0.2, 0.16, 0.012]} />
      <meshBasicMaterial color={wire} transparent opacity={0.28} />
      <Edges color={wire} threshold={15} />
    </mesh>
  );
}

function RoofCap() {
  const { wire, elec, fire, plumb } = useContext(PaletteContext);
  const slabW = 1.78 - (FLOOR_COUNT - 1) * 0.03;
  const slabD = 1.32 - (FLOOR_COUNT - 1) * 0.02;
  const hw = slabW / 2;
  const hd = slabD / 2;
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
      <mesh position={[0, 0.1, hd]}>
        <boxGeometry args={[slabW + 0.02, 0.12, 0.03]} />
        <meshBasicMaterial color={wire} transparent opacity={0.28} />
        <Edges color={wire} threshold={15} />
      </mesh>
      <mesh position={[0, 0.1, -hd]}>
        <boxGeometry args={[slabW + 0.02, 0.12, 0.03]} />
        <meshBasicMaterial color={wire} transparent opacity={0.28} />
        <Edges color={wire} threshold={15} />
      </mesh>
      <mesh position={[hw, 0.1, 0]}>
        <boxGeometry args={[0.03, 0.12, slabD]} />
        <meshBasicMaterial color={wire} transparent opacity={0.28} />
        <Edges color={wire} threshold={15} />
      </mesh>
      <mesh position={[-hw, 0.1, 0]}>
        <boxGeometry args={[0.03, 0.12, slabD]} />
        <meshBasicMaterial color={wire} transparent opacity={0.28} />
        <Edges color={wire} threshold={15} />
      </mesh>
      {[-hw, hw].map((x) =>
        [-hd, hd].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.14, z]}>
            <boxGeometry args={[0.03, 0.16, 0.03]} />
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
      {[-0.16, 0, 0.16].map((x) => (
        <mesh key={`pw${x}`} position={[x, 0.28, 0.07]}>
          <boxGeometry args={[0.1, 0.09, 0.01]} />
          <meshBasicMaterial color={wire} transparent opacity={0.32} />
          <Edges color={wire} threshold={15} />
        </mesh>
      ))}
      {[-CORE_X, CORE_X].map((x) => (
        <mesh key={`hvac${x}`} position={[x, 0.13, 0.28]}>
          <boxGeometry args={[0.22, 0.14, 0.18]} />
          <meshBasicMaterial color={wire} transparent opacity={0.16} />
          <Edges color={wire} threshold={15} />
        </mesh>
      ))}
      <group position={[0, 0.445, -0.12]}>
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
          [STAIR_X, 0.16, 0.28],
          [0, 0.16, 0.28],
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
          [CORE_X, 0.16, 0.28],
          [0, 0.16, 0.28],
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
  const halfW = 0.1;
  const halfD = 0.15;
  const mid = (y0 + y1) / 2;
  const stringer: [number, number, number][] = [
    [x - halfW, y0 + 0.02, z + halfD],
    [x - halfW, mid, z - halfD],
    [x + halfW, mid, z - halfD],
    [x + halfW, y1 + 0.02, z + halfD],
  ];

  return (
    <group>
      <mesh position={[x, mid, z - halfD]}>
        <boxGeometry args={[halfW * 2.2, 0.018, 0.08]} />
        <meshBasicMaterial color={wire} transparent opacity={0.16} />
        <Edges color={wire} threshold={15} />
      </mesh>
      <Line points={stringer} color={wire} lineWidth={1.35} transparent opacity={0.82} />
      {Array.from({ length: 4 }, (_, step) => {
        const u = (step + 1) / 5;
        const ty = y0 + 0.02 + (mid - (y0 + 0.02)) * u;
        const tz = z + halfD + (-halfD - halfD) * u;
        return (
          <Line
            key={`a${step}`}
            points={[
              [x - halfW - 0.03, ty, tz],
              [x - halfW + 0.08, ty, tz],
            ]}
            color={wire}
            lineWidth={1.05}
            transparent
            opacity={0.7}
          />
        );
      })}
      {Array.from({ length: 4 }, (_, step) => {
        const u = (step + 1) / 5;
        const ty = mid + (y1 + 0.02 - mid) * u;
        const tz = z - halfD + (halfD - -halfD) * u;
        return (
          <Line
            key={`b${step}`}
            points={[
              [x + halfW - 0.08, ty, tz],
              [x + halfW + 0.03, ty, tz],
            ]}
            color={wire}
            lineWidth={1.05}
            transparent
            opacity={0.7}
          />
        );
      })}
    </group>
  );
}

const MULLION = "#2e353c";

function GlassPane({
  position,
  rotation,
  size,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  size: [number, number, number];
}) {
  const { glass, glassEmissive } = useContext(PaletteContext);
  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={glass}
        roughness={0.04}
        metalness={0.16}
        transparent
        opacity={0.46}
        emissive={glassEmissive}
        emissiveIntensity={0.42}
      />
    </mesh>
  );
}

function FinishedShell({
  floorYs,
  planes,
  fade,
}: {
  floorYs: number[];
  planes: Plane[];
  fade: { current: number };
}) {
  const group = useRef<Group>(null);
  const top = floorSize(FLOOR_COUNT - 1);
  const roofY = floorYs[FLOOR_COUNT - 1] + 0.16;
  const colH = 2.44;
  const colMid = 0.12 + colH / 2;

  useFrame(() => {
    const t = fade.current;
    if (!group.current) return;
    group.current.visible = t > 0.02;
    bindClip(group.current, planes, t);
  });

  return (
    <group ref={group} visible={false}>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[2.2, 0.08, 1.6]} />
        <meshStandardMaterial color={CONCRETE} roughness={0.9} metalness={0.04} />
      </mesh>
      {floorYs.map((y, index) => {
        const { w, d } = floorSize(index);
        return (
          <mesh key={`slab${y}`} position={[0, y, 0]}>
            <boxGeometry args={[w, 0.045, d]} />
            <meshStandardMaterial color={CONCRETE} roughness={0.86} metalness={0.05} />
          </mesh>
        );
      })}
      {COL_X.map((x) =>
        COL_Z.map((z) => (
          <mesh key={`col${x}${z}`} position={[x, colMid, z]}>
            <boxGeometry args={[0.075, colH, 0.075]} />
            <meshStandardMaterial color={CONCRETE_DARK} roughness={0.8} metalness={0.08} />
          </mesh>
        )),
      )}
      <mesh position={[STAIR_X, colMid, SHAFT_Z]}>
        <boxGeometry args={[0.32, colH, 0.44]} />
        <meshStandardMaterial color="#9d968c" roughness={0.88} metalness={0.04} />
      </mesh>
      {(() => {
        const wallW = FLOOR_W0;
        const wallD = FLOOR_D0;
        const wallBottom = 0.14;
        const wallTop = roofY + 0.04;
        const wallH = wallTop - wallBottom;
        const wallMid = wallBottom + wallH / 2;
        const frontZ = wallD / 2 + 0.012;
        const backZ = -wallD / 2 - 0.012;
        const leftX = -wallW / 2 - 0.012;
        const colsFront = 9;
        const colsSide = 7;
        return (
          <group>
            <GlassPane position={[0, wallMid, frontZ]} size={[wallW, wallH, 0.016]} />
            <GlassPane position={[0, wallMid, backZ]} size={[wallW, wallH, 0.016]} />
            <GlassPane
              position={[leftX, wallMid, 0]}
              rotation={[0, Math.PI / 2, 0]}
              size={[wallD, wallH, 0.016]}
            />
            {Array.from({ length: colsFront + 1 }, (_, i) => {
              const x = -wallW / 2 + (i / colsFront) * wallW;
              return (
                <group key={`vf${i}`}>
                  <mesh position={[x, wallMid, frontZ + 0.008]}>
                    <boxGeometry args={[0.016, wallH + 0.01, 0.022]} />
                    <meshStandardMaterial color={MULLION} metalness={0.72} roughness={0.28} />
                  </mesh>
                  <mesh position={[x, wallMid, backZ - 0.008]}>
                    <boxGeometry args={[0.016, wallH + 0.01, 0.022]} />
                    <meshStandardMaterial color={MULLION} metalness={0.72} roughness={0.28} />
                  </mesh>
                </group>
              );
            })}
            {Array.from({ length: colsSide + 1 }, (_, i) => {
              const z = -wallD / 2 + (i / colsSide) * wallD;
              return (
                <mesh key={`vs${i}`} position={[leftX - 0.008, wallMid, z]}>
                  <boxGeometry args={[0.022, wallH + 0.01, 0.016]} />
                  <meshStandardMaterial color={MULLION} metalness={0.72} roughness={0.28} />
                </mesh>
              );
            })}
            {[wallBottom, ...floorYs.map((y) => y + 0.02), wallTop].map((y) => (
              <group key={`h${y}`}>
                <mesh position={[0, y, frontZ + 0.008]}>
                  <boxGeometry args={[wallW + 0.02, 0.02, 0.024]} />
                  <meshStandardMaterial color={MULLION} metalness={0.72} roughness={0.28} />
                </mesh>
                <mesh position={[0, y, backZ - 0.008]}>
                  <boxGeometry args={[wallW + 0.02, 0.02, 0.024]} />
                  <meshStandardMaterial color={MULLION} metalness={0.72} roughness={0.28} />
                </mesh>
                <mesh position={[leftX - 0.008, y, 0]}>
                  <boxGeometry args={[0.024, 0.02, wallD + 0.02]} />
                  <meshStandardMaterial color={MULLION} metalness={0.72} roughness={0.28} />
                </mesh>
              </group>
            ))}
          </group>
        );
      })()}
      <mesh position={[0, roofY + 0.02, 0]}>
        <boxGeometry args={[top.w, 0.05, top.d]} />
        <meshStandardMaterial color={CONCRETE} roughness={0.84} metalness={0.05} />
      </mesh>
      <mesh position={[0, roofY + 0.1, top.d / 2]}>
        <boxGeometry args={[top.w + 0.02, 0.12, 0.04]} />
        <meshStandardMaterial color={CONCRETE_DARK} roughness={0.8} />
      </mesh>
      <mesh position={[0, roofY + 0.1, -top.d / 2]}>
        <boxGeometry args={[top.w + 0.02, 0.12, 0.04]} />
        <meshStandardMaterial color={CONCRETE_DARK} roughness={0.8} />
      </mesh>
      <mesh position={[-top.w / 2, roofY + 0.1, 0]}>
        <boxGeometry args={[0.04, 0.12, top.d]} />
        <meshStandardMaterial color={CONCRETE_DARK} roughness={0.8} />
      </mesh>
      <mesh position={[0, roofY + 0.26, -0.12]}>
        <boxGeometry args={[0.46, 0.36, 0.38]} />
        <meshStandardMaterial color={CONCRETE_DARK} roughness={0.78} metalness={0.06} />
      </mesh>
      <mesh position={[0, roofY + 0.45, -0.12]}>
        <boxGeometry args={[0.5, 0.03, 0.42]} />
        <meshStandardMaterial color={CONCRETE} roughness={0.82} />
      </mesh>
      <mesh position={[STAIR_X, roofY + 0.14, 0.28]}>
        <boxGeometry args={[0.22, 0.14, 0.18]} />
        <meshStandardMaterial color={METAL} roughness={0.45} metalness={0.4} />
      </mesh>
      <group position={[0, roofY + 0.465, -0.12]}>
        <mesh position={[0, 0.01, 0]}>
          <cylinderGeometry args={[0.028, 0.034, 0.02, 10]} />
          <meshStandardMaterial color={METAL} roughness={0.35} metalness={0.65} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.0055, 0.008, 0.36, 8]} />
          <meshStandardMaterial color={METAL} roughness={0.3} metalness={0.7} />
        </mesh>
        {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle) => (
          <mesh
            key={angle}
            position={[Math.sin(angle) * 0.02, 0.23, Math.cos(angle) * 0.02]}
            rotation={[0, angle, 0]}
          >
            <boxGeometry args={[0.01, 0.1, 0.036]} />
            <meshStandardMaterial color={FRAME} roughness={0.4} metalness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.013, 0.013, 0.09, 12]} />
          <meshStandardMaterial
            color={GLASS}
            roughness={0.12}
            metalness={0.2}
            transparent
            opacity={0.5}
            emissive="#163944"
            emissiveIntensity={0.2}
          />
        </mesh>
        <mesh position={[0, 0.49, 0]}>
          <cylinderGeometry args={[0.0012, 0.0035, 0.06, 6]} />
          <meshStandardMaterial color={METAL} roughness={0.25} metalness={0.75} />
        </mesh>
      </group>
    </group>
  );
}

function Building({ onProgress }: { onProgress: (snapshot: EstimateSnapshot) => void }) {
  const { wire, elec, fire, plumb } = useContext(PaletteContext);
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
  const localWire = useMemo(() => new Plane(new Vector3(1, 0, 0), 0), []);
  const localFinish = useMemo(() => new Plane(new Vector3(-1, 0, 0), 0), []);
  const wireClip = useMemo(() => new Plane(new Vector3(1, 0, 0), 0), []);
  const finishClip = useMemo(() => new Plane(new Vector3(-1, 0, 0), 0), []);
  const wirePlanes = useMemo(() => [wireClip], [wireClip]);
  const finishPlanes = useMemo(() => [finishClip], [finishClip]);

  const floorYs = Array.from({ length: FLOOR_COUNT }, (_, index) => BASE_Y + index * FLOOR_H);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30);
    elapsed.current += dt;
    const cycle = constructionProgress(elapsed.current);
    if (cycle >= 1) {
      finish.current = Math.min(1, finish.current + dt / FINISH_SEC);
      if (root.current) root.current.rotation.y += dt * 0.1;
    }
    if (root.current) {
      root.current.updateWorldMatrix(true, false);
      wireClip.copy(localWire).applyMatrix4(root.current.matrixWorld);
      finishClip.copy(localFinish).applyMatrix4(root.current.matrixWorld);
    }
    if (finish.current > 0.02) bindClip(wireGroup.current, wirePlanes, 1 - 0.28 * finish.current);
    else bindClip(wireGroup.current, [], 1);

    floors.current?.children.forEach((child, index) => {
      const rise = floorReveal(cycle, index);
      child.visible = rise > 0.04;
      child.position.y = -0.15 + rise * (floorYs[index] + 0.15);
      child.scale.setScalar(0.4 + rise * 0.6);
    });
    beams.current?.children.forEach((child, index) => {
      const rise = floorReveal(cycle, index);
      child.visible = rise > 0.2;
      child.scale.setScalar(Math.max(0.04, rise));
    });
    facade.current?.children.forEach((child, index) => {
      const rise = floorReveal(cycle, index);
      child.visible = rise > 0.35;
      child.scale.setScalar(0.4 + rise * 0.6);
    });
    electrical.current?.children.forEach((child, index) => {
      const rise = floorReveal(cycle, index);
      child.visible = rise > 0.45;
    });
    stairs.current?.children.forEach((child, index) => {
      const rise = floorReveal(cycle, index);
      child.visible = rise > 0.3;
    });
    if (columns.current) columns.current.scale.y = Math.max(0.04, cycle);
    if (risers.current) risers.current.scale.y = Math.max(0.04, Math.min(1, (cycle - 0.12) / 0.7));
    if (roof.current) {
      const roofRise = Math.min(1, Math.max(0, (cycle - 0.72) / 0.12));
      roof.current.visible = roofRise > 0.04;
      roof.current.scale.setScalar(0.4 + roofRise * 0.6);
    }

    const quantized = cycle >= 1 ? 1 : Math.round(cycle * 50) / 50;
    if (quantized !== lastSent.current) {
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
    <group ref={root} position={[0.35, -0.68, 0]} scale={0.88}>
      <Grid
        args={[8, 8]}
        cellSize={0.4}
        cellThickness={0.4}
        cellColor={wire}
        sectionSize={2}
        sectionThickness={0.8}
        sectionColor={wire}
        fadeDistance={10}
        fadeStrength={1.4}
        infiniteGrid={false}
        position={[0, 0, 0]}
      />

      <FinishedShell floorYs={floorYs} planes={finishPlanes} fade={finish} />

      <group ref={wireGroup}>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[2.4, 0.06, 1.8]} />
        <meshBasicMaterial color={wire} transparent opacity={0.12} />
        <Edges color={wire} />
      </mesh>

      <group ref={columns} position={[0, 0.12, 0]} scale={[1, 0.04, 1]}>
        {COL_X.map((x) =>
          COL_Z.map((z) => (
            <mesh key={`${x}${z}`} position={[x, 1.22, z]}>
              <boxGeometry args={[0.04, 2.44, 0.04]} />
              <meshBasicMaterial color={wire} transparent opacity={0.85} />
            </mesh>
          )),
        )}
        {[STAIR_X, CORE_X].map((x) => (
          <mesh key={`shaft${x}`} position={[x, 1.22, SHAFT_Z]}>
            <boxGeometry args={[0.3, 2.44, 0.42]} />
            <meshBasicMaterial color={wire} transparent opacity={0.05} />
            <Edges color={wire} threshold={15} />
          </mesh>
        ))}
      </group>

      <group ref={floors}>
        {floorYs.map((y, index) => {
          const { w, d } = floorSize(index);
          return <FloorPlate key={y} y={-0.15} w={w} d={d} />;
        })}
      </group>

      <group ref={beams}>
        {floorYs.map((y, index) => {
          const { w, d } = floorSize(index);
          return (
            <group key={y} position={[0, y + 0.02, 0]} scale={0.04}>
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
        {floorYs.map((y) => (
          <group key={y} position={[0, y + 0.16, 0]} scale={0.45}>
            {BAY_X.map((x) => (
              <WindowBay key={`f${x}`} x={x} y={0} z={FLOOR_D0 / 2} />
            ))}
            {BAY_X.map((x) => (
              <WindowBay key={`b${x}`} x={x} y={0} z={-FLOOR_D0 / 2} />
            ))}
            {[-0.27, 0.27].map((z) => (
              <mesh key={`s${z}`} position={[FLOOR_W0 / 2, 0, z]} rotation={[0, Math.PI / 2, 0]}>
                <boxGeometry args={[0.2, 0.16, 0.012]} />
                <meshBasicMaterial color={wire} transparent opacity={0.28} />
                <Edges color={wire} threshold={15} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      <group ref={risers} position={[0, 0.12, 0]} scale={[1, 0.04, 1]}>
        <Line
          points={[
            [CORE_X + 0.08, 0, SHAFT_Z],
            [CORE_X + 0.08, 2.44, SHAFT_Z],
          ]}
          color={elec}
          lineWidth={1.5}
          transparent
          opacity={0.92}
        />
        <Line
          points={[
            [CORE_X - 0.08, 0, SHAFT_Z],
            [CORE_X - 0.08, 2.44, SHAFT_Z],
          ]}
          color={elec}
          lineWidth={1.25}
          transparent
          opacity={0.8}
        />
        <Line
          points={[
            [STAIR_X + 0.08, 0, SHAFT_Z],
            [STAIR_X + 0.08, 2.44, SHAFT_Z],
          ]}
          color={fire}
          lineWidth={1.5}
          transparent
          opacity={0.9}
        />
        <Line
          points={[
            [CORE_X, 0, SHAFT_Z + 0.12],
            [CORE_X, 2.44, SHAFT_Z + 0.12],
          ]}
          color={fire}
          lineWidth={1.35}
          transparent
          opacity={0.84}
        />
        <Line
          points={[
            [STAIR_X - 0.08, 0, SHAFT_Z],
            [STAIR_X - 0.08, 2.44, SHAFT_Z],
          ]}
          color={plumb}
          lineWidth={1.45}
          transparent
          opacity={0.9}
        />
        <Line
          points={[
            [STAIR_X, 0, SHAFT_Z + 0.12],
            [STAIR_X, 2.44, SHAFT_Z + 0.12],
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
          const { w, d } = floorSize(index);
          return <FloorServices key={y} y={y - 0.08} w={w} d={d} />;
        })}
      </group>

      <group ref={roof} position={[0, floorYs[FLOOR_COUNT - 1] + 0.16, 0]} scale={0.55}>
        <RoofCap />
      </group>
      </group>
    </group>
  );
}

function CameraRig() {
  const camera = useThree((state) => state.camera);

  useLayoutEffect(() => {
    camera.position.set(3.9, 2.45, 6.7);
    camera.lookAt(0, 0.9, 0);
    camera.updateProjectionMatrix();
  }, [camera]);

  return null;
}

function EstimationCanvas({ onProgress }: { onProgress: (snapshot: EstimateSnapshot) => void }) {
  const palette = useScenePalette();
  const [dpr, setDpr] = useState<[number, number]>([1, 1.5]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const sync = () => setDpr(media.matches ? [1, 1] : [1, 1.5]);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return (
    <Canvas
      dpr={dpr}
      frameloop="always"
      camera={{ position: [3.9, 2.45, 6.7], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "default", localClippingEnabled: true }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.localClippingEnabled = true;
      }}
    >
      <PaletteContext.Provider value={palette}>
        <CameraRig />
        <hemisphereLight args={["#dbeafe", "#121f4b", 0.78]} />
        <ambientLight intensity={0.28} />
        <directionalLight position={[4.2, 6.2, 5.2]} intensity={1.35} color="#fff7ed" />
        <pointLight position={[2, 4, 3]} intensity={0.45} color={palette.wire} />
        <Building onProgress={onProgress} />
      </PaletteContext.Provider>
    </Canvas>
  );
}

export default memo(EstimationCanvas);
