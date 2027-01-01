"""Quiz com uma análise de candle (martelo): python candle.py [pasta-de-saida]
Usa martelo.json (gerado por achar_martelo.py). Requer: numpy, soundfile, Node com Playwright, ffmpeg."""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
aqui = os.path.dirname(os.path.abspath(__file__))
dest = sys.argv[1] if len(sys.argv) > 1 else "."
cenas = [json.load(open(os.path.join(aqui, "martelo.json")))]
ev = {"conta": 1.5, "analise": 6.5, "dur": 2.6, "veredito": 14.6, "anda": 16.2, "fecha": 21.0}
total, sr = 24.0, 44100
mix = np.zeros(int(total*sr), np.float32)
def tom(freq, dur, vol, ini):
    x = np.arange(int(dur*sr))/sr; i = int(ini*sr); n = min(len(x), len(mix)-i)
    mix[i:i+n] += (vol*np.sin(2*np.pi*freq*x)*np.exp(-x*6/dur)*np.minimum(1, x*400)).astype(np.float32)[:n]
for k in range(5): tom(1200 if k >= 3 else 900, .09, .35, ev["conta"]+k); tom(110, .18, .3, ev["conta"]+k)
for k in range(3):
    for j, f in enumerate((520+k*90, 780+k*135)): tom(f, .25, .2, ev["analise"]+k*ev["dur"]+j*.08)
tom(70, .6, .6, ev["veredito"])
for j, f in enumerate((523, 659, 784, 1047)): tom(f, .5, .18, ev["veredito"]+j*.07)
for j, f in enumerate((660, 880, 1320)): tom(f, .6, .22, ev["fecha"]+j*.1)
for j in range(int(total/.5)): tom(55 if j % 8 < 4 else 49, .4, .09, j*.5)
d = tempfile.mkdtemp(); sf.write(f"{d}/a.wav", np.clip(mix, -1, 1), sr)
for c in cenas:
    json.dump({"cena": c, "ev": ev, "total": total, "audio": f"{d}/a.wav"}, open(f"{d}/t.json", "w"))
    saida = os.path.join(dest, "martelo")
    args = ["node", f"{aqui}/candle.js", f"{d}/t.json", saida+".mp4"]
    if os.environ.get("STILLS"):
        args = args[:3] + [saida, "3.5,8,11,13.8,15.5,18,23"]
    subprocess.run(args, check=True)
