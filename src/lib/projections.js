const DEG = Math.PI / 180

// Robinson lookup table: [absLat, plen, pdfe]
const ROBINSON_TABLE = [
  [0, 1.0000, 0.0000], [5, 0.9986, 0.0620], [10, 0.9954, 0.1240],
  [15, 0.9900, 0.1860], [20, 0.9822, 0.2480], [25, 0.9730, 0.3100],
  [30, 0.9600, 0.3720], [35, 0.9427, 0.4340], [40, 0.9216, 0.4958],
  [45, 0.8962, 0.5571], [50, 0.8679, 0.6176], [55, 0.8350, 0.6769],
  [60, 0.7986, 0.7346], [65, 0.7597, 0.7903], [70, 0.7186, 0.8435],
  [75, 0.6732, 0.8936], [80, 0.6213, 0.9394], [85, 0.5722, 0.9761],
  [90, 0.5322, 1.0000]
]

function robinsonInterp(absLat) {
  const idx = Math.min(absLat / 5, 17)
  const i = Math.floor(idx)
  const f = idx - i
  const row0 = ROBINSON_TABLE[i]
  const row1 = ROBINSON_TABLE[Math.min(i + 1, 18)]
  return {
    plen: row0[1] + (row1[1] - row0[1]) * f,
    pdfe: row0[2] + (row1[2] - row0[2]) * f
  }
}

const mercator = {
  forward(lon, lat, W, H) {
    const x = (lon + 180) / 360
    const latR = Math.max(-85, Math.min(85, lat)) * DEG
    const y = 0.5 - Math.log(Math.tan(Math.PI / 4 + latR / 2)) / (2 * Math.PI)
    return [x * W, y * H]
  },
  inverse(px, py, W, H) {
    const lon = (px / W) * 360 - 180
    const yNorm = 0.5 - py / H
    const lat = Math.atan(Math.sinh(yNorm * 2 * Math.PI)) / DEG
    return Math.abs(lat) > 85 ? null : [lon, lat]
  }
}

const robinson = {
  forward(lon, lat, W, H) {
    const { plen, pdfe } = robinsonInterp(Math.abs(lat))
    const x = 0.5 + (lon / 360) * plen
    const y = 0.5 - Math.sign(lat) * pdfe * 0.5
    return [x * W, y * H]
  },
  inverse(px, py, W, H) {
    const yNorm = 0.5 - py / H
    const targetPdfe = Math.abs(yNorm) * 2
    // binary search for latitude from pdfe
    let lo = 0, hi = 90
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2
      const { pdfe } = robinsonInterp(mid)
      if (pdfe < targetPdfe) lo = mid; else hi = mid
    }
    const lat = (lo + hi) / 2 * Math.sign(yNorm)
    const { plen } = robinsonInterp(Math.abs(lat))
    if (plen < 0.01) return null
    const lon = ((px / W - 0.5) / plen) * 360
    return Math.abs(lon) > 180 ? null : [lon, lat]
  }
}

const equirectangular = {
  forward(lon, lat, W, H) {
    return [(lon + 180) / 360 * W, (90 - lat) / 180 * H]
  },
  inverse(px, py, W, H) {
    return [(px / W) * 360 - 180, 90 - (py / H) * 180]
  }
}

const sinusoidal = {
  forward(lon, lat, W, H) {
    const x = 0.5 + (lon / 360) * Math.cos(lat * DEG)
    const y = (90 - lat) / 180
    return [x * W, y * H]
  },
  inverse(px, py, W, H) {
    const lat = 90 - (py / H) * 180
    const cosLat = Math.cos(lat * DEG)
    if (cosLat < 0.01) return null
    const lon = ((px / W - 0.5) / cosLat) * 360
    return Math.abs(lon) > 180 ? null : [lon, lat]
  }
}

const mollweide = {
  forward(lon, lat, W, H) {
    let theta = lat * DEG
    const target = Math.PI * Math.sin(lat * DEG)
    for (let i = 0; i < 20; i++) {
      const delta = -(2 * theta + Math.sin(2 * theta) - target) / (2 + 2 * Math.cos(2 * theta))
      theta += delta
      if (Math.abs(delta) < 1e-7) break
    }
    const x = 0.5 + (lon / 180) * Math.cos(theta) * 0.45
    const y = 0.5 - Math.sin(theta) * 0.45
    return [x * W, y * H]
  },
  inverse(px, py, W, H) {
    const yNorm = (0.5 - py / H) / 0.45
    if (Math.abs(yNorm) > 1) return null
    const theta = Math.asin(yNorm)
    const cosTheta = Math.cos(theta)
    if (cosTheta < 0.01) return null
    const lon = ((px / W - 0.5) / 0.45 / cosTheta) * 180
    if (Math.abs(lon) > 180) return null
    const lat = Math.asin((2 * theta + Math.sin(2 * theta)) / Math.PI) / DEG
    return [lon, lat]
  }
}

export const PROJECTIONS = {
  mercator: { name: 'Mercator', ...mercator },
  robinson: { name: 'Robinson', ...robinson },
  equirectangular: { name: 'Equirectangular', ...equirectangular },
  sinusoidal: { name: 'Sinusoidal', ...sinusoidal },
  mollweide: { name: 'Mollweide', ...mollweide },
}

export const PROJECTION_LIST = Object.keys(PROJECTIONS)
