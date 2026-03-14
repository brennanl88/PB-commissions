# PBP Intro & Outro - Remotion Project

Animated intro and outro videos for Peanut Butter Painting.

## Setup

```bash
cd remotion
npm install
```

## Required Assets

Place these image files in the `public/` folder:

| File | Description |
|------|-------------|
| `mascot-full.png` | Full mascot with PB jar (used in intro) |
| `mascot.png` | Mascot without PB jar (used in outro) |
| `logo-badge.png` | "Peanut Butter Painting" text badge only |
| `logo-horizontal.png` | Full horizontal logo (mascot + text) |

All images should have transparent backgrounds (PNG).

## Preview

```bash
npm run studio
```

## Render

```bash
npm run render-intro    # Renders intro to out/intro.mp4
npm run render-outro    # Renders outro to out/outro.mp4
npm run render-all      # Renders both
```

## Compositions

- **PBPIntro** (9s @ 30fps, 1920x1080) - Energetic intro with mascot bounce-in, paint splats, and logo reveal
- **PBPOutro** (8s @ 30fps, 1920x1080) - Outro with logo drop, mascot slide-in, CTA, and fade-out

## Brand Colors

- Peanut Butter: `#C8943E`
- Dark Chocolate: `#4A2810` / `#3D2212`
- Blue: `#2B7DB9`
- Orange: `#E89420`
- Cream: `#FFF8EC`
