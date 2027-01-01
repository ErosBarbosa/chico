"""3 quizzes de 1 minuto (martelo, LTA, LTB) com soros, num vídeo só (simulação):
python soros_3.py <BTCUSDT-1s-*.zip ...> <pasta-de-saida>"""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
aqui = os.path.dirname(os.path.abspath(__file__))
zips, dest = sys.argv[1:-1], sys.argv[-1]
BANCA, ENTRADA, PAYOUT = 1500.0, 750.0, .87
d = tempfile.mkdtemp()
rodadas, saldo, valor, t = [], BANCA, ENTRADA, 0.0
for script, nome in (("martelo_1min.py", "HAMMER"), ("lta_1min.py", "UPTREND LINE"), ("ltb_1min.py", "DOWNTREND LINE")):
    subprocess.run([sys.executable, "-W", "ignore", f"{aqui}/{script}", *zips, dest], check=True,
                   env=dict(os.environ, SO_DADOS=f"{d}/r.json"))
    r = json.load(open(f"{d}/r.json"))
    assert (r["segundos"][-1] > r["entrada"]) == r["sobe"], f"{nome}: o preço real não confirma o acerto"
    lucro = round(valor*PAYOUT, 2)
    r.update(nome=nome, valor=valor, delta=lucro, antes=round(saldo, 2), depois=round(saldo+lucro, 2),
             ini=t, conta=t+.6, analise=t+3.6, dur=1.7, call=t+8.8, anda=t+9.7, fecha=t+15.7)
    saldo += lucro; valor = round(valor+lucro, 2); t += 17.9; rodadas.append(r)
    print(nome, "entrada", r["valor"], "lucro", lucro, "banca", r["depois"])
total, sr = t+3.6, 44100
mix = np.zeros(int(total*sr), np.float32)
def tom(freq, dur, vol, ini):
    x = np.arange(int(dur*sr))/sr; i = int(ini*sr); n = min(len(x), len(mix)-i)
    mix[i:i+n] += (vol*np.sin(2*np.pi*freq*x)*np.exp(-x*6/dur)*np.minimum(1, x*400)).astype(np.float32)[:n]
for n, r in enumerate(rodadas):
    for k in range(3): tom(900+k*150, .09, .3, r["conta"]+k)
    for k in range(3): tom(520+k*140, .25, .22, r["analise"]+k*r["dur"])
    tom(600, .2, .35, r["call"]); tom(900, .2, .3, r["call"]+.08)
    for k in range(6): tom(1400 if k >= 3 else 700, .05, .2, r["anda"]+k)
    for j, f in enumerate((660, 880, 1320)): tom(f*(1+n*.12), .6, .25, r["fecha"]+j*.12)
for j in range(int(total/.5)): tom(55 if j % 8 < 4 else 49, .4, .1, j*.5)
sf.write(f"{d}/a.wav", np.clip(mix, -1, 1), sr)
json.dump({"rodadas": rodadas, "total": total, "audio": f"{d}/a.wav", "soros": True}, open(f"{d}/t.json", "w"))
saida = os.path.join(dest, "soros_3")
args = ["node", f"{aqui}/binarias.js", f"{d}/t.json", saida+".mp4"]
if os.environ.get("STILLS"):
    a, b, c = rodadas
    args = args[:3] + [saida, ",".join(map(str, [2, a["call"]-.2, a["fecha"]+1, b["anda"]+4, c["call"]-.2, c["fecha"]+1.5, total-1]))]
print("duração", round(total, 1)); subprocess.run(args, check=True)
