<p align="center"><img src="assets/glow-hero.svg" alt="repo-glowup: animated README graphics from your project facts" width="100%"></p>

A Claude Code skill that turns a plain README into one with an animated banner, a terminal, a steps diagram and charts. Everything in this page was drawn by it.

<p align="center"><img src="assets/glow-terminal.svg" alt="Terminal: node glow.js glow.json --out assets writes glow-hero.svg, glow-terminal.svg and glow-steps.svg" width="100%"></p>

## Install

Type these inside Claude Code:

    /plugin marketplace add danielemartelli954-blip/repo-glowup
    /plugin install repo-glowup@repo-glowup

Then, in your project:

> Make my README look great.

Needs Node.js.

## How it works

<p align="center"><img src="assets/glow-steps.svg" alt="Read the project, describe it in one JSON file, draw the SVG files, refuse text that does not fit" width="100%"></p>

## Why not let the model draw SVG by hand?

The script does the parts that are easy to get wrong:

- **Text that cannot fit is refused**, so nothing spills out of a box.
- **Text stays text.** Markup in a project name is escaped.
- **No external requests.** The files live in your repository: no badge service, no image host.
- **Motion is optional.** Animations stop for readers who ask for reduced motion.
- **Redraw any time** from `glow.json`.

The skill also tells Claude to use only facts from your project: no numbers means no chart, and no command output it did not see.

## Real example

A tiny word-counting script with a three-line README, after one request to Claude Sonnet 5.5. Nothing below was edited by hand.

<p align="center"><img src="examples/wordfreq/glow-hero.svg" alt="wordfreq: count the most common words in a text file" width="100%"></p>
<p align="center"><img src="examples/wordfreq/glow-steps.svg" alt="Read, count, rank, print" width="100%"></p>

The first try invented the command's output. The skill was fixed and the second run, shown here, shows the command only.

## Themes

`aurora` (above), `ember` and `paper`:

<p align="center"><img src="examples/ember/glow-hero.svg" alt="ember theme banner" width="100%"></p>
<p align="center"><img src="examples/paper/glow-hero.svg" alt="paper theme banner" width="100%"></p>

## Use it without Claude

    node skills/repo-glowup/scripts/glow.js examples/repo-glowup.json --out assets

## Limits

- Early version (0.1). Tried end to end on one small sample project, on Windows.
- Four layouts and three themes. It does not draw logos or illustrations.
- Text width is estimated, on the generous side. Unusual fonts or scripts may look different, so look at the result.
- You approve the command that draws the files, as with any command Claude runs.

## Contributing

New themes and layouts are welcome. Run `node --test` first. MIT license.
