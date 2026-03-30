import { useRef, useEffect, useCallback } from 'react'
import { PROJECTIONS } from '../lib/projections'
import { computeDistortion, normalizeArea, normalizeShape } from '../lib/distortion'
import { COLORMAPS } from '../lib/colormaps'
import { drawCoastlines, drawGridLines, drawTissot } from '../lib/coastlines'

const STEP = 2 // compute every 2px for performance
const DEG = Math.PI / 180

// Build a clipping path for the projection boundary
function buildBoundaryPath(ctx, projectionId, W, H) {
  const steps = 300
  if (projectionId === 'sinusoidal') {
    ctx.beginPath()
    // Right edge: lat 90 to -90
    for (let i = 0; i <= steps; i++) {
      const lat = 90 - (i / steps) * 180
      const cosLat = Math.cos(lat * DEG)
      const x = (0.5 + cosLat / 2) * W
      const y = (90 - lat) / 180 * H
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
    }
    // Left edge: lat -90 to 90
    for (let i = 0; i <= steps; i++) {
      const lat = -90 + (i / steps) * 180
      const cosLat = Math.cos(lat * DEG)
      const x = (0.5 - cosLat / 2) * W
      const y = (90 - lat) / 180 * H
      ctx.lineTo(x, y)
    }
    ctx.closePath()
    return true
  } else if (projectionId === 'robinson') {
    const proj = PROJECTIONS.robinson
    ctx.beginPath()
    // Right edge: lon=180, lat 90 to -90
    for (let i = 0; i <= steps; i++) {
      const lat = 90 - (i / steps) * 180
      const [x, y] = proj.forward(180, lat, W, H)
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
    }
    // Left edge: lon=-180, lat -90 to 90
    for (let i = 0; i <= steps; i++) {
      const lat = -90 + (i / steps) * 180
      const [x, y] = proj.forward(-180, lat, W, H)
      ctx.lineTo(x, y)
    }
    ctx.closePath()
    return true
  } else if (projectionId === 'mollweide') {
    ctx.beginPath()
    ctx.ellipse(W / 2, H / 2, 0.45 * W, 0.45 * H, 0, 0, 2 * Math.PI)
    ctx.closePath()
    return true
  }
  return false
}

export default function ProjectionCanvas({
  projection, distortionType, colormap, contrast,
  showGrid, showCoastlines, showTissot,
  coastlineRings
}) {
  const canvasRef = useRef(null)
  const cacheRef = useRef({ projection: null, distortionType: null, contrast: null, W: 0, H: 0, distortionGrid: null })

  const render = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const W = window.innerWidth
    const H = window.innerHeight
    canvas.width = W
    canvas.height = H

    const ctx = canvas.getContext('2d')
    const imageData = ctx.createImageData(W, H)
    const data = imageData.data

    const proj = PROJECTIONS[projection]
    const cmapFn = COLORMAPS[colormap]
    const cache = cacheRef.current

    // Check if we need to recompute distortion grid
    const needRecompute = cache.projection !== projection ||
      cache.distortionType !== distortionType ||
      cache.contrast !== contrast ||
      cache.W !== W || cache.H !== H

    let distortionGrid

    if (needRecompute) {
      // First pass: compute raw distortion values on coarse grid
      const cols = Math.ceil(W / STEP)
      const rows = Math.ceil(H / STEP)
      const rawGrid = new Float32Array(cols * rows)
      let maxVal = 0

      for (let gy = 0; gy < rows; gy++) {
        const py = gy * STEP
        for (let gx = 0; gx < cols; gx++) {
          const px = gx * STEP
          const lonlat = proj.inverse(px, py, W, H)
          if (!lonlat) { rawGrid[gy * cols + gx] = -1; continue }
          const [lon, lat] = lonlat
          const d = computeDistortion(lon, lat, proj.forward, W, H)

          let val
          if (distortionType === 'area') val = d.areaScale
          else if (distortionType === 'shape') val = d.shapeDistortion
          else val = d.areaScale * d.shapeDistortion

          rawGrid[gy * cols + gx] = val
          if (val > maxVal) maxVal = val
        }
      }

      // Reference value at equator
      const refD = computeDistortion(0, 0, proj.forward, W, H)
      const refVal = distortionType === 'shape' ? 1 : (distortionType === 'area' ? refD.areaScale : refD.areaScale * refD.shapeDistortion)

      // Second pass: normalize
      distortionGrid = new Float32Array(cols * rows)
      for (let i = 0; i < rawGrid.length; i++) {
        if (rawGrid[i] < 0) { distortionGrid[i] = -1; continue }
        if (distortionType === 'shape') {
          distortionGrid[i] = normalizeShape(rawGrid[i], maxVal, contrast)
        } else {
          distortionGrid[i] = normalizeArea(rawGrid[i], refVal, maxVal, contrast)
        }
      }

      cache.projection = projection
      cache.distortionType = distortionType
      cache.contrast = contrast
      cache.W = W
      cache.H = H
      cache.distortionGrid = distortionGrid
      cache.cols = cols
      cache.rows = rows
    } else {
      distortionGrid = cache.distortionGrid
    }

    const cols = cache.cols
    const rows = cache.rows

    // Render pixels
    for (let y = 0; y < H; y++) {
      const gy = Math.min(Math.floor(y / STEP), rows - 1)
      for (let x = 0; x < W; x++) {
        const gx = Math.min(Math.floor(x / STEP), cols - 1)
        const norm = distortionGrid[gy * cols + gx]
        const idx = (y * W + x) * 4

        if (norm < 0) {
          // outside projection bounds — dark background
          data[idx] = 10
          data[idx + 1] = 10
          data[idx + 2] = 15
          data[idx + 3] = 255
          continue
        }

        const [r, g, b] = cmapFn(norm)
        data[idx] = r
        data[idx + 1] = g
        data[idx + 2] = b
        data[idx + 3] = 255
      }
    }

    // For non-rectangular projections, render via offscreen canvas + clip path
    // so the boundary is anti-aliased (putImageData bypasses compositing)
    const hasClip = buildBoundaryPath(ctx, projection, W, H)
    if (hasClip) {
      const offscreen = new OffscreenCanvas(W, H)
      const offCtx = offscreen.getContext('2d')
      offCtx.putImageData(imageData, 0, 0)

      // Fill background first, then draw heatmap through clip
      ctx.fillStyle = 'rgb(10, 10, 15)'
      ctx.fillRect(0, 0, W, H)
      ctx.save()
      ctx.clip()
      ctx.drawImage(offscreen, 0, 0)
      ctx.restore()
    } else {
      ctx.putImageData(imageData, 0, 0)
    }

    // Overlays
    if (showGrid) drawGridLines(ctx, proj.forward, W, H)
    if (showCoastlines && coastlineRings) drawCoastlines(ctx, coastlineRings, proj.forward, W, H)
    if (showTissot) {
      drawTissot(ctx, proj.forward, W, H, (lon, lat) => computeDistortion(lon, lat, proj.forward, W, H))
    }
  }, [projection, distortionType, colormap, contrast, showGrid, showCoastlines, showTissot, coastlineRings])

  useEffect(() => {
    // Use requestAnimationFrame for non-blocking rendering
    const id = requestAnimationFrame(render)
    return () => cancelAnimationFrame(id)
  }, [render])

  useEffect(() => {
    const handleResize = () => {
      cacheRef.current.W = 0 // invalidate cache
      requestAnimationFrame(render)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [render])

  return <canvas ref={canvasRef} id="heatmap-canvas" />
}
