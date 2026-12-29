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
- Het muziekmenu heeft op verzoek geen terugknop naar de spelletjes.
- **PDF**: Afdrukken, `beforeprint` tekent altijd vier maten naast elkaar op A4.
- **Niet in een MIDI**: slides, hammer-ons, songtekst, namen van couplet en refrein.

Open: greep zelf verbeteren (tik op een noot, andere snaar), namen bij stukken, akkoordschema's, songtekst.
Plan: Black Summer vergelijken met een gedownloade versie (onze versie intact laten).
Mp3 → MIDI geprobeerd (29 dec, stuk van 80 s met een bekende MIDI ernaast): Demucs 6s (gewichten via huggingface.co) splitst 80 s in 24 s, daarna basic-pitch (onnx). Per achtste maat, octaaf niet meegeteld: gitaar en bas ± de helft goed, zang ± 60%. Te weinig voor een tab; hooguit als kladversie.
