# Distortion Dye

Interactive web app that visualizes map projection distortion as generative tie-dye art. Replaces standard Tissot indicatrix circles with swirling, psychedelic blobs whose visual properties encode real distortion values computed from projection math.

## Concept

Each sample point on the map becomes a generative tie-dye swirl. The visual encoding:

- **Hue range** → angular/conformality distortion (a/b ratio from Tissot). Conformal = narrow hue band; sheared = full rainbow.
- **Saturation + blob size** → area distortion (a·b product). Enlarged regions = vivid/large; true-area = muted/compact.
- **Spiral arm count & tightness** → shape distortion (a - b). More distortion = tighter, denser spirals.

Result: Mercator poles explode into psychedelic swirls; equal-area projections stay calm and uniform.

## Architecture

React + Vite app. No TypeScript, no CSS modules — plain JSX and a single global stylesheet.

**Style rule:** All UI text (labels, headings, buttons) uses lowercase, except proper nouns (e.g., "Tissot", "Mercator"). No CSS `text-transform: uppercase` or `capitalize`.

### Distortion Computation (`src/lib/distortion.js`)
- Numerical Jacobian via finite differences (ε = 0.0001°) on D3 projection functions
- Extract principal scale factors a, b from eigenvalues of the first fundamental form (metric tensor G = J^T · J)
- Normalize against equatorial reference scale
- Works with any D3-compatible projection — no projection-specific code needed

### Rendering Pipeline
1. Generate sample grid in (λ, φ) space with cos(φ)-adjusted longitude spacing
2. Project each point via D3, compute Jacobian numerically
3. Extract a, b, orientation angle → derive area/angular/shape distortion
4. Map distortion to swirl visual parameters
5. Render swirls to Canvas (back-to-front by area distortion)
6. Overlay coastlines + graticule as SVG via D3 geoPath

### Swirl Rendering (`src/lib/swirl-renderer.js`)
- Canvas-based (pixel-level radial arc segments)
- Concentric rings with spiral-distorted angles
- Deterministic per-point RNG (seeded by lat/lon) for consistency across renders
- Radial edge fade and central bright spot via radial gradient

### Geo Overlay (`src/lib/geo-overlay.js`)
- D3 geoPath renders coastlines, graticule, and sphere outline to SVG
- Uses topojson-client to decode world-atlas land-110m data

### Projections (`src/lib/projections.js`)
- 9 projections: Mercator, Mollweide, Robinson, Equal Earth, Azimuthal Equal-Area, Stereographic, Orthographic, Natural Earth, Goode Homolosine
- Core D3 projections + Mollweide/Robinson/Goode Homolosine from d3-geo-projection

## Current State (v0.2 — React Port)

**Working:**
- 9 projections with full Tissot computation from numerical Jacobian
- Generative tie-dye swirl rendering on Canvas
- Coastline + graticule SVG overlay (world-atlas land-110m via CDN)
- Density slider (8°–25° grid spacing)
- Tone slider (watercolor ↔ psychedelic saturation)
- Tissot ellipse toggle for comparison
- Poster mode (hides UI; Escape key exits)
- Hover tooltips with distortion values
- Legend panel

## Known Issues & Next Steps

### Rendering Quality
- Swirl rendering uses arc-segment fills — upgrade to per-pixel offscreen canvas per blob for richer organic patterns (noise, color bleeding between arms)
- At high density (8°–10°), rendering is slow — consider Web Workers or tiling
- Blob overlap compositing could use blend modes (screen/lighten) for more tie-dye feel

### Missing Features
- [ ] Smooth animated transitions between projections (lerp positions + distortion values)
- [ ] High-res poster export (scaled offscreen canvas → PNG download)
- [ ] More swirl variety — per-blob noise patterns, asymmetric arms, color bleeding
- [ ] Mobile touch support for tooltips

### Future / Stretch
- [ ] Blog post for isthisinteresting explaining the math and encoding choices
- [ ] Deploy to subdomain (distortion-dye.bairdlangenbrunner.com or similar)
- [ ] Side-by-side comparison mode (two projections)
- [ ] Animation mode cycling through projections

## Tech Stack

- **React** + **Vite** — component architecture, HMR, build tooling
- **D3.js v7** — projections, geo path rendering, scales
- **d3-geo-projection** — Mollweide, Robinson projections
- **topojson-client** — world coastline data (land-110m from world-atlas CDN)
- **Canvas API** — swirl rendering
- **SVG** — coastline/graticule overlay
- **Fonts:** Outfit (display), Space Mono (UI/data)

## Key Math Reference

Tissot indicatrix from numerical Jacobian:
```
J = [[∂x/∂λ, ∂x/∂φ], [∂y/∂λ, ∂y/∂φ]]   (finite differences, scaled by cos(φ))
G = J^T · J                                  (first fundamental form)
a² = (E + G + √((E-G)² + 4F²)) / 2         (max eigenvalue)
b² = (E + G - √((E-G)² + 4F²)) / 2         (min eigenvalue)

area_distortion = a · b       (1.0 = no distortion)
angular_distortion = a / b    (1.0 = conformal)
shape_distortion = a - b      (0.0 = no distortion)
```

## File Structure

```
distortion-dye/
├── index.html                        — Vite entry point (loads fonts)
├── package.json
├── vite.config.js
├── CLAUDE.md
├── README.md
└── src/
    ├── main.jsx                      — React root mount
    ├── App.jsx                       — top-level state, layout
    ├── App.css
    ├── index.css                     — all global styles
    ├── components/
    │   ├── Header.jsx                — projection select, sliders, toggle buttons
    │   ├── MapView.jsx               — canvas + SVG rendering, mouse interaction
    │   ├── Legend.jsx                 — visual encoding legend
    │   └── Tooltip.jsx               — hover tooltip with distortion values
    └── lib/
        ├── projections.js            — projection definitions + factory
        ├── distortion.js             — Jacobian computation, Tissot extraction
        ├── swirl-renderer.js         — Canvas generative swirl drawing
        └── geo-overlay.js            — D3 coastline/graticule SVG rendering
```
