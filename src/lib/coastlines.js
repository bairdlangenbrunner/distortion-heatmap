import * as topojson from 'topojson-client'

let cachedRings = null

export async function loadCoastlines() {
  if (cachedRings) return cachedRings
  const resp = await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json')
  const topo = await resp.json()
  const land = topojson.feature(topo, topo.objects.land)

  const rings = []
  for (const feature of land.type === 'FeatureCollection' ? land.features : [land]) {
    const geom = feature.geometry || feature
    if (geom.type === 'Polygon') {
      for (const ring of geom.coordinates) rings.push(ring)
    } else if (geom.type === 'MultiPolygon') {
      for (const polygon of geom.coordinates) {
        for (const ring of polygon) rings.push(ring)
      }
    }
  }

  cachedRings = rings
  return rings
}

export function drawCoastlines(ctx, rings, forward, W, H) {
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
  ctx.lineWidth = 0.8

  for (const ring of rings) {
    ctx.beginPath()
    let moved = false
    let prevX = 0, prevY = 0

    for (const [lon, lat] of ring) {
      const pt = forward(lon, lat, W, H)
      if (!pt) { moved = false; continue }
      const [x, y] = pt

      // skip wrap-around artifacts
      if (moved && (Math.abs(x - prevX) > W * 0.3 || Math.abs(y - prevY) > H * 0.3)) {
        ctx.moveTo(x, y)
      } else if (!moved) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }

      prevX = x
      prevY = y
      moved = true
    }
    ctx.stroke()
  }
}

export function drawGridLines(ctx, forward, W, H) {
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'
  ctx.lineWidth = 0.5

  // meridians
  for (let lon = -180; lon <= 180; lon += 30) {
    ctx.beginPath()
    let moved = false
    let prevX = 0, prevY = 0
    for (let lat = -90; lat <= 90; lat += 2) {
      const pt = forward(lon, lat, W, H)
      if (!pt) { moved = false; continue }
      const [x, y] = pt
      if (moved && Math.abs(y - prevY) > H * 0.3) {
        ctx.moveTo(x, y)
      } else if (!moved) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
      prevX = x; prevY = y; moved = true
    }
    ctx.stroke()
  }

  // parallels
  for (let lat = -60; lat <= 60; lat += 30) {
    ctx.beginPath()
    let moved = false
    let prevX = 0
    for (let lon = -180; lon <= 180; lon += 2) {
      const pt = forward(lon, lat, W, H)
      if (!pt) { moved = false; continue }
      const [x, y] = pt
      if (moved && Math.abs(x - prevX) > W * 0.3) {
        ctx.moveTo(x, y)
      } else if (!moved) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
      prevX = x; moved = true
    }
    ctx.stroke()
  }
}

function buildProjectionClipPath(ctx, forward, W, H) {
  const steps = 200
  const points = []

  // trace right edge: lon=180, lat from 90 to -90
  for (let i = 0; i <= steps; i++) {
    const lat = 90 - (i / steps) * 180
    const pt = forward(180, lat, W, H)
    if (pt) points.push(pt)
  }
  // trace bottom: lat=-90, lon from 180 to -180
  for (let i = 0; i <= steps; i++) {
    const lon = 180 - (i / steps) * 360
    const pt = forward(lon, -90, W, H)
    if (pt) points.push(pt)
  }
  // trace left edge: lon=-180, lat from -90 to 90
  for (let i = 0; i <= steps; i++) {
    const lat = -90 + (i / steps) * 180
    const pt = forward(-180, lat, W, H)
    if (pt) points.push(pt)
  }
  // trace top: lat=90, lon from -180 to 180
  for (let i = 0; i <= steps; i++) {
    const lon = -180 + (i / steps) * 360
    const pt = forward(lon, 90, W, H)
    if (pt) points.push(pt)
  }

  if (points.length < 3) return false

  ctx.beginPath()
  ctx.moveTo(points[0][0], points[0][1])
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1])
  }
  ctx.closePath()
  return true
}

export function drawTissot(ctx, forward, W, H, computeDistortionFn) {
  ctx.save()

  // clip to projection boundary
  if (buildProjectionClipPath(ctx, forward, W, H)) {
    ctx.clip()
  }

  for (let lat = -75; lat <= 75; lat += 15) {
    for (let lon = -180; lon < 180; lon += 15) {
      const pt = forward(lon, lat, W, H)
      if (!pt) continue

      const d = computeDistortionFn(lon, lat)
      if (!d || !isFinite(d.scaleX) || !isFinite(d.scaleY)) continue

      const minScale = Math.min(d.scaleX, d.scaleY)
      if (minScale === 0) continue

      const base = 8
      const rX = Math.min(25, base * (d.scaleX / minScale))
      const rY = Math.min(25, base * (d.scaleY / minScale))

      ctx.beginPath()
      ctx.ellipse(pt[0], pt[1], rX, rY, d.angle || 0, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
      ctx.lineWidth = 1
      ctx.stroke()
    }
  }

  ctx.restore()
}
