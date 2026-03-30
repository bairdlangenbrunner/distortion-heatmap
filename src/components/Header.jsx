import { PROJECTIONS } from '../lib/projections';

export default function Header({
  projId, onProjChange,
  density, onDensityChange,
  tone, onToneChange,
  showTissot, onToggleTissot,
  posterMode, onTogglePoster,
}) {
  return (
    <header>
      <div className="logo">
        <h1>Distortion Dye</h1>
        <span>Tissot indicatrix as tie-dye</span>
      </div>
      <div className="controls">
        <div className="control-group">
          <label>projection</label>
          <select value={projId} onChange={e => onProjChange(e.target.value)}>
            {PROJECTIONS.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div className="control-group">
          <label>density</label>
          <input
            type="range" min="8" max="25" step="1"
            value={density}
            onChange={e => onDensityChange(parseInt(e.target.value))}
          />
          <span className="range-val">{density}&deg;</span>
        </div>
        <div className="control-group">
          <label>tone</label>
          <input
            type="range" min="0" max="100" step="1"
            value={tone}
            onChange={e => onToneChange(parseInt(e.target.value))}
          />
          <span className="range-val">{tone}</span>
        </div>
        <div className="control-group">
          <button className={showTissot ? 'active' : ''} onClick={onToggleTissot}>
            Tissot
          </button>
          <button className={posterMode ? 'active' : ''} onClick={onTogglePoster}>
            poster
          </button>
        </div>
      </div>
    </header>
  );
}
