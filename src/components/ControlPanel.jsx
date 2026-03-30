import { PROJECTION_LIST, PROJECTIONS } from '../lib/projections'
import { SCIENTIFIC_MAPS, VIBRANT_MAPS } from '../lib/colormaps'

const DISTORTION_TYPES = ['area', 'shape', 'combined']

function ButtonRow({ items, active, onSelect, labelFn }) {
  return (
    <div className="btn-row">
      {items.map(id => (
        <button
          key={id}
          className={active === id ? 'active' : ''}
          onClick={() => onSelect(id)}
        >
          {labelFn ? labelFn(id) : id}
        </button>
      ))}
    </div>
  )
}

export default function ControlPanel({
  projection, onProjectionChange,
  distortionType, onDistortionTypeChange,
  colormap, onColormapChange,
  contrast, onContrastChange,
  showGrid, onToggleGrid,
  showCoastlines, onToggleCoastlines,
  showTissot, onToggleTissot,
}) {
  return (
    <div id="controls">
      <div className="control-section">
        <label>projection</label>
        <ButtonRow
          items={PROJECTION_LIST}
          active={projection}
          onSelect={onProjectionChange}
          labelFn={id => PROJECTIONS[id].name}
        />
      </div>

      <div className="control-section">
        <label>distortion</label>
        <ButtonRow
          items={DISTORTION_TYPES}
          active={distortionType}
          onSelect={onDistortionTypeChange}
        />
      </div>

      <div className="control-section">
        <label>color map</label>
        <ButtonRow
          items={[...SCIENTIFIC_MAPS, ...VIBRANT_MAPS]}
          active={colormap}
          onSelect={onColormapChange}
        />
      </div>

      <div className="control-section adjustments">
        <label>contrast</label>
        <input
          type="range" min="0.3" max="3.0" step="0.1"
          value={contrast}
          onChange={e => onContrastChange(parseFloat(e.target.value))}
        />
        <span className="range-val">{contrast.toFixed(1)}</span>

        <button className={showGrid ? 'active' : ''} onClick={onToggleGrid}>grid</button>
        <button className={showCoastlines ? 'active' : ''} onClick={onToggleCoastlines}>coastlines</button>
        <button className={showTissot ? 'active' : ''} onClick={onToggleTissot}>Tissot</button>
      </div>
    </div>
  )
}
