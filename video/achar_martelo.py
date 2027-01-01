"""Procura um martelo real no fundo de uma queda (BTCUSDT 5m): python achar_martelo.py <pasta-zips> > martelo.json"""
import glob, io, json, sys, zipfile
import numpy as np
rows = []
for z in sorted(glob.glob(sys.argv[1] + "/*.zip")):
    f = zipfile.ZipFile(z); rows.append(np.loadtxt(io.TextIOWrapper(f.open(f.namelist()[0])), delimiter=",", usecols=(0,1,2,3,4,5)))
D = np.vstack(rows); t, o, h, l, c, v = D.T
N, M = 36, 16
best = None
for i in range(320, len(c)-M):
    rng = h[i]-l[i]; corpo = abs(c[i]-o[i]); baixo = min(o[i], c[i])-l[i]; cima = h[i]-max(o[i], c[i])
    if rng <= 0 or c[i] <= o[i] or baixo < 2.5*corpo or cima > .15*rng or baixo < .65*rng: continue
    a = i-N+1
    if l[i] > l[a:i].min(): continue
    queda = h[a:i].max()-l[i]; med = np.mean(h[a:i]-l[a:i])
    if rng < 1.8*med or c[i-12] - c[i-1] < .4*queda or queda < 350: continue
    stop = l[i]-.1*rng; alvo = c[i]+1.5*(c[i]-stop)
    for k in range(i+1, i+M+1):
        if l[k] <= stop: break
        if h[k] >= alvo:
            score = rng/med + v[i]/v[a:i].mean() + baixo/rng*3 - (k-i)/20
            if k-i >= 5 and (best is None or score > best[0]): best = (score, i, k, stop, alvo)
            break
_, i, k, stop, alvo = best
a = i-N+1
print(json.dumps(dict(n=N, inicio=288, alvo_i=k-a, stop=stop, alvo=alvo, tf="5m",
    velas=[[int(t[j]), o[j], h[j], l[j], c[j], round(v[j], 3)] for j in range(a-288, i+M+1)])))
