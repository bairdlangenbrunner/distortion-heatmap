# Distortion Heatmap

Visualizes map projection distortion as a full-viewport heatmap. Color intensity maps directly to how much a projection distorts area, shape, or both at each point on the globe.

Uses custom projection math (no D3 for projections) with real Natural Earth coastline data.

## Quick start

```bash
npm install
npm run dev
```

## Controls

- **Projection** — Mercator, Robinson, Equirectangular, Sinusoidal, Mollweide
- **Distortion type** — area, shape, combined
- **Color map** — 5 scientific (heat, viridis, magma, coolwarm, plasma) + 5 vibrant (acid, sunset, ocean, neon, earth)
- **Contrast** — slider (0.3–3.0) to adjust normalization curve
- **Overlays** — toggle grid lines, coastlines, and Tissot indicatrices
- **About** — click the **?** button (bottom-right) for an explanation of the app and distortion types

## Distortion types

Every map projection warps the globe onto a flat surface, and that warping isn't uniform. This app quantifies it three ways:

- **Area** — How much the projection inflates or compresses real-world area at each point. A value of 1.0 means true area; higher means the region looks bigger than it actually is. Mercator is the classic example: Greenland looks enormous because area distortion explodes near the poles.
- **Shape** — How much the projection deforms shapes, independent of size. It's the ratio of horizontal to vertical scale factors (minimum 1.0 = no distortion). A circle on the globe stays circular if shape distortion is 1.0; it becomes an ellipse as the value increases. Mercator has *no* shape distortion — it stretches equally in both directions.
- **Combined** — Area distortion multiplied by shape distortion, highlighting regions that suffer from both problems simultaneously.

Under the hood, the full 2×2 Jacobian matrix is computed at each point via finite differences — nudging longitude and latitude by 0.5° and measuring how the projected pixel position changes in both x and y. The singular values of this matrix (the principal scale factors s1 and s2) capture all distortion including shearing, not just axis-aligned stretching. Area is `s1 * s2`, shape is `max(s1/s2, s2/s1)`, and combined multiplies them together.

## How it works

For every pixel on the canvas, the app inverse-projects screen coordinates back to longitude/latitude, then computes local distortion via finite differences of the forward projection. The distortion value is normalized and mapped through the active colormap. Coastlines, grid lines, and Tissot ellipses are drawn as canvas overlays on top of the heatmap.

Distortion is computed on a 2px grid and cached — switching colormaps is instant since only the color mapping step reruns.

## Tech stack

- **React 19** + **Vite 8** — component architecture, HMR, build tooling
- **Custom projection math** — forward/inverse functions for all 5 projections (no D3)
- **topojson-client** — decoding world coastline data from world-atlas CDN
- **Canvas API** — all rendering (heatmap, coastlines, grid, Tissot)
- **Fonts:** Outfit (display), Space Mono (UI/data)

## License

MIT