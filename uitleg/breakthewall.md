# Break the Wall (`breakthewall.html`, concept)

Brick breaker met honderden mini-blokjes (27 dec, idee en naam van Marcel). Eén bal wordt er 350 (`MAXBAL`).

## Spelen
- Slepen met de duim (relatief, x1,25), loslaten = schieten. Muis: plankje volgt, klik = schieten. Pijltjes/A D, spatie, P = pauze.
- Drie keer alle ballen kwijt = af. Sterren = 3 min het aantal keren kwijt. Drie keer af op een level = het volgende gaat toch open.
- Dingen die vallen (`PU`): x3, +3, breed, vuurbal, vangnet, biertje (slingeren, "Hips!" wipt het plankje op, de bal die je dan raakt breekt door 7 blokjes),
  kauwgom (plakken, loslaten = hagelschot, na 3,5 s vanzelf), bruine bonen (scheetwolk duwt ballen omhoog), jointje (halve snelheid, kleuren).
- Lang niets geraakt (5-12 s): een bouwvakker gooit een hamer op een blokje (3x3 weg) en geeft bij weinig ballen iets extra's.
- Bouwvakkers Ko en Bea op de muur, teksten in `ZEG`. Na elk level een bouwinspectierapport.
- Opslag: `breakthewall_stand:<naam>` (sterren, tijd, open, mis), `breakthewall_geluid` (2 muziek, 1 blokjesorkest, 0 uit).

## Levels (`LEVELS`)
`maak()` tekent op een raster (`doek(celmaat, rijen)`: `vak`, `rond`, `lijn`, `veel`, `mix`, `px`; kleurletters in `KL`, `#` = onbreekbaar).
`meer` = vaker een bepaald ding, `spoel` = als alle `stop`-blokjes (de prop) weg zijn spoelt alles door, `draai` = de muur draait rond (200,200)
(elpee; `draaiStap` botst in het gedraaide raster). Elpee was een wens van Marcel.

## Muziek
Per level `muziek:{f, stijl, ...}`: MIDI uit `klank/liedjes/` via `js/muziek.js`. `drum` = lengte van een tel in seconden: `metDrums` legt er
drums onder die de noten volgen. Tijdens een liedje geven blokjes alleen zachte tikjes (anders vals); stand "blokjesorkest" maakt zelf muziek
van de geraakte blokjes. Marcel vroeg om top 2000-hits: ook als MIDI of pianoversie zijn die beschermd, dus niet op de openbare site.
Wel: ragtime van Joplin (Mutopia, publiek domein) en andere oude stukken.

Pilsje (The Entertainer) vond Marcel grappig: zo laten. De acht stukken die ook in Pizzabaas zitten wil hij vervangen hebben (nog doen).

**Eigen muziek** (menu): de speler kiest zelf een .mid, die blijft in localStorage `breakthewall_eigen` op dat apparaat (`waar`: alle/level/uit).
`leesMidi` leest het bestand, `gm` koppelt General MIDI-instrumenten aan onze klanken. Beschermde hits (zoals Song 2) dus nooit in de repo zetten.

## Moeilijkheid
`val` bij een level = ongeveer zoveel dingen vallen er (level 1-5, na de test van Marcel: te makkelijk en te veel x3). Zonder `val` is het gul.

## Techniek
Vaste stapjes van 1/120 s (`stap`), sier apart (`sier`), blokjes op een eigen canvas (`mc`, per blokje bijgewerkt).
`window.__test = { G, start, stap, sier, pak, los, teken, ... }`; met `window.__stop = 1` staat de spelklok stil voor een computerspeler.
Computerspeler: meeste levels 30-90 s; slinger, wc en doolhof soms een paar minuten.

## Ideeën voor later
- **Wasbak** (idee Marcel, uitwerken): kraan drupt, water stijgt, overstromen = af. Hoe meer prop weg, hoe meer het wegloopt; bij 50% gaat de rest vanzelf.
  Zelfde soort: beverdam (bever bouwt terug), broodfabriek met storing, biertap, keeper met muurtje, festival (speaker weg = instrument weg), dixi op helling, vulkaan.
- Eigen foto als level, eindeloze stand, scorebord, Afwasbeker (elke dag dezelfde muur, één poging).
- Wildplasser (straal duwt ballen opzij), magneetvisser, rotonde, drol op de stoep.
- Eindbazen: buurman met bladblazer (raak het snoer), de kater ("NIET ZO HARD"), frituurkoning, boswachter met zaklamp.
- Levels: file op de A2 (caravan weg = alles rijdt weg), oma's porseleinkast (vaas moet heel blijven), kast slopen volgens handleiding.
- House of the Rising Sun op piano (traditional, dus de oude melodie mag; niet het arrangement van The Animals).
