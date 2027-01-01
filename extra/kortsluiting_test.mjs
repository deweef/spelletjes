// Is elk eigen level van Kortsluiting haalbaar? node extra/kortsluiting_test.mjs [level|alle] [breedte] [seconden]
// Zoekt (beam search) op de echte spelmotor een route naar het stopcontact en speelt die na in een verse motor.
// Uitvoer: route als cijfers (0 op, 1 links, 2 neer, 3 rechts, 4 wachten, 5 rode bom neerleggen).
import { Engine } from '../kortsluiting/motor/engine/engine.js';
import { Status, input, Kind as K, WIDTH as W, Action } from '../kortsluiting/motor/engine/constants.js';
import { eigen } from '../kortsluiting/oefen.js';
const D = [-W, -1, W, 1], e = await Engine.load();
// Eén zet: een toets vasthouden tot Stekkertje weer stilstaat (of de bom ligt)
export function zet(e, r) { const t0 = e.tick, n = r == 5 ? 70 : 8; if (r == 5) e.step(0); for (let i = 0; i < n; i++) { e.step(r == 4 ? input(null, false) : r == 5 ? input(null, true) : input(r, false)); if (e.status > 1 && e.status != Status.Playing) break; if (r == 5 && e.planted) break; }
  for (let i = 0; i < 24 && e.status == Status.Playing && e.murphy.action != Action.Idle; i++) e.step(input(null, false)); return e.tick - t0; }
const kost = k => k == K.Hardware ? 1e9 : k == K.Ram ? 30 : k == K.Zonk || k == K.Orange ? 6 : k == K.PortRight ? 2 : k == K.SnikSnak ? 8 : 1;
function afstand(g, p, doel) { const a = new Float64Array(1440).fill(1e9), q = []; for (let i = 0; i < 1440; i++) if (g[i] == doel) { a[i] = 0; q.push(i); }
  for (let j = 0; j < q.length; j++) { const i = q[j]; for (let d = 0; d < 4; d++) { const n = i + D[d]; if (n < 0 || n >= 1440) continue; const k = g[n] == K.PortRight && d != 1 || g[i] == K.PortRight && d != 1 ? 1e9 : a[i] + kost(g[n]); if (k < a[n]) { a[n] = k; q.push(n); } } } return a[p]; }
export function zoek(level, breed, sec) { const einde = Date.now() + sec * 1e3; e.start(level, 1); let laag = [{ s: e.save(), pad: null }];
  for (let t = 0; t < 420 && laag.length && Date.now() < einde; t++) { const nieuw = new Map();
    for (const k of laag) for (let r = 0; r < 6; r++) { e.restore(k.s); if (r == 5 && !e.redDisks) continue; const p0 = e.murphy.cell; zet(e, r); const pad = { r, v: k.pad };
      if (e.status == Status.Won) { let o = ''; for (let q = pad; q; q = q.v) o = q.r + o; return o; } if (e.status != Status.Playing) continue;
      const p = e.murphy.cell; if (r < 4 && p == p0) continue; const g = e.kinds, sl = p + '|' + e.redDisks + '|' + (e.planted ? e.planted.fuse : '') + Buffer.from(g).toString('latin1') + (g.includes(K.SnikSnak) ? e.tick % 64 : ''); if (nieuw.has(sl)) continue;
      const rest = e.remaining; let af = afstand(g, p, rest ? K.Infotron : K.Exit), ram = 0, rood = 0; for (let i = 0; i < 1440; i++) { if (g[i] == K.Ram) ram++; else if (g[i] == K.Red) rood++; } const b = e.planted; if (b) { let r3 = 0; for (const d of [-61, -60, -59, -1, 1, 59, 60, 61]) if (g[b.cell + d] == K.Ram) r3++; if (!r3) continue; ram -= r3; } if (af > 25 && rood) af = Math.min(af, 20 + afstand(g, p, K.Red));
      nieuw.set(sl, { s: e.save(), pad, w: -rest * 40 + e.redDisks * 12 - ram * 30 - Math.min(af, 200) + (rest ? 0 : 60) + Math.random() * 3, soort: rest + '|' + ram + '|' + rood + '|' + [...g].map((c, i) => c == K.Infotron ? i : '').join('') }); }
    const per = new Map(); laag = [...nieuw.values()].sort((a, b) => b.w - a.w).filter(k => { const n = (per.get(k.soort) || 0) + 1; per.set(k.soort, n); return n <= 10; }).slice(0, breed); }
  return null; }
if (process.argv[1].endsWith('kortsluiting_test.mjs')) { const een = +process.argv[2] || 0, breed = +process.argv[3] || 120, sec = +process.argv[4] || 50; let fout = 0;
  eigen.forEach((b, i) => { if (een && i != een - 1) return; const t = Date.now(), o = zoek(b, breed, sec); let goed = false; if (o) { for (const zaad of [7, 999]) { e.start(b, zaad); for (const c of o) zet(e, +c); goed = e.status == Status.Won; if (!goed) break; } } if (!goed) fout = 1;
    console.log(i + 1, String.fromCharCode(...b.subarray(1446, 1469)).trim(), '|', goed ? 'GEHAALD in ' + Math.round(e.tick / 35) + ' s, ' + o.length + ' zetten ' + o : 'FOUT: niets gevonden', '|', Math.round((Date.now() - t) / 1000) + ' s zoeken'); }); process.exit(fout); }
