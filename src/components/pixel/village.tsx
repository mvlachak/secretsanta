// A row of snowy cottages with lit windows, drawn on a 320 by 64 pixel grid
// and repeated to fill any width.
const houses = [
  { x: 14, w: 34, h: 18, wall: "wall", roof: "red" },
  { x: 74, w: 26, h: 24, wall: "wall-2", roof: "plum" },
  { x: 128, w: 42, h: 16, wall: "wall", roof: "green" },
  { x: 200, w: 28, h: 22, wall: "wall-2", roof: "red" },
  { x: 256, w: 38, h: 17, wall: "wall", roof: "blue" },
];
const trees = [4, 58, 112, 180, 240, 304];
const fill = (colour: string) => ({ fill: `var(--pixel-${colour})` });
const GROUND = 54;

export function Village({ className }: { className?: string }) {
  return (
    <svg shapeRendering="crispEdges" className={className} aria-hidden>
      <pattern id="village" width={640} height={128} patternUnits="userSpaceOnUse" viewBox="0 0 320 64">
      {trees.map((x) => (
        <g key={x}>
          <rect x={x + 5} y={GROUND - 4} width={2} height={4} style={fill("hair")} />
          {[0, 1, 2].map((tier) => (
            <g key={tier}>
              <rect x={x + 4 - tier * 2} y={GROUND - 18 + tier * 5} width={4 + tier * 4} height={5} style={fill("pine")} />
              <rect x={x + 4 - tier * 2} y={GROUND - 18 + tier * 5} width={4 + tier * 4} height={1} style={fill("snow")} />
            </g>
          ))}
        </g>
      ))}
      {houses.map(({ x, w, h, wall, roof }) => {
        const top = GROUND - h;
        const steps = 5;
        return (
          <g key={x}>
            <rect x={x + w - 10} y={top - 14} width={4} height={10} style={fill("hair")} />
            <rect x={x + w - 11} y={top - 15} width={6} height={2} style={fill("snow")} />
            <rect x={x} y={top} width={w} height={h} style={fill(wall)} />
            {Array.from({ length: steps }, (_, i) => (
              <rect key={i} x={x - 3 + i * 3} y={top - 2 - i * 2} width={w + 6 - i * 6} height={2} style={fill(i > 2 ? "snow" : roof)} />
            ))}
            <rect x={x - 3} y={top} width={w + 6} height={1} style={fill("snow-shade")} />
            <rect x={x + 5} y={top + 5} width={6} height={6} style={fill("gold")} />
            <rect x={x + 7} y={top + 5} width={1} height={6} style={fill(wall)} />
            <rect x={x + w - 11} y={top + 5} width={6} height={6} style={fill("gold")} />
            <rect x={x + w - 9} y={top + 5} width={1} height={6} style={fill(wall)} />
            <rect x={x + w / 2 - 3} y={GROUND - 9} width={6} height={9} style={fill("hair")} />
            <rect x={x + w / 2 + 1} y={GROUND - 5} width={1} height={1} style={fill("gold")} />
          </g>
        );
      })}
      <rect x={0} y={GROUND} width={320} height={10} style={fill("snow")} />
      <rect x={0} y={GROUND + 4} width={320} height={6} style={fill("snow-shade")} />
      {[10, 62, 118, 190, 250, 300].map((x) => (
        <rect key={x} x={x} y={GROUND + 3} width={12} height={2} style={fill("snow")} />
      ))}
      </pattern>
      <rect width="100%" height="100%" fill="url(#village)" />
    </svg>
  );
}
