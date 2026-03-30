# Distortion Dye

Map projection distortion visualized as generative tie-dye art.

Replaces the standard [Tissot indicatrix](https://en.wikipedia.org/wiki/Tissot%27s_indicatrix) with swirling, psychedelic blobs whose visual properties encode actual distortion characteristics of the chosen map projection.

**Visual encoding:**
- Hue → angular/conformality distortion
- Saturation → area distortion
- Spiral density → shape distortion

## Quick Start

```bash
npm install
npm run dev
```

## Controls

- **Projection** — switch between Mercator, Mollweide, Robinson, Equal Earth, and more
- **Density** — adjust the sampling grid (8°–25°)
- **Tone** — watercolor ↔ full psychedelic
- **Tissot** — toggle classic red ellipses for comparison
- **Poster** — hide UI for a clean render (press Escape to exit)

Hover over any swirl to see computed distortion values.

## How It Works

Distortion values are computed from the numerical Jacobian of each D3 projection function — no hand-tuning. The principal scale factors of the Tissot indicatrix are extracted from the eigenvalues of the first fundamental form, then mapped to generative swirl parameters.

## Tech Stack

- **React** + **Vite** — component architecture, HMR, build tooling
- **D3.js v7** — projections, geo path rendering, scales
- **d3-geo-projection** — Mollweide, Robinson projections
- **TopoJSON** — world coastline data (land-110m from world-atlas CDN)
- **Canvas API** — swirl rendering
- **SVG** — coastline/graticule overlay
- **Fonts:** Outfit (display), Space Mono (UI/data)

## License

MIT
