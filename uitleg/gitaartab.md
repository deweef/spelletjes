# Gitaartab

`gitaartab/index.html` maakt van een MIDI een tab op de manier van de privé-tabpagina's (gekleurde vingers, vier maten naast elkaar). Gemaakt 28 dec.

- **Nummers** komen uit localStorage: `breakthewall_eigen` (wat in Break the Wall geladen is) en `gitaartab_nummers` (wat hier geladen is, .mid of muziekpakket). Er gaat niets naar internet.
  In de repo staat alleen het voorbeeld Slopen! (eigen nummer). Zet hier nooit beschermde nummers neer: die staan in de privé-repository `deweef/Muziek`.
- **`greep.js`**: per aanslag alle manieren om de noten te pakken (max. 5 frets breed, tot fret 19), daarna de goedkoopste route door het hele nummer (weinig verschuiven, laag op de hals,
  bij akkoorden de wijsvinger op de laagste fret). Vinger volgt uit de positie. Akkoordnaam uit de noten (`akkoord`).
- **`tab.js`**: MIDI lezen met `js/midistijl.js`, tekenen, meespelen met `js/muziek.js` (aftellen, tempo 50-100%, zonder jouw partij, stukje herhalen). Lege maten worden één regel "maten rust".
  Partij die vooraf gekozen is: slaggitaar, anders gitaar, anders bas. Stemming: de eerste waarin de laagste noot past.
- **Muziekmenu** (`muziek/`, eigen manifest en icoon "Muziek" voor op het beginscherm): alle nummers op dit apparaat, laden van pakket of MIDI. Op iOS heeft een app op het beginscherm een eigen opslag, los van Safari.
  Een pakket mag ook `bladen` (kant-en-klare tabpagina, zoals Black Summer; getoond door `muziek/blad.html`) en per liedje `cd` (tempo van de opname) bevatten. Gedeelde code: `gitaartab/nummers.js`.
- **Sleutel** (29 dec): een fijnmazig GitHub-token (alleen leesrecht op de inhoud van de privé-repository `Muziek`), één keer ingevuld in het muziekmenu, in localStorage `muziek_sleutel`, gaat alleen naar api.github.com.
  Bij elk openen haalt het menu `break-the-wall/muziek van Marcel.json` op (`Nummers.haal`; wat uit het pakket verdwijnt, verdwijnt ook op het apparaat, lijst `muziek_gehaald`). Break the Wall doet het zelf ook (`haalPrive`): nieuwe nummers erbij,
  eigen keuze van level en stijl blijft staan. Zonder internet blijft alles werken. Nieuw nummer: in de privé-repository `maak_pakket.py`. Zet nooit een sleutel in de code of in de repo.
- **Aanslagen** (↓ ↑) staan niet in een MIDI: om en om berekend op achtsten, of zestienden als de maat die heeft; te wisselen naar alles neer.
- **Meelopen met de cd, Sonos of Spotify** ("Je hoort": mijn cd): geen geluid, het scherm loopt op `cdTpm`. Tikken op tel 1 start en zet gelijk op de dichtstbijzijnde maat; na 12 seconden stelt een tik ook het tempo bij
  (max. 6%, bewaard in `gitaartab_cd`). Tik op een maat = daarheen springen. Bewust geen koppeling met Spotify: de ontwikkelaarsregels verbieden beeld gelijk laten lopen met de muziek (nagekeken 28 dec).
- **Het echte nummer** (28 dec, "Je hoort": het echte nummer): eigen mp3 of m4a, zelf gekozen of met de sleutel één keer opgehaald uit de privé-repository `Muziek` (`geluid/`, pad in het pakket, `haalGeluid`), daarna op het apparaat (IndexedDB `muziek_geluid`, ook offline). Nooit in deze openbare repo. Speelt via een `<audio>` met `playbackRate` (toonhoogte blijft gelijk),
  één maat aanloop, herhalen en tempo 50-120%. Maattijden `{begin: seconde van maat 1, tempo}` in `gitaartab_maattijd`, voorstel uit het pakket (`geluid`, in `GELUID` van `maak_pakket.py`); onbekend = één keer tikken op tel 1.
  Balkje eerder/later schuift 0,04 s. Meten van een nieuw nummer: tempo uit de aanslagen, begin door de akkoorden van de MIDI per halve maat langs de opname te schuiven (librosa) en na te rekenen op kick en snare. Gaat uit van een opname met vast tempo.
  Versies (29 dec): hele band, zonder gitaar, alleen gitaar (`zonder` en `gitaar` in `GELUID`; op het apparaat onder `<naam>|zonder` en `<naam>|gitaar`), pas opgehaald als je ze kiest. Gemaakt met Demucs 6s (gewichten `adefossez/HTDemucs-6s` op huggingface.co,
  torch en demucs via pip, ±1 min): zonder = origineel min gitaar. Bij I'm Picky zat de solo (maat 79-86) bij de zang; dat stuk is van zang naar gitaar verplaatst. Controleer bij een nieuw nummer dus ook of solo's goed terechtkomen.
- **Mijn partij** (28 dec): per stuk (vanaf maat ..) een ander spoor, samen één doorlopende tab (`mijn`, bewaard in `gitaartab_mijn`; voorstel uit het pakket, veld `mijn`, wijziging op het apparaat gaat voor). "Zonder jou" en "alleen jouw partij" volgen de verdeling.
- **Tikken op iPhone**: de balk onderaan verspringt bij de eerste tik; de klik die daarna nog komt wordt daarom ingeslikt (`tikTot`), anders sprong het balkje naar de maat eronder. `cdStand` laat maat en tel zien, ook tijdens rust.
- **Speel in Spotify**: gewone link naar de opname (`spotify` in het pakket, bewaard in `gitaartab_spotify`; zonder id zoeken op naam), op iPhone/iPad met `spotify:` meteen de app. De tab zet dan "mijn cd" klaar.
- **Guitar Pro** (29 dec): in de privé-repository zet `gp/omzetten.mjs` (alphaTab) een .gp/.gpx/.gp5 om naar json: MIDI, namen van de stukken en per gitaar/bas de echte snaren en frets `[tel, duur, snaar, fret, vlag]` (vlag 1 dood, 2 gedempt, 4 slide, 8 hammer-on, 16 opdrukken, 32 vibrato).
  In het pakket is dat veld `gp` (met eigen `begin`, `tempo` en `mijn`, want de maten tellen anders dan in de MIDI); `data` blijft de MIDI voor Break the Wall. In `tab.js` is dat `s.blad`; zolang de gekozen stemming die van het bestand is, staat de greep vast (`vast` in `greep.js`),
  bij een andere stemming rekent hij zelf. Ander tabbestand dan op het apparaat stond (`gpNieuw`): maattijden en mijn partij opnieuw, eigen bijstelling van het balkje blijft. Koppen per stuk met "Oefen dit stuk" (van/tot en Herhaal). Bestanden met herhaaltekens kan de omzetter nog niet.
  I'm Picky: drie versies vergeleken met de opname (klank per halve tel, alleen-gitaarspoor): versie 5 (Yuwan25, Eb-stemming) het best, versie 6 gelijk in het refrein, versie 4 mis in het couplet (fret 16 is daar de synthesizer).
  Solo (maat 82-90): uit de Official-pdf overgenomen (`gp/im-picky-solo.json`, vierde argument van de omzetter), want gemeten beter: octaaf lager en maat 88 klopt. Akkoorden en opbouw van Official zijn gelijk aan versie 5 (Official telt één maat minder). In het refrein heeft Official meer gedempte zestienden; uit de opname niet te beslissen, versie 5 aangehouden.
- **Opname met verlopend tempo** (29 dec): `maten` (seconde waarop elke maat begint, eentje extra voor het eind) in `GELUID` of `GP` van `maak_pakket.py`, komt in `gitaartab_maattijd`; `begin` schuift dan het geheel. Black Summer is gemeten (`geluid/black-summer-maten.json`, 103 naar 111 tellen per minuut, 104 maattijden). Meten: aanslagen, dan de beste rij tellen met langzaam verlopend tempo (Viterbi), de "één" uit basdrum, snare en baswissel. Night Boat heeft dit ook nodig.
- **Black Summer** (29 dec): Guitar Pro versie 1, alle delen passen op hun eigen plek het best bij de opname (solo 0,71). Maat 101 is in Official 9/8; in versie 1 staat het slotakkoord een halve tel later, dat klopt met de opname.
  Spoor met `bundel` (Gitaar (alles samen), en die voor gewone stemming) vat slag- en leadgitaar samen: klinkt alleen als je het zelf speelt, en "zonder jou" laat dan ook die twee weg. De eigen tabpagina (Yousician) blijft als `blad` bestaan.
- **Stemapparaat** (29 dec): `gitaartab/stemmen.html` (`?s=` midi's van laag naar hoog, `&n=` nummer voor de terugknop), ook vanuit het muziekmenu. Hoort de toon met YIN (`toon.js`, 8192 punten, om de 70 ms), goed = binnen 5 cent, na een halve seconde een vinkje; tik op een snaar = alleen die; voorbeeldtoon.
  De microfoon staat alleen op deze pagina aan (op iOS wordt ander geluid anders zacht) en gaat uit bij weggaan. Stemmingen en snaarnamen (Eb-stemming met Db en Gb) staan in `greep.js`. De tab zegt bovenaan welke stemming nodig is (`stemRegel`).
- Het muziekmenu heeft op verzoek geen terugknop naar de spelletjes.
- **PDF**: Afdrukken, `beforeprint` tekent altijd vier maten naast elkaar op A4.
- **Niet in een MIDI** (wel in Guitar Pro): slides, hammer-ons, namen van couplet en refrein.

Open: greep zelf verbeteren (tik op een noot, andere snaar), namen bij stukken, akkoordschema's, songtekst.
Plan: Black Summer vergelijken met een gedownloade versie (onze versie intact laten).
Mp3 → MIDI geprobeerd (29 dec, stuk van 80 s met een bekende MIDI ernaast): Demucs 6s (gewichten via huggingface.co) splitst 80 s in 24 s, daarna basic-pitch (onnx). Per achtste maat, octaaf niet meegeteld: gitaar en bas ± de helft goed, zang ± 60%. Te weinig voor een tab; hooguit als kladversie.
