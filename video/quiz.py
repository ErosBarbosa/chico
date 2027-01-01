"""Gera o quiz (sem narração): python quiz.py [saida.mp4]
Requer: pip install numpy soundfile; Node com Playwright; ffmpeg."""
import json, sys, subprocess, tempfile, os
import numpy as np, soundfile as sf
out = sys.argv[1] if len(sys.argv) > 1 else "quiz.mp4"
aqui = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(aqui, "quiz.json")))
sr = 44100
sons, tempos = [], []
def tom(freq, dur, vol, ini):
    x = np.arange(int(dur*sr))/sr
    sons.append((ini, (vol*np.sin(2*np.pi*freq*x)*np.exp(-x*5/dur)).astype(np.float32)))
t = 0.0
for r in T["rodadas"]:
    ini, pergunta = t, t + 3.2
    conta = pergunta + .3
    for k in range(3): tom(900, .18, .3, conta+k)
    revela = conta + 3
    tom(180, .5, .35, revela)
    for j, f in enumerate((523, 659, 784)): tom(f, .45, .18, revela+1.7+j*.09)
    t = revela + 4.2
    tempos.append({"ini": ini, "pergunta": pergunta, "conta": conta, "revela": revela})
T.update(tempos=tempos, fim=t, total=t+3)
mix = np.zeros(int(T["total"]*sr), np.float32); x = np.arange(len(mix))/sr
for i in range(int(T["total"]/2)+1):
    s = (x >= i*2) & (x < (i+1)*2); l = x[s]-i*2
    notas = [(110,164.8,220),(87.3,130.8,174.6),(98,146.8,196),(82.4,123.5,164.8)][i % 4]
    mix[s] += sum(np.sin(2*np.pi*f*l) for f in notas) * .012 * np.minimum(1, np.minimum(l*3, (2-l)*3))
for ini, a in sons:
    i = int(ini*sr); n = min(len(a), len(mix)-i); mix[i:i+n] += a[:n]
d = tempfile.mkdtemp(); T["audio"] = f"{d}/a.wav"
sf.write(T["audio"], np.clip(mix, -1, 1), sr); json.dump(T, open(f"{d}/t.json", "w"))
args = ["node", f"{aqui}/quiz.js", f"{d}/t.json", out]
if os.environ.get("STILLS"):
    pts = [v for e in tempos for v in (e["conta"]+1.2, e["revela"]+3.5)] + [tempos[0]["pergunta"]-1, T["fim"]+1]
    args = args[:3] + [os.environ["STILLS"], ",".join(map(str, pts))]
print("duração", round(T["total"], 1)); subprocess.run(args, check=True)
