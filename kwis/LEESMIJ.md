# Kwistraining 2026 (`kwis/`)

Oefenpagina voor Marcel en Anja voor De Grote Oudejaars Kwis van Joep en Rob (dinsdag 29 december 2026, De Vest in Alkmaar).
Niet op de startpagina en `noindex`; alleen via https://deweef.github.io/spelletjes/kwis/.

- `index.html`: de pagina. Twee spelers op één telefoon, kiezen om de beurt. Vijf delen (een per dag), het jaar per maand, alleen
  de foute vragen, generale repetitie (20 vragen, 25 s, samen één antwoord), en per onderwerp wie het sterkst is.
- `vragen.js`: `VRAGEN` en `JAAR` (de maandkaarten). Velden: `id`, `d` deel, `c` onderwerp, `m` maand (weglaten als die niet zeker is),
  `v` vraag, `u` uitleg, `foto` (bestand in `foto/`), `sp` Spotify-track. Soort vraag: `o` (vier antwoorden, het eerste is goed),
  `g` (schatten: het juiste getal, met `eh` als eenheid; wie het dichtst bij zit krijgt het punt), `nep` (true = verzonnen, false = echt) of `rij` (goede volgorde, `[maand, tekst]`, samen op te lossen).
- `rondes.js`: drie speelrondes naar De Kwis (BNNVARA, 2013-2018, van Joep en Rob; onderdelen volgens Wikipedia): de lopende band (`BAND`),
  de nieuwscentrifuge (`MIX`) en de spannende toon (gebruikt al beantwoorde meerkeuzevragen). Of die onderdelen in de theaterkwis zitten is
  niet bekend. Andere ideeën: "Wat weet je van…?" (vijf trefwoorden), citaten koppelen, puzzel van twaalf, eerder/later, foto langzaam scherp.
- `duo.js`: ieder op de eigen telefoon, zonder server. Beide telefoons kiezen hetzelfde deel en dezelfde starttijd en rekenen met hun klok uit
  welke vraag aan de beurt is (20 s vraag, 10 s antwoord). Alleen meerkeuze en echt/verzonnen. Scores vergelijken door de telefoons naast elkaar
  te leggen. In `antw` staat dan `null` voor de speler die niet op deze telefoon speelde.
- Vriendenlink: `/kwis/?vrienden` opent dat scherm meteen, zonder vaste namen. Alleen spelen kan ook (dan loopt de klok door zodra je antwoordt).
  Er is geen inlog en geen gedeelde stand: scores staan alleen op de eigen telefoon en gaan rond met de knop Score delen.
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
