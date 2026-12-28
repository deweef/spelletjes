# Break the Wall (`breakthewall.html`, concept)

Brick breaker met honderden mini-blokjes (27 dec, idee en naam van Marcel). Eén bal wordt er 350 (`MAXBAL`).

## Spelen
- Slepen met de duim (relatief, x1,25), loslaten = schieten. Muis: plankje volgt, klik = schieten. Pijltjes/A D, spatie, P = pauze.
- Drie keer alle ballen kwijt = af. Sterren = 3 min het aantal keren kwijt. Drie keer af op een level = het volgende gaat toch open.
- Dingen die vallen (`PU`): x3, +3, breed, vuurbal, vangnet, biertje (slingeren, "Hips!" wipt het plankje op, de bal die je dan raakt breekt door 7 blokjes),
  Resterende tijd: balkjes linksonder, maar het biertje is een glas dat leegloopt en het jointje een joint die opbrandt (`tekenGlas`, `tekenJoint`, idee Marcel).
  ÷2 (pest, idee Marcel: helft van de ballen weg; valt alleen bij 12+ ballen, in levels zonder `val` bij 60+, niet in level 1),
  kauwgom (plakken, loslaten = hagelschot, na 3,5 s vanzelf), bruine bonen (scheetwolk duwt ballen omhoog), jointje (halve snelheid, kleuren, en de band speelt het lopende nummer tijdelijk als reggae: `wissel`, `reggaeKlaar`).
- Lang niets geraakt (5-12 s): een bouwvakker gooit een hamer op een blokje (3x3 weg) en geeft bij weinig ballen iets extra's.
- Bouwvakkers Ko en Bea op de muur, teksten in `ZEG`. Na elk level een bouwinspectierapport.
- **Gouden bal** (idee Marcel): valt één keer per level (`goudBij`: bij 30-60% of na 75 s), vangen = één bal extra in reserve, hoogstens drie (`G.kwijt` gaat tot -1).
- **Wie speelt er?** Bij elk openen (`wieScherm`), zelfde namen als de startpagina (`spelers`, `speler`). Zonder naam spelen kan, dan niet op het scorebord.
- **Scorebord:** snelste tijd per level via het gedeelde script, onderdeel `btw_tijd_<id>` (`id` in `LEVELS`: **nooit veranderen**, ook niet als de volgorde wijzigt), modus `gewoon`,
  score in tienden van seconden. Na een gewonnen level een podium met de top 3 (`podium`); knop 🏆 in het menu toont alle levels. Geen internet: `breakthewall_snelst:<naam>` minus
  `breakthewall_ingestuurd:<naam>` gaat de volgende keer mee (`stuurTijden`). Speeltijd: pauze en VAR tellen niet mee. **Vang in tests script.google.com altijd af met `route`**, anders komen er nepscores op het echte bord.
  Nieuw level? Zet de naam ook in `BTW` in `scores/index.html`.
- Opslag: `breakthewall_stand:<naam>` (sterren, tijd, open, mis), `breakthewall_geluid` (2 muziek, 1 blokjesorkest, 0 uit).

## Levels (`LEVELS`)
`maak()` tekent op een raster (`doek(celmaat, rijen)`: `vak`, `rond`, `lijn`, `veel`, `mix`, `px`; kleurletters in `KL`, `#` = onbreekbaar).
`meer` = vaker een bepaald ding, `spoel` = als alle `stop`-blokjes (de prop) weg zijn spoelt alles door, `zeker` = dit ding valt er na 25 s zeker een keer (elpee: jointje), `draai` = de muur draait rond (200,200)
(elpee; `draaiStap` botst in het gedraaide raster). Elpee was een wens van Marcel.

## Muziek
Per level `muziek:{f, stijl, ...}`: MIDI uit `klank/liedjes/` via `js/muziek.js`. `drum` = lengte van een tel in seconden: `metDrums` legt er
drums onder die de noten volgen. Tijdens een liedje geven blokjes alleen zachte tikjes (anders vals); stand "blokjesorkest" maakt zelf muziek
van de geraakte blokjes. Marcel vroeg om top 2000-hits: ook als MIDI of pianoversie zijn die beschermd, dus niet op de openbare site.
Wel: ragtime van Joplin (Mutopia, publiek domein) en andere oude stukken.

Pilsje (The Entertainer) vond Marcel grappig: zo laten. De acht stukken die ook in Pizzabaas zitten wil hij vervangen hebben: bos (Eugenia; de Donau begon te rustig en was geen piano), wc (Magnetic Rag) en kamerplant (A Breeze from Alabama)
zijn gedaan; de ork houdt de Bergkoning (past goed, vindt Marcel); slinger en doolhof hebben nog een Pizzabaas-stuk.

**Muziek per level voor iedereen** (wens Marcel, 28 dec): het spel haalt `muziek-per-level/muziek level N.mid` op (N = plaats in `LEVELS`). Is de bestandsgrootte gelijk aan `groot`
bij het level, dan is het het origineel en speelt de eigen uitvoering uit `klank/liedjes/`; anders speelt de band het bestand als kroegpiano (`uitMap`; wens Marcel). Andere stijl voor een level: `mapstijl:'metal'|'reggae'|'gewoon'` bij `muziek`. `vast:true` = niet naar de map kijken (nu nergens gebruikt).
Nieuw standaardnummer bij een level: MIDI erin kopiëren, `groot`
aanpassen en de tabel in `muziek-per-level/README.md` bijwerken. Wisselt de volgorde van de levels, hernoem dan ook de bestanden.

**Muziekpakket** (28 dec): bij "Muziek kiezen" zet *Pakket bewaren* alle eigen nummers met level (`id`) en stijl in één .json, *Pakket laden* zet ze op een ander apparaat klaar en gaat voor
op wat er al aan die levels hing. Privé-nummers staan in de repository `deweef/Muziek` (`midi/`, `break-the-wall/`): nooit hierheen kopiëren. Met de sleutel uit het muziekmenu haalt het spel ze zelf op (`haalPrive`, zie `uitleg/gitaartab.md`).

Knop *Muziek: standaard / mijn nummers* (menu en pauze, `eigenAan`, localStorage `breakthewall_muziekkeuze`): in één tik terug naar wat iedereen hoort. Alleen zichtbaar als er eigen nummers aan een level hangen.

**Eigen muziek** (menu, knop "Muziek kiezen"): de speler kiest zelf een .mid, die blijft in localStorage `breakthewall_eigen` op dat apparaat (`waar`: alle/level/uit).
`js/midistijl.js` leest het bestand (`MidiStijl.lees`), `gm` koppelt General MIDI-instrumenten aan onze klanken, en `MidiStijl.omzetten(d, 'jazz'|'metal'|'reggae')`
schrijft er een nieuwe begeleiding omheen: melodie zoeken, per twee tellen het akkoord raden, daarna kroegpiano (stride) of metal (hakkende gitaren, dubbele basdrum).
De speler kiest de stijl per liedje. Er is dus geen script op een computer nodig. Beschermde hits (zoals Song 2) nooit in de repo zetten, en Claude zoekt of
downloadt ze ook niet: gratis MIDI's van hits zijn meestal zonder toestemming gemaakt. Marcel laadt zelf een legaal gekocht bestand.

`tel` bij `muziek` = lengte van een tel in het MIDI-bestand (nodig voor de reggaeversie); een nieuw nummer moet dat dus ook krijgen.

**Pizza** (27 dec, Marcel): Bella ciao als snelle kroegpiano (`om:'jazz'`), omdat het een Italiaans nummer moest zijn. De elpee kreeg toen Pineapple Rag.

**Eigen nummer "Slopen!"**: `extra/maak_slopen.py` -> `klank/liedjes/slopen.json`. Rustig-hard-rustig, met een hamer (ting-tang) op de plek waar de familie
"SLO-PEN!" gaat roepen. Staat in het spel bij "Muziek kiezen" (ingebouwd in de lijst `eigen`, `bron:'slopen'`, en standaard bij het kasteel). Marcel vindt het leuk. Plan: het harde stuk pas bij veel ballen.

## Moeilijkheid
`val` bij een level = ongeveer zoveel dingen vallen er (level 1-5, na de test van Marcel: te makkelijk en te veel x3). Zonder `val` is het gul.

`cap` = hoogste aantal ballen in dat level. De vuurbal brandt maar ±5% van de blokjes weg (`G.vuurOp`), anders was de ork in een zucht klaar (Marcel).

## Levels met een eigen regel (`regel:'...'`, object `REGEL`: begin, stap, teken; klaar = `G.over=0`, af = `verloren()`)
- **wasbak**: water stijgt in ±78 s (`r.w`), loopt sneller weg naarmate er meer prop weg is, bij 50% breekt de rest los. Vol = meteen af.
- **bever**: bouwt elke 0,75 s een blokje terug; raak hem en hij is 3,5 s versuft. Bij 50% dambreuk.
- **brood**: elke ±3,6 s (later 2,4) schuift er een rij brood naar beneden; voorbij de stippellijn = af. Bij 50% van de klem draait de machine weer.
- **doel**: 12 goals, keeper volgt de dichtstbijzijnde bal en wordt trager per goal, soms grijpt de VAR in (`varStart`/`varStap`/`tekenVar`: spel ligt 4,5 s stil,
  herhaling, fluitje, beslissing; ook in je voordeel: +2, of een redding die toch over de lijn was).
- **De bever is een running gag** (Marcel): `GAST` laat hem in level 2, 5, 10 en 15 langslopen; bij de dambreuk roept hij "I'll be back!". Later vaker laten terugkeren.
`G.mens` = bewegende rechthoek waar ballen op stuiteren (bever, keeper).

## Techniek
Vaste stapjes van 1/120 s (`stap`), sier apart (`sier`), blokjes op een eigen canvas (`mc`, per blokje bijgewerkt).
`window.__test = { G, start, stap, sier, pak, los, teken, ... }`; met `window.__stop = 1` staat de spelklok stil voor een computerspeler.
Computerspeler: meeste levels 30-90 s; slinger, wc en doolhof soms een paar minuten.

## Ideeën voor later
- Meer met een eigen regel: biertap, festival (speaker weg = instrument weg), dixi op helling, vulkaan.
- Eigen foto als level, eindeloze stand, scorebord, Afwasbeker (elke dag dezelfde muur, één poging).
- Wildplasser (straal duwt ballen opzij), magneetvisser, rotonde, drol op de stoep.
- Eindbazen: buurman met bladblazer (raak het snoer), de kater ("NIET ZO HARD"), frituurkoning, boswachter met zaklamp.
- Levels: file op de A2 (caravan weg = alles rijdt weg), oma's porseleinkast (vaas moet heel blijven), kast slopen volgens handleiding.
- House of the Rising Sun op piano (traditional, dus de oude melodie mag; niet het arrangement van The Animals).
