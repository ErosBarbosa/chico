"""Quiz estilo corretora, uma pergunta por vídeo: python broker.py [pasta-de-saida]
Usa as rodadas de quiz.json. Requer: numpy, soundfile, Node com Playwright, ffmpeg."""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
aqui = os.path.dirname(os.path.abspath(__file__))
dest = sys.argv[1] if len(sys.argv) > 1 else "."
Q = json.load(open(os.path.join(aqui, "quiz.json")))
tela = dict(Q["tela"], ativo="DEMO/USD", pergunta="BUY or SELL?", comenta="Did you get it? Comment 👇")
ev = {"conta": 1.5, "revela": 6.5, "volta": 11.8}
total, sr = 13.0, 44100
mix = np.zeros(int(total*sr), np.float32)
def tom(freq, dur, vol, ini):
    x = np.arange(int(dur*sr))/sr; i = int(ini*sr)
    mix[i:i+len(x)] += (vol*np.sin(2*np.pi*freq*x)*np.exp(-x*6/dur)*np.minimum(1, x*400)).astype(np.float32)
for k in range(5):
    tom(1200 if k >= 3 else 900, .09, .35, ev["conta"]+k); tom(110, .18, .3, ev["conta"]+k)
for j, f in enumerate((660, 880, 1320)): tom(f, .6, .22, ev["revela"]+1.5+j*.09)
x = np.arange(len(mix))/sr   # fundo discreto que fecha em ciclo, para o loop
mix += (.018*(np.sin(2*np.pi*110*x)+np.sin(2*np.pi*165*x))*(.7+.3*np.cos(2*np.pi*x/total*6))).astype(np.float32)
d = tempfile.mkdtemp(); sf.write(f"{d}/a.wav", np.clip(mix, -1, 1), sr)
for n, r in enumerate(Q["rodadas"]):
    json.dump({"n": n, "rodada": r, "tela": tela, "ev": ev, "total": total, "audio": f"{d}/a.wav"}, open(f"{d}/t.json", "w"))
    saida = os.path.join(dest, f"buy_or_sell_{n+1}")
    args = ["node", f"{aqui}/broker.js", f"{d}/t.json", saida + ".mp4"]
    if os.environ.get("STILLS"):
        args = args[:3] + [saida, "0,3,10.5,12.97"]
    subprocess.run(args, check=True)
