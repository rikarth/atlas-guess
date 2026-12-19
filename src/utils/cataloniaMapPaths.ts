import { merge, mesh } from 'topojson-client';
import type { GeometryCollection, MultiPolygon, Polygon, Topology } from 'topojson-specification';
import cataloniaTopo from '../data/catalonia-comarques.topo.json';

export const CAT_MAP_WIDTH = 960;
export const CAT_MAP_HEIGHT = 600;

const LON_MIN = 0.16;
const LON_MAX = 3.33;
const LAT_MIN = 40.52;
const LAT_MAX = 42.87;
const MID_LAT_RAD = (((LAT_MIN + LAT_MAX) / 2) * Math.PI) / 180;
const COS_MID_LAT = Math.cos(MID_LAT_RAD);

const WORLD_SPAN_X = (LON_MAX - LON_MIN) * COS_MID_LAT;
const WORLD_SPAN_Y = LAT_MAX - LAT_MIN;

const PADDING_Y = 34;
const PADDING_X = 64;
const SCALE = Math.min(
  (CAT_MAP_WIDTH - PADDING_X * 2) / WORLD_SPAN_X,
  (CAT_MAP_HEIGHT - PADDING_Y * 2) / WORLD_SPAN_Y,
);

const RENDER_WIDTH = WORLD_SPAN_X * SCALE;
const RENDER_HEIGHT = WORLD_SPAN_Y * SCALE;
// Center horizontally and vertically with slight left bias so the Mediterranean ornament has room
const OFFSET_X = (CAT_MAP_WIDTH - RENDER_WIDTH) / 2 - 20;
const OFFSET_Y = (CAT_MAP_HEIGHT - RENDER_HEIGHT) / 2;

export function projectCataloniaLonLat(lon: number, lat: number): { x: number; y: number } {
  const x = OFFSET_X + (lon - LON_MIN) * COS_MID_LAT * SCALE;
  const y = OFFSET_Y + (LAT_MAX - lat) * SCALE;
  return { x, y };
}

type Position = [number, number];

function ringToSvgPath(ring: Position[]): string {
  if (ring.length < 3) return '';
  const first = projectCataloniaLonLat(ring[0][0], ring[0][1]);
  const parts: string[] = [`M${first.x.toFixed(1)},${first.y.toFixed(1)}`];
  for (let i = 1; i < ring.length; i += 1) {
    const pt = projectCataloniaLonLat(ring[i][0], ring[i][1]);
    parts.push(`L${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);
  }
  parts.push('Z');
  return parts.join('');
}

function lineToSvgPath(line: Position[]): string {
  if (line.length < 2) return '';
  const first = projectCataloniaLonLat(line[0][0], line[0][1]);
  const parts: string[] = [`M${first.x.toFixed(1)},${first.y.toFixed(1)}`];
  for (let i = 1; i < line.length; i += 1) {
    const pt = projectCataloniaLonLat(line[i][0], line[i][1]);
    parts.push(`L${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);
  }
  return parts.join('');
}

function buildCataloniaPaths(): { landPaths: string[]; comarcaBorderPaths: string[] } {
  const topology = cataloniaTopo as unknown as Topology;
  const objectKey = Object.keys(topology.objects)[0];
  const collection = topology.objects[objectKey] as GeometryCollection;

  // Outer silhouette (includes mainland Catalonia + Llívia exclave)
  const polygons = collection.geometries.filter(
    (g): g is Polygon | MultiPolygon => g.type === 'Polygon' || g.type === 'MultiPolygon',
  );
  const merged = merge(topology, polygons);
  const landPaths: string[] = [];
  for (const poly of merged.coordinates) {
    const d = poly.map((ring) => ringToSvgPath(ring as Position[])).join('');
    if (d) landPaths.push(d);
  }

  // Interior comarca dividing lines only (shared borders between distinct comarques)
  const interior = mesh(topology, collection, (a, b) => a !== b);
  const comarcaBorderPaths: string[] = [];
  for (const line of interior.coordinates) {
    const d = lineToSvgPath(line as Position[]);
    if (d) comarcaBorderPaths.push(d);
  }

  return { landPaths, comarcaBorderPaths };
}

const built = buildCataloniaPaths();
export const CATALONIA_LAND_PATHS: string[] = built.landPaths;
export const CATALONIA_COMARCA_BORDER_PATHS: string[] = built.comarcaBorderPaths;
