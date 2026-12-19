import { Sprite } from "./sprite";

const hats = [
  // Bobble hat
  ["......tt......", "....HHHHHH....", "...HHHHHHHH...", "...tttttttt..."],
  // Santa hat
  ["..........tt..", ".....HHHHHtt..", "....HHHHHHH...", "...tttttttt..."],
  // Earmuffs
  ["....HHHHHH....", "...HKKKKKKH...", "...KKKKKKKK...", "..HKKKKKKKKH.."],
];

const body = [
  "...SSSSSSSS...",
  "...SESSSSES...",
  "...SSSSSSSS...",
  "....SSSSSS....",
  "...cccccccc...",
  "..CCCccCCCCC..",
  "..CCCccCCCCC..",
  "..SCCCCCCCCS..",
  "...CCCCCCCC...",
  "...EE....EE...",
  "...EE....EE...",
];

const bodyWithPresent = [
  ...body.slice(0, 5),
  "..CCPPggPPCC..",
  "..CggggggggC..",
  "..SSPPggPPSS..",
  "...CPPggPPC...",
  "...EE....EE...",
  "...EE....EE...",
];

const skins = ["skin-1", "skin-2", "skin-3"];
const coats = ["blue", "plum", "green", "red"];
const hatColours = ["red", "green", "gold", "blue"];

function hash(text: string) {
  let value = 2166136261;
  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0;
  return value;
}

/** The same person always looks the same. They hold a present once they're ready. */
export function Character({
  seed,
  hasPresent = false,
  className = "w-14",
}: {
  seed: string;
  hasPresent?: boolean;
  className?: string;
}) {
  const h = hash(seed);
  const coat = h % 4;
  return (
    <Sprite
      className={className}
      rows={[...hats[(h >>> 4) % 3], ...(hasPresent ? bodyWithPresent : body)]}
      palette={{
        H: hatColours[(coat + 1 + ((h >>> 8) % 3)) % 4],
        t: "cream",
        K: "hair",
        S: skins[(h >>> 12) % 3],
        E: "dark",
        C: coats[coat],
        c: coat === 3 ? "green" : "gold",
        P: "red",
        g: "cream",
      }}
    />
  );
}
