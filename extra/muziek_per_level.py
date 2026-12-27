#!/usr/bin/env python3
"""Vult de map muziek-per-level/ met kopieën van de standaardmuziek van Break the Wall: 'muziek level 1.mid' enzovoort.
Leest uit breakthewall.html welk liedje bij welk level hoort. Draai dit opnieuw als er een ander nummer bij een level komt:
  python3 extra/muziek_per_level.py
"""
import re, shutil
from pathlib import Path

R = Path(__file__).resolve().parent.parent
DOEL = R / 'muziek-per-level'
STIJL = {'piano': 'kroegpiano', 'rock': 'rockband', 'volks': 'volksorkest'}

# liedje (klank/liedjes/<naam>.json) -> midi-bestand, uit klank/liedjes/LEESMIJ.md
bron = {m[1]: m[2] for m in re.finditer(r'^\| (\w+)\.json \|.*?`midi/([\w-]+\.mid)`', (R / 'klank/liedjes/LEESMIJ.md').read_text(), re.M)}
bron['slopen'] = 'slopen-eigen-nummer.mid'
# midi-bestand -> titel, maker, licentie, uit midi/README.md
info = {m[2]: (m[1], m[3], m[4]) for m in re.finditer(r'^\| \[(.+?)\]\(\S+/([\w-]+\.mid)\) \| (.+?) \| .+? \| (.+?) \|', (R / 'midi/README.md').read_text(), re.M)}
info['slopen-eigen-nummer.mid'] = ('Slopen!', 'onszelf', 'eigen nummer')

levels = re.findall(r"\{naam:'([^']+)',id:'\w+',muziek:\{f:'(\w+)'([^}]*)\}", (R / 'breakthewall.html').read_text())
assert len(levels) >= 15, len(levels)
DOEL.mkdir(exist_ok=True)
for oud in DOEL.glob('muziek level *.mid'):
    oud.unlink()
regels = []
for i, (naam, f, rest) in enumerate(levels, 1):
    titel, maker, licentie = info[bron[f]]
    shutil.copyfile(R / 'midi' / bron[f], DOEL / f'muziek level {i}.mid')
    stijl = STIJL[re.search(r"stijl:'(\w+)'", rest)[1]]
    url = f'https://deweef.github.io/spelletjes/muziek-per-level/muziek%20level%20{i}.mid'
    regels.append(f'| [muziek level {i}]({url}) | {naam} | {titel} | {maker} | {stijl} | {licentie} |')

(DOEL / 'README.md').write_text(f'''# Muziek per level

De standaardmuziek van [Break the Wall](https://deweef.github.io/spelletjes/breakthewall.html), per level. Tik op een naam om het bestand op te slaan.

| Bestand | Level | Nummer | Van | Zo speelt onze band het | Licentie |
|---|---|---|---|---|---|
{chr(10).join(regels)}

Dit zijn kopieën van de originele MIDI's. Het spel speelt ze korter, soms sneller en met onze eigen instrumenten.
Een bestand hier vervangen verandert het spel dus niet.

- **Alleen voor jezelf andere muziek:** in het spel bij **Muziek kiezen**, dan **Bestand kiezen**.
- **Voor iedereen andere muziek:** dat gaat in `breakthewall.html` (`muziek` bij het level). Draai daarna `extra/muziek_per_level.py`, dan klopt deze map weer.
- Alle vrije MIDI's, met hun bron: [midi](../midi/README.md).
''')
print(len(levels), 'levels')
