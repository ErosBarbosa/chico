"""Martelo no gráfico de 1 minuto, payout 87% (simulação):
python martelo_1min.py <BTCUSDT-1s-*.zip ...> <pasta-de-saida>
Dados: https://data.binance.vision (data/spot/daily/klines/BTCUSDT/1s)."""
import io, json, os, subprocess, sys, tempfile, zipfile
import numpy as np, soundfile as sf
aqui = os.path.dirname(os.path.abspath(__file__))
dest = sys.argv[-1]
# martelo de 1 min no fundo de uma queda, que subiu no minuto seguinte (escolhe o mais nítido)
best = None
for arq in sys.argv[1:-1]:
    z = zipfile.ZipFile(arq)
    D = np.loadtxt(io.TextIOWrapper(z.open(z.namelist()[0])), delimiter=",", usecols=(0,1,2,3,4))
    t0 = D[:, 0] / (1000 if D[0, 0] > 1e14 else 1)
    sec = D[:, 4]
    M = [[int(t0[i]), D[i, 1], D[i:i+60, 2].max(), D[i:i+60, 3].min(), D[i+59, 4]] for i in range(0, len(D)-59, 60)]
    for i in range(40, len(M)-2):
        _, o, h, l, c = M[i]; rng = h-l; corpo = abs(c-o); baixo = min(o, c)-l; cima = h-max(o, c)
        ant = M[i-30:i]
        if rng < 60 or c <= o or baixo < 2*corpo or baixo < .6*rng or cima > .2*rng: continue
        if l > min(k[3] for k in ant) or M[i-10][4]-M[i-1][4] < rng*.8: continue
        prox = sec[(i+1)*60:(i+2)*60]; ganho = prox[-1]-c
        if ganho < 25: continue
        score = rng/np.mean([k[2]-k[3] for k in ant]) + ganho/rng + baixo/rng*2
        if best is None or score > best[0]: best = (score, M[i-33:i+1], prox.tolist(), float(c), [k[4] for k in M[i-53:i-33]])
_, velas, segundos, entrada, pre = best
ev = {"conta": 1.5, "analise": 5.5, "dur": 2.2, "call": 12.1, "anda": 13.4, "fecha": 21.4}
rodadas = [dict(velas=velas, segundos=segundos, entrada=entrada, sobe=True, ganhou=True, delta=8.7, antes=100.0,
                depois=108.7, ini=0, martelo=True, pre=pre, **ev)]
if os.environ.get("SO_DADOS"):
    json.dump(rodadas[0], open(os.environ["SO_DADOS"], "w")); sys.exit()
t = 24.2
print("martelo", velas[-1], "->", segundos[-1])
total, sr = t, 44100
mix = np.zeros(int(total*sr), np.float32)
def tom(freq, dur, vol, ini):
    x = np.arange(int(dur*sr))/sr; i = int(ini*sr); n = min(len(x), len(mix)-i)
    mix[i:i+n] += (vol*np.sin(2*np.pi*freq*x)*np.exp(-x*6/dur)*np.minimum(1, x*400)).astype(np.float32)[:n]
for r in rodadas:
    for k in range(4): tom(900, .09, .3, r["conta"]+k)
    for k in range(3): tom(520+k*140, .25, .25, r["analise"]+k*r["dur"])
    tom(600, .2, .35, r["call"]); tom(900, .2, .3, r["call"]+.08)
    for k in range(7): tom(1400 if k >= 4 else 700, .05, .2, r["anda"]+k)
    for j, f in enumerate((660, 880, 1320) if r["ganhou"] else (330, 247, 165)): tom(f, .6, .25, r["fecha"]+j*.12)
for j in range(int(total/.5)): tom(55 if j % 8 < 4 else 49, .4, .1, j*.5)
d = tempfile.mkdtemp(); sf.write(f"{d}/a.wav", np.clip(mix, -1, 1), sr)
json.dump({"rodadas": rodadas, "total": total, "audio": f"{d}/a.wav"}, open(f"{d}/t.json", "w"))
saida = os.path.join(dest, "martelo_1min")
args = ["node", f"{aqui}/binarias.js", f"{d}/t.json", saida+".mp4"]
if os.environ.get("STILLS"):
    pts = [3, 7, 9.4, 11.5, 12.8, 18, 23]
    args = args[:3] + [saida, ",".join(map(str, pts))]
print("duração", round(total, 1)); subprocess.run(args, check=True)
