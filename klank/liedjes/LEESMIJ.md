# Liedjes als MIDI (js/muziek.js, Muziek.speelMidi)

Omgezet met `extra/midi_naar_json.py` uit vrije MIDI-bestanden van Wikimedia Commons (Commons accepteert alleen vrije licenties).
De originele MIDI's staan in `midi/` (met een eigen overzicht: `midi/README.md`). Wikimedia blokkeert de cloudserver vaak ("too many requests"): Marcel downloadt ze dan zelf en stuurt ze in de chat.

| Bestand | Bron | Licentie / maker |
|---|---|---|
| funiculi.json | https://commons.wikimedia.org/wiki/File:Funiculì_funiculà.mid | CC0, Rabanus Flavus (Peter Gerloff); melodie Luigi Denza (1846-1922) |
| santalucia.json | https://commons.wikimedia.org/wiki/File:Santa_Lucia.mid (`midi/santa-lucia.mid`) | CC0, Rabanus Flavus (Peter Gerloff) |
| bellaciao.json | https://commons.wikimedia.org/wiki/File:Bella_ciao.mid (`midi/bella-ciao.mid`) | CC0, Rabanus Flavus (Peter Gerloff) |
| elise.json | Mutopia Project: BeethovenLv/WoO59/fur_Elise_WoO59 (`midi/beethoven-fur-elise.mid`, eerste 80 s) | Publiek domein |
| nachtmusik.json | Mutopia Project: MozartWA/KV525/eine-kleine-nachtmusik-mvt1 (`midi/mozart-eine-kleine-nachtmusik.mid`, eerste 80 s) | Publiek domein |
| ode.json | Mutopia Project: BeethovenLv/ode (`midi/beethoven-ode-an-die-freude.mid`) | Publiek domein |
| bergkoning.json | Mutopia Project: GriegE/O46/Dans_l_antre_du_roi_de_la_montagne (`midi/grieg-in-de-hal-van-de-bergkoning.mid`) | Publiek domein |

| bruiloftsmars.json | Mutopia: Mendelssohn, Marche nuptiale (orgel, transcriptie Th. Dubois) (`midi/mendelssohn-bruiloftsmars.mid`, eerste 80 s) | CC BY-SA 4.0 (Mutopia Project); deze JSON valt daardoor ook onder CC BY-SA 4.0 |
| napolitaans.json | Mutopia: Tsjaikovski, Napolitan Dance (Swan Lake), arr. Laurence Sardain (`midi/tsjaikovski-napolitaanse-dans.mid`) | Publiek domein |
| donau.json | Mutopia: J. Strauss jr., The Blue Danube Waltz (main theme), N. Kouremenos / Christian Mondrup (`midi/strauss-an-der-schonen-blauen-donau.mid`) | CC BY-SA 4.0; deze JSON ook |
| donder.json | Mutopia: J. Strauss jr., Thunder and Lightning op. 324 (`midi/strauss-donder-en-bliksem.mid`, eerste 80 s) | Publiek domein |
| carmen.json | Mutopia: Bizet, Carmen - Prelude (piano, Schirmer 1895) (`midi/bizet-carmen-prelude.mid`, eerste 95 s; met het Toreador-thema) | CC BY-SA 2.5; deze JSON ook |
| entertainer.json | Mutopia: Scott Joplin, The Entertainer (`midi/joplin-the-entertainer.mid`, eerste 110 s) | Publiek domein |
| pineapple.json | Mutopia: Scott Joplin, Pineapple Rag (`midi/joplin-pineapple-rag.mid`, eerste 110 s) | Publiek domein |
| wallstreet.json | Mutopia: Scott Joplin, Wall Street Rag (`midi/joplin-wall-street-rag.mid`, eerste 110 s) | Publiek domein |
| bethena.json | Mutopia: Scott Joplin, Bethena (`midi/joplin-bethena.mid`, eerste 110 s) | Publiek domein |
| somethingdoing.json | Mutopia: Scott Joplin, Something Doing (`midi/joplin-something-doing.mid`, eerste 110 s) | Publiek domein |
| elite.json | Mutopia: Scott Joplin, Elite Syncopations (`midi/joplin-elite-syncopations.mid`, eerste 110 s) | Publiek domein |
| strenuous.json | Mutopia: Scott Joplin, The Strenuous Life (`midi/joplin-the-strenuous-life.mid`, eerste 110 s) | Publiek domein |
| magnetic.json | Mutopia: Scott Joplin, Magnetic Rag (`midi/joplin-magnetic-rag.mid`, eerste 110 s) | Publiek domein |
| breeze.json | Mutopia: Scott Joplin, A Breeze from Alabama (`midi/joplin-a-breeze-from-alabama.mid`, eerste 110 s) | Publiek domein |
| eugenia.json | Mutopia: Scott Joplin, Eugenia (`midi/joplin-eugenia.mid`, eerste 110 s) | Publiek domein |

Mutopia Project (www.mutopiaproject.org): vrije bladmuziek met MIDI, zoeken via `/cgibin/make-table.cgi?searchingfor=…` (staat sinds 8 dec in de toegestane
hosts van de cloudomgeving). Alleen Publiek domein of CC BY gebruiken. De Canon van Pachelbel daar was alleen de baslijn (niet gebruikt); Carmen (Toreador)
is CC BY-SA (niet gebruikt).
