"""Procura, em velas reais de BTCUSDT 5m, trechos para o quiz: python achar_trechos.py <pasta-com-os-zips> > trechos.json
Dados: https://data.binance.vision (data/spot/monthly/klines/BTCUSDT/5m)."""
import glob, io, json, sys, zipfile
import numpy as np
rows = []
for z in sorted(glob.glob(sys.argv[1] + "/*.zip")):
    f = zipfile.ZipFile(z); rows.append(np.loadtxt(io.TextIOWrapper(f.open(f.namelist()[0])), delimiter=",", usecols=(0,1,2,3,4,5)))
D = np.vstack(rows); t, o, h, l, c, v = D.T
N, M = 34, 14   # velas antes da pergunta e depois
best = {}
def resultado(entrada, faixa, hs, ls, compra):
    """Stop a meia faixa visivel, alvo a 1,5x o risco. Na duvida (mesma vela), conta como perda."""
    d = faixa/2; sinal = 1 if compra else -1
    for H_, L_ in zip(hs, ls):
        if (L_ <= entrada-d) if compra else (H_ >= entrada+d): return "loss"
        if (H_ >= entrada+1.5*d) if compra else (L_ <= entrada-1.5*d): return "win"
    return "open"
def guarda(nome, score, s, **extra):
    if score > best.get(nome, (0,))[0]: best[nome] = (score, s, extra)
for s in range(300, len(c)-N-M):
    a, b = s, s+N            # antes = [a,b), depois = [b,b+M)
    H, L, C = h[a:b], l[a:b], c[a:b]
    rng = H.max()-L.min(); atr = np.mean(H-L)
    if rng < 300: continue
    fut = c[b+M-1]-c[b-1]
    # bandeira de alta
    p = int(np.argmax(H))
    if 14 <= p <= N-9:
        base = L[:p].min(); pole = H[p]-base
        ret = (H[p]-L[p:].min())/pole; hs = H[p+1:]
        if pole > .8*rng and .2 < ret < .45 and hs.max() < H[p] and c[b:b+M].max() > H[p] and fut > 0:
            guarda("bull", fut/rng + pole/atr/20, s, pico=p)
    # bandeira de alta que FALHOU (bate o stop antes do alvo)
    if 14 <= p <= N-9:
        base = L[:p].min(); pole = H[p]-base; ret = (H[p]-L[p:].min())/pole
        if pole > .8*rng and .2 < ret < .45 and H[p+1:].max() < H[p] and resultado(c[b-1], rng, h[b:b+M], l[b:b+M], True) == "loss":
            guarda("falha", (c[b-1]-c[b+M-1])/rng + pole/atr/20, s, pico=p)
    # topo duplo
    i = int(np.argmax(H[8:N-14]))+8; j = i+8+int(np.argmax(H[i+8:N-2]))
    if j < N-2:
        vale = L[i:j].min(); alt = H[i]-vale
        if abs(H[i]-H[j]) < .08*alt and alt > .35*rng and H[i]-L[:i].min() > .7*rng and vale+.25*alt < C[-1] < H[j]-.25*alt and c[b:b+M].min() < vale and fut < 0 and c[b:b+M].max() < H[j]:
            guarda("topo", -fut/rng + alt/atr/20 - abs(H[i]-H[j])/alt, s, topos=[i, j], vale=float(vale))
    # rompimento falso
    res = H[:N-5].max(); toques = np.where(H[:N-5] > res-.12*rng)[0]
    if len(toques) and toques.max()-toques.min() >= 9 and C[:N-5].max() < res:
        if C[-1] > res+.06*rng and C[-1] >= C.max() and c[b+M-1] < res-.3*rng and fut < 0:
            guarda("falso", -fut/rng + (C[-1]-res)/rng, s, res=float(res))
out = {}
for k, (score, s, extra) in best.items():
    ini = s-100   # historico extra para as medias e os dados de 24h
    i0 = s-288
    out[k] = dict(extra, t0=int(t[s]), n_antes=N, n_depois=M, inicio=288,
                  velas=[[int(t[i]), o[i], h[i], l[i], c[i], round(v[i], 3)] for i in range(i0, s+N+M)])
print(json.dumps(out))
