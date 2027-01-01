"""Procura em velas reais de BTC cenários com LTA/LTB + Fibonacci: python achar_analise.py <pasta-zips-5m> > analise.json"""
import glob, io, json, sys, zipfile
import numpy as np
rows = []
for z in sorted(glob.glob(sys.argv[1] + "/*.zip")):
    f = zipfile.ZipFile(z); rows.append(np.loadtxt(io.TextIOWrapper(f.open(f.namelist()[0])), delimiter=",", usecols=(0,1,2,3,4,5)))
D = np.vstack(rows)
N, M = 60, 24
def agrupa(k):
    n = len(D)//k*k; X = D[:n].reshape(-1, k, 6)
    return np.stack([X[:,0,0], X[:,0,1], X[:,:,2].max(1), X[:,:,3].min(1), X[:,-1,4], X[:,:,5].sum(1)], 1)
def procura(E, compra):
    t, o, h, l, c, v = E.T
    if not compra: h, l, c = -l, -h, -c     # venda = compra de cabeça para baixo
    best = None
    for s in range(300, len(c)-N-M, 1):
        H, L, C = h[s:s+N], l[s:s+N], c[s:s+N]
        a = int(np.argmin(L[:30])); b = a+int(np.argmax(H[a:N-8]))
        A, B = L[a], H[b]; amp = B-A
        if b-a < 14 or N-1-b < 10 or amp < .75*(H.max()-L.min()) or amp <= 0: continue
        ret = (B-C[-1])/amp
        if not (.45 <= ret <= .68) or (B-L[b:].min())/amp > .70: continue
        tol = .05*amp
        # LTA: de A por um fundo posterior, sem ser perdida, tocada de novo no final
        lta = None
        for p in range(a+6, b+1):
            if L[p] != L[max(0,p-3):p+4].min(): continue
            m = (L[p]-A)/(p-a); line = A+m*(np.arange(a, N)-a)
            if m > 0 and (L[a:] - line).min() > -tol:
                toque = np.abs(L[N-6:]-line[-6:]).min()
                if toque < 1.5*tol and (lta is None or toque < lta[0]): lta = (toque, p, m)
        if not lta: continue
        # LTB: do topo B por um topo menor da correção
        ltb = None
        for q in range(b+4, N-3):
            if H[q] != H[q-3:q+4].max(): continue
            m = (H[q]-B)/(q-b); line = B+m*(np.arange(b, N)-b)
            if m < 0 and (C[b:]-line).max() <= 0 and (H[b:]-line).max() < tol: ltb = (q, m)
        if not ltb: continue
        stop = B-.82*amp; entrada = C[-1]; ok = rompeu = None
        for i in range(s+N, s+N+M):
            if l[i] <= stop: break
            if rompeu is None and c[i] > B+ltb[1]*(i-s-b): rompeu = i-s
            if h[i] >= B: ok = i-s; break
        if ok is None or rompeu is None or ok < N+5: continue
        score = -lta[0]/amp*6 - abs(ret-.6)*3 + amp/np.mean(H-L)/15 - ok/200
        if best is None or score > best[0]: best = (score, s, a, b, lta[1], ltb[0], ok, rompeu)
    return best
out = []
for compra in (True, False):
    for k, tf in ((1, "5m"), (3, "15m")):
        E = agrupa(k); r = procura(E, compra)
        if r:
            _, s, a, b, p, q, ok, rompeu = r
            out.append(dict(compra=compra, tf=tf, a=a, b=b, p=p, q=q, alvo_i=ok, rompe_i=rompeu, n=N, inicio=288,
                velas=[[int(x[0]), x[1], x[2], x[3], x[4], round(x[5], 3)] for x in E[s-288:s+N+M]]))
            break
    else:
        print("nada para", "compra" if compra else "venda", file=sys.stderr)
print(json.dumps(out))
