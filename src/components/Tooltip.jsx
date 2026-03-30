export default function Tooltip({ point, x, y, visible }) {
  if (!point) return <div id="tooltip" />;

  const style = { left: x + 16, top: y - 10 };

  return (
    <div id="tooltip" className={visible ? 'visible' : ''} style={style}>
      <div className="tt-label">location</div>
      <div className="tt-value">
        {point.lambda.toFixed(1)}&deg;{point.lambda >= 0 ? 'E' : 'W'},{' '}
        {point.phi.toFixed(1)}&deg;{point.phi >= 0 ? 'N' : 'S'}
      </div>
      <div className="tt-label" style={{ marginTop: 6 }}>area distortion</div>
      <div className="tt-value">
        {point.areaDistortion.toFixed(2)}&times;{' '}
        {point.areaDistortion > 1.5 ? '(enlarged)' : point.areaDistortion < 0.7 ? '(shrunk)' : '(~true)'}
      </div>
      <div className="tt-label" style={{ marginTop: 6 }}>angular distortion</div>
      <div className="tt-value">
        {point.angularDistortion.toFixed(2)}&times;{' '}
        {point.angularDistortion < 1.1 ? '(~conformal)' : '(sheared)'}
      </div>
      <div className="tt-label" style={{ marginTop: 6 }}>shape distortion</div>
      <div className="tt-value">{point.shapeDistortion.toFixed(3)}</div>
    </div>
  );
}
