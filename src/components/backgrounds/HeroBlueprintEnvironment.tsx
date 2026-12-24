"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  LineBasicMaterial,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  ShaderMaterial,
  SRGBColorSpace,
} from "three";
import { BACKGROUND_TOKENS, usePrefersReducedMotion, type BackgroundTheme } from "./backgroundTheme";
import { heroFloorState, type Rgb } from "./heroFloorState";

const scratchMatrix = new Matrix4();
const scratchRgb = { r: 0, g: 0, b: 0 };

function toSrgb(color: Color, target: Rgb) {
  color.getRGB(scratchRgb, SRGBColorSpace);
  target[0] = scratchRgb.r * 255;
  target[1] = scratchRgb.g * 255;
  target[2] = scratchRgb.b * 255;
}

type HeroBlueprintEnvironmentProps = {
  theme: BackgroundTheme;
  buildingHeight: number;
  footprint: number;
  /** 0 hides the LiDAR sweep, 1 shows it; lets the build sequence hand over to the sweep. */
  scanActive?: MutableRefObject<number>;
  /** Updated each frame with the LiDAR square's current elevation in meters (0..40). */
  scanMeters?: MutableRefObject<number>;
};

const PALETTES = {
  dark: { ...BACKGROUND_TOKENS.dark, gridOpacity: 0.35, labelOpacity: 0.5 },
  light: { ...BACKGROUND_TOKENS.light, gridOpacity: 0.4, labelOpacity: 0.65 },
} as const;

const TOP_METERS = 40;
const ELEVATIONS = [10, 20, 40] as const;
const RING_METERS = [15, 30] as const;
const FLOOR_SIZE = 30;
const FLOOR_FADE = 9;
const RING_PERIOD = 7;
const SCAN_PERIOD = 9;
const PARTICLE_COUNT = 300;
const CAMERA_YAW = 0.56;
const LABEL_HEIGHT = 0.07;
const FLOOR_LABEL_HEIGHT = 0.15;

const floorVertex = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const floorFragment = /* glsl */ `
  uniform vec3 uGrid;
  uniform float uGridOpacity;
  uniform vec3 uAccent;
  uniform float uTime;
  uniform float uMajor;
  uniform float uMinor;
  uniform float uFade;
  uniform vec2 uRings;
  uniform float uRingPeriod;
  uniform float uRingMax;
  varying vec2 vPos;

  float gridLine(vec2 p, float spacing, float width) {
    vec2 c = p / spacing;
    vec2 g = abs(fract(c - 0.5) - 0.5) / fwidth(c);
    return 1.0 - min(min(g.x, g.y) / width, 1.0);
  }

  float ringLine(float r, float radius, float width) {
    float d = abs(r - radius);
    float aa = fwidth(r) * width;
    return 1.0 - smoothstep(0.0, aa, d);
  }

  void main() {
    float r = length(vPos);
    float fade = 1.0 - smoothstep(uFade * 0.3, uFade, r);

    float grid = max(gridLine(vPos, uMinor, 1.0) * 0.45, gridLine(vPos, uMajor, 1.25));

    vec2 f = abs(fract(vPos / uMajor - 0.5) - 0.5) * uMajor;
    float th = length(fwidth(vPos)) * 0.9;
    float arm = uMajor * 0.12;
    float crossX = (1.0 - smoothstep(0.0, th, f.y)) * step(f.x, arm);
    float crossY = (1.0 - smoothstep(0.0, th, f.x)) * step(f.y, arm);
    float crosshair = max(crossX, crossY) * (1.0 - smoothstep(uFade * 0.25, uFade * 0.4, r));

    float rings = 0.0;
    for (int i = 0; i < 3; i++) {
      float t = fract(uTime / uRingPeriod + float(i) / 3.0);
      float d = r - t * uRingMax;
      float glow = exp(-(d * d) / 0.0035) * 0.55 + ringLine(r, t * uRingMax, 1.4);
      rings += glow * (1.0 - t) * smoothstep(0.0, 0.08, t);
    }

    float staticRings = ringLine(r, uRings.x, 1.2) + ringLine(r, uRings.y, 1.2);
    float accent = clamp(crosshair * 0.55 + rings * 0.8 + staticRings * 0.45, 0.0, 1.0);
    float gridAlpha = grid * uGridOpacity;

    vec3 color = mix(uGrid, uAccent, accent / max(accent + gridAlpha, 1e-4));
    float alpha = max(gridAlpha, accent) * fade;
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

const scanVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const scanFragment = /* glsl */ `
  uniform vec3 uAccent;
  uniform float uOpacity;
  uniform float uFill;
  varying vec2 vUv;

  void main() {
    vec2 edge = min(vUv, 1.0 - vUv);
    float e = min(edge.x, edge.y);
    float aa = fwidth(e);
    float border = 1.0 - smoothstep(aa * 1.5, aa * 3.0, e);
    float halo = exp(-e * 38.0) * 0.45;
    vec2 g = abs(fract(vUv * 24.0 - 0.5) - 0.5) / fwidth(vUv * 24.0);
    float fine = (1.0 - min(min(g.x, g.y), 1.0)) * 0.08;
    float alpha = (border + halo + uFill + fine) * uOpacity;
    gl_FragColor = vec4(uAccent, alpha);
    #include <colorspace_fragment>
  }
`;

const particleVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uRangeY;
  attribute float aSeed;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float span = uRangeY.y - uRangeY.x;
    p.y = uRangeY.x + mod(p.y - uRangeY.x + uTime * (0.025 + aSeed * 0.03), span);
    float edge = smoothstep(0.0, 0.15, (p.y - uRangeY.x) / span) * (1.0 - smoothstep(0.85, 1.0, (p.y - uRangeY.x) / span));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (1.4 + aSeed * 1.8) * uPixelRatio * (6.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
    vAlpha = edge * (0.35 + aSeed * 0.5);
  }
`;

const particleFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = (1.0 - smoothstep(0.25, 0.5, d)) * vAlpha * uOpacity;
    gl_FragColor = vec4(uColor, a);
    #include <colorspace_fragment>
  }
`;

function makeLabelTexture(text: string) {
  const fontPx = 64;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable for blueprint labels");
  const font = `500 ${fontPx}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
  ctx.font = font;
  const width = Math.ceil(ctx.measureText(text).width) + fontPx;
  canvas.width = width;
  canvas.height = Math.ceil(fontPx * 1.5);
  ctx.font = font;
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.fillText(text, fontPx / 2, canvas.height / 2);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return { texture, aspect: canvas.width / canvas.height };
}

function smootherstep(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function scanHeight(time: number, top: number) {
  const p = (time % SCAN_PERIOD) / SCAN_PERIOD;
  const half = p < 0.5 ? p * 2 : (1 - p) * 2;
  return smootherstep((half - 0.1) / 0.8) * top;
}

export default function HeroBlueprintEnvironment({
  theme,
  buildingHeight,
  footprint,
  scanActive,
  scanMeters,
}: HeroBlueprintEnvironmentProps) {
  const reducedMotion = usePrefersReducedMotion();
  const palette = PALETTES[theme];
  const unitsPerMeter = buildingHeight / TOP_METERS;
  const motionTime = useRef(0);
  const floorMesh = useRef<Mesh>(null);
  const scanY = useRef(0);
  const scanVisible = useRef(0);

  const targets = useMemo(
    () => ({
      grid: new Color(palette.grid),
      accent: new Color(palette.accent),
      label: new Color(palette.label),
    }),
    [palette.grid, palette.accent, palette.label],
  );

  const floorMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: floorVertex,
        fragmentShader: floorFragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uGrid: { value: new Color(PALETTES.dark.grid) },
          uGridOpacity: { value: PALETTES.dark.gridOpacity },
          uAccent: { value: new Color(PALETTES.dark.accent) },
          uTime: { value: 0 },
          uMajor: { value: 0.6 },
          uMinor: { value: 0.12 },
          uFade: { value: FLOOR_FADE },
          uRings: { value: [0, 0] },
          uRingPeriod: { value: RING_PERIOD },
          uRingMax: { value: 5 },
        },
      }),
    [],
  );

  const scanMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: scanVertex,
        fragmentShader: scanFragment,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        uniforms: {
          uAccent: { value: new Color(PALETTES.dark.accent) },
          uOpacity: { value: 0 },
          uFill: { value: 0.11 },
        },
      }),
    [],
  );

  const particleMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: particleVertex,
        fragmentShader: particleFragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
          uRangeY: { value: [-0.2, 4.2] },
          uColor: { value: new Color(PALETTES.dark.label) },
          uOpacity: { value: 0.6 },
        },
      }),
    [],
  );

  const axisMaterial = useMemo(
    () => new LineBasicMaterial({ color: PALETTES.dark.label, transparent: true, opacity: 0.4, depthWrite: false }),
    [],
  );

  const particleGeometry = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const seeds = new Float32Array(PARTICLE_COUNT);
    const back = [-Math.sin(CAMERA_YAW), -Math.cos(CAMERA_YAW)];
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      const spread = (Math.random() - 0.5) * 9;
      const depth = 0.6 + Math.random() * 5;
      positions[i * 3] = back[0] * depth + Math.cos(CAMERA_YAW) * spread;
      positions[i * 3 + 1] = -0.2 + Math.random() * 4.4;
      positions[i * 3 + 2] = back[1] * depth - Math.sin(CAMERA_YAW) * spread;
      seeds[i] = Math.random();
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    geometry.setAttribute("aSeed", new BufferAttribute(seeds, 1));
    return geometry;
  }, []);

  const axisPlacement = useMemo(() => {
    const half = (footprint * 1.25) / 2;
    return [half, 0, -half] as const;
  }, [footprint]);

  const axisGeometry = useMemo(() => {
    const tick = 0.05;
    const points = [0, 0, 0, 0, buildingHeight, 0];
    for (const meters of ELEVATIONS) {
      const y = meters * unitsPerMeter;
      points.push(-tick, y, 0, tick, y, 0);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(points), 3));
    return geometry;
  }, [buildingHeight, unitsPerMeter]);

  const elevationLabels = useMemo(
    () =>
      ELEVATIONS.map((meters) => ({
        meters,
        ...makeLabelTexture(`EL +${meters}m`),
        material: new MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: PALETTES.dark.labelOpacity }),
      })),
    [],
  );

  const floorLabels = useMemo(() => {
    const ringDir = [Math.sin(CAMERA_YAW + 0.55), Math.cos(CAMERA_YAW + 0.55)];
    const labels = RING_METERS.map((meters) => {
      const radius = meters * unitsPerMeter + 0.12;
      return {
        text: `R=${meters.toFixed(1)}m`,
        position: [ringDir[0] * radius, 0, ringDir[1] * radius] as [number, number, number],
      };
    });
    labels.push({ text: "GRID LINE B", position: [1.2 + 0.05, 0, 1.9] });
    return labels.map((label) => ({
      ...label,
      ...makeLabelTexture(label.text),
      material: new MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: PALETTES.dark.labelOpacity }),
    }));
  }, [unitsPerMeter]);

  useEffect(() => {
    for (const label of [...elevationLabels, ...floorLabels]) {
      label.material.map = label.texture;
      label.material.needsUpdate = true;
    }
  }, [elevationLabels, floorLabels]);

  useEffect(
    () => () => {
      heroFloorState.canvas = null;
    },
    [],
  );

  useEffect(() => {
    floorMaterial.uniforms.uRings.value = RING_METERS.map((m) => m * unitsPerMeter);
  }, [floorMaterial, unitsPerMeter]);

  useEffect(() => {
    scanMaterial.blending = theme === "dark" ? AdditiveBlending : NormalBlending;
    scanMaterial.needsUpdate = true;
  }, [scanMaterial, theme]);

  useEffect(
    () => () => {
      floorMaterial.dispose();
      scanMaterial.dispose();
      particleMaterial.dispose();
      axisMaterial.dispose();
      particleGeometry.dispose();
      axisGeometry.dispose();
    },
    [floorMaterial, scanMaterial, particleMaterial, axisMaterial, particleGeometry, axisGeometry],
  );

  useEffect(
    () => () => {
      for (const label of [...elevationLabels, ...floorLabels]) {
        label.texture.dispose();
        label.material.dispose();
      }
    },
    [elevationLabels, floorLabels],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 24);
    const ease = 1 - Math.exp(-dt * 5);
    if (!reducedMotion) motionTime.current += dt;
    const t = motionTime.current;

    const fu = floorMaterial.uniforms;
    fu.uGrid.value.lerp(targets.grid, ease);
    fu.uAccent.value.lerp(targets.accent, ease);
    fu.uGridOpacity.value += (palette.gridOpacity - fu.uGridOpacity.value) * ease;
    fu.uTime.value = t;

    if (floorMesh.current) {
      const hero = heroFloorState;
      floorMesh.current.updateWorldMatrix(true, false);
      scratchMatrix
        .multiplyMatrices(state.camera.projectionMatrix, state.camera.matrixWorldInverse)
        .multiply(floorMesh.current.matrixWorld);
      hero.clipFromFloor.set(scratchMatrix.elements);
      hero.canvas = state.gl.domElement;
      hero.width = state.size.width;
      hero.height = state.size.height;
      toSrgb(fu.uGrid.value, hero.grid);
      toSrgb(fu.uAccent.value, hero.accent);
      hero.gridOpacity = fu.uGridOpacity.value;
      hero.major = fu.uMajor.value;
      hero.minor = fu.uMinor.value;
      hero.fade = fu.uFade.value;
      hero.rings = [fu.uRings.value[0], fu.uRings.value[1]];
      hero.ringMax = fu.uRingMax.value;
      hero.ringPeriod = fu.uRingPeriod.value;
      hero.time = t;
    }

    const active = scanActive ? scanActive.current : 1;
    scanVisible.current += (active - scanVisible.current) * ease;
    scanY.current = reducedMotion ? buildingHeight * 0.5 : scanHeight(t, buildingHeight);
    if (scanMeters) scanMeters.current = scanY.current / unitsPerMeter;
    scanMaterial.uniforms.uAccent.value.lerp(targets.accent, ease);
    scanMaterial.uniforms.uOpacity.value = scanVisible.current * (theme === "dark" ? 0.9 : 0.75);

    const pu = particleMaterial.uniforms;
    pu.uTime.value = t;
    pu.uPixelRatio.value = state.gl.getPixelRatio();
    pu.uColor.value.lerp(targets.label, ease);
    pu.uOpacity.value += ((theme === "dark" ? 0.6 : 0.45) - pu.uOpacity.value) * ease;

    axisMaterial.color.lerp(targets.label, ease);
    axisMaterial.opacity += (palette.labelOpacity * 0.7 - axisMaterial.opacity) * ease;

    let nearest = 0;
    let nearestDist = Infinity;
    elevationLabels.forEach((label, index) => {
      const dist = Math.abs(label.meters * unitsPerMeter - scanY.current);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = index;
      }
    });
    elevationLabels.forEach((label, index) => {
      const lit = scanVisible.current > 0.5 && index === nearest;
      const target = lit ? Math.min(1, palette.labelOpacity + 0.4) : palette.labelOpacity;
      label.material.color.lerp(lit ? targets.accent : targets.label, ease);
      label.material.opacity += (target - label.material.opacity) * ease;
    });
    for (const label of floorLabels) {
      label.material.color.lerp(targets.label, ease);
      label.material.opacity += (palette.labelOpacity * 0.8 - label.material.opacity) * ease;
    }
  });

  return (
    <group>
      <mesh ref={floorMesh} rotation-x={-Math.PI / 2} position-y={-0.05} material={floorMaterial} renderOrder={-1}>
        <planeGeometry args={[FLOOR_SIZE, FLOOR_SIZE]} />
      </mesh>

      {floorLabels.map((label) => (
        <group key={label.text} position={[label.position[0], -0.045, label.position[2]]} rotation-y={CAMERA_YAW}>
          <mesh rotation-x={-Math.PI / 2} material={label.material}>
            <planeGeometry args={[FLOOR_LABEL_HEIGHT * label.aspect, FLOOR_LABEL_HEIGHT]} />
          </mesh>
        </group>
      ))}

      <ScanPlane material={scanMaterial} size={footprint * 1.25} scanY={scanY} />

      <group position={axisPlacement}>
        <lineSegments geometry={axisGeometry} material={axisMaterial} />
        {elevationLabels.map((label) => (
          <Billboard key={label.meters} position={[-(0.06 + (LABEL_HEIGHT * label.aspect) / 2), label.meters * unitsPerMeter, 0]}>
            <mesh material={label.material}>
              <planeGeometry args={[LABEL_HEIGHT * label.aspect, LABEL_HEIGHT]} />
            </mesh>
          </Billboard>
        ))}
      </group>

      <points geometry={particleGeometry} material={particleMaterial} frustumCulled={false} />
    </group>
  );
}

function ScanPlane({
  material,
  size,
  scanY,
}: {
  material: ShaderMaterial;
  size: number;
  scanY: MutableRefObject<number>;
}) {
  const mesh = useRef<Mesh>(null);
  useFrame(() => {
    if (!mesh.current) return;
    mesh.current.position.y = scanY.current;
    mesh.current.visible = material.uniforms.uOpacity.value > 0.01;
  });
  return (
    <mesh ref={mesh} rotation-x={-Math.PI / 2} material={material} renderOrder={2}>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
}
