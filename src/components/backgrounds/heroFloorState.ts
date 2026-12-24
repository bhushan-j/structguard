export type Rgb = [number, number, number];

/** Live snapshot of the hero blueprint floor, written each frame by the hero scene. */
export type HeroFloorState = {
  canvas: HTMLCanvasElement | null;
  width: number;
  height: number;
  /** Column-major clip-space transform for floor-local (u, v) points: projection * view * floorWorld. */
  clipFromFloor: Float32Array;
  grid: Rgb;
  gridOpacity: number;
  accent: Rgb;
  major: number;
  minor: number;
  fade: number;
  rings: [number, number];
  ringMax: number;
  ringPeriod: number;
  time: number;
};

/** Hero camera at rest on a 1150x795 canvas, used when no hero scene is mounted. */
export const RESTING_HERO_FLOOR = {
  aspect: 1150 / 795.22,
  clipFromFloor: new Float32Array([
    2.53701, -0.45673, -0.58615, -0.58323, 1.5911, 0.72826, 0.93462, 0.92996, 0, 4.24454, -0.22343, -0.22232,
    0, -5.89688, 10.14928, 10.29816,
  ]),
  rings: [0.9044, 1.8088] as [number, number],
};

export const heroFloorState: HeroFloorState = {
  canvas: null,
  width: 0,
  height: 0,
  clipFromFloor: new Float32Array(16),
  grid: [51, 65, 85],
  gridOpacity: 0.35,
  accent: [249, 115, 22],
  major: 0.6,
  minor: 0.12,
  fade: 9,
  rings: [0, 0],
  ringMax: 5,
  ringPeriod: 7,
  time: 0,
};
