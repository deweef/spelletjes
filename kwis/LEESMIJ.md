# Kwistraining 2026 (`kwis/`)

Oefenpagina voor Marcel en Anja voor De Grote Oudejaars Kwis van Joep en Rob (dinsdag 29 december 2026, De Vest in Alkmaar).
Niet op de startpagina en `noindex`; alleen via https://deweef.github.io/spelletjes/kwis/.

- `index.html`: de pagina. Twee spelers op één telefoon, kiezen om de beurt. Vijf delen (een per dag), het jaar per maand, alleen
  de foute vragen, generale repetitie (20 vragen, 25 s, samen één antwoord), en per onderwerp wie het sterkst is.
- `vragen.js`: `VRAGEN` en `JAAR` (de maandkaarten). Velden: `id`, `d` deel, `c` onderwerp, `m` maand (weglaten als die niet zeker is),
  `v` vraag, `u` uitleg, `foto` (bestand in `foto/`), `sp` Spotify-track. Soort vraag: `o` (vier antwoorden, het eerste is goed),
  `g` (schatten: het juiste getal, met `eh` als eenheid; wie het dichtst bij zit krijgt het punt), `nep` (true = verzonnen, false = echt) of `rij` (goede volgorde, `[maand, tekst]`, samen op te lossen).
- Voortgang in localStorage `kwis2026`.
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
