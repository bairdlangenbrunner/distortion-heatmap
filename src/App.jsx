import { useState, useEffect } from 'react'
import ProjectionCanvas from './components/ProjectionCanvas'
import ControlPanel from './components/ControlPanel'
import Legend from './components/Legend'
import InfoBar from './components/InfoBar'
import AboutModal from './components/AboutModal'
import { loadCoastlines } from './lib/coastlines'
import './App.css'

export default function App() {
  const [projection, setProjection] = useState('mercator')
  const [distortionType, setDistortionType] = useState('area')
  const [colormap, setColormap] = useState('heat')
  const [contrast, setContrast] = useState(1.0)
  const [showGrid, setShowGrid] = useState(true)
  const [showCoastlines, setShowCoastlines] = useState(true)
  const [showTissot, setShowTissot] = useState(false)
  const [coastlineRings, setCoastlineRings] = useState(null)
  const [showAbout, setShowAbout] = useState(false)

  useEffect(() => {
    loadCoastlines()
      .then(setCoastlineRings)
      .catch(err => console.warn('could not load coastlines:', err))
  }, [])

  return (
    <div id="app">
      <ControlPanel
        projection={projection} onProjectionChange={setProjection}
        distortionType={distortionType} onDistortionTypeChange={setDistortionType}
        colormap={colormap} onColormapChange={setColormap}
        contrast={contrast} onContrastChange={setContrast}
        showGrid={showGrid} onToggleGrid={() => setShowGrid(s => !s)}
        showCoastlines={showCoastlines} onToggleCoastlines={() => setShowCoastlines(s => !s)}
        showTissot={showTissot} onToggleTissot={() => setShowTissot(s => !s)}
      />

      <ProjectionCanvas
        projection={projection}
        distortionType={distortionType}
        colormap={colormap}
        contrast={contrast}
        showGrid={showGrid}
        showCoastlines={showCoastlines}
        showTissot={showTissot}
        coastlineRings={coastlineRings}
      />

      <div id="bottom-bar">
        <Legend colormap={colormap} />
        <InfoBar projection={projection} distortionType={distortionType} />
      </div>

      <button className="about-btn" onClick={() => setShowAbout(true)}>?</button>

      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}
    </div>
  )
}
