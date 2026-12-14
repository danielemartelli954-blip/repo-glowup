#!/usr/bin/env node
// Draws README graphics as self-contained SVG. No dependencies, no network.
// Usage: node glow.js <glow.json> [--out assets]
const fs = require("fs"), path = require("path");
const THEMES = {
  aurora: { bg: "#0b1020", card: "#131a33", ink: "#eef2ff", mute: "#9aa6c8", a: "#7c5cff", b: "#22d3ee", line: "#27314f" },
  ember:  { bg: "#17100d", card: "#221813", ink: "#fff4ec", mute: "#c1a89a", a: "#ff6b35", b: "#ffd166", line: "#3b2a21" },
  paper:  { bg: "#fbfaf7", card: "#ffffff", ink: "#1d1b18", mute: "#6d675e", a: "#1f6feb", b: "#0f9d72", line: "#e3ded3" }
};
const SANS = "Segoe UI,Helvetica,Arial,sans-serif", MONO = "Consolas,Menlo,DejaVu Sans Mono,monospace";
const esc = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Deliberately generous glyph widths, so text that passes here fits on any of the fallback fonts.
const width = (s, size, mono) => mono ? s.length * size * 0.61 : [...s].reduce((w, c) => w + size * (/[il.,:;'|! ]/.test(c) ? 0.34 : /[mwMW@]/.test(c) ? 0.92 : /[A-Z0-9]/.test(c) ? 0.68 : c.charCodeAt(0) > 0x2e7f ? 1.05 : 0.57), 0);
function fit(s, size, min, max, field, mono) {
  for (let z = size; z >= min; z--) if (width(s, z, mono) <= max) return z;
  throw new Error(`${field} is too long: "${s}". Shorten it.`);
}
function wrap(s, size, max, lines, field) {
  const out = [""];
  for (const word of s.split(/\s+/)) {
    if (width(word, size) > max) throw new Error(`${field} has a word too long to fit: "${word}"`);
    const next = out[out.length - 1] ? out[out.length - 1] + " " + word : word;
    if (width(next, size) <= max) out[out.length - 1] = next; else out.push(word);
  }
  if (out.length > lines) throw new Error(`${field} is too long: keep it to about ${lines} short lines.`);
  return out;
}
const need = (v, field) => { if (typeof v !== "string" || !v.trim()) throw new Error(`${field} is required`); return v.trim(); };
const list = (v, field, min, max) => { if (!Array.isArray(v) || v.length < min || v.length > max) throw new Error(`${field} needs ${min} to ${max} items`); return v; };
const text = (x, y, s, size, fill, extra = "", font = SANS) => `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`;
const MID = 'text-anchor="middle"', BOLD = 'font-weight="700"';
function svg(c, h, label, body, css = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="${h}" viewBox="0 0 900 ${h}" role="img" aria-label="${esc(label)}">
<style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient>
<clipPath id="f"><rect width="900" height="${h}" rx="20"/></clipPath></defs>
<g clip-path="url(#f)"><rect width="900" height="${h}" fill="${c.bg}"/>${body}</g></svg>\n`;
}
const DRAW = {
  hero(d, c) {
    const title = need(d.title, "hero.title"), tag = need(d.tagline, "hero.tagline"), chips = d.chips === undefined ? [] : list(d.chips, "hero.chips", 0, 4).map((x, i) => need(x, `hero.chips[${i}]`));
    const sizes = chips.map(s => width(s, 15) + 30), total = sizes.reduce((a, b) => a + b, 0) + 12 * Math.max(0, chips.length - 1);
    if (total > 840) throw new Error("hero.chips are too long together. Shorten or remove one.");
    let x = 450 - total / 2;
    const row = chips.map((s, i) => { const w = sizes[i], g = `<rect x="${x}" y="206" width="${w}" height="32" rx="16" fill="${c.card}" stroke="${c.line}"/>` + text(x + w / 2, 227, s, 15, c.ink, MID); x += w + 12; return g; }).join("");
    const css = `.o{animation:drift 9s ease-in-out infinite alternate}.p{animation:drift 12s ease-in-out infinite alternate-reverse}@keyframes drift{from{transform:translateX(-60px)}to{transform:translateX(60px)}}`;
    const body = `<defs><radialGradient id="ra"><stop offset="0" stop-color="${c.a}" stop-opacity=".45"/><stop offset="1" stop-color="${c.a}" stop-opacity="0"/></radialGradient><radialGradient id="rb"><stop offset="0" stop-color="${c.b}" stop-opacity=".38"/><stop offset="1" stop-color="${c.b}" stop-opacity="0"/></radialGradient></defs>
<circle class="o" cx="200" cy="40" r="260" fill="url(#ra)"/><circle class="p" cx="710" cy="260" r="270" fill="url(#rb)"/>` +
      text(450, 118, title, fit(title, 64, 34, 830, "hero.title"), c.ink, `${MID} ${BOLD}`) + `<rect x="390" y="138" width="120" height="5" rx="2.5" fill="url(#g)"/>` +
      text(450, 180, tag, fit(tag, 23, 16, 840, "hero.tagline"), c.mute, MID) + row;
    return svg(c, chips.length ? 270 : 220, `${title}. ${tag}`, body, css);
  },
  terminal(d, c) {
    const lines = list(d.lines, "terminal.lines", 1, 9).map((l, i) => { const s = need(l, `terminal.lines[${i}]`); return { s, z: fit(s, 17, 13, 820, `terminal.lines[${i}]`, true) }; });
    const cycle = lines.length * 0.9 + 5, h = 84 + lines.length * 30;
    const css = lines.map((_, i) => { const at = (100 * (0.4 + i * 0.9) / cycle).toFixed(2); return `.l${i}{animation:k${i} ${cycle}s linear infinite}@keyframes k${i}{0%,${at}%{opacity:0}${(+at + 1).toFixed(2)}%,96%{opacity:1}100%{opacity:0}}`; }).join("");
    const dots = ["#ff5f57", "#febc2e", "#28c840"].map((f, i) => `<circle cx="${30 + i * 22}" cy="26" r="6.5" fill="${f}"/>`).join("");
    const body = `<rect y="50" width="900" height="${h - 50}" fill="${c.card}"/>${dots}` + (d.title ? text(450, 31, d.title, fit(d.title, 14, 11, 600, "terminal.title"), c.mute, MID) : "") +
      lines.map((l, i) => `<g class="l${i}">${text(36, 90 + i * 30, l.s, l.z, /^[$>\/]/.test(l.s) ? c.b : c.ink, 'xml:space="preserve"', MONO)}</g>`).join("");
    return svg(c, h, `Terminal: ${lines.map(l => l.s).join(". ")}`, body, css);
  },
  steps(d, c) {
    const items = list(d, "steps", 2, 5), gap = 16, w = (900 - 36 - gap * (items.length - 1)) / items.length;
    const body = items.map((it, i) => {
      const x = 18 + i * (w + gap), mid = x + w / 2, t = need(it.title, `steps[${i}].title`);
      const sub = wrap(need(it.text, `steps[${i}].text`), 13, w - 20, 3, `steps[${i}].text`);
      return `<g class="s" style="animation-delay:${i * 0.15}s"><rect x="${x}" y="18" width="${w}" height="174" rx="14" fill="${c.card}" stroke="${c.line}"/><circle cx="${mid}" cy="56" r="19" fill="url(#g)"/>` +
        text(mid, 63, String(i + 1), 19, c.bg, `${MID} ${BOLD}`) + text(mid, 108, t, fit(t, 17, 12, w - 16, `steps[${i}].title`), c.ink, `${MID} ${BOLD}`) +
        sub.map((s, j) => text(mid, 137 + j * 18, s, 13, c.mute, MID)).join("") + `</g>`;
    }).join("");
    return svg(c, 210, items.map((it, i) => `${i + 1}. ${it.title}: ${it.text}`).join(" "), body, `.s{animation:up .6s ease-out both}@keyframes up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}`);
  },
  chart(d, c) {
    const title = need(d.title, "chart.title"), bars = list(d.bars, "chart.bars", 1, 8);
    for (const [i, b] of bars.entries()) if (typeof b.value !== "number" || !(b.value >= 0) || !isFinite(b.value)) throw new Error(`chart.bars[${i}].value must be a number, 0 or more`);
    const top = Math.max(...bars.map(b => b.value)) || 1, h = 92 + bars.length * 42 + (d.source ? 24 : 0);
    const rows = bars.map((b, i) => { const y = 74 + i * 42, label = need(b.label, `chart.bars[${i}].label`), shown = `${b.value}${d.unit || ""}`, len = Math.max(2, 500 * b.value / top);
      return text(36, y + 18, label, fit(label, 17, 11, 190, `chart.bars[${i}].label`), c.ink) + `<rect x="240" y="${y}" width="500" height="26" rx="7" fill="${c.line}"/><rect class="b" style="animation-delay:${i * 0.12}s" x="240" y="${y}" width="${len}" height="26" rx="7" fill="url(#g)"/>` +
        text(756, y + 19, shown, fit(shown, 17, 11, 130, `chart.bars[${i}].value`), c.ink, BOLD); }).join("");
    const body = text(36, 46, title, fit(title, 24, 15, 830, "chart.title"), c.ink, BOLD) + rows + (d.source ? text(36, h - 18, `Source: ${d.source}`, fit(`Source: ${d.source}`, 13, 10, 830, "chart.source"), c.mute) : "");
    return svg(c, h, `${title}. ${bars.map(b => `${b.label}: ${b.value}${d.unit || ""}`).join(", ")}`, body, `.b{transform-origin:240px 0;animation:grow 1s ease-out both}@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}`);
  }
};
function render(spec) {
  const name = spec.theme || "aurora";
  if (!Object.hasOwn(THEMES, name)) throw new Error(`Unknown theme "${name}". Use: ${Object.keys(THEMES).join(", ")}`);
  const out = {};
  for (const key of Object.keys(DRAW)) if (spec[key] !== undefined) out[`glow-${key}.svg`] = DRAW[key](spec[key], THEMES[name]);
  if (!Object.keys(out).length) throw new Error("Nothing to draw: add hero, terminal, steps or chart.");
  return out;
}
module.exports = { render, THEMES };
if (require.main === module) {
  try {
    const [file] = process.argv.slice(2), o = process.argv.indexOf("--out"), dir = o > -1 ? process.argv[o + 1] : "assets";
    if (!file || file.startsWith("--") || !dir) throw new Error("Usage: node glow.js <glow.json> [--out assets]");
    const files = render(JSON.parse(fs.readFileSync(file, "utf8")));
    fs.mkdirSync(dir, { recursive: true });
    for (const [n, s] of Object.entries(files)) { fs.writeFileSync(path.join(dir, n), s); console.log("wrote " + path.join(dir, n).replace(/\\/g, "/")); }
  } catch (e) { console.error(e.message); process.exit(1); }
}
