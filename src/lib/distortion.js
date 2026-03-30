const DEG = Math.PI / 180;

export function computeTissotAtPoint(proj, lambda, phi) {
  const eps = 0.0001;

  const center = proj([lambda, phi]);
  if (!center) return null;

  const phiN = Math.min(phi + eps, 89.99);
  const phiS = Math.max(phi - eps, -89.99);
  const lamE = lambda + eps;
  const lamW = lambda - eps;

  const pE = proj([lamE, phi]);
  const pW = proj([lamW, phi]);
  const pN = proj([lambda, phiN]);
  const pS = proj([lambda, phiS]);

  if (!pE || !pW || !pN || !pS) return null;

  const cosPhi = Math.cos(phi * DEG);
  const h = 2 * eps * DEG;

  const dxdlam = (pE[0] - pW[0]) / (h * cosPhi);
  const dydlam = (pE[1] - pW[1]) / (h * cosPhi);
  const dxdphi = (pN[0] - pS[0]) / ((phiN - phiS) * DEG);
  const dydphi = (pN[1] - pS[1]) / ((phiN - phiS) * DEG);

  const E = dxdlam * dxdlam + dydlam * dydlam;
  const F = dxdlam * dxdphi + dydlam * dydphi;
  const G_ = dxdphi * dxdphi + dydphi * dydphi;

  const sum = E + G_;
  const diff = Math.sqrt(Math.max((E - G_) * (E - G_) + 4 * F * F, 0));

  const a2 = (sum + diff) / 2;
  const b2 = (sum - diff) / 2;

  const a = Math.sqrt(Math.max(a2, 0));
  const b = Math.sqrt(Math.max(b2, 0));

  if (a === 0 || b === 0) return null;

  const refPt = proj([0, 0]);
  const refE = proj([eps, 0]);
  if (!refPt || !refE) return null;

  const refScale = Math.sqrt(
    Math.pow(refE[0] - refPt[0], 2) + Math.pow(refE[1] - refPt[1], 2)
  ) / (eps * DEG);

  const aNorm = a / refScale;
  const bNorm = b / refScale;

  const angle = 0.5 * Math.atan2(2 * F, E - G_);

  return {
    x: center[0],
    y: center[1],
    lambda, phi,
    a: aNorm,
    b: bNorm,
    areaDistortion: aNorm * bNorm,
    angularDistortion: aNorm / bNorm,
    shapeDistortion: aNorm - bNorm,
    angle,
    scaleA: a,
    scaleB: b,
  };
}

export function generateSamplePoints(proj, densityDeg) {
  const points = [];
  for (let phi = -90 + densityDeg / 2; phi <= 90 - densityDeg / 2; phi += densityDeg) {
    const lonStep = densityDeg / Math.max(Math.cos(phi * DEG), 0.15);
    for (let lam = -180; lam < 180; lam += lonStep) {
      const t = computeTissotAtPoint(proj, lam, phi);
      if (t && isFinite(t.areaDistortion) && isFinite(t.angularDistortion)) {
        if (t.areaDistortion < 200 && t.angularDistortion < 200) {
          points.push(t);
        }
      }
    }
  }
  return points;
}
