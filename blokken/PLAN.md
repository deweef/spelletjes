# Noppenschuif: plan en afspraken

Idee van Marcel (27 november), naar het mobiele spel "Block Out! - Color Sort Puzzle" (reclame, zie `voorbeeld/`):
een bord vol gekleurde bouwsteentjes (blokken met noppen) van verschillende vormen. Langs de rand zitten uitgangen
in één kleur. Schuif een blok naar de uitgang van zijn kleur (hij past alleen als hij niet breder is dan de uitgang),
dan verdwijnt hij. Blokken schuiven alleen over lege vakjes en niet door elkaar heen. Het bord is klaar als het leeg is.
De voorbeelden zijn alleen ter inspiratie: geen merknamen (ook niet "LEGO"), geen levels overnemen.

## Afspraken (27 november)
- Naam: **Noppenschuif**, bestand `blokken.html` (één los bestand, zoals de andere 2D-spellen), concept op de startpagina.
- De steentjes met noppen blijven: dat vindt Marcel juist grappig. 1 vakje = 2×2 noppen.
- **Wereld 0: Opwarmen** (eerst): rustig beginnen. Level 1 = twee grote stenen naast elkaar voor de verkeerde deur
  (eentje opzij, dan kan de ander erlangs). Level 2 = drie stenen als mini-piramide: eerst een beetje schuiven,
  dan de eerste, de tweede en de laatste naar buiten. Daarna borden die langzaam groter en voller worden.
- **Wereld 1: Opruimdag** (volgende stap, thema A): de tienerkamer/zolder ligt vol steentjes, langs de rand staan de
  opbergbakken. Pa loopt op blote voeten: elke zet boven het minimum is een steentje waar hij op trapt ("AU!"),
  met grapjes tussen de levels. Elke wereld krijgt één nieuw speciaal steentje:
  kauwgomsteen (zit vast tot er 2 andere weg zijn), slot + sleutel, regenboogsteen (past in elke bak),
  verfpot (verft de buursteen), later de kat die over het bord loopt.
- Later misschien: havenwereld met uitgangen die van kleur wisselen (thema B).
- Idee uit `voorbeeld/voorbeeld-4.jpg` (30 nov, reclame "I can't reach yellow"): **reddingslevels**. Eén groot stuk moet
  eruit (daar wijst een pijl naar), de rest hoeft niet weg. Er zijn ook stenen zonder deur (zwart) die alleen opzij kunnen.
  Eigen draai: "Pa's luchtbed moet naar zolder" / "de bank moet erdoor"; het level is klaar zodra dat ene stuk door de
  deur is. Voor de oplosser is dat makkelijk: klaar = dat stuk is weg (in plaats van: bord leeg). Kan als losse levels
  tussendoor in elke wereld, of als eigen wereld.

## Regels in het spel
- Slepen met de vinger (of muis): de steen volgt de vinger vakje voor vakje over lege vakjes en stopt tegen andere stenen.
- Een steen gaat niet vanzelf weg als hij tegen zijn deur staat (wens Marcel, 27 nov): je duwt hem de deur in
  (hij volgt je vinger, de deur licht op). Is hij voor meer dan de helft door de deur, dan zoeft hij weg; eerder
  loslaten = terug. Hij past alleen als hij niet breder is dan de deur en de weg naar buiten vrij is. Draaien kan niet.
- Eén keer slepen = één zet, ook met een bochtje, en ook als je hem in dezelfde beweging de deur uit duwt. Een steen die
  al voor zijn deur staat naar buiten duwen is gratis (anders kost loslaten-en-opnieuw-pakken een ster). De oplosser
  telt precies zo. ↶ neemt een zet terug (ook een steen die al weg was), ⟲ begint opnieuw.
- Sterren: ⭐⭐⭐ = het minimum volgens de oplosser, ⭐⭐ = minimum + max(2, 30%), anders ⭐.
- Levels gaan op volgorde open. Beste aantal zetten per speler in `noppen_beste:<naam>` (JSON per level-id).

## Levels maken en controleren
- De spelregels en de oplosser staan in `blokken.html` in `<script id="motor">`, de levels in `<script id="levels">`.
  `blokken/motor-laden.js` haalt ze daaruit voor node, zodat er maar één versie van de code is.
- `node blokken/controleer.js`: lost elk level op en controleert of `min` klopt. **Draai dit na elke levelwijziging.**
- Oplosser: zoekt breedte-eerst het kleinste aantal zetten. Twee trucs maken hem snel: kan een steen meteen naar buiten,
  dan is dat altijd een beste zet (een leger bord maakt het alleen makkelijker); en stenen met dezelfde vorm en kleur
  zijn uitwisselbaar.
- `node blokken/levelmaker.js '{...}'` maakt kandidaten (JSON op stdout, plaatje op stderr). Twee methodes:
  - `"methode":"vol"` (beste): vult het bord met stenen op `leeg` vakjes na, kiest uitgangen en houdt alleen
    oplosbare levels. Lijkt het meest op de voorbeelden.
  - standaard: achteruit spelen (stenen door hun uitgang naar binnen schuiven en husselen): altijd oplosbaar, maar
    vaak een rommelig bord met veel gaten.
  - Opties: `w,h,kleuren,leeg,stukken,vormen,extraMin,extraMax,maxStaten,zaad,aantal`.
- Moeilijkheid = **extra zetten** (minimum min aantal stenen): hoe vaak je iets opzij moet schuiven. Plus bordgrootte,
  aantal kleuren, vormen en smalle uitgangen. Hoogstens 2 stenen mogen bij het begin meteen weg kunnen.
- Grote borden (6×6 en meer) worden traag voor de oplosser; dan `maxStaten` laag houden en vaker proberen.

## Stand van zaken
- Stap 1 (27 nov): bord, stenen met noppen, slepen, uitgangen, terug/opnieuw, sterren, Wereld 0 met 8 levels (3 tot 20 zetten).
- Stap 2 (27 nov): Wereld 1 Opruimdag. Pa (getekend gezichtje met ballon boven het bord; 30 nov jonger gemaakt: volle bos bruin haar met kuif, kort baardje, zwart brilletje, op verzoek van Marcel want hij leek op een opa) zegt de tip van het level,
  roept AU! bij elke zet boven het minimum en reageert op de sterren. Kauwgomsteen: roze klodder met getal = hoeveel
  andere stenen er eerst weg moeten (`plak:{C:2}` in het level); tik erop = schudden + uitleg van Pa. Stenen die bij het
  begin al voor hun deur staan tellen mee (gratis naar buiten). Wereld 1 heeft 9 levels (12 tot 23 zetten); 6x7-borden bleken te traag om te maken, dus maximaal 6x6.
- Levelmaker: `"methode":"klim"` (oplosbaar bord stap voor stap moeilijker maken, goed tot 5x6) en `"kauwgom":n` (kiest
  pas na het zoeken op welke steen een klodder het meeste extra zetten kost; probeert getallen tot plakMax+2).
  Voor 6x6 en groter werkt `"methode":"vol"` met `"kauwgom"` beter. Onoplosbare borden kosten de oplosser veel tijd:
  houd `maxStaten` laag (20.000-60.000).
- Stap 3 (30 nov): **Wereld 2 Verhuisdag** = reddingslevels (idee uit voorbeeld-4): alleen het gele stuk met de pijl
  (`doel:'A'`) moet eruit, de rest mag blijven liggen; zwarte dozen (`k`) hebben geen deur en kunnen alleen opzij.
  De deur van het doel knippert. 10 levels (4 tot 16 zetten), vanaf level 7 ook kauwgom. Oplosser: klaar = doel weg;
  'snel eruit' geldt dan alleen voor het doel (andere stenen eruit halen kost een zet en is niet altijd nodig).
  Levelmaker: `"methode":"redding"` met `doel` (grote vormen B32, B23, B42, B24, BL, BT, BU, BE, O3), `zwart`, `min`, `max`.
- **Scorebord** (30 nov), net als Fladderfeest/Pixelpikkers via `extra/scorebord.gs` (geen wijziging aan het script nodig):
  knop 🏆 Scorebord in het menu. Onderdeel `noppen`, modus `sterren`, score = sterren × 1000 + (999 − zetten te veel),
  op het bord getoond als "N ⭐". Automatisch insturen na een nieuw record, alleen met een gekozen naam en alleen als het
  beter is dan `noppen_ingestuurd:<naam>`; laatste lijst in `noppen_bord` voor offline. Bij het openen wordt een eerder
  mislukte inzending opnieuw geprobeerd. Geen herstel vanaf het bord (het bord kent alleen het totaal, niet de levels).
  Let op: verandert de `min` van een level, dan verandert ook de sterrentelling.
- Scorebord aangepast (1 dec, wens Marcel): het aantal zetten te veel staat niet meer op het bord (telt nog wel stil mee bij
  gelijke sterren). **Scorebord per bord**: na elk level in het eindvenster de top 5 van dat bord (wie in hoeveel zetten).
  Onderdeel `noppen_<level>` (w1-9 -> `noppen_w1_9`), modus `zetten`, score = 1000 - zetten (hoger is beter, dus geen
  wijziging aan het script nodig); getoond als zetten. Ingestuurd per level in `noppen_lvIngestuurd:<naam>`; bij het
  openen wordt wat nog niet ingestuurd is alsnog verstuurd, één voor één. `herstelVanBord`: staat je naam in de top 10
  van een bord en mis je dat level lokaal (of is het lokaal slechter), dan wordt het teruggezet (alleen verbeteren).
- Tips/hints: nog niet ingebouwd (zie het gesprek van 1 dec); idee: knop 💡 die de volgende beste zet aanwijst (de
  oplosser rekent vanaf de huidige stand), maar dan maximaal 2 sterren.
- 1 dec: Marcel liep vast bij w1-8 "Twee klodders" (volle kaart, 23 zetten, weinig keus bij de start), maar vond het met de
  volgorde wel: het level blijft zoals het is. Belangrijk inzicht: **er bestaan geen doodlopende standen** (schuiven is altijd
  terug te draaien en een steen eruit maakt het bord alleen leger), dus vastlopen = de volgende zet niet zien. De oplosser kan
  nu ook de zetten teruggeven (`los(lv,max,{pad:true,vanaf})`), handig voor een tip-knop als die er ooit komt.
- **Tip-knop** (1 dec, wens Marcel): knop 💡 Tip onderaan. Staat er een steen klaar om gratis naar buiten te duwen, dan
  wijst hij die aan; anders rekent de oplosser vanaf de huidige stand (`los(lv,400000,{pad:true,vanaf:pos})`) en toont de
  eerste zet: de steen knippert met een witte rand, een stippellijn waar hij heen moet, en een pijl als hij daarna de deur
  uit moet. Pa zegt er iets bij. Met een tip telt het level als minstens min+1 zetten (hooguit 2 sterren), ook voor het
  scorebord. De tip verdwijnt na de volgende zet of ↶.
- **Wereld 3 Pakjesavond** (1 dec, idee Marcel): pakjes met letters A, B, C, D moeten op volgorde naar buiten (`volg:{C:1,F:2}`);
  stenen zonder letter mogen altijd. Het pakje dat aan de beurt is gloeit goud; te vroeg tegen de deur = tegengehouden + Pa
  "Ho! Eerst pakje A". Levelmaker: optie `"volgorde":n` (kiest na het zoeken welke stenen de letters krijgen, zodat het
  het meeste extra zetten kost). Bestaande levels worden niet aangepast (afspraak met Marcel).
  Wereld 3 heeft 12 levels: 1-8 pakjes (12 tot 19 zetten; 6x6 met 4 pakjes bleek te traag om te maken, dus 5x5/5x6 met 2-3
  pakjes), 9-12 **chocoladeletters**: reddingslevels met een bruine letter als doel (kleur `c`), A van Anja (9 zetten),
  D van Dana (10), M van Marcel (12), eindbaas B van Ben (14). Lettervormen `LA`, `LB`, `LD`, `LM` in de levelmaker
  (`"doelKleur":"c"`); gaatjes in een letter blijven altijd leeg (een steentje daarin kan nooit meer weg).
- **Werelden gewisseld** (1 dec, wens Marcel): Pakjesavond is nu Wereld 2 en Verhuisdag Wereld 3. De level-id's zijn vaste
  codes voor voortgang en scorebord en zijn NIET hernoemd: Pakjesavond = `w3-1..12`, Verhuisdag = `w2-1..10`. De volgorde in
  het spel komt uit de volgorde van `WERELDEN`. Een level dat je al gehaald hebt blijft open (`open()`), ook als het level
  ervoor (door de nieuwe volgorde) nog niet gehaald is.
- **Pakjesavond is een bonuswereld** (1 dec, wens Marcel; `bonus:true` in `WERELDEN`): level 1 staat voor iedereen open,
  daarna op volgorde. De wereld erna (Verhuisdag) wacht niet op de bonus maar op Opruimdag. Regel in `open()`.
- **Wereld 4 De kledingkast** (1 dec, idee Marcel: maatdeuren; ids `w4-1..11`, met Pa): een deur met stippen
  (`maat:true` in `uit`) laat alleen een steen door die *precies* zo breed is als de deur (breedte = hoe breed de steen is
  langs die rand: een liggende 2x1 past door een zijdeur van maat 1). Grijze deur = `k:'x'`: elke kleur, altijd een
  maatdeur. Regel in `deurPast()`/`breedte()` in de motor; `uitgang(...,negeerMaat)` ziet dat een steen *bijna* paste:
  dan bonk en Pa ("Te smal! Deze deur wil precies 2 breed.", "Past niet! Dan ben je gegroeid, niet de kast gekrompen.").
  Levels 1-2 met de hand (uitleg maatdeur, uitleg grijze deur), 3-9 levelmaker (`"maat":2,"grijs":1` = zoveel keer
  een deur een maatdeur maken of een grijze erbij zetten, steeds de keuze die de meeste zetten kost; `"zonder":"k"`: geen
  zwarte stenen, die lijken op de grijze deur), 8 tot 21 zetten. Slot: **regenboogkamer** (6 kleuren, 20 zetten) en
  eindbaas **regenboogkast** (7 kleuren, 16 zetten, optie `"alleKleuren":1`). Wit deurtje heeft donkere stippen.
- **Versnipperaar** (2 dec, idee Marcel uit de advertentie `blokken/voorbeeld/voorbeeld-5.png`, level 2 van het origineel):
  een steen die naar buiten gaat schuift rustig de deur in (alleen binnen het bord getekend, de deur 'eet' hem op) en aan de
  buitenkant komen reepjes in zijn kleur naar buiten (`versnipper()`, lijst `snip`); de deur trilt en er klinkt een
  versnippergeluid (`geluid('schred')`, ruis met 38 Hz brom).
- **Uiterlijk Pakjesavond** (2 dec, wens Marcel: "de eerste levels lijken veel op de eerdere"): alleen in die wereld
  (`thema:'sint'` in `WERELDEN`, `sint()`) zijn alle stenen ingepakte pakjes (papier met stippen/strepen/sterretjes per steen,
  lint kruiselings door het midden met een strik; pakjes met een letter krijgen een goud lint (rood op geel/oranje) en het
  kaartje in plaats van de strik). De chocoladeletter (kleur `c` in een reddingslevel) is chocola met schuine randjes en
  glans, zonder noppen. Rode rand met gouden stiksel, pepernoten die op de achtergrond vallen, en als het level klaar is
  wordt er een hand pepernoten over het bord gestrooid (`strooien()`). Kleuren van de stenen blijven gelijk (deuren!).
- **Wereld 5 De klusweek** (2 dec, idee 6 van de lijst, gekozen door Marcel; ids `w5-1..11`, met Pa, `thema:'klus'` =
  verfspetters op de rand): **verfpotten** `verf:[{x,y,k}]`. Laat je een steen los terwijl hij op een pot ligt, dan krijgt
  hij die kleur (`verfOp()` in de motor, `verven()` in het spel; over een pot heen slepen doet niets, door een deur gaan kan
  alleen met de kleur die hij al had). Kleur `h` = **kaal hout** (met houtnerf): daar is geen deur voor, eerst verven.
  De oplosser houdt de kleur van elke steen bij in de stand (`pos[N+i]`, `uitPad` per kleur); `los(...,{kleur})` voor de tip.
  Ongedaan maken zet ook de kleuren terug. Levels 1-2 met de hand (uitleg hout, overschilderen), 3-11 levelmaker
  (`"verf":n` = zoveel keer een pot op een leeg vakje zetten en een steen kaal hout (`"hout":1`) of een verkeerde kleur
  geven, steeds de keuze die de meeste zetten kost). 8 tot 26 zetten, eindbaas **het tuinhuis** 32 zetten.
  Test: scratchpad `speel3.js` speelt verflevels in de browser uit langs de oplossing van `los()`.
- **Ideeënlijst** (1 dec, met Marcel; 1-3 en 6 zijn gedaan):
  1. Chocoladeletters (reddingslevels met een bruine letter als doel, letters van de namen B/D/M/A, samen een woord) — als slot
     van Pakjesavond. Advies: als eerste.
  2. Maatdeuren (idee Marcel): deur met stippen laat alleen een steen door die *precies* zo breed is; eventueel grijze
     maatdeuren voor elke kleur.
  3. Regenboogkamer: 8-9 kleuren, elk een klein deurtje.
  4. Liften (uit het origineel): een stuk rand/rij schuift na elke zet een vakje op en neemt stenen mee.
  5. Glijvloer (ijs): steen glijdt door tot hij ergens tegenaan stoot.
  6. Verfpot-vakje: steen krijgt de kleur van de pot.
  7. Steenmachine (uit het origineel: blokgeneratoren): na een steen eruit komt er uit een buis een nieuwe.
  Verder nog: slot + sleutel, regenboogsteen, havenwereld met deuren die van kleur wisselen.
- Over het origineel (App Store, 1 dec): Grand Games, 4,7 sterren uit 401K beoordelingen; heeft liften en blokgeneratoren,
  maar ook een harde tijdslimiet (~55 s), levens en betaalde hulpmiddelen; klachten over te weinig tijd en slecht zichtbare
  paars/blauw-deuren voor kleurenblinden. Wij: geen tijdslimiet, niets te koop, gratis tip.
