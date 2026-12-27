# "Slopen!": eigen nummer voor Break the Wall (27 dec), rustig-hard-rustig-hard met een hamer. Maakt klank/liedjes/slopen.json.
# Gebruik: python3 extra/maak_slopen.py
import json
T = 60 / 138  # seconden per tel
g, z, b, h, p, d = [], [], [], [], [], []   # harde gitaar, rustige gitaar, bas, hamer, piano, drums
def n(l, tel, duur, m, v): l.append([round(tel * T, 4), round(duur * T, 4), m, v])
# de riff: 2 maten, (tel, duur, noot); laatste twee tellen leeg voor de kreet "SLO-PEN!"
RIFF = [(0, .5, 45), (.5, .5, 45), (1.5, .5, 48), (2, .5, 45), (2.5, .5, 51), (3, .5, 50), (3.5, .5, 48), (4, .5, 45), (4.5, .5, 43), (5, .75, 45)]
def drums(t, hard, kreet=True):
    for k in range(8):
        stil = kreet and k >= 6
        if stil: n(d, t + k, .1, 38, 1); n(d, t + k, .1, 36, 1); continue
        n(d, t + k, .1, 38 if k % 2 else 36, 1 if hard else .6)
        if k % 4 == 2: n(d, t + k + .5, .1, 36, .8 if hard else .5)
        for u in (0, .5): n(d, t + k + u, .05, 42, .7 if hard else .45)
def hamer(t): n(h, t + 6, .3, 81, .9); n(h, t + 7, .6, 76, 1)          # ting-tang op de plek van SLO-PEN
def rustig(t):
    for (a, l, m) in RIFF: n(z, t + a, l * .9, m + 12, .75)
    for a, l, m in RIFF: n(b, t + a, l * .85, m - 12, .55)
    drums(t, False); hamer(t)
def hard(t, op=0):
    for a, l, m in RIFF:
        for x in (0, 7, 12): n(g, t + a, l * .95, m + x + op, .95)
        n(b, t + a, l * .95, m - 12 + op, 1)
    drums(t, True); hamer(t)
def refrein(t):   # lange akkoorden F - G - Am - C/E, riffje eroverheen
    for i, r in enumerate((41, 43, 45, 40)):
        for k in range(4):
            for x in (0, 7, 12): n(g, t + i * 4 + k, .9 if k else 1, r + x, .9 if k == 0 else .7)
            for u in (0, .5): n(b, t + i * 4 + k + u, .45, r - 12 if r > 40 else r, .85)
    for i in range(2): drums(t + i * 8, True, i == 1)
    for a, l, m in ((0, 1.5, 72), (1.5, .5, 69), (2, 1, 72), (3, 1, 74), (4, 1.5, 74), (5.5, .5, 71), (6, 2, 67), (8, 1.5, 69), (9.5, .5, 72), (10, 1, 76), (11, 1, 74), (12, 1.5, 76)): n(z, t + a, l * .95, m, .9)
    hamer(t + 8)
def kroeg(t):   # koffiepauze: dezelfde riff op de kroegpiano
    for a, l, m in RIFF: n(p, t + a, l * .9, m + 27 - 3, .9); n(p, t + a, l * .9, m + 36, .8)
    for k in range(6):
        if k % 2 == 0: n(p, t + k, .8, 33 if k != 2 else 40, .8); n(p, t + k, .8, 45 if k != 2 else 52, .6)
        else:
            for m in (57, 60, 64): n(p, t + k, .4, m, .5)
    hamer(t)
t = 0
for k in range(4): n(h, k, .4, 76 if k % 2 else 81, .8)   # aftellen met de hamer
t = 4
for deel in 'RRHHRRHHFFKKHHFFHHH':
    {'R': rustig, 'H': hard, 'K': kroeg, 'F': refrein}[deel](t); t += 16 if deel == 'F' else 8
for x in (0, 7, 12): n(g, t, 3, 45 + x, 1)
n(b, t, 3, 33, 1); n(d, t, .1, 36, 1); n(d, t, .1, 38, 1); n(h, t + 3, 1, 88, 1); t += 5
S = lambda naam, ins, vol, l, **k: dict(naam=naam, ins=ins, vol=vol, hoog=60, noten=sorted(l), **k)
uit = dict(duur=round(t * T, 2), sporen=[S('gitaar', 'distortion_guitar', .16, g), S('rustig', 'acoustic_guitar_nylon', .42, z), S('bas', 'electric_bass_pick', .42, b),
    S('hamer', 'glockenspiel', .3, h), S('piano', 'acoustic_grand_piano', .36, p), dict(naam='drums', drum=True, hoog=0, noten=sorted(d))])
json.dump(uit, open('klank/liedjes/slopen.json', 'w'), separators=(',', ':')); print(uit['duur'], 's')
