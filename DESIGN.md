---
name: וורדל
description: A neon love letter in Hebrew, where the glowing board is read at a glance on a phone.
colors:
  night: "#0d0b26"
  violet-haze: "#2b1768"
  panel: "#14113a"
  tile-well: "#1b1749"
  tile-rim: "#342d78"
  key: "#231e5c"
  key-ledge: "#0b0924"
  life-spent: "#2a2750"
  frame-violet: "#4d3fb8"
  typing-violet: "#8f7dff"
  mint: "#2dffb2"
  mint-ink: "#012a1c"
  mint-ledge: "#0a6e4c"
  amber: "#ffc531"
  love-pink: "#ff4fa3"
  text: "#efeaff"
  white: "#ffffff"
  absent-fill: "#35315a"
  absent-ink: "#c9c5e6"
  absent-key: "#15123a"
  absent-key-ink: "#8a84c8"
typography:
  display:
    fontFamily: "Rubik, sans-serif"
    fontSize: "30px"
    fontWeight: 800
    letterSpacing: "0.02em"
  headline:
    fontFamily: "Rubik, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 800
  tile:
    fontFamily: "Rubik, sans-serif"
    fontSize: "calc(var(--tile) * 0.6)"
    fontWeight: 800
  title:
    fontFamily: "Rubik, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
  key:
    fontFamily: "Rubik, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 600
  lead:
    fontFamily: "Rubik, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "Rubik, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.45
  small:
    fontFamily: "Rubik, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  label:
    fontFamily: "Rubik, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
rounded:
  life: "4px"
  bar: "6px"
  tile-small: "9px"
  tile: "12px"
  key: "14px"
  button: "16px"
  board: "22px"
  sheet: "26px"
  pill: "99px"
spacing:
  key-gap: "5px"
  tile-gap: "7px"
  sheet-gap: "12px"
  board-pad: "14px"
  screen-x: "18px"
components:
  tile-empty:
    backgroundColor: "{colors.tile-well}"
    textColor: "{colors.text}"
    typography: "{typography.tile}"
    rounded: "{rounded.tile}"
    size: "min(14.5vw, 62px, max(34px, (100dvh - 428px) / 6))"
  tile-correct:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.mint-ink}"
    rounded: "{rounded.tile}"
  tile-present:
    backgroundColor: "transparent"
    textColor: "{colors.amber}"
    rounded: "{rounded.tile}"
  tile-absent:
    backgroundColor: "{colors.absent-fill}"
    textColor: "{colors.absent-ink}"
    rounded: "{rounded.tile}"
  key:
    backgroundColor: "{colors.key}"
    textColor: "{colors.text}"
    typography: "{typography.key}"
    rounded: "{rounded.key}"
    height: "56px"
  button-primary:
    backgroundColor: "{colors.love-pink}"
    textColor: "{colors.night}"
    typography: "{typography.title}"
    rounded: "{rounded.button}"
    padding: "14px"
    width: "100%"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.lead}"
    rounded: "{rounded.button}"
    padding: "12px"
    width: "100%"
  input:
    backgroundColor: "{colors.tile-well}"
    textColor: "{colors.text}"
    rounded: "{rounded.button}"
    padding: "12px"
    width: "100%"
  hard-badge:
    textColor: "{colors.amber}"
    rounded: "{rounded.pill}"
    padding: "3px 14px"
  toast:
    backgroundColor: "{colors.love-pink}"
    textColor: "{colors.night}"
    rounded: "{rounded.key}"
    padding: "10px 20px"
---

# Design System: וורדל

## Overview

**Creative North Star: "Neon Love Letter"**

A game made for one person, lit like a sign in a dark room. A deep violet night holds a framed board, and three neon colours do the talking. Pink is the affectionate voice: the title, the invitation to play again, and the heart that fills the screen as a surprise.

The letter has to be legible. Clarity and focus come first: a tile's state reads at a glance on a phone, and glow reinforces that state without replacing it. Everything around the board stays quiet, centred and single-column.

This system rejects a NYT Wordle clone (white page, flat grey, green and yellow squares), childish cartoon styling (mascots, bubble lettering) and a corporate app (neutral greys, flat business cards).

**Key Characteristics:**

- Dark violet ground with mint, amber and pink light
- Tile states differ by shape as well as colour: solid, hollow, flat slate
- Heavy Hebrew type, right to left
- One phone-width column: header, board, keyboard
- Bouncy feedback on play, calm everywhere else

## Colors

Three neon lights on layers of violet-black.

### Primary

- **Love Pink**: the title's glow, the primary button, the toast, form errors, the losses bar and the heart.

### Secondary

- **Signal Mint**: the right letter in the right place, remaining lives, win-distribution bars and links in sheets. **Mint Ink** is the text on it, and **Mint Ledge** the edge under a mint key.

### Tertiary

- **Lamp Amber**: the letter is elsewhere in the word, and the Hard word badge.

### Neutral

- **Night** and **Violet Haze**: the page, with the haze as a soft light falling from the top.
- **Panel**: the board and sheets.
- **Tile Well**, **Tile Rim**, **Key** and **Key Ledge**: empty tiles, inputs, stat tiles and the keyboard.
- **Frame Violet**: hairlines around the board, sheets and secondary buttons. **Typing Violet**: a typed, unscored tile.
- **Absent Fill** and **Absent Ink**: a ruled-out tile, a flat slate block. **Absent Key** and **Absent Key Ink**: a ruled-out key, darker than the rest.
- **Text**: a lavender-tinted white. **White** is used only for the title; the toast takes Night text on pink.

### Named Rules

**The Shape Before Colour Rule.** Correct is lit solid, present is a hollow outline, absent is flat: no outline, glow or key ledge. Any new state needs its own shape.

**The One Meaning Rule.** Mint and amber report the game's state. Do not spend them on decoration.

## Typography

**Font:** Rubik (with sans-serif), self-hosted, weights 400, 600 and 800. Each weight declares its subsets by `unicode-range`, so the browser downloads Hebrew and Latin (digits and punctuation) as needed.

**Character:** one rounded, sturdy family. Hierarchy comes from weight and size alone. Close and Backspace are drawn icons, not font glyphs.

### Hierarchy

Six steps, set as `--text-*` custom properties in rem so the browser's text size applies.

- **Display** (800, fixed 30px, 0.02em): the game's name, white with a pink glow. The header has no room for it to grow.
- **Headline** (800, `--text-2xl`, 1.875rem): sheet headings.
- **Tile** (800, 60% of the tile): board letters.
- **Title and Key** (800 and 600, `--text-xl`, 1.375rem): the primary button, letter keys, the word input, stat values.
- **Lead** (400, `--text-lg`, 1.125rem): sheet subtitles, Meanings (1.5 line height), secondary buttons, the toast.
- **Body** (400, `--text-md`, 1rem): rules, examples, credits, links and errors. Sheet text uses 1.45 line height.
- **Small** (`--text-sm`, 0.875rem): the Hard word badge and the link field.
- **Label** (`--text-xs`, 0.8125rem): stat captions, the Meaning credit, the report link, Enter and Backspace.

Headings wrap balanced, sheet copy wraps `pretty`, and stats use tabular numerals.

## Layout

A single centred column filling at least the dynamic viewport height. The header has lives and the title on one row and a row of labelled actions under them. The board follows with 20px above and below, and the keyboard is pushed to the bottom.

Tiles scale with the screen (14.5vw, capped at 62px, and smaller on short screens so the keyboard stays in view) on a 7px gap. The keyboard and sheets cap at 460px. Every letter key is the same width: a row is 9.5 units, with Enter and Backspace taking 1.5. There are no width breakpoints. On a phone held sideways (landscape, under 500px tall) the header is one row and the board stands beside the keyboard.

The page is right to left; keyboard rows are set left to right so their key order is fixed. Use logical properties such as `inset-inline-start`.

## Elevation & Depth

Depth is tonal layering plus light. Surfaces separate by violet step and a hairline frame, and glow (a zero-offset coloured shadow) says something is lit. Only keys have a physical drop.

### Shadow Vocabulary

- **Board frame** (`0 0 0 1.5px #4d3fb8, 0 0 40px #5a3fd855 inset, 0 0 50px #5a3fd833`): the board.
- **Sheet lift** (`0 0 0 1.5px #4d3fb8, 0 -10px 50px #5a3fd855`): bottom sheets over a dimmed backdrop (`#05041599`).
- **Correct glow** (`0 0 22px #2dffb299`): solved tiles.
- **Present glow** (`0 0 16px #ffc53166, inset 0 0 14px #ffc53155`): hollow amber tiles.
- **Typing glow** (`0 0 14px #8f7dff88`): filled, unscored tiles.
- **Pink glow** (`0 0 22px #ff4fa3`): the primary button; the toast uses 30px.
- **Key ledge** (`0 3px 0 #0b0924`): keys, shrinking to 1px when pressed with a 2px drop.

### Named Rules

**The Light Means Something Rule.** Glow marks game state, the frame of play, the title or the next action. Absent letters never glow.

## Shapes

Soft rounded rectangles, with radius growing with size: tiles 12px, keys 14px, buttons and inputs 16px, the board 22px, sheet top corners 26px. The Hard word badge is a full pill. Lives are narrow upright bars with 4px corners. Outlines are 2px on tiles and inputs, 1.5px on frames.

## Components

Clear first: each control shows what it is and what state it is in.

### Buttons

- **Primary:** full width, solid Love Pink with Night text, 800 at `--text-xl`, 16px radius, pink glow. Disabled: half opacity, no glow. One per sheet.
- **Secondary:** transparent with a 1.5px Frame Violet ring.
- **Link and icon:** underlined text, or a header action: a line icon (22px, 2.4 stroke) over a Label-size name, at least 44px tall; the close button is 44px square.
- **States:** no hover styles. Keyboard focus is a 2px Text outline, offset 3px.

### Board tiles

Empty: Tile Well with a Tile Rim border. Filled: Typing Violet border and glow. Scored tiles follow the Shape Before Colour Rule. Reveal pops tiles one after another from the right, 280ms apart over 500ms; a win bounces and a rejected short word shakes the row.

### Keyboard

56px tall keys that press down into their ledge. Correct and present keys repeat the tile treatment; ruled-out keys go dark and flat.

### Sheets

Native modal `<dialog>` bottom sheets on Panel with rounded top corners, a close button at the inline start, centred content and a 12px gap. They slide up in 350ms once, scroll if taller than the screen, and close on Esc, the back gesture or a backdrop tap.

### Inputs

Tile Well with a 2px Tile Rim border, centred `--text-xl` text, 16px radius. Errors are a line of pink text below.

### Stats

Four equal stat tiles, then horizontal distribution bars: mint for wins, pink for losses.

### The heart

A screen-filling pink ♥ with layered glow that scales in and fades over one second, ignoring taps.

Under reduced motion, reveals become a 150ms fade, shake, bounce and sheet slide stop, and the heart only fades.

## Do's and Don'ts

### Do:

- **Do** give every state a shape difference as well as a colour.
- **Do** keep the keyboard and primary action within reach at the bottom of a phone screen.
- **Do** provide a reduced-motion form for every new animation.
- **Do** keep letters on ruled-out tiles and keys at 4.5:1 or better.

### Don't:

- **Don't** drift into a NYT Wordle clone: white page, flat grey, green and yellow squares.
- **Don't** use childish cartoon styling: mascots, bubble lettering.
- **Don't** flatten it into a corporate app: neutral greys and business cards.
- **Don't** let glow or motion compete with reading the board.
