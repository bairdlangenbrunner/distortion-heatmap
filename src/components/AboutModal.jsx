export default function AboutModal({ onClose }) {
  return (
    <div className="about-overlay" onClick={onClose}>
      <div className="about-modal" onClick={e => e.stopPropagation()}>
        <button className="about-close" onClick={onClose}>×</button>

        <h2>projection distortion heatmap</h2>

        <p>
          every flat map distorts the earth. this tool visualizes <em>how much</em> and <em>where</em> —
          color intensity maps directly to the amount of distortion at each point on the map.
        </p>

        <p>
          the heatmap is computed pixel-by-pixel using the Jacobian matrix of each projection,
          which captures how the map stretches and compresses the globe at every location.
          the two singular values of this matrix (the principal scale factors) tell us
          exactly how a tiny circle on the earth gets deformed into an ellipse on the map.
        </p>

        <h3>distortion types</h3>

        <div className="about-types">
          <div className="about-type">
            <h4>area</h4>
            <p>
              measures how much real-world area is inflated or compressed. computed as
              the product of the two principal scale factors (s₁ × s₂). a value of 1 means
              area is preserved perfectly. Mercator, for example, inflates areas dramatically
              near the poles — Greenland appears as large as Africa, though it's 14× smaller.
            </p>
          </div>

          <div className="about-type">
            <h4>shape</h4>
            <p>
              measures how much local shapes are distorted — circles on the globe become
              ellipses on the map. computed as the ratio of the principal scale factors
              (max(s₁/s₂, s₂/s₁)). a value of 1 means shapes are preserved perfectly.
              conformal projections like Mercator have zero shape distortion everywhere,
              while equal-area projections like Sinusoidal sacrifice shape to keep area honest.
            </p>
          </div>

          <div className="about-type">
            <h4>combined</h4>
            <p>
              the product of area and shape distortion, showing the total distortion burden at
              each point. useful for comparing projections that make different trade-offs —
              some sacrifice area for shape, others do the opposite, and compromise projections
              like Robinson spread the pain around.
            </p>
          </div>
        </div>

        <h3>overlays</h3>

        <p>
          enable <strong>Tissot indicatrices</strong> to see the distortion directly — each ellipse shows
          how a small circle on the earth is deformed by the projection. the semi-axes of each
          ellipse correspond to the principal scale factors. <strong>coastlines</strong> and a
          <strong>grid</strong> provide geographic reference.
        </p>
      </div>
    </div>
  )
}
