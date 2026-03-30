import * as d3 from 'd3';
import { geoMollweide, geoRobinson, geoHomolosine } from 'd3-geo-projection';

export const PROJECTIONS = [
  { id: 'mercator', name: 'Mercator', fn: () => d3.geoMercator(), conformal: true },
  { id: 'mollweide', name: 'Mollweide', fn: () => geoMollweide(), equalArea: true },
  { id: 'robinson', name: 'Robinson', fn: () => geoRobinson() },
  { id: 'equalEarth', name: 'Equal Earth', fn: () => d3.geoEqualEarth(), equalArea: true },
  { id: 'azimuthalEqualArea', name: 'Azimuthal Equal-Area', fn: () => d3.geoAzimuthalEqualArea(), equalArea: true },
  { id: 'stereographic', name: 'Stereographic', fn: () => d3.geoStereographic(), conformal: true },
  { id: 'orthographic', name: 'Orthographic', fn: () => d3.geoOrthographic() },
  { id: 'naturalEarth1', name: 'Natural Earth', fn: () => d3.geoNaturalEarth1() },
  { id: 'homolosine', name: 'Goode Homolosine', fn: () => geoHomolosine(), equalArea: true },
];

export function makeProjection(id, width, height) {
  const def = PROJECTIONS.find(p => p.id === id);
  const proj = def.fn();
  proj.fitSize([width * 0.88, height * 0.82], { type: 'Sphere' });
  proj.translate([width / 2, height / 2]);
  return proj;
}
