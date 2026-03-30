export default function Legend() {
  return (
    <div id="legend">
      <h3>visual encoding</h3>
      <div className="legend-row">
        <div
          className="legend-swatch"
          style={{ background: 'conic-gradient(#f04040, #f0c040, #40f040, #4080f0, #d040f0, #f04040)' }}
        />
        <span>Hue &rarr; angular distortion</span>
      </div>
      <div className="legend-row">
        <div
          className="legend-swatch"
          style={{ background: 'radial-gradient(circle, #f0c040, #3a3530)' }}
        />
        <span>Saturation &rarr; area distortion</span>
      </div>
      <div className="legend-row">
        <div
          className="legend-swatch"
          style={{ background: 'repeating-conic-gradient(rgba(255,255,255,0.15) 0deg 3deg, transparent 3deg 12deg)' }}
        />
        <span>Spiral density &rarr; shape distortion</span>
      </div>
    </div>
  );
}
