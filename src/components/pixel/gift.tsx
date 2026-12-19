import { Sprite } from "./sprite";

const closed = [
  "................",
  "...ggg....ggg...",
  "..g..gg..gg..g..",
  "..gg..gggg..gg..",
  "...gggggggggg...",
  ".RRRRRRggRRRRRR.",
  ".RRRRRRggRRRRRR.",
  ".rrrrrrggrrrrrr.",
  "..RRRRRggRRRRR..",
  "..RRRRRggRRRRR..",
  "..gggggggggggg..",
  "..gggggggggggg..",
  "..RRRRRggRRRRR..",
  "..RRRRRggRRRRR..",
  "..RRRRRggRRRRR..",
  "..rrrrrggrrrrr..",
];

const open = [
  "...g...g....g...",
  ".g....g...g...g.",
  "...g....g...g...",
  ".RRRRRRggRRRRRR.",
  ".rrrrrrggrrrrrr.",
  "................",
  "....g..gg..g....",
  "..dddddddddddd..",
  "..RRRRRggRRRRR..",
  "..RRRRRggRRRRR..",
  "..gggggggggggg..",
  "..gggggggggggg..",
  "..RRRRRggRRRRR..",
  "..RRRRRggRRRRR..",
  "..RRRRRggRRRRR..",
  "..rrrrrggrrrrr..",
];

export function Gift({ isOpen = false, className = "w-32" }: { isOpen?: boolean; className?: string }) {
  return (
    <Sprite
      className={className}
      rows={isOpen ? open : closed}
      palette={{ R: "red", r: "plum", g: "gold", d: "dark" }}
    />
  );
}
