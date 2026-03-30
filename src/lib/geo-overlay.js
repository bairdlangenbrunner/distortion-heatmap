import * as d3 from 'd3';
import * as topojson from 'topojson-client';

export function renderGeoOverlay(svgElement, proj, world) {
  const width = window.innerWidth;
  const height = window.innerHeight;

  const svg = d3.select(svgElement);
  svg.attr('viewBox', `0 0 ${width} ${height}`);

  const path = d3.geoPath(proj);
  const land = topojson.feature(world, world.objects.land || world.objects.countries);
  const graticule = d3.geoGraticule10();

  svg.selectAll('*').remove();

  svg.append('path')
    .datum({ type: 'Sphere' })
    .attr('class', 'outline')
    .attr('d', path);

  svg.append('path')
    .datum(graticule)
    .attr('class', 'graticule')
    .attr('d', path);

  svg.append('path')
    .datum(land)
    .attr('class', 'coastline')
    .attr('d', path);
}
