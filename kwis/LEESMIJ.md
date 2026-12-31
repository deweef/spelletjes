# Kwistraining 2026 (`kwis/`)

Oefenpagina voor Marcel en Anja voor De Grote Oudejaars Kwis van Joep en Rob (dinsdag 29 december 2026, De Vest in Alkmaar).
Niet op de startpagina en `noindex`; alleen via https://deweef.github.io/spelletjes/kwis/.

- `index.html`: de pagina. Twee spelers op één telefoon, kiezen om de beurt. Drie delen (vr en za 45 vragen, ma de finale met 75 in vijf rondes), het jaar per maand, alleen
  de foute vragen, generale repetitie (20 vragen, 25 s, samen één antwoord), en per onderwerp wie het sterkst is.
- `vragen.js`: `VRAGEN` en `JAAR` (de maandkaarten). Velden: `id`, `d` deel, `c` onderwerp, `m` maand (weglaten als die niet zeker is),
  `v` vraag, `u` uitleg, `foto` (bestand in `foto/`), `sp` Spotify-track. Soort vraag: `o` (vier antwoorden, het eerste is goed),
  `g` (schatten: het juiste getal, met `eh` als eenheid; wie het dichtst bij zit krijgt het punt), `nep` (true = verzonnen, false = echt) of `rij` (goede volgorde, `[maand, tekst]`, samen op te lossen).
- `rondes.js`: drie speelrondes naar De Kwis (BNNVARA, 2013-2018, van Joep en Rob; onderdelen volgens Wikipedia): de lopende band (`BAND`),
  de nieuwscentrifuge (`MIX`) en de spannende toon (gebruikt al beantwoorde meerkeuzevragen). Of die onderdelen in de theaterkwis zitten is
  niet bekend. Andere ideeën: "Wat weet je van…?" (vijf trefwoorden), citaten koppelen, puzzel van twaalf, eerder/later, foto langzaam scherp.
- `groep.js`: samen op afstand, ieder op de eigen telefoon. Iemand maakt een spel (deel, starttijd, rondes van 15 vragen, daarna een slotspel: de nieuwscentrifuge) en stuurt de link
  `?spel=<deel>.<startminuut base36>.<seconden per vraag>`; het hele spel zit in die link. Alles loopt op de klok van de telefoon: iedereen krijgt tegelijk
  dezelfde vraag, 20 s om te antwoorden (deel 1 en 2 waren 30 s) (wisselen mag) en 8 s het antwoord; na de ronde 15 s rekenen,
  45 s tussenstand, volgende ronde. Punten: 10 per goed antwoord (+3 als de laatste keuze binnen 10 s viel), schatten 10/7/4 (binnen 10/25/50%), volgorde 2 per goede plek of 10.
  Scores gaan via het gedeelde scorebord (`extra/scorebord.gs`, niet aangepast) als onderdeel `kwis_<deel>_<startminuut>_r<ronde>`, modus `kwis`;
  r0 = aangemeld. Ingestuurd wordt het totaal + 1, want het script weigert 0. Het bord geeft hooguit 10 namen terug.
- 'Wie weet wat?' toont iedereen die meedeed: na afloop stuurt elke telefoon het aantal goede antwoorden per onderwerp in (`..._g0` t/m `_g3`, zie onderaan groep.js).
  De volgorde van `CAT` en de vragen van een gespeeld deel dus niet meer wijzigen, en hooguit 15 vragen per onderwerp per deel. Eigen score van een niet-ingestuurd spel gaat mee zodra die telefoon de pagina opent.
- Per avond een eigen overzicht en puntentelling, er wordt niets doorgeteld (spelers wisselen van naam). `HERHAAL` in index.html zet alle herhaalspelletjes open of dicht.
- Tijden staan in `gPlan`: volgordevragen 10 s extra, in de finale korte tussenstanden (25 s) en 2,5 minuut pauze na ronde 3.
- Slotspel: wie achterstaat krijgt meer punten per kop (`perKop`). Bewust niet 'de langzaamste krijgt het meest', want dan gaat iedereen wachten.
- Foute vragen oefen je alleen, zonder klok; goed = van de lijst. Ze staan in localStorage en blijven dus bij een nieuwe versie bewaard.
- `?proef`: korte proefronde (deel 6 = `PROEF` in `vragen.js`, 5 voetbalvragen, 2 korte rondes) om het samen spelen te testen.
- `duo.js`: alleen spelen (20 s per vraag, bonus voor snelheid) en `begin()`. `?vrienden` = beginscherm zonder vaste namen.
  In `antw` staat `null` voor de speler die niet op deze telefoon speelde.
- Sloten (`isOpen`, `gespeeld` in index.html): een deel gaat alleen open als Marcel het zegt (nummer in `OPEN` zetten en publiceren). De speelrondes, foute vragen en generale repetitie gebruiken alleen
  gespeelde delen; het jaaroverzicht gaat open als deel 3 gespeeld is. Alleen een drempel, de repo is openbaar.
- Geen dubbele vragen: een antwoord dat al in een eerder deel stond (ook in een uitleg of volgordevraag) niet nog eens vragen.
- Voortgang in localStorage `kwis2026`.
- Onderwerpen (`CAT` in index.html): haags, muziek, sport, nl, dieren, tech, tv, wereld, applaus (overledenen), mode; `nep`, `wanneer` en `schat`
  zijn vraagsoorten. Welke rondes de echte show heeft is niet bekend; deze indeling is een inschatting.
- Kaart in de Leerhoek (deweef/leren, blok Marcel) linkt hierheen.
- Verzonnen koppen gaan nooit over echte personen. De echte feiten zijn op 25 december 2026 opgezocht (Wikipedia, NOS, omroepen).

## Foto's (Wikimedia Commons, verkleind)
| Bestand | Maker | Licentie |
|---|---|---|
| aarde | NASA | publiek domein |
| antonelli | Steffen Prößdorf | CC BY-SA 4.0 |
| burnham | Prime Minister's Office | OGL 3 |
| dara | Tobias Kleinlercher / Wikipedia | CC BY-SA 4.0 |
| dartagnan | uit een boek van Gatien Courtilz de Sandras, 1700 | publiek domein |
| helm | Radu Oltean | CC BY-SA 3.0 |
| hondius | Stefan Brending (2eight) | CC BY-SA 3.0 de |
| kasuaris | Summerdrought | CC BY-SA 4.0 |
| krikke | Paul Snijder | CC BY-SA 4.0 |
| magyar | Xavier Lejeune / European Commission | CC BY 4.0 |
| mullally | Roger Harris | CC BY 3.0 |
| sawe | Leonhard Lenz | CC0 |
| schippers | Marcel Douwe Dekker | CC BY-SA 3.0 |
| sonja | Marcel Antonisse / Anefo | CC0 |
| wout | Alex Sirac | CC BY 4.0 |

Licentieteksten: https://creativecommons.org/licenses/ en https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/
- `preview2.jpg` (1200x630): het plaatje bij de link in de groepsapp (og:image).
- `solo.html` (`?naam=..` voor een groet): losse solo-versie voor wie een andere pubquiz heeft. Alle vragen meteen open, eigen geheugen (`kwis2026solo`), gebruikt dezelfde `vragen.js`. Kopie van de code in index.html, dus los aan te passen.
- De Familie-quiz zit dicht: `FAM_DICHT` in `familie.js` (false = weer open). Dicht toont de pagina bingo (`bingo.js`): 'Vanavond' (4x4) of getallen 1-75 met trekker.
- `familie.html` + `familie.js`: Familie-quiz voor oudejaarsavond (deel 7): 12, 13 en 12 vragen (`FAM_RONDES`), 25 s (volgorde 35), de helft nieuwe emoji-puzzels. Ronde 1 goed +1, ronde 2 +2/-2, ronde 3 +3/-3, niets invullen 0. Bij de laatste vraag is elk antwoord goed (`alles`).
  Op het scorebord staat het totaal + 1000 (kan onder nul komen). Quizmaster/tv = meekijken zonder punten (`gKijk`). `familie.html` is een kopie van index.html met een ander begin en `preview-familie.jpg`.

## Voor de volgende keer (reacties van de spelers, oudejaarsavond 2026)
- Het goede antwoord is te vaak het langste. Maak foute antwoorden even lang en even precies, en tel het na: het goede antwoord hoort in ongeveer 1 op de 4 vragen het langste te zijn.
- "Binnen" (het rekenscherm vóór de stand) toont de namen op volgorde van score en verklapt zo de uitslag. Zet ze op alfabet (`toonWie` in `groep.js`), ook op het wachtscherm van het slotspel.
