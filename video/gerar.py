"""Gera o vídeo: python gerar.py <pasta-do-modelo-de-voz> [saida.mp4]
Voz: vits-piper-pt_BR-faber-medium (releases "tts-models" do sherpa-onnx no GitHub).
Requer: pip install piper-tts numpy soundfile; Node com Playwright; ffmpeg."""
import json, sys, subprocess, tempfile, os
import numpy as np, soundfile as sf
from piper import PiperVoice, SynthesisConfig
m = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else "fundo_duplo.mp4"
aqui = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(aqui, "roteiro.json")))
voz = PiperVoice.load(f"{m}/pt_BR-faber-medium.onnx")
cfg = SynthesisConfig(length_scale=0.93)
vozes = []
for f in T["falas"]:
    partes = list(voz.synthesize(f, syn_config=cfg)); sr = partes[0].sample_rate
    vozes.append(np.concatenate([p.audio_float_array for p in partes]).astype(np.float32))
T["starts"], T["durs"], t = [], [], 0.25
for v in vozes:
    T["starts"].append(t); T["durs"].append(len(v)/sr); t += len(v)/sr + .45
T["total"] = t + 1.0
mix = np.zeros(int(T["total"]*sr), np.float32)
# trilha original sintetizada: acordes suaves, bumbo leve e um "bip" a cada fala
x = np.arange(len(mix))/sr
for i, acorde in enumerate([(110,164.8,220),(87.3,130.8,174.6),(98,146.8,196),(82.4,123.5,164.8)]*20):
    s = (x >= i*2.4) & (x < (i+1)*2.4); l = x[s]-i*2.4
    mix[s] += sum(np.sin(2*np.pi*f*l) for f in acorde) * .012 * np.minimum(1, np.minimum(l*3, (2.4-l)*3))
def soma(onda, ini):
    i = int(ini*sr); n = min(len(onda), len(mix)-i); mix[i:i+n] += onda[:n]
k = np.arange(int(.25*sr))/sr
for i in range(int(T["total"]/.6)):
    soma((.09*np.sin(2*np.pi*(45*k+3*(1-np.exp(-k*30))))*np.exp(-k*14)).astype(np.float32), i*.6)
for st, v in zip(T["starts"], vozes):
    soma((.07*np.sin(2*np.pi*880*k)*np.exp(-k*22)).astype(np.float32), st-.15)
    soma(v*(.85/max(.01, np.abs(v).max())), st)
d = tempfile.mkdtemp(); T["audio"] = f"{d}/a.wav"
sf.write(T["audio"], np.clip(mix, -1, 1), sr)
json.dump(T, open(f"{d}/t.json", "w"))
args = ["node", f"{aqui}/render.js", f"{d}/t.json", out]
if os.environ.get("STILLS"):
    args = args[:3] + [os.environ["STILLS"], ",".join(str(s+d_*.93) for s, d_ in zip(T["starts"], T["durs"]))]
print("duração", round(T["total"],1)); subprocess.run(args, check=True)
