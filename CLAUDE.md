# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Mobile-first educational game for children to learn to write letters (A–Z) and digits (0–9) by tracing them in the correct stroke order with their finger. Completing a character unlocks a simple mini-game reward.

## Tech stack

Single-file HTML5 application (no build step, no bundler) using:
- **Canvas API** — character rendering, stroke guide, and finger-tracing detection
- **Touch + Pointer Events** — unified input for mobile and desktop preview
- **Web Animations / CSS** — transitions between screens and mini-game effects

The file `index.html` is the entire app. Open directly in a browser or serve with any static server for preview:

```bash
npx serve .          # serve on localhost:3000
python3 -m http.server 8080
```

## Architecture

### Screens (rendered into `#app`)
1. **Menu** — character picker grid (letters then digits)
2. **Trace** — active tracing screen
3. **Result** — success animation + "play mini-game" button
4. **Mini-game** — reward game (currently: bubble pop)

### Core modules (vanilla JS, all in `index.html`)

| Name | Role |
|---|---|
| `CHARACTERS` | Data: stroke paths for every letter/digit as arrays of `{type, points}` |
| `TraceEngine` | Validates finger path against expected stroke order using segment proximity |
| `Renderer` | Draws guide glyphs, progress, and real-time ink on the canvas |
| `MiniGame` | Self-contained bubble-pop game running on a second canvas |
| `ScreenManager` | Shows/hides screens, handles transitions |

### Stroke definition format

Each character has an ordered array of strokes. A stroke is:
```js
{ type: "line" | "arc" | "curve", points: [[x,y], ...] }
```
Coordinates are normalised to a 100×100 grid; `Renderer` scales to actual canvas size.

### Tracing validation logic

- User's drawn path is split into segments matching the number of defined strokes
- Each segment is tested for proximity to the expected stroke path (threshold in pixels)
- Order matters: stroke N must be completed before stroke N+1 is unlocked

## Key constraints

- **No external dependencies** — must work offline on a tablet
- **Touch-first** — all interactions designed for fat fingers, minimum tap target 60px
- **French UI** — all labels, instructions, and feedback text in French
