# Vat op je Kop (`vatopjekop.html`, concept)

Niet meer op de startpagina: Marcel koos Kortsluiting (`uitleg/kortsluiting.md`) in plaats hiervan. Het spel werkt nog via de link.

Eigen spel in het genre van Supaplex (wens van Marcel: graven, vallende dingen, puzzelen), bewust met eigen naam, figuren,
uiterlijk, levels en muziek. Niets uit het origineel overnemen. Truus de mol ruimt na het festival de muntjes op onder de wei.

## Spelen
- Pijltjes/WASD, of op een telefoon de vinger neerzetten en schuiven (vasthouden = doorlopen). Z of ⏪ = terugspoelen, R = opnieuw, Esc = menu.
- Genoeg muntjes = ladder open. Vaten en gasflessen vallen, rollen van elkaar af en kun je opzij duwen. Gasfles die valt = knal van
  3x3 (sloopt aarde, vaten, baksteen en kevers). Kevers volgen de muur; vat erop = muntje. Bier = één plas = één vuurtje uit. Buizen per twee.
- De klok staat stil tot je eerste stap, en na terugspoelen ook.
- Sterren: ladder gehaald, alle muntjes, niet teruggespoeld. Level halen = volgende open.
- Opslag: `vatopjekop_sterren:<naam>` (JSON level -> sterren), `vatopjekop_geluid` (2 muziek, 1 effecten, 0 stil).

## Techniek
- Regels tussen `/*REGELS*/` en `/*EINDE REGELS*/`: `LEVELS` (tekstkaarten, legenda erboven; de rand komt er vanzelf omheen), `maak`, `stap`
  (één tik = 135 ms, zonder toeval). Daarna pas het tekenwerk (canvas, alles zelf getekend).
- **Na elke wijziging aan levels of regels:** `node extra/vatopjekop_test.js [level|alle] [breedte]`. Die zoekt een route met alle muntjes.
  Level 8 en 12 hebben breedte 700 nodig. Niets gevonden is geen bewijs dat het niet kan, maar kijk het level dan goed na.
- Muziek: eigen deuntje `LIEDJE` in de stijl `volks` van `js/muziek.js`.
- `window.__test = { G, LEVELS, maak, stap, start, spoel, menu, zet }`.

## Ideeën voor later
- Meer levels, een levelbouwer, familiescorebord (snelste tijd), kevers met een ander loopje.
