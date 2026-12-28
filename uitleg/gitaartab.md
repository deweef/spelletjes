# Gitaartab

`gitaartab/index.html` maakt van een MIDI een tab op de manier van de privé-tabpagina's (gekleurde vingers, vier maten naast elkaar). Gemaakt 28 dec.

- **Nummers** komen uit localStorage: `breakthewall_eigen` (wat in Break the Wall geladen is) en `gitaartab_nummers` (wat hier geladen is, .mid of muziekpakket). Er gaat niets naar internet.
  In de repo staat alleen het voorbeeld Slopen! (eigen nummer). Zet hier nooit beschermde nummers neer: die staan in de privé-repository `deweef/Muziek`.
- **`greep.js`**: per aanslag alle manieren om de noten te pakken (max. 5 frets breed, tot fret 19), daarna de goedkoopste route door het hele nummer (weinig verschuiven, laag op de hals,
  bij akkoorden de wijsvinger op de laagste fret). Vinger volgt uit de positie. Akkoordnaam uit de noten (`akkoord`).
- **`tab.js`**: MIDI lezen met `js/midistijl.js`, tekenen, meespelen met `js/muziek.js` (aftellen, tempo 50-100%, zonder jouw partij, stukje herhalen). Lege maten worden één regel "maten rust".
  Partij die vooraf gekozen is: slaggitaar, anders gitaar, anders bas. Stemming: de eerste waarin de laagste noot past.
- **Niet in een MIDI**: slides, hammer-ons, songtekst, namen van couplet en refrein.

Open: greep zelf verbeteren (tik op een noot, andere snaar), namen bij stukken, akkoordschema's, songtekst.
