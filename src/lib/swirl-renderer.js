function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(1, s));
  l = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  let r, g, b;
  if (h < 60) { r = c; g = x; b = 0; }
  else if (h < 120) { r = x; g = c; b = 0; }
  else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; }
  else if (h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

export function renderSwirl(ctx, point, baseRadius, toneNorm) {
  const { x, y, areaDistortion, angularDistortion, shapeDistortion, lambda, phi } = point;

  const area = Math.min(areaDistortion, 50);
  const angular = Math.min(angularDistortion, 50);
  const shape = Math.min(shapeDistortion, 15);

  const radius = baseRadius * (0.5 + 0.8 * Math.log1p(area - 1));
  if (radius < 2) return;

  const hueCenter = (lambda + 180) / 360 * 360;
  const hueRange = Math.min((angular - 1) * 120, 300);

  const baseSat = 0.3 + 0.7 * Math.min((area - 1) / 8, 1);
  const sat = baseSat * (0.3 + 0.7 * toneNorm);

  const spiralArms = Math.max(2, Math.min(Math.floor(2 + shape * 1.5), 9));
  const spiralTightness = 0.5 + shape * 0.8;

  const dpr = window.devicePixelRatio || 1;
  const rPx = radius * dpr;
  const cx = x * dpr;
  const cy = y * dpr;
  const step = Math.max(1, Math.floor(rPx / 40));

  if (rPx > 20) {
    const rings = Math.ceil(rPx / step);
    for (let ri = rings; ri >= 0; ri--) {
      const rFrac = ri / rings;
      const rPxCur = rFrac * rPx;
      const segments = Math.max(8, Math.floor(rPxCur * 0.8));
      const angleStep = (Math.PI * 2) / segments;

      for (let si = 0; si < segments; si++) {
        const theta = si * angleStep;
        const spiralAngle = theta + spiralTightness * rFrac * Math.PI * 2 * (spiralArms / 3);
        const armPhase = ((spiralAngle * spiralArms) / (Math.PI * 2)) % 1;

        const hue = hueCenter + (armPhase - 0.5) * hueRange;
        const armDist = Math.abs(armPhase - 0.5) * 2;
        const lightness = 0.25 + 0.35 * (1 - armDist) * (1 - rFrac * 0.3);
        const edgeFade = 1 - Math.pow(rFrac, 2.5);

        const [r, g, b] = hslToRgb(hue, sat * edgeFade, lightness);

        ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${edgeFade * 0.9})`;
        ctx.beginPath();
        ctx.arc(
          cx + Math.cos(theta) * rPxCur,
          cy + Math.sin(theta) * rPxCur,
          Math.max(step * 0.8, 1.5) * dpr,
          0, Math.PI * 2
        );
        ctx.fill();
      }
    }
  }

  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rPx * 0.3);
  const [cr, cg, cb] = hslToRgb(hueCenter, sat * 0.5, 0.7);
  grad.addColorStop(0, `rgba(${cr | 0},${cg | 0},${cb | 0},${0.6 * toneNorm})`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, rPx * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

export function renderTissotEllipse(ctx, point, baseRadius) {
  const { x, y, a, b, angle } = point;
  const dpr = window.devicePixelRatio || 1;
  const rA = baseRadius * a * 0.6 * dpr;
  const rB = baseRadius * b * 0.6 * dpr;
  const cx = x * dpr;
  const cy = y * dpr;

  if (rA < 1 || rB < 1) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-angle);
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.min(rA, 200), Math.min(rB, 200), 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(220, 60, 50, 0.35)';
  ctx.strokeStyle = 'rgba(220, 60, 50, 0.7)';
  ctx.lineWidth = 1.2 * dpr;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
