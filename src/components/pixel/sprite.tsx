import { cn } from "@/lib/utils";

// Artwork is drawn as rows of characters, one per pixel, and coloured from the
// --pixel-* tokens in globals.css. A dot is see-through.
export type Palette = Record<string, string>;

export function Sprite({
  rows,
  palette,
  className,
  label,
}: {
  rows: readonly string[];
  palette: Palette;
  className?: string;
  label?: string;
}) {
  const width = rows[0].length;
  return (
    <svg
      viewBox={`0 0 ${width} ${rows.length}`}
      shapeRendering="crispEdges"
      className={cn("shrink-0", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {rows.flatMap((row, y) =>
        // Neighbouring pixels of one colour become a single rectangle.
        [...row.matchAll(/([^.])\1*/g)].map((run) => (
          <rect
            key={`${run.index}-${y}`}
            x={run.index}
            y={y}
            width={run[0].length}
            height={1}
            style={{ fill: `var(--pixel-${palette[run[1]]})` }}
          />
        )),
      )}
    </svg>
  );
}
