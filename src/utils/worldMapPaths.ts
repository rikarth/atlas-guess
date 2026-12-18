import { feature } from 'topojson-client';
import type { GeometryObject, Topology } from 'topojson-specification';
import countriesAtlas from 'world-atlas/countries-110m.json';

export const MAP_WIDTH = 960;
export const MAP_HEIGHT = 480;
const LAT_MAX = 82;
const LAT_MIN = -58;
const LAT_SPAN = LAT_MAX - LAT_MIN;

export function projectLonLat(lon: number, lat: number): { x: number; y: number } {
  const clampedLat = Math.max(LAT_MIN, Math.min(LAT_MAX, lat));
  const x = ((lon + 180) / 360) * MAP_WIDTH;
  const y = ((LAT_MAX - clampedLat) / LAT_SPAN) * MAP_HEIGHT;
  return { x, y };
}

type Position = [number, number];
type Ring = Position[];

function unwrapAndFormatRing(ring: Ring, lonOffset = 0): string {
  if (ring.length === 0) return '';
  let prevLon = ring[0][0] + lonOffset;
  const first = projectLonLat(prevLon, ring[0][1]);
  const parts: string[] = [`M${first.x.toFixed(1)},${first.y.toFixed(1)}`];

  for (let i = 1; i < ring.length; i += 1) {
    let lon = ring[i][0] + lonOffset;
    while (lon - prevLon > 180) lon -= 360;
    while (lon - prevLon < -180) lon += 360;
    prevLon = lon;
    const pt = projectLonLat(lon, ring[i][1]);
    parts.push(`L${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);
  }

  parts.push('Z');
  return parts.join('');
}

function ringLonBounds(ring: Ring): { minLon: number; maxLon: number } {
  let prevLon = ring[0][0];
  let minLon = prevLon;
  let maxLon = prevLon;

  for (let i = 1; i < ring.length; i += 1) {
    let lon = ring[i][0];
    while (lon - prevLon > 180) lon -= 360;
    while (lon - prevLon < -180) lon += 360;
    prevLon = lon;
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
  }

  return { minLon, maxLon };
}

function ringToPaths(ring: Ring): string[] {
  if (ring.length < 3) return [];
  // Skip Antarctica rings (all vertices far south) for a balanced illustrated atlas
  if (ring.every((coord) => coord[1] < -59)) return [];

  const { minLon, maxLon } = ringLonBounds(ring);
  const paths: string[] = [unwrapAndFormatRing(ring, 0)];

  if (minLon < -180) {
    paths.push(unwrapAndFormatRing(ring, 360));
  }
  if (maxLon > 180) {
    paths.push(unwrapAndFormatRing(ring, -360));
  }
  return paths;
}

function buildPathsFromObject(objKey: 'land' | 'countries'): string[] {
  const topology = countriesAtlas as unknown as Topology;
  const target = topology.objects[objKey] as GeometryObject;
  const geo = feature(topology, target);
  const pathList: string[] = [];

  const features =
    geo.type === 'FeatureCollection' ? geo.features : [geo];

  for (const feat of features) {
    const geom = feat.geometry;
    if (!geom) continue;
    if (geom.type === 'Polygon') {
      const d = geom.coordinates.flatMap((ring) => ringToPaths(ring as Ring)).join('');
      if (d) pathList.push(d);
    } else if (geom.type === 'MultiPolygon') {
      const d = geom.coordinates
        .flatMap((poly) => poly.flatMap((ring) => ringToPaths(ring as Ring)))
        .join('');
      if (d) pathList.push(d);
    }
  }

  return pathList;
}

export const LAND_PATHS: string[] = buildPathsFromObject('land');
export const COUNTRY_BORDER_PATHS: string[] = buildPathsFromObject('countries');
