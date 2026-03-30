# Distortion Heatmap

## Project overview

A React + Vite app that visualizes **map projection distortion as a heatmap**. Color intensity maps directly to how much a projection distorts area, shape, or both at each point on the map. Uses real Natural Earth coastline data (110m TopoJSON) and supports multiple projections and distortion metrics.

This is a portfolio project for a science communicator / data viz developer. It should be polished, interactive, and educational.

## Architecture

```
src/
  components/
    ProjectionCanvas.jsx    — Main canvas renderer (pixel-by-pixel heatmap)
    ControlPanel.jsx        — Buttons/sliders for projection, distortion, colormap
    Legend.jsx              — Color scale legend bar (canvas gradient)
    InfoBar.jsx             — Description text for current projection + distortion
    AboutModal.jsx          — Modal overlay explaining the app and distortion types
  lib/
    projections.js          — Custom forward/inverse projection functions (no D3)
    distortion.js           — Finite-difference distortion computation + normalization
    colormaps.js            — 10 color map functions (5 scientific, 5 vibrant)
    coastlines.js           — TopoJSON loading, coastline/grid/Tissot canvas drawing
    descriptions.js         — Projection + distortion description text
  App.jsx                   — Root component, state management, data loading
  main.jsx                  — Entry point
  index.css                 — All styles
  App.css                   — Empty (styles consolidated in index.css)
```

### Data flow

1. On mount, fetch `https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json`
2. Decode TopoJSON → GeoJSON polygon rings using `topojson-client`
3. For each pixel on canvas (computed on 2px grid for performance):
   - Inverse-project pixel → lon/lat
   - If outside projection bounds → dark background
   - Compute distortion at that lon/lat via finite differences
   - Normalize → 0–1 → color via active colormap
4. Overlay coastlines, grid lines, and optionally Tissot indicatrices on canvas

### Dependencies

- `topojson-client` — decoding TopoJSON land data
- `react` / `react-dom` v19
- `vite` v8 — build tooling
- `d3` and `d3-geo-projection` are in package.json but **no longer imported** — can be removed

## Projections

Five projections, each with custom `forward(lon, lat, W, H) → [px, py]` and `inverse(px, py, W, H) → [lon, lat] | null`:

- **Mercator** — conformal cylindrical, clamps lat to ±85°
- **Robinson** — compromise, uses 19-entry lookup table with interpolation
- **Equirectangular** — simplest cylindrical, linear lat/lon mapping
- **Sinusoidal** — equal-area, x scaled by cos(lat)
- **Mollweide** — equal-area elliptical, Newton-Raphson for auxiliary angle θ

## Distortion computation

Finite differences with ε = 0.5° compute the full 2×2 Jacobian matrix at each point, mapping real-world displacements to pixel displacements. The singular values (s1, s2) of this matrix are the principal scale factors — capturing both axis-aligned stretching and shearing distortion. Three modes:
- **Area**: `s1 * s2` — how much real-world area is inflated/compressed
- **Shape**: `max(s1/s2, s2/s1)` — ratio of principal scale factors (1.0 = no distortion)
- **Combined**: `areaScale * shapeDistortion`

Normalization: area/combined use log-ratio relative to equator value; shape uses `log(val) / log(maxVal)`. Contrast exponent (0.3–3.0) is user-adjustable.

## Color maps

- **Scientific (5):** heat, viridis, magma, coolwarm, plasma — piecewise linear RGB
- **Vibrant (5):** acid, sunset, ocean, neon, earth — multi-stop palette interpolation

## Overlays (all drawn on canvas)

- **Coastlines** — white 0.8px ~55% opacity, with wrap-around artifact detection
- **Grid lines** — meridians every 30° (-180 to 180), parallels every 30° (-60 to 60), white 0.5px ~15% opacity
- **Tissot indicatrices** — ellipses at 15° intervals (lon -180..180, lat -75..75), semi-axes proportional to principal scale factors (s1/s2), rotated by Jacobian angle, base 8px, capped at 25px, clipped to projection boundary

## UI layout

Controls at top (gradient fade overlay):
- Row 1: projection buttons
- Row 2: distortion type buttons (area | shape | combined)
- Row 3: colormap buttons
- Row 4: contrast slider + grid/coastlines/Tissot toggles

Bottom bar (gradient fade overlay):
- 200px color gradient legend bar with "low distortion" / "high distortion" labels
- Description text that updates per projection + distortion type selection

About button (bottom-right "?" circle) opens a modal explaining the app, all three distortion types, and the overlay options. Clicking the backdrop or × closes it.

Active buttons show bold weight + accent border color.

## Performance

- Distortion grid computed on 2px steps (quarter the pixels), nearest-neighbor sampled
- Distortion grid cached — only recomputed when projection, distortion type, contrast, or canvas size changes (colormap-only changes skip recomputation)
- Rendering via `requestAnimationFrame`
- Coastline/grid drawing is cheap path rendering after the heatmap

## Design

- Dark background (#0a0a0f) outside projection bounds
- Fonts: Outfit (display), Space Mono (UI/data) via Google Fonts
- All UI text lowercase except proper nouns (Mercator, Robinson, Mollweide, Sinusoidal, Equirectangular, Tissot)
- Heatmap is the hero; controls are secondary
- Portfolio piece for science communication — authoritative, well-crafted, not flashy