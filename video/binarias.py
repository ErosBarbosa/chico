"""Quiz de 1 minuto com payout de 87% (simulação, preço real segundo a segundo):
python binarias.py <BTCUSDT-1s-AAAA-MM-DD.zip> [pasta-de-saida]
Dados: https://data.binance.vision (data/spot/daily/klines/BTCUSDT/1s)."""
import io, json, os, subprocess, sys, tempfile, zipfile
import numpy as np, soundfile as sf
aqui = os.path.dirname(os.path.abspath(__file__))
z = zipfile.ZipFile(sys.argv[1]); dest = sys.argv[2] if len(sys.argv) > 2 else "."
D = np.loadtxt(io.TextIOWrapper(z.open(z.namelist()[0])), delimiter=",", usecols=(0,1,2,3,4))
sec = D[:, 4]
m = [D[i:i+60] for i in range(0, len(D)-59, 60)]
M = [[int(a[0, 0]), a[0, 1], a[:, 2].max(), a[:, 3].min(), a[-1, 4]] for a in m]
# entradas: preço no extremo dos últimos 30 min -> aposta na volta. Escolhe 2 que ganharam e 1 que perdeu.
cands = []
for i in range(40, len(M)-3):
    j = M[i-30:i]; hi = max(k[2] for k in j); lo = min(k[3] for k in j); c = j[-1][4]
    pos = (c-lo)/(hi-lo)
    if hi-lo < 120 or .1 < pos < .9: continue
    sobe = pos <= .1
    fim = sec[i*60+59]; dif = (fim-c)*(1 if sobe else -1)
    caminho = sec[i*60:i*60+60]-c
    if abs(dif) > 25:
        emocao = int(np.sum(np.diff(np.sign(caminho)) != 0))   # quantas vezes virou
        cands.append((min(emocao, 6)*20+abs(dif), i, bool(sobe), bool(dif > 0), float(c), float(fim)))
escolha, saldo = [], 100.0
for quer, dire in ((True, True), (False, False), (True, False)):
    x = max((c for c in cands if c[3] == quer and c[2] == dire and all(abs(c[1]-e[1]) > 60 for e in escolha)), key=lambda c: c[0])
    escolha.append(x)
rodadas, t = [], 1.5
for _, i, sobe, ganhou, entrada, fim in escolha:
    delta = 8.7 if ganhou else -10.0
    r = {"velas": M[i-34:i], "segundos": sec[i*60:i*60+60].tolist(), "sobe": sobe, "ganhou": ganhou,
         "entrada": entrada, "delta": delta, "antes": round(saldo, 2), "depois": round(saldo+delta, 2)}
    saldo += delta
    r["ini"] = t; r["conta"] = t+.8; r["call"] = r["conta"]+3; r["anda"] = r["call"]+.8; r["fecha"] = r["anda"]+7
    t = r["fecha"]+2.4; rodadas.append(r)
    print("min", i, "HIGHER" if sobe else "LOWER", entrada, "->", fim, delta, r["depois"])
total, sr = t+2.6, 44100
mix = np.zeros(int(total*sr), np.float32)
def tom(freq, dur, vol, ini):
    x = np.arange(int(dur*sr))/sr; i = int(ini*sr); n = min(len(x), len(mix)-i)
    mix[i:i+n] += (vol*np.sin(2*np.pi*freq*x)*np.exp(-x*6/dur)*np.minimum(1, x*400)).astype(np.float32)[:n]
for r in rodadas:
    for k in range(3): tom(900, .09, .3, r["conta"]+k)
    tom(600, .2, .35, r["call"]); tom(900, .2, .3, r["call"]+.08)
    for k in range(7): tom(1400 if k >= 4 else 700, .05, .2, r["anda"]+k)
    for j, f in enumerate((660, 880, 1320) if r["ganhou"] else (330, 247, 165)): tom(f, .6, .25, r["fecha"]+j*.12)
for j in range(int(total/.5)): tom(55 if j % 8 < 4 else 49, .4, .1, j*.5)
d = tempfile.mkdtemp(); sf.write(f"{d}/a.wav", np.clip(mix, -1, 1), sr)
json.dump({"rodadas": rodadas, "total": total, "audio": f"{d}/a.wav"}, open(f"{d}/t.json", "w"))
saida = os.path.join(dest, "um_minuto_87")
args = ["node", f"{aqui}/binarias.js", f"{d}/t.json", saida+".mp4"]
if os.environ.get("STILLS"):
    r = rodadas; pts = [r[0]["conta"]+1.2, r[0]["call"]+.5, r[0]["anda"]+4, r[0]["fecha"]+1, r[1]["anda"]+5.5, r[1]["fecha"]+1, r[2]["fecha"]+1, total-1]
    args = args[:3] + [saida, ",".join(map(str, pts))]
print("duração", round(total, 1)); subprocess.run(args, check=True)
