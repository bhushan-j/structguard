"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { feature as topoFeature, mesh as topoMesh } from "topojson-client";
import {
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  PerspectiveCamera,
  Quaternion,
  Vector3,
  type Group,
} from "three";
import atlasJson from "world-atlas/countries-110m.json";
import { OFFICES } from "@/content/nav";

const RADIUS = 1.12;
const PIN_RADIUS = 0.012;
const PIN_HEAD = 0.02;
const PIN_STEM = 0.13;
const FIT_RADIUS = RADIUS + PIN_STEM + 0.08;

const _pinWorld = new Vector3();
const _globeWorld = new Vector3();
const _radial = new Vector3();
const _toCam = new Vector3();

function latLngToVec(lat: number, lng: number, radius: number): [number, number, number] {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return [
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

function isLocPoint(lng: number, lat: number) {
  return lat >= 32.22 && lat <= 35.62 && lng >= 73.62 && lng <= 78.02;
}

function isAksaiPoint(lng: number, lat: number) {
  return lat >= 34.2 && lat <= 36.25 && lng >= 77.7 && lng <= 80.55;
}

function isDisputedIndiaSegment(
  lngA: number,
  latA: number,
  lngB: number,
  latB: number,
) {
  return (
    (isLocPoint(lngA, latA) && isLocPoint(lngB, latB)) ||
    (isAksaiPoint(lngA, latA) && isAksaiPoint(lngB, latB))
  );
}

function near(lng: number, lat: number, targetLng: number, targetLat: number) {
  return Math.abs(lng - targetLng) < 0.08 && Math.abs(lat - targetLat) < 0.08;
}

const POK_OUTER: [number, number][] = [
  [75.257, 32.271],
  [74.62, 32.7],
  [74.08, 32.97],
  [73.73, 33.22],
  [73.58, 33.7],
  [73.47, 34.37],
  [73.72, 34.88],
  [74.08, 35.38],
  [74.31, 35.92],
  [74.7, 36.42],
  [75.16, 37.134],
  [75.898, 36.666],
  [76.193, 35.898],
  [77.838, 35.494],
];

const AKSAI_CHIN: [number, number][] = [
  [77.838, 35.494],
  [78.25, 35.82],
  [78.75, 36.05],
  [79.35, 36.12],
  [79.95, 35.95],
  [80.28, 35.62],
  [80.38, 35.25],
  [80.32, 34.85],
  [80.12, 34.52],
  [79.7, 34.35],
  [79.2, 34.3],
  [78.911, 34.322],
];

function ringsToGeometry(rings: number[][][], radius: number, skipLoc = false): BufferGeometry {
  const positions: number[] = [];
  for (const line of rings) {
    for (let i = 0; i < line.length - 1; i += 1) {
      const [lngA, latA] = line[i];
      const [lngB, latB] = line[i + 1];
      if (skipLoc && isDisputedIndiaSegment(lngA, latA, lngB, latB)) continue;
      positions.push(...latLngToVec(latA, lngA, radius), ...latLngToVec(latB, lngB, radius));
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  return geometry;
}

function meshToGeometry(
  topology: object,
  object: object,
  radius: number,
  skipLoc = false,
): BufferGeometry {
  const geojson = topoMesh(topology as never, object as never) as {
    type: string;
    coordinates: number[][] | number[][][];
  };
  const lines = geojson.type === "LineString" ? [geojson.coordinates] : geojson.coordinates;
  return ringsToGeometry(lines as number[][][], radius, skipLoc);
}

function indiaOutlineWithPok(topology: object): number[][] {
  const collection = topoFeature(
    topology as never,
    (topology as { objects: { countries: object } }).objects.countries as never,
  ) as unknown as {
    features: {
      id?: string | number;
      geometry: { type: string; coordinates: number[][][] | number[][][][] };
    }[];
  };
  const india = collection.features.find((item) => String(item.id) === "356");
  if (!india) return [...POK_OUTER, ...AKSAI_CHIN.slice(1)];
  const rings =
    india.geometry.type === "Polygon"
      ? (india.geometry.coordinates as number[][][])
      : (india.geometry.coordinates as number[][][][])[0];
  const ring = rings[0];
  const outline: number[][] = [];
  let replacedLoc = false;
  let replacedAksai = false;
  for (const [lng, lat] of ring) {
    if (!replacedLoc && near(lng, lat, 75.257, 32.271)) {
      outline.push(...POK_OUTER);
      replacedLoc = true;
      continue;
    }
    if (replacedLoc && isLocPoint(lng, lat) && lng < 77.8) continue;
    if (replacedLoc && !replacedAksai && near(lng, lat, 77.838, 35.494)) {
      outline.push(...AKSAI_CHIN);
      replacedAksai = true;
      continue;
    }
    if (replacedAksai && near(lng, lat, 78.911, 34.322)) continue;
    outline.push([lng, lat]);
  }
  return outline;
}

function graticuleGeometry(radius: number): BufferGeometry {
  const positions: number[] = [];
  const step = 15;
  for (let lng = -180; lng < 180; lng += step) {
    for (let lat = -75; lat < 75; lat += 5) {
      positions.push(...latLngToVec(lat, lng, radius), ...latLngToVec(lat + 5, lng, radius));
    }
  }
  for (let lat = -75; lat <= 75; lat += step) {
    for (let lng = -180; lng < 180; lng += 5) {
      positions.push(...latLngToVec(lat, lng, radius), ...latLngToVec(lat, lng + 5, radius));
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  return geometry;
}

function useViewScale() {
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  return Math.min(1.2, Math.max(0.72, Math.min(width, height) / 420));
}

function GlobeFit() {
  const camera = useThree((state) => state.camera as PerspectiveCamera);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);

  useLayoutEffect(() => {
    const aspect = width / Math.max(1, height);
    const fovDeg = aspect >= 1.25 ? 32 : aspect < 0.85 ? 38 : 34;
    camera.fov = fovDeg;
    const fov = (fovDeg * Math.PI) / 180;
    const pad = 1.1;
    const dist = Math.max(
      (FIT_RADIUS * pad) / Math.tan(fov / 2),
      (FIT_RADIUS * pad) / (Math.tan(fov / 2) * aspect),
    );
    camera.position.set(0, 0.02, dist);
    camera.near = 0.1;
    camera.far = dist + FIT_RADIUS * 4;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, height, width]);

  return null;
}

function makeCityTexture(city: string, dark: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new CanvasTexture(canvas);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = "600 42px 'Nunito Sans', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 10;
  ctx.strokeStyle = dark ? "#0b1220" : "#f4f6f8";
  ctx.fillStyle = dark ? "#ffffff" : "#1f2a44";
  ctx.strokeText(city, canvas.width / 2, canvas.height / 2);
  ctx.fillText(city, canvas.width / 2, canvas.height / 2);
  const texture = new CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function OfficePin({
  lat,
  lng,
  city,
  dark,
}: {
  lat: number;
  lng: number;
  city: string;
  dark: boolean;
}) {
  const pin = useRef<Group>(null);
  const label = useRef<Group>(null);
  const scale = useViewScale();
  const { position, quaternion } = useMemo(() => {
    const position = latLngToVec(lat, lng, RADIUS);
    const quaternion = new Quaternion().setFromUnitVectors(
      new Vector3(0, 1, 0),
      new Vector3(...position).normalize(),
    );
    return { position, quaternion };
  }, [lat, lng]);
  const texture = useMemo(() => makeCityTexture(city, dark), [city, dark]);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame(({ camera }) => {
    if (!pin.current || !label.current || !pin.current.parent) return;
    pin.current.getWorldPosition(_pinWorld);
    pin.current.parent.getWorldPosition(_globeWorld);
    _radial.copy(_pinWorld).sub(_globeWorld).normalize();
    _toCam.copy(camera.position).sub(_pinWorld).normalize();
    label.current.visible = _radial.dot(_toCam) > 0.16;
  });

  return (
    <group ref={pin} position={position} quaternion={quaternion} scale={scale}>
      <mesh>
        <sphereGeometry args={[PIN_RADIUS, 12, 12]} />
        <meshBasicMaterial color="#ff6a13" />
      </mesh>
      <mesh position={[0, PIN_STEM / 2, 0]}>
        <cylinderGeometry args={[0.004, 0.004, PIN_STEM, 8]} />
        <meshBasicMaterial color="#ff6a13" />
      </mesh>
      <mesh position={[0, PIN_STEM, 0]}>
        <sphereGeometry args={[PIN_HEAD, 14, 14]} />
        <meshBasicMaterial color="#ff6a13" />
      </mesh>
      <group ref={label}>
        <sprite position={[0, PIN_STEM + 0.05, 0]} scale={[0.42, 0.105, 1]}>
          <spriteMaterial map={texture} transparent depthTest={false} />
        </sprite>
      </group>
    </group>
  );
}

function readIsDark() {
  if (typeof window === "undefined") return true;
  const theme = document.documentElement.getAttribute("data-theme");
  if (theme === "dark") return true;
  if (theme === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function GlobeScene() {
  const group = useRef<Group>(null);
  const [dark, setDark] = useState(readIsDark);
  const reduceMotion = useMemo(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    const update = () => setDark(readIsDark());
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", update);
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      media.removeEventListener("change", update);
      observer.disconnect();
    };
  }, []);

  const { land, offices, grid } = useMemo(() => {
    const atlas = atlasJson as {
      objects: {
        countries: {
          type: "GeometryCollection";
          geometries: { id?: string }[];
        };
      };
    };
    const countries = {
      ...atlas.objects.countries,
      geometries: atlas.objects.countries.geometries.filter((item) => item.id !== "010"),
    };
    const usa = {
      ...atlas.objects.countries,
      geometries: atlas.objects.countries.geometries.filter((item) => item.id === "840"),
    };
    const indiaRing = indiaOutlineWithPok(atlasJson);
    const usaGeom = meshToGeometry(atlasJson, usa, RADIUS * 1.004);
    const indiaGeom = ringsToGeometry([indiaRing], RADIUS * 1.004);
    const landBase = meshToGeometry(atlasJson, countries, RADIUS * 1.002, true);
    const claimedLand = ringsToGeometry([POK_OUTER, AKSAI_CHIN], RADIUS * 1.002);
    const merge = (a: BufferGeometry, b: BufferGeometry) => {
      a.setAttribute(
        "position",
        new Float32BufferAttribute(
          [
            ...(a.getAttribute("position").array as Float32Array),
            ...(b.getAttribute("position").array as Float32Array),
          ],
          3,
        ),
      );
      b.dispose();
      return a;
    };
    return {
      land: merge(landBase, claimedLand),
      offices: merge(usaGeom, indiaGeom),
      grid: graticuleGeometry(RADIUS * 1.001),
    };
  }, []);

  useEffect(() => {
    return () => {
      land.dispose();
      offices.dispose();
      grid.dispose();
    };
  }, [land, offices, grid]);

  const startY = useMemo(() => {
    const [x, , z] = latLngToVec(OFFICES[0].coordinates[1], OFFICES[0].coordinates[0], 1);
    return -Math.atan2(x, z);
  }, []);

  useFrame((_, delta) => {
    if (group.current && !reduceMotion) {
      group.current.rotation.y += delta * 0.16;
    }
  });

  const sphere = dark ? "#1f2a44" : "#ffffff";
  const landColor = dark ? "#c5cdd8" : "#1f2a44";

  return (
    <group ref={group} rotation={[0.28, startY, 0]}>
      <mesh>
        <sphereGeometry args={[RADIUS, 64, 48]} />
        {dark ? (
          <meshStandardMaterial
            color={sphere}
            roughness={0.92}
            metalness={0.08}
            transparent
            opacity={0.92}
          />
        ) : (
          <meshBasicMaterial color="#ffffff" />
        )}
      </mesh>
      <mesh>
        <sphereGeometry args={[RADIUS * 1.06, 64, 48]} />
        <meshBasicMaterial
          color="#ff6a13"
          transparent
          opacity={dark ? 0.045 : 0.018}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <lineSegments geometry={grid} frustumCulled={false}>
        <lineBasicMaterial color={landColor} transparent opacity={0.18} />
      </lineSegments>
      <lineSegments geometry={land} frustumCulled={false}>
        <lineBasicMaterial color={landColor} transparent opacity={0.55} />
      </lineSegments>
      <lineSegments geometry={offices} frustumCulled={false}>
        <lineBasicMaterial color="#ff6a13" transparent opacity={0.95} />
      </lineSegments>
      {OFFICES.map((office) => (
        <OfficePin
          key={office.id}
          lat={office.coordinates[1]}
          lng={office.coordinates[0]}
          city={office.city.split(",")[0]}
          dark={dark}
        />
      ))}
    </group>
  );
}

export default function OfficeGlobe() {
  return (
    <div className="aspect-square w-full min-h-[14rem] max-h-[min(38rem,70svh)]" aria-hidden>
      <Canvas
        className="h-full w-full"
        camera={{ position: [0, 0.02, 3.88], fov: 33, near: 0.1, far: 20 }}
        gl={{ alpha: true, antialias: true }}
        dpr={[1, 1.75]}
        frameloop="always"
        resize={{ scroll: false, debounce: 0 }}
        style={{ pointerEvents: "none", width: "100%", height: "100%" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[2.4, 1.6, 2]} intensity={1.1} />
        <directionalLight position={[-2, -0.6, -1.4]} intensity={0.25} />
        <GlobeFit />
        <GlobeScene />
      </Canvas>
    </div>
  );
}
