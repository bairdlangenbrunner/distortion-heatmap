const DEG = Math.PI / 180

export function computeDistortion(lon, lat, forward, W, H) {
  const eps = 0.5
  const latR = lat * DEG
  const realDx = Math.cos(latR) * eps * DEG * 1000
  const realDy = eps * DEG * 1000

  // Perturb lon and lat, capture full (x,y) for each
  const pLonPlus = forward(lon + eps, lat, W, H)
  const pLonMinus = forward(lon - eps, lat, W, H)
  const pLatPlus = forward(lon, lat + eps, W, H)
  const pLatMinus = forward(lon, lat - eps, W, H)

  // Full 2x2 Jacobian: d(pixel) / d(real-world distance)
  const a = (pLonPlus[0] - pLonMinus[0]) / (2 * realDx)   // dpx/drx
  const c = (pLonPlus[1] - pLonMinus[1]) / (2 * realDx)   // dpy/drx
  const b = (pLatPlus[0] - pLatMinus[0]) / (2 * realDy)    // dpx/dry
  const d = (pLatPlus[1] - pLatMinus[1]) / (2 * realDy)    // dpy/dry

  // Singular values via J^T * J eigenvalues
  const ata = a * a + c * c
  const btb = b * b + d * d
  const atb = a * b + c * d

  const tr = ata + btb
  const det = ata * btb - atb * atb
  const disc = Math.sqrt(Math.max(0, tr * tr - 4 * det))

  const s1 = Math.sqrt(Math.max(0, (tr + disc) / 2))
  const s2 = Math.sqrt(Math.max(0, (tr - disc) / 2))

  // Rotation angle of the Tissot ellipse in pixel space
  const angle = 0.5 * Math.atan2(2 * atb, ata - btb)

  return {
    areaScale: s1 * s2,
    shapeDistortion: s2 > 0 ? Math.max(s1 / s2, s2 / s1) : Infinity,
    scaleX: s1,
    scaleY: s2,
    angle
  }
}

export function normalizeArea(val, refVal, maxVal, contrast) {
  if (refVal === 0) return 0
  const ratio = val / refVal
  const maxRatio = maxVal / refVal
  const logMax = Math.log(Math.max(2, maxRatio))
  return Math.pow(Math.min(1, Math.abs(Math.log(ratio)) / logMax), 1 / contrast)
}

export function normalizeShape(val, maxVal, contrast) {
  if (val <= 1 || maxVal <= 1) return 0
  return Math.pow(Math.min(1, Math.log(val) / Math.log(maxVal)), 1 / contrast)
}
