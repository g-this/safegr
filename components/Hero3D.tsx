const SHIELD: [number, number, number, number][] = [[1, 0, 7, 1], [0, 1, 9, 4], [1, 5, 7, 1], [2, 6, 5, 1], [3, 7, 3, 1], [4, 8, 1, 1]];
const MARK: [number, number, number, number][] = [[4, 2, 1, 3], [4, 6, 1, 1]];
const LAYERS = 8;

/** Pixel shield extruded in CSS 3D (stacked layers, no WebGL, no image). Decorative. */
export default function Hero3D() {
  return (
    <div className="hero-3d" aria-hidden="true">
      <div className="shield3d">
        {Array.from({ length: LAYERS }, (_, i) => {
          const front = i === LAYERS - 1;
          return (
            <svg key={i} viewBox="0 0 9 9" shapeRendering="crispEdges" style={{ transform: `translateZ(${i * 8 - 28}px)`, color: front ? '#1FFF2A' : `hsl(250 ${60 + i * 4}% ${14 + i * 3}%)` }}>
              {SHIELD.map(([x, y, w, h], k) => <rect key={k} x={x} y={y} width={w} height={h} fill="currentColor" />)}
              {front && MARK.map(([x, y, w, h], k) => <rect key={`m${k}`} x={x} y={y} width={w} height={h} fill="#0B0B1A" />)}
            </svg>
          );
        })}
      </div>
      <div className="hero-floor" />
    </div>
  );
}
