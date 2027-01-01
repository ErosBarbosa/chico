"""Gera o quiz: python quiz.py <pasta-do-modelo-de-voz> [saida.mp4]  (mesmos requisitos do gerar.py)"""
import json, sys, subprocess, tempfile, os
import numpy as np, soundfile as sf
from piper import PiperVoice, SynthesisConfig
m = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else "quiz.mp4"
aqui = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(aqui, "quiz.json")))
voz = PiperVoice.load(f"{m}/pt_BR-faber-medium.onnx")
def falar(texto):
    p = list(voz.synthesize(texto, syn_config=SynthesisConfig(length_scale=0.93)))
    return np.concatenate([c.audio_float_array for c in p]).astype(np.float32), p[0].sample_rate
sr = falar("a")[1]
sons, legendas, tempos = [], [], []
def tom(freq, dur, vol, ini):
    x = np.arange(int(dur*sr))/sr
    sons.append((ini, (vol*np.sin(2*np.pi*freq*x)*np.exp(-x*5/dur)).astype(np.float32)))
def fala(texto, ini):
    a = falar(texto)[0]; d = len(a)/sr
    sons.append((ini, a*(.85/max(.01, np.abs(a).max()))))
    p = texto.split(); grupos = [" ".join(p[i:i+4]) for i in range(0, len(p), 4)]; t = ini
    for g in grupos:
        dg = d*(len(g)+1)/(len(texto)+1); legendas.append([t, t+dg, g]); t += dg
    return ini+d
t = fala(T["abertura"], .2) + .3
for i, r in enumerate(T["rodadas"]):
    ini = 0 if i == 0 else t
    fim_intro = fala(r["intro"], t)
    pergunta = max(fim_intro + .3, t + 3.2)
    conta = fala("Sobe ou desce?", pergunta) + .2
    for k in range(3): tom(900, .18, .3, conta+k)
    revela = conta + 3
    tom(180, .5, .35, revela)
    for j, f in enumerate((523, 659, 784)): tom(f, .45, .18, revela+1.7+j*.09)
    t = fala(r["resposta"], revela+1.7) + 1.0
    tempos.append({"ini": ini, "pergunta": pergunta, "conta": conta, "revela": revela})
T.update(tempos=tempos, legendas=legendas, fim=t, total=fala(T["final"], t+.2)+1.0)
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
