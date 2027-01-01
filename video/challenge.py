"""Desafio $100 (simulação com velas reais de BTC): python challenge.py [pasta-de-saida]
Usa trechos.json. Cada operação arrisca $10 para ganhar $15; o resultado sai do preço real.
Requer: numpy, soundfile, Node com Playwright, ffmpeg."""
import json, os, subprocess, sys, tempfile, datetime
import numpy as np, soundfile as sf
aqui = os.path.dirname(os.path.abspath(__file__))
dest = sys.argv[1] if len(sys.argv) > 1 else "."
Q = json.load(open(os.path.join(aqui, "trechos.json")))
EPISODIO = 1
ARRISCA, GANHA, saldo = 10, 15, 100
rodadas, t = [], 1.6
for nome, compra, aberta in [("falso", False, False), ("falha", True, False), ("topo", False, True)]:
    r = Q[nome]; K = r["velas"]; corte = r["inicio"]+r["n_antes"]-1
    vis = K[r["inicio"]:corte+1]
    entrada = K[corte][4]; d = (max(k[2] for k in vis)-min(k[3] for k in vis))/2; s = 1 if compra else -1
    x = {"velas": K, "inicio": r["inicio"], "corte": corte, "compra": compra, "aberta": aberta,
         "entrada": entrada, "stop": entrada-s*d, "alvo": entrada+s*1.5*d, "antes": saldo}
    if not aberta:
        for i in range(corte+1, len(K)):
            perdeu = K[i][3] <= x["stop"] if compra else K[i][2] >= x["stop"]
            ganhou = K[i][2] >= x["alvo"] if compra else K[i][3] <= x["alvo"]
            if perdeu or ganhou:
                x.update(fim=i, ganhou=not perdeu, delta=GANHA if not perdeu else -ARRISCA); break
        else:
            sys.exit(f"{nome}: operação não fechou nos dados")
        saldo += x["delta"]
    x["depois"] = saldo
    x["ini"] = t; x["conta"] = t+1.0; x["call"] = x["conta"]+4; x["anda"] = x["call"]+1.2
    x["fecha"] = x["anda"]+3.0; t = x["call"]+2.6 if aberta else x["fecha"]+2.6
    rodadas.append(x)
    print(nome, datetime.datetime.fromtimestamp(K[corte][0]/1000, datetime.timezone.utc), x.get("delta", "aberta"), saldo)
total, sr = t+1.0, 44100
mix = np.zeros(int(total*sr), np.float32)
def tom(freq, dur, vol, ini):
    x = np.arange(int(dur*sr))/sr; i = int(ini*sr); n = min(len(x), len(mix)-i)
    mix[i:i+n] += (vol*np.sin(2*np.pi*freq*x)*np.exp(-x*6/dur)*np.minimum(1, x*400)).astype(np.float32)[:n]
for x in rodadas:
    for k in range(4): tom(1200 if k >= 2 else 900, .09, .3, x["conta"]+k); tom(110, .18, .28, x["conta"]+k)
    tom(520, .25, .3, x["call"])
    if not x["aberta"]:
        for j, f in enumerate((660, 880, 1320) if x["ganhou"] else (330, 247, 165)): tom(f, .6, .25, x["fecha"]+j*.12)
for j in range(int(total/.5)): tom(55 if j % 8 < 4 else 49, .4, .12, j*.5)
d = tempfile.mkdtemp(); sf.write(f"{d}/a.wav", np.clip(mix, -1, 1), sr)
json.dump({"ep": EPISODIO, "rodadas": rodadas, "total": total, "audio": f"{d}/a.wav"}, open(f"{d}/t.json", "w"))
saida = os.path.join(dest, f"desafio_100_ep{EPISODIO}")
args = ["node", f"{aqui}/challenge.js", f"{d}/t.json", saida+".mp4"]
if os.environ.get("STILLS"):
    pts = [.8]
    for x in rodadas: pts += [x["conta"]+1.5, x["call"]+.8] + ([] if x["aberta"] else [x["fecha"]+1.5])
    pts.append(total-.6); args = args[:3] + [saida, ",".join(map(str, pts))]
print("duração", round(total, 1)); subprocess.run(args, check=True)
