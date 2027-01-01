"""Quiz com velas reais de BTC, visual de exchange: python binance.py [pasta-de-saida]
Usa trechos.json (gerado por achar_trechos.py). Requer: numpy, soundfile, Node com Playwright, ffmpeg."""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
aqui = os.path.dirname(os.path.abspath(__file__))
dest = sys.argv[1] if len(sys.argv) > 1 else "."
Q = json.load(open(os.path.join(aqui, "trechos.json")))
textos = json.load(open(os.path.join(aqui, "quiz.json")))["tela"]
tela = dict(textos, comenta="Did you get it? Comment 👇")
ev = {"conta": 1.5, "revela": 6.5, "explica": 10.0, "dur": 3.8, "volta": 21.6}
total, sr = 22.8, 44100
mix = np.zeros(int(total*sr), np.float32)
def tom(freq, dur, vol, ini):
    x = np.arange(int(dur*sr))/sr; i = int(ini*sr)
    mix[i:i+len(x)] += (vol*np.sin(2*np.pi*freq*x)*np.exp(-x*6/dur)*np.minimum(1, x*400)).astype(np.float32)
for k in range(5):
    tom(1200 if k >= 3 else 900, .09, .35, ev["conta"]+k); tom(110, .18, .3, ev["conta"]+k)
for j, f in enumerate((660, 880, 1320)): tom(f, .6, .22, ev["revela"]+1.5+j*.09)
for k in range(3): tom(520+k*130, .25, .2, ev["explica"]+k*ev["dur"])
x = np.arange(len(mix))/sr   # fundo discreto que fecha em ciclo, para o loop
mix += (.018*(np.sin(2*np.pi*110*x)+np.sin(2*np.pi*165*x))*(.7+.3*np.cos(2*np.pi*x/total*6))).astype(np.float32)
d = tempfile.mkdtemp(); sf.write(f"{d}/a.wav", np.clip(mix, -1, 1), sr)
ordem = [("falso", "FAKE BREAKOUT"), ("topo", "DOUBLE TOP"), ("bull", "BULL FLAG")]
passos = {
  "falso": ["Price poked above resistance. It looked like a breakout.",
            "But the MA(99) was right above: a second barrier.",
            "It fell back below the level. Buyers got trapped and volume exploded."],
  "topo": ["Two highs at almost the same price: sellers defending that zone.",
           "Price was below the MA(99): the bigger trend was already down.",
           "It broke the low between the tops. That confirms the pattern."],
  "bull": ["First, a strong rally: buyers in control.",
           "Then a small, calm pullback: the flag. Sellers could not push it down.",
           "It broke out of the flag with a big volume spike."],
}
for n, (nome, rotulo) in enumerate(ordem):
    json.dump({"nome": nome, "rotulo": rotulo, "passos": passos[nome], "trecho": Q[nome], "tela": tela, "ev": ev, "total": total, "audio": f"{d}/a.wav"}, open(f"{d}/t.json", "w"))
    saida = os.path.join(dest, f"btc_quiz_{n+1}")
    args = ["node", f"{aqui}/binance.js", f"{d}/t.json", saida + ".mp4"]
    if os.environ.get("STILLS"):
        args = args[:3] + [saida, "12.5,16.3,20"]
    subprocess.run(args, check=True)
