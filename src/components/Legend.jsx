import { useRef, useEffect } from 'react'
import { COLORMAPS } from '../lib/colormaps'

export default function Legend({ colormap }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const w = canvas.width
    const h = canvas.height
    const cmapFn = COLORMAPS[colormap]

    for (let x = 0; x < w; x++) {
      const t = x / (w - 1)
      const [r, g, b] = cmapFn(t)
      ctx.fillStyle = `rgb(${r},${g},${b})`
      ctx.fillRect(x, 0, 1, h)
    }
  }, [colormap])

  return (
    <div id="legend">
      <canvas ref={canvasRef} width={200} height={14} id="legend-bar" />
      <div className="legend-labels">
        <span>low distortion</span>
        <span>high distortion</span>
      </div>
    </div>
  )
}
