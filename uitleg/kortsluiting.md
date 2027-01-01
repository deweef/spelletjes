# Kortsluiting (`kortsluiting/`)

Graafpuzzel naar het idee van Supaplex (wens van Marcel). Op de startpagina als concept (in plaats van Vat op je Kop, dat alleen nog via de link te vinden is); `noindex`.

## Wat is openbaar, wat is privé
- **Openbaar:** eigen naam, eigen tekeningen (`teken.js`), eigen geluidjes, drie eigen oefenlevels en twaalf eigen levels (allebei in `oefen.js`) en de spelmotor (`motor/`).
- **Privé:** de 111 originele levels staan alleen in deweef/Muziek, `spellen/klassiek/levels.dat`. Het spel haalt ze op met de sleutel van de
  muziekapp (localStorage `muziek_sleutel`, gaat alleen naar api.github.com) en bewaart ze in `kortsluiting_levels` (base64), daarna ook offline.
- Zet de originele levels, plaatjes, geluiden of de naam als titel nooit in deze repo: ze zijn van de makers (freeware, maar geen tekst
  gevonden die gebruik in een ander spel toestaat).

## Spelmotor
`motor/` komt ongewijzigd uit het npm-pakket `@zeybek/supaplex` 0.1.0 (MIT, Ahmet Zeybek en Cillié Malan; `motor/LICENSE` laten staan, en de
naamsvermelding in het menu ook). Alleen de motor is overgenomen, niet `levels.js`. 35 tikken per seconde, gedrag gelijk aan het origineel.

## Bediening
Pijltjes/WASD, spatie + pijltje = pakken zonder lopen, spatie 64 tikken vasthouden (na een tel stilstaan) = rode bom, Z = 3 tellen terug,
R opnieuw, P pauze, Esc menu. Aanraken: vinger schuiven, knop ✋ = spatie. De tijd loopt pas na de eerste toets.

## Opslag
`kortsluiting:<naam>`: `{ "g12": beste tijd in tikken, "o1": …, "laatst": "g13" }` (g = groot, o = oefenen, e = eigen). Alle levels zijn vrij te kiezen.
Een tijd met terugspoelen telt als gehaald, maar verbetert geen record.

## Eigen levels (1 jan)
De twaalf levels van Vat op je Kop, omgezet voor deze motor (wens van Marcel). Biertje + vuurtje = rode bom + chips (bom ernaast leggen, 37 tikken
om weg te komen), baksteen = chips, gasfles = oranje bom, kever = kniptang, toverbuis = gewone buis door de muur of weggelaten. Achter een buis moet
een leeg vakje zitten. Niet alle stroompjes zijn nodig (getal per level). Het beeld blijft bij het level zelf (`vak`).
**Na elke wijziging:** `node extra/kortsluiting_test.mjs [level|alle] [breedte 110] [seconden 48]` zoekt op de echte motor een route en speelt die na.

## Testen
`window.__test = { G, e, start, terug, … }` (`e` = de motor). Vang api.github.com af met een nagemaakt antwoord. Oefenlevels: 1 en 2 zijn met
een zoekprogramma gehaald, 3 met een vast draaiboek; speel een level na elke wijziging opnieuw uit.
