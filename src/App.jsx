import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import MapView from './components/MapView';
import Legend from './components/Legend';
import Tooltip from './components/Tooltip';
import './App.css';

export default function App() {
  const [projId, setProjId] = useState('mercator');
  const [density, setDensity] = useState(15);
  const [tone, setTone] = useState(80);
  const [showTissot, setShowTissot] = useState(false);
  const [posterMode, setPosterMode] = useState(false);
  const [world, setWorld] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hover, setHover] = useState(null);

  useEffect(() => {
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json')
      .then(r => r.json())
      .then(data => { setWorld(data); setLoading(false); })
      .catch(err => { console.warn('Could not load world data:', err); setLoading(false); });
  }, []);

  useEffect(() => {
    if (!posterMode) return;
    const handleKey = (e) => { if (e.key === 'Escape') setPosterMode(false); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [posterMode]);

  const handleHover = useCallback((info) => setHover(info), []);

  return (
    <div id="app" className={posterMode ? 'poster-mode' : ''}>
      {loading && <div id="loading"><p>Loading world data...</p></div>}

      <Header
        projId={projId} onProjChange={setProjId}
        density={density} onDensityChange={setDensity}
        tone={tone} onToneChange={setTone}
        showTissot={showTissot} onToggleTissot={() => setShowTissot(s => !s)}
        posterMode={posterMode} onTogglePoster={() => setPosterMode(s => !s)}
      />

      <MapView
        projId={projId}
        density={density}
        tone={tone}
        showTissot={showTissot}
        posterMode={posterMode}
        world={world}
        onHover={handleHover}
      />

      <Tooltip
        point={hover?.point}
        x={hover?.x ?? 0}
        y={hover?.y ?? 0}
        visible={!!hover}
      />

      <Legend />
    </div>
  );
}
