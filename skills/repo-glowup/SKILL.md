---
name: repo-glowup
description: Use when the user wants a README, repository or project page to look better, or asks for a banner, header, hero image, animated terminal, steps diagram or benchmark chart for GitHub.
---

# Repo glowup

Draw README graphics with the bundled script. Do not hand-write SVG: the script checks that text fits and escapes it.

## 1. Read the project
README, package manifest, entry points. Every word in a graphic is a fact you can point to in the project. A chart needs numbers that exist in the project or that the user gave: no numbers, no chart. Terminal output is copied from a command you ran in this session, or from output already written in the project. With neither, the terminal shows the command lines only: output worked out from the source code is invented output.

## 2. Write `glow.json`
All four blocks are optional; use the ones the project has facts for.
```json
{
  "theme": "aurora",
  "hero": { "title": "name", "tagline": "what it does, under 60 characters", "chips": ["up to 4"] },
  "terminal": { "title": "optional", "lines": ["$ real command", "real output"] },
  "steps": [ { "title": "one word", "text": "a short line" } ],
  "chart": { "title": "what is measured", "unit": " ms", "source": "where the numbers come from", "bars": [ { "label": "a", "value": 12 } ] }
}
```
Themes: `aurora` (dark blue), `ember` (dark warm), `paper` (light). Limits: 9 terminal lines, 2 to 5 steps, 8 bars.

## 3. Draw
```
node "<this skill's folder>/scripts/glow.js" glow.json --out assets
```
If it refuses a text, shorten that text and run again.

## 4. Place
Add to the README, hero first, each with alt text that says what the picture says:
```html
<p align="center"><img src="assets/glow-hero.svg" alt="name: what it does" width="100%"></p>
```
Keep the existing content: install steps and commands stay as text, so people can copy them. If you can view images, look at each SVG before finishing. Leave `glow.json` in the repository so the graphics can be redrawn. Committing and pushing are the user's call.
