"""Gera o quiz (sem narração): python quiz.py [saida.mp4]
Requer: pip install numpy soundfile; Node com Playwright; ffmpeg."""
import json, sys, subprocess, tempfile, os
import numpy as np, soundfile as sf
out = sys.argv[1] if len(sys.argv) > 1 else "quiz.mp4"
aqui = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(aqui, "quiz.json")))
sr = 44100
sons, tempos = [], []
rng = np.random.default_rng(3)
def onda(dur): return np.arange(int(dur*sr))/sr
def poe(a, ini): sons.append((max(0, ini), a.astype(np.float32)))
def tom(freq, dur, vol, ini):
    x = onda(dur); poe(vol*np.sin(2*np.pi*freq*x)*np.exp(-x*5/dur), ini)
def bumbo(ini, vol=.45):
    x = onda(.3); poe(vol*np.sin(2*np.pi*(48*x+4*(1-np.exp(-x*28))))*np.exp(-x*11), ini)
def ruido(dur, vol, ini, env):
    x = onda(dur); n = np.diff(rng.standard_normal(len(x)+1)); poe(vol*n*env(x/dur), ini)

t = 0.0
for r in T["rodadas"]:
    ini, pergunta = t, t + 3.6
    conta = pergunta + .4
    for k in range(3): tom(880+k*220, .22, .28, conta+k); bumbo(conta+k, .5); bumbo(conta+k+.22, .3)
    revela = conta + 3
    ruido(3, .09, conta, lambda u: u**3)                       # subida de tensao
    x = onda(3); poe(.07*np.sin(2*np.pi*(200*x+100*x*x))*(x/3)**2, conta)
    bumbo(revela, .9); ruido(.9, .22, revela, lambda u: np.exp(-u*6))  # impacto
    for j, f in enumerate((523, 659, 784, 1047)): tom(f, .5, .16, revela+.1+j*.07)
    ruido(.35, .12, revela+3.6, lambda u: np.sin(np.pi*u)**2)  # transicao
    t = revela + 4.0
    tempos.append({"ini": ini, "pergunta": pergunta, "conta": conta, "revela": revela})
T.update(tempos=tempos, fim=t, total=t+3)
# batida original a 128 bpm; para durante a contagem
passo = 60/128/4
baixo = [55, 55, 65.4, 55, 73.4, 55, 49, 51.9]
for i in range(int(T["total"]/passo)):
    ini = i*passo
    if any(e["conta"]-.2 <= ini < e["revela"] for e in tempos): continue
    if i % 4 == 0: bumbo(ini, .38)
    if i % 8 == 4: ruido(.18, .07, ini, lambda u: np.exp(-u*7))
    if i % 2 == 1: ruido(.04, .035, ini, lambda u: np.exp(-u*5))
    if i % 4 != 0:
        x = onda(passo); f = baixo[(i//4) % 8]
        poe(.1*np.tanh(3*np.sin(2*np.pi*f*x))*np.exp(-x*9), ini)
    if i % 2 == 0: tom(baixo[(i//16) % 8]*[8,12,16,12][(i//2) % 4], .12, .035, ini)
mix = np.zeros(int(T["total"]*sr), np.float32)
for ini, a in sons:
    i = int(ini*sr); n = max(0, min(len(a), len(mix)-i)); mix[i:i+n] += a[:n]
mix = np.tanh(mix*1.2)*.9
d = tempfile.mkdtemp(); T["audio"] = f"{d}/a.wav"
sf.write(T["audio"], mix, sr); json.dump(T, open(f"{d}/t.json", "w"))
args = ["node", f"{aqui}/quiz.js", f"{d}/t.json", out]
if os.environ.get("STILLS"):
    pts = [v for e in tempos for v in (e["conta"]+1.25, e["revela"]+.2, e["revela"]+3.0)] + [tempos[0]["pergunta"]-1, T["fim"]+1]
    args = args[:3] + [os.environ["STILLS"], ",".join(map(str, pts))]
print("duração", round(T["total"], 1)); subprocess.run(args, check=True)
