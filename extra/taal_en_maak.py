import json, importlib.util, sys
spec = importlib.util.spec_from_file_location('taal_en', sys.argv[2] if len(sys.argv) > 2 else 'extra/taal_en.py'); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
js = """// Engelse teksten voor Pizzabaas 2 (de vertaler in pizzabaas2.html vervangt Nederlandse tekst op het scherm hierdoor).
// W = vaste zinnen en woorden (de langste eerst), P = patronen met {n} (een getal) of {x} (een stukje tekst). Gemaakt met extra/taal_en.py.
window.TAAL_EN = { W: %s, P: %s,
  dagen: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
  maanden: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'] };
""" % (json.dumps(m.W, ensure_ascii=False, indent=0), json.dumps(m.P, ensure_ascii=False))
open(sys.argv[1], 'w', encoding='utf-8').write(js)
print(len(m.W), len(m.P))
