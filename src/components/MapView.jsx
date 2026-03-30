import { useRef, useEffect, useCallback } from 'react';
import { makeProjection } from '../lib/projections';
import { generateSamplePoints } from '../lib/distortion';
import { renderSwirl, renderTissotEllipse } from '../lib/swirl-renderer';
import { renderGeoOverlay } from '../lib/geo-overlay';

export default function MapView({ projId, density, tone, showTissot, posterMode, world, onHover }) {
  const canvasRef = useRef(null);
  const svgRef = useRef(null);
  const pointsRef = useRef([]);

  const renderAll = useCallback(() => {
    const canvas = canvasRef.current;
    const svgEl = svgRef.current;
    if (!canvas) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    const proj = makeProjection(projId, width, height);
    const points = generateSamplePoints(proj, density);
    points.sort((a, b) => b.areaDistortion - a.areaDistortion);
    pointsRef.current = points;

    const baseRadius = Math.min(width, height) * (density / 180) * 1.1;
    const toneNorm = tone / 100;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background glow
    const bgGrad = ctx.createRadialGradient(
      width * dpr / 2, height * dpr / 2, 0,
      width * dpr / 2, height * dpr / 2, Math.max(width, height) * dpr * 0.6
    );
    bgGrad.addColorStop(0, 'rgba(20, 15, 30, 0.3)');
    bgGrad.addColorStop(1, 'rgba(10, 10, 15, 0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const pt of points) {
      if (showTissot) {
        renderTissotEllipse(ctx, pt, baseRadius);
      } else {
        renderSwirl(ctx, pt, baseRadius, toneNorm);
      }
    }

    if (world && svgEl) {
      renderGeoOverlay(svgEl, proj, world);
    }
  }, [projId, density, tone, showTissot, world]);

  useEffect(() => {
    const timer = setTimeout(renderAll, 50);
    return () => clearTimeout(timer);
  }, [renderAll]);

  useEffect(() => {
    const handleResize = () => {
      const timer = setTimeout(renderAll, 50);
      return () => clearTimeout(timer);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [renderAll]);

  const handleMouseMove = useCallback((e) => {
    if (posterMode) { onHover(null); return; }

    const mx = e.clientX;
    const my = e.clientY;
    const baseRadius = Math.min(window.innerWidth, window.innerHeight) * (density / 180) * 1.1;

    let closest = null;
    let closestDist = Infinity;

    for (const pt of pointsRef.current) {
      const d = Math.sqrt((pt.x - mx) ** 2 + (pt.y - my) ** 2);
      if (d < baseRadius * 1.2 && d < closestDist) {
        closest = pt;
        closestDist = d;
      }
    }

    onHover(closest ? { point: closest, x: mx, y: my } : null);
  }, [posterMode, density, onHover]);

  const handleMouseLeave = useCallback(() => onHover(null), [onHover]);

  return (
    <div id="map-container">
      <canvas
        ref={canvasRef}
        id="swirl-canvas"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />
      <svg ref={svgRef} id="geo-overlay" />
    </div>
  );
}
