# Design system: Secret Santa

A small, cosy game from the nineties that you play with your family. Midnight blue,
falling pixel snow, and a village with the lights on. Warm and a little funny, never
noisy. The retro spirit of games like Cave Story, with original artwork only: never
their characters, graphics or music.

There is one look, and it is dark. No light mode.

## Colour

Set in `src/app/globals.css`. Never write a colour in a component.

| Token | Value | Used for |
| --- | --- | --- |
| `--background` / `--foreground` | `#12183a` / `#fff3d6` | Midnight page, warm cream text |
| `--card` | `#1c2654` | Dialogue-box panels |
| `--primary` | `#c32f47` | Berry red: the main button |
| `--secondary` | `#2f3d7d` | Other buttons, "not yet" badges |
| `--success` | `#20754a` | Pine green: ready, drawn, connected |
| `--highlight` | `#ffc857` | Lantern gold: links, names being revealed |
| `--muted-foreground` | `#bcc5ea` | Help text and dates |
| `--destructive` | `#ff9a9a` | Errors and delete buttons only |
| `--border` | `#8b9be0` | Panel and input edges |
| `--pixel-*` | see the file | Artwork only |

## Type

- **Headings, labels, buttons, badges:** Pixelify Sans (`font-heading`).
- **Everything people read or type:** Atkinson Hyperlegible Next (the default). Pixel
  type is tiring in long text, especially on phones.
- **Sizes:** 4xl page titles, 2xl panel titles, xl small headings, lg labels and buttons,
  base for text. Nothing smaller than base, except hints under form fields.
- Sentence case everywhere.

## Shape and space

- **Corners are square.** `--radius` is 0.
- **Panels** use `pixel-frame`: a chunky border with the corners notched out.
- **Buttons** use `pixel-button`: raised, and flat when pressed. At least 40px tall.
- **Content width:** `max-w-4xl`, centred, with `px-4` on phones.
- **Gaps:** 3, 5, 6 and 8. Phone layout first.

## Artwork and motion

- Drawn in code from rows of characters, in `src/components/pixel/`.
- People get a small character that always looks the same for them. It holds a present
  once their wish list is ready.
- Motion is slow and steps like an old game. All of it stops when the device asks for
  reduced motion.

## Components

- shadcn/ui, restyled in `src/components/ui/`. Don't hand-roll one that exists there.
- **One red button per panel.** Everything else is secondary or outline.
- **Every list has an empty state** in the app's own words.
- **Anything that can't be undone asks first** and says what will be lost.

## Voice

Plain, friendly, second person. Errors say what happened and what to do next. A light
joke is fine where nothing is at stake ("Nothing here but snow"), never in an error
about someone's data.

## Never

- A colour value inside a component. The two exceptions: the marker for missing legal
  details, which has to clash, and the shared-link image, which can't read CSS.
- A third font, a rounded corner, or a soft shadow.
