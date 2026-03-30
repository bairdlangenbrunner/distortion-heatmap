function paletteInterp(palette, t) {
  t = ((t % 1) + 1) % 1
  const idx = t * (palette.length - 1)
  const i = Math.floor(idx)
  const f = idx - i
  const c1 = palette[i]
  const c2 = palette[Math.min(i + 1, palette.length - 1)]
  return [
    Math.round(c1[0] + (c2[0] - c1[0]) * f),
    Math.round(c1[1] + (c2[1] - c1[1]) * f),
    Math.round(c1[2] + (c2[2] - c1[2]) * f)
  ]
}

export const COLORMAPS = {
  heat: t => {
    const r = Math.min(255, t < 0.4 ? t / 0.4 * 220 : 220 + (t - 0.4) / 0.6 * 35)
    const g = t < 0.4 ? t / 0.4 * 60 : Math.max(0, 60 - (t - 0.4) / 0.3 * 60)
    const b = t < 0.15 ? 30 + t / 0.15 * 30 : Math.max(0, 60 - (t - 0.15) / 0.35 * 60)
    return [Math.round(r), Math.round(g), Math.round(b)]
  },

  viridis: t => {
    const r = t < 0.5 ? 68 + t * 2 * (-18) : 50 + (t - 0.5) * 2 * 203
    const g = t < 0.5 ? 1 + t * 2 * 103 : 104 + (t - 0.5) * 2 * 127
    const b = t < 0.5 ? 84 + t * 2 * 53 : 137 + (t - 0.5) * 2 * (-100)
    return [Math.round(r), Math.round(g), Math.round(b)]
  },

  magma: t => {
    const r = t < 0.5 ? 2 + t * 2 * 178 : 180 + (t - 0.5) * 2 * 72
    const g = t < 0.5 ? 1 + t * 2 * 17 : 18 + (t - 0.5) * 2 * 235
    const b = t < 0.5 ? 14 + t * 2 * 106 : 120 + (t - 0.5) * 2 * 71
    return [Math.round(r), Math.round(g), Math.round(b)]
  },

  coolwarm: t => {
    if (t < 0.5) {
      const s = t / 0.5
      return [Math.round(59 + s * 176), Math.round(76 + s * 159), Math.round(192 + s * 43)]
    }
    const s = (t - 0.5) / 0.5
    return [Math.round(235 - s * 55), Math.round(235 - s * 195), Math.round(235 - s * 205)]
  },

  plasma: t => {
    const r = t < 0.5 ? 13 + t * 2 * 191 : 204 + (t - 0.5) * 2 * 36
    const g = t < 0.5 ? 8 + t * 2 * 22 : 30 + (t - 0.5) * 2 * 219
    const b = t < 0.5 ? 135 - t * 2 * 45 : 90 - (t - 0.5) * 2 * 57
    return [Math.round(r), Math.round(g), Math.round(b)]
  },

  acid: t => paletteInterp([[255, 0, 128], [0, 255, 128], [128, 0, 255], [255, 255, 0], [0, 200, 255]], t),
  sunset: t => paletteInterp([[255, 50, 0], [255, 140, 0], [255, 200, 50], [180, 0, 80], [80, 0, 120]], t),
  ocean: t => paletteInterp([[0, 40, 120], [0, 100, 180], [0, 180, 200], [0, 220, 160], [80, 0, 160]], t),
  neon: t => paletteInterp([[255, 0, 100], [0, 255, 200], [255, 255, 0], [100, 0, 255], [0, 150, 255]], t),
  earth: t => paletteInterp([[120, 60, 20], [180, 100, 30], [60, 120, 40], [200, 160, 60], [80, 40, 60]], t),
}

export const COLORMAP_LIST = Object.keys(COLORMAPS)
export const SCIENTIFIC_MAPS = ['heat', 'viridis', 'magma', 'coolwarm', 'plasma']
export const VIBRANT_MAPS = ['acid', 'sunset', 'ocean', 'neon', 'earth']
