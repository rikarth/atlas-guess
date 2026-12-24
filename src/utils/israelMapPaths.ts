import israelOutlineData from '../data/israel-outline.json';

export const IL_MAP_WIDTH = 960;
export const IL_MAP_HEIGHT = 620;

const LON_MIN = 34.18;
const LON_MAX = 35.95;
const LAT_MIN = 29.45;
const LAT_MAX = 33.46;
const MID_LAT_RAD = (((LAT_MIN + LAT_MAX) / 2) * Math.PI) / 180;
const COS_MID_LAT = Math.cos(MID_LAT_RAD);

const WORLD_SPAN_X = (LON_MAX - LON_MIN) * COS_MID_LAT;
const WORLD_SPAN_Y = LAT_MAX - LAT_MIN;

const PADDING_Y = 36;
const PADDING_X = 80;
const SCALE = Math.min(
  (IL_MAP_WIDTH - PADDING_X * 2) / WORLD_SPAN_X,
  (IL_MAP_HEIGHT - PADDING_Y * 2) / WORLD_SPAN_Y,
);

const RENDER_WIDTH = WORLD_SPAN_X * SCALE;
const RENDER_HEIGHT = WORLD_SPAN_Y * SCALE;
const OFFSET_X = (IL_MAP_WIDTH - RENDER_WIDTH) / 2;
const OFFSET_Y = (IL_MAP_HEIGHT - RENDER_HEIGHT) / 2;

export function projectIsraelLonLat(lon: number, lat: number): { x: number; y: number } {
  const x = OFFSET_X + (lon - LON_MIN) * COS_MID_LAT * SCALE;
  const y = OFFSET_Y + (LAT_MAX - lat) * SCALE;
  return { x, y };
}

type Position = [number, number];

function ringToSvgPath(ring: Position[]): string {
  if (ring.length < 3) return '';
  const first = projectIsraelLonLat(ring[0][0], ring[0][1]);
  const parts: string[] = [`M${first.x.toFixed(1)},${first.y.toFixed(1)}`];
  for (let i = 1; i < ring.length; i += 1) {
    const pt = projectIsraelLonLat(ring[i][0], ring[i][1]);
    parts.push(`L${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);
  }
  parts.push('Z');
  return parts.join('');
}

function geometryToPaths(geom: { type: string; coordinates: unknown }): string[] {
  const paths: string[] = [];
  if (geom.type === 'Polygon') {
    const rings = geom.coordinates as Position[][];
    const d = rings.map((r) => ringToSvgPath(r)).join('');
    if (d) paths.push(d);
  } else if (geom.type === 'MultiPolygon') {
    const polys = geom.coordinates as Position[][][];
    for (const poly of polys) {
      const d = poly.map((r) => ringToSvgPath(r)).join('');
      if (d) paths.push(d);
    }
  }
  return paths;
}

export const ISRAEL_LAND_PATHS: string[] = geometryToPaths(israelOutlineData.israel);
export const ISRAEL_CONTEXT_PATHS: string[] = israelOutlineData.context.flatMap((c) =>
  geometryToPaths(c.geometry),
);

// Stylized Sea of Galilee (Kinneret) & Dead Sea water shapes aligned to real WGS84 coordinates
export const KINNERET_PATH: string = ringToSvgPath([
  [35.56, 32.89],
  [35.61, 32.88],
  [35.64, 32.82],
  [35.62, 32.74],
  [35.57, 32.71],
  [35.53, 32.75],
  [35.52, 32.82],
]);

export const DEAD_SEA_PATH: string = ringToSvgPath([
  [35.46, 31.76],
  [35.54, 31.75],
  [35.57, 31.6],
  [35.55, 31.42],
  [35.46, 31.28],
  [35.39, 31.12],
  [35.36, 31.07],
  [35.33, 31.18],
  [35.39, 31.34],
  [35.38, 31.52],
  [35.42, 31.68],
]);
