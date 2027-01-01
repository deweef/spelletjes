// Eigen oefenlevels. # wand, . aarde, o bal, * stroom, @ stekker, E stopcontact, c chip, r rode bom, g gele bom, T schakelaar, s kniptang, spatie leeg
const K = { '#': 6, '.': 2, 'o': 1, '*': 4, '@': 3, 'E': 7, 'c': 5, 'r': 20, 'g': 18, 'T': 19, 's': 17, ' ': 0, 'b': 25 };
const KAART = [
  ['EERSTE STROOMPJES', `
@.....*......
.ccc.....ccc.
.c*...o...*c.
.ccc.....ccc.
......*.....E`],
  ['PAS OP JE KOP', `
@....o.o.....
...*.....*...
ccc..ccc..ccc
.o.........o.
.*..oo.oo..*.
....c...c....
..*.......*.E`],
  ['BOEM', `
@..r...c.....
.......c..*..
..*....c.....
.......cccccc
..T..........
......#####..
......cg.*#..
......#####.E`],
];
export const oefen = KAART.map(([titel, kaart]) => {
  const b = new Uint8Array(1536).fill(6, 0, 1440).fill(0, 1440), r = kaart.trim().split('\n');
  const x0 = 30 - (r[0].length >> 1), y0 = 12 - (r.length >> 1);
  let n = 0;
  r.forEach((s, y) => [...s].forEach((c, x) => { b[(y0 + y) * 60 + x0 + x] = K[c]; if (c == '*') n++; }));
  b.fill(32, 1446, 1469); [...titel].forEach((c, i) => { b[1446 + i] = c.charCodeAt(0); });
  b[1470] = n;
  return b;
});
