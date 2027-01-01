// Eigen tekeningen: elk vakje is 1x1, op schaal T getekend en bewaard
import { Kind as K } from './motor/engine/constants.js';
const rond = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const blok = (c, x, y, w, h, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const pad = (c, p, f) => { c.fillStyle = f; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
const lijn = (c, p, f, b = .06) => { c.strokeStyle = f; c.lineWidth = b; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const glans = (c, x, y, r, a, b) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const SCHICHT = [[.56, .2], [.32, .54], [.48, .54], [.42, .82], [.69, .44], [.52, .44]];
const aarde = c => { blok(c, 0, 0, 1, 1, '#1f5b43'); lijn(c, [[0, .25], [.3, .25], [.45, .4], [.45, 1]], '#2f7d5b', .05); lijn(c, [[1, .65], [.75, .65], [.65, .55], [.65, 0]], '#2f7d5b', .05); rond(c, .2, .72, .07, '#c9a24a'); rond(c, .2, .72, .03, '#1f5b43'); rond(c, .85, .25, .07, '#c9a24a'); rond(c, .85, .25, .03, '#1f5b43'); };
const kast = c => { blok(c, 0, 0, 1, 1, '#4a5468'); blok(c, .04, .04, .92, .92, '#5d6a82', .05); for (const [x, y] of [[.16, .16], [.84, .16], [.16, .84], [.84, .84]]) rond(c, x, y, .05, '#39414f'); };
const chip = (c, d) => { // d: los, l, r, b, o = welk stuk van een grote chip
  for (let i = 0; i < 4; i++) { const p = .14 + i * .2; if (d != 'l' && d != 'r') { blok(c, p, .02, .1, .96, '#b9c0cc'); } else { blok(c, p, .02, .1, .96, '#b9c0cc'); } }
  const x = d == 'r' ? 0 : .08, r = d == 'l' ? 1 : .92, y = d == 'o' ? 0 : .13, b = d == 'b' ? 1 : .87;
  blok(c, x, y, r - x, b - y, '#23262e', .05); if (d == 'los' || d == 'l' || d == 'b') rond(c, .24, .3, .06, '#565c6b'); lijn(c, [[.35, .55], [.7, .55]], '#4b5160', .05);
};
const bom = (c, f, d) => { blok(c, .36, .06, .28, .14, '#c8ccd6', .04); blok(c, .18, .16, .64, .76, f, .1); blok(c, .18, .7, .64, .22, d, .1); blok(c, .18, .66, .64, .12, d); pad(c, SCHICHT.map(([x, y]) => [x * .7 + .15, y * .62 + .14]), '#fff'); };
const pijl = (c, h) => { c.save(); c.translate(.5, .5); c.rotate(h * Math.PI / 2); pad(c, [[.3, 0], [0, -.24], [0, -.09], [-.28, -.09], [-.28, .09], [0, .09], [0, .24]], '#ffe27a'); c.restore(); };
const buis = (c, f, hs) => { blok(c, 0, 0, 1, 1, '#2b3040'); blok(c, .07, .07, .86, .86, f, .16); blok(c, .17, .17, .66, .66, '#1a1e2a', .1); if (hs.length == 1) pijl(c, hs[0]); else for (const h of hs) { c.save(); c.translate(.5, .5); c.rotate(h * Math.PI / 2); pad(c, [[.3, 0], [.1, -.16], [.1, .16]], '#ffe27a'); c.restore(); } };
const weerstand = (c, staand, kl) => { kast(c); c.save(); if (staand) { c.translate(1, 0); c.rotate(Math.PI / 2); } for (const y of [.32, .68]) { lijn(c, [[.08, y], [.92, y]], '#c8ccd6', .04); blok(c, .25, y - .1, .5, .2, '#d9bd8b', .08); kl.forEach((f, i) => blok(c, .33 + i * .12, y - .1, .06, .2, f)); } c.restore(); };
const lamp = (c, f) => { kast(c); rond(c, .5, .5, .24, '#2b3040'); rond(c, .5, .5, .18, glans(c, .5, .5, .18, '#fff', f)); };

const P = {
  [K.Zonk]: c => { rond(c, .5, .5, .46, glans(c, .5, .5, .46, '#f3f5f9', '#6f7788')); rond(c, .34, .3, .07, '#ffffffcc'); },
  [K.Base]: aarde,
  [K.Infotron]: c => { rond(c, .5, .5, .44, '#8a5a00'); rond(c, .5, .5, .4, glans(c, .5, .5, .42, '#fff3a8', '#ffb90f')); pad(c, SCHICHT, '#7a3c00'); },
  [K.Ram]: c => chip(c, 'los'), 26: c => chip(c, 'l'), 27: c => chip(c, 'r'), 38: c => chip(c, 'b'), 39: c => chip(c, 'o'),
  [K.Hardware]: kast,
  [K.Exit]: c => { blok(c, .02, .02, .96, .96, '#e9ecf2', .14); rond(c, .5, .5, .37, '#c3c9d6'); rond(c, .5, .5, .31, '#dde1ea'); rond(c, .37, .5, .065, '#222'); rond(c, .63, .5, .065, '#222'); blok(c, .46, .15, .08, .08, '#8b93a5'); blok(c, .46, .77, .08, .08, '#8b93a5'); },
  [K.Orange]: c => bom(c, '#ff8a1f', '#a34a00'), [K.Yellow]: c => bom(c, '#ffd91f', '#a07c00'), [K.Red]: c => bom(c, '#f0433a', '#8c130d'),
  [K.RedLit]: c => { rond(c, .5, .52, .5, '#ff704088'); bom(c, '#ff6a5a', '#8c130d'); rond(c, .5, .06, .09, '#fff3a8'); },
  [K.Terminal]: c => { blok(c, .03, .05, .94, .78, '#c8ccd6', .08); blok(c, .12, .14, .76, .54, '#08301c', .04); lijn(c, [[.2, .26], [.5, .26]], '#45e08a', .05); lijn(c, [[.2, .4], [.66, .4]], '#45e08a', .05); lijn(c, [[.2, .54], [.36, .54]], '#45e08a', .05); blok(c, .25, .85, .5, .12, '#8b93a5', .04); rond(c, .84, .76, .04, '#f0433a'); },
  [K.Electron]: c => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; pad(c, [[.5 + .48 * Math.cos(a), .5 + .48 * Math.sin(a)], [.5 + .25 * Math.cos(a + .4), .5 + .25 * Math.sin(a + .4)], [.5 + .25 * Math.cos(a - .4), .5 + .25 * Math.sin(a - .4)]], '#54c8ff'); } rond(c, .5, .5, .29, glans(c, .5, .5, .29, '#fff', '#2a7bff')); rond(c, .41, .47, .045, '#0b1d4d'); rond(c, .59, .47, .045, '#0b1d4d'); lijn(c, [[.4, .62], [.5, .58], [.6, .62]], '#0b1d4d', .04); },
  [K.Bug]: c => { aarde(c); lijn(c, [[.1, .9], [.35, .6], [.45, .52]], '#d8452f', .1); lijn(c, [[.9, .1], [.65, .4], [.57, .48]], '#2f6fd8', .1); },
  vonk: c => { aarde(c); lijn(c, [[.1, .9], [.35, .6]], '#d8452f', .1); lijn(c, [[.9, .1], [.65, .4]], '#2f6fd8', .1); for (let i = 0; i < 8; i++) { const a = i * .785 + .3; lijn(c, [[.5, .5], [.5 + .42 * Math.cos(a), .5 + .42 * Math.sin(a)]], i % 2 ? '#fff' : '#ffe63d', .07); } rond(c, .5, .5, .16, '#fff'); },
  [K.Explosion]: c => { pad(c, [...Array(20)].map((_, i) => { const r = i % 2 ? .32 : .56, a = i * Math.PI / 10; return [.5 + r * Math.cos(a), .5 + r * Math.sin(a)]; }), '#ff7a1a'); rond(c, .5, .5, .28, '#ffd94a'); rond(c, .5, .5, .14, '#fff'); },
  28: c => { kast(c); rond(c, .5, .5, .3, '#39414f'); rond(c, .5, .5, .1, '#7d8aa3'); for (let i = 0; i < 4; i++) lijn(c, [[.5, .5], [.5 + .24 * Math.cos(i * 1.57 + .5), .5 + .24 * Math.sin(i * 1.57 + .5)]], '#7d8aa3', .08); },
  29: c => lamp(c, '#25c26a'), 30: c => lamp(c, '#3b7bff'), 31: c => lamp(c, '#ff4438'),
  32: c => { blok(c, 0, 0, 1, 1, '#22252d'); c.save(); c.beginPath(); c.rect(0, 0, 1, 1); c.clip(); for (let i = -1; i < 2; i++) pad(c, [[i * .66, 1], [i * .66 + .33, 1], [i * .66 + 1.33, 0], [i * .66 + 1, 0]], '#f2c11d'); c.restore(); },
  33: c => weerstand(c, 0, ['#7a3c00', '#d8452f', '#c9a24a']), 35: c => weerstand(c, 0, ['#d8452f', '#222', '#c9a24a']), 36: c => weerstand(c, 1, ['#2f6fd8', '#222', '#c9a24a']), 37: c => weerstand(c, 0, ['#f2c11d', '#8b2fd8', '#f2c11d']),
  34: c => { kast(c); blok(c, .28, .12, .44, .7, '#2f5fd8', .12); blok(c, .58, .12, .08, .7, '#cfe0ff'); lijn(c, [[.4, .82], [.4, .95]], '#c8ccd6', .05); lijn(c, [[.6, .82], [.6, .95]], '#c8ccd6', .05); },
};
// poorten: 0 rechts, 1 omlaag, 2 links, 3 omhoog
[[9, [0]], [10, [1]], [11, [2]], [12, [3]], [21, [1, 3]], [22, [0, 2]], [23, [0, 1, 2, 3]]].forEach(([k, h]) => P[k] = c => buis(c, '#7f8cff', h));
[13, 14, 15, 16].forEach((k, i) => P[k] = c => buis(c, '#e07bff', [i]));

// de stekker: kijkt naar links of rechts; snoer erachter
export function stekker(c, dir, t, actie) {
  const loop = actie ? Math.sin(t * 1.1) * .05 : 0;
  c.save(); c.translate(.5, .5); if (dir == 1) c.scale(-1, 1);
  lijn(c, [[-.3, .12], [-.43, .2 + loop], [-.46, .36 - loop]], '#39414f', .09);
  lijn(c, [[-.13, .3], [-.13, .44 + loop]], '#39414f', .1); lijn(c, [[.1, .3], [.1, .44 - loop]], '#39414f', .1);
  blok(c, .28, -.19, .2, .09, '#d9dee8', .03); blok(c, .28, .06, .2, .09, '#d9dee8', .03);
  blok(c, -.34, -.34, .64, .68, '#e2392f', .17); blok(c, -.28, -.3, .5, .14, '#ff7b70', .07);
  rond(c, -.02, -.07, .11, '#fff'); rond(c, .18, -.07, .1, '#fff'); const oy = dir == 0 ? -.05 : dir == 2 ? .04 : 0;
  rond(c, .01, -.07 + oy, .05, '#222'); rond(c, .2, -.07 + oy, .05, '#222'); lijn(c, [[-.04, .13], [.08, .19], [.2, .13]], '#5b0f0a', .05);
  c.restore();
}
export function tang(c, hoek, t) { // hoek in achtsten, 0 = omhoog
  const o = .12 + .16 * Math.abs(Math.sin(t * .18)); c.save(); c.translate(.5, .5); c.rotate(-hoek * Math.PI / 4);
  for (const s of [-1, 1]) { c.save(); c.scale(s, 1); lijn(c, [[.02, .02], [.17, .22], [.14, .42]], '#e2392f', .13); pad(c, [[-.05, .06], [.05 + o, -.3], [o - .02, -.47], [-.02, -.1]], '#cfd6e2'); c.restore(); } rond(c, 0, 0, .09, '#5d6a82'); c.restore();
}
let T = 0, bak = {};
export function beeld(code, t) {
  if (t != T) { T = t; bak = {}; }
  if (bak[code] !== undefined) return bak[code];
  if (!P[code]) return bak[code] = null;
  const v = document.createElement('canvas'); v.width = v.height = t; const c = v.getContext('2d'); c.scale(t, t); P[code](c); return bak[code] = v;
}
