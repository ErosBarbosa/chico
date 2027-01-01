"""LTB no gráfico de 1 minuto, payout 87% (simulação):
python ltb_1min.py <BTCUSDT-1s-*.zip ...> <pasta-de-saida>
Dados: https://data.binance.vision (data/spot/daily/klines/BTCUSDT/1s)."""
import io, json, os, subprocess, sys, tempfile, zipfile
import numpy as np, soundfile as sf
aqui = os.path.dirname(os.path.abspath(__file__))
dest = sys.argv[-1]
# LTB de 1 min: dois topos descendentes e um terceiro toque, que caiu no minuto seguinte
best = None
for arq in sys.argv[1:-1]:
    z = zipfile.ZipFile(arq)
    D = np.loadtxt(io.TextIOWrapper(z.open(z.namelist()[0])), delimiter=",", usecols=(0,1,2,3,4))
    t0 = D[:, 0] / (1000 if D[0, 0] > 1e14 else 1)
    sec = D[:, 4]
    M = [[int(t0[i]), D[i, 1], D[i:i+60, 2].max(), D[i:i+60, 3].min(), D[i+59, 4]] for i in range(0, len(D)-59, 60)]
    L = -np.array([k[2] for k in M]); H = -np.array([k[3] for k in M]); C = -np.array([k[4] for k in M]); O = -np.array([k[1] for k in M])
    for i in range(45, len(M)-2):
        a = i-33; l = L[a:i+1]; h = H[a:i+1]; cl = C[a:i+1]; n = len(l)
        faixa = h.max()-l.min()
        if faixa < 120 or cl[-1]-cl[0] < .35*faixa or cl[-1] < O[i]: continue
        tol = .035*faixa
        fundos = [k for k in range(2, n-4) if l[k] == l[max(0, k-3):k+4].min()]
        for x in fundos:
            for y in fundos:
                if y-x < 8 or l[y] <= l[x] or n-1-y < 7: continue
                m = (l[y]-l[x])/(y-x); linha = l[x]+m*(np.arange(x, n)-x)
                if (l[x:]-linha).min() < -tol: continue
                toque = abs(l[-1]-linha[-1])
                if toque > tol or (h[y:-1]-linha[y-x:-1]).max() < .2*faixa: continue
                prox = sec[(i+1)*60:(i+2)*60]; ganho = -prox[-1]-C[i]
                if ganho < 30: continue
                score = (y-x)/n*2 - toque/tol + ganho/faixa*3 - (x/n)
                if best is None or score > best[0]: best = (score, M[a:i+1], prox.tolist(), float(-C[i]), x, y, [k[4] for k in M[a-20:a]])
_, velas, segundos, entrada, p1, p2, pre = best
ev = {"conta": 1.5, "analise": 5.5, "dur": 2.2, "call": 12.1, "anda": 13.4, "fecha": 21.4}
rodadas = [dict(velas=velas, segundos=segundos, entrada=entrada, sobe=False, ganhou=True, delta=8.7, antes=100.0,
                depois=108.7, ini=0, martelo=True, lta=[p1, p2], pre=pre, **ev)]
if os.environ.get("SO_DADOS"):
    json.dump(rodadas[0], open(os.environ["SO_DADOS"], "w")); sys.exit()
t = 24.2
print("lta", p1, p2, velas[-1][0], entrada, "->", segundos[-1])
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
saida = os.path.join(dest, "ltb_1min")
args = ["node", f"{aqui}/binarias.js", f"{d}/t.json", saida+".mp4"]
if os.environ.get("STILLS"):
    pts = [3, 7, 9.4, 11.5, 18, 23]
    args = args[:3] + [saida, ",".join(map(str, pts))]
print("duração", round(total, 1)); subprocess.run(args, check=True)
