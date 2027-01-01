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
             ini=t, conta=t+.6, analise=t+3.6, dur=2.0, call=t+10.0, anda=t+10.6, fecha=t+16.6)
    saldo += lucro; valor = round(valor+lucro, 2); t += 19.0; rodadas.append(r)
    print(nome, "entrada", r["valor"], "lucro", lucro, "banca", r["depois"])
total, sr = t+3.6, 44100
mix = np.zeros(int(total*sr), np.float32)
def tom(freq, dur, vol, ini):
    x = np.arange(int(dur*sr))/sr; i = int(ini*sr); n = min(len(x), len(mix)-i)
    mix[i:i+n] += (vol*np.sin(2*np.pi*freq*x)*np.exp(-x*6/dur)*np.minimum(1, x*400)).astype(np.float32)[:n]
# sons sintetizados no clima de plataforma de opções (não são os arquivos de nenhuma corretora)
rng = np.random.default_rng(5)
def estalo(ini, vol=.35, dur=.035):
    x = np.arange(int(dur*sr))/sr; i = int(ini*sr)
    mix[i:i+len(x)] += (vol*np.diff(rng.standard_normal(len(x)+1))*np.exp(-x*160)).astype(np.float32)
for r in rodadas:
    for k in range(3): tom(880, .07, .22, r["conta"]+k)
    for k in range(3): tom(1180, .12, .12, r["analise"]+k*r["dur"])
    estalo(r["call"]); tom(520, .1, .3, r["call"]+.02); tom(780, .16, .3, r["call"]+.09)          # ordem aberta
    for k in range(6): tom(1500 if k >= 3 else 1000, .05, .14 if k < 3 else .24, r["anda"]+k)     # relogio
    for j, f in enumerate((784, 988, 1175, 1568)): tom(f, .55, .2, r["fecha"]+j*.07)               # vitoria
    for k in range(14): tom(float(rng.uniform(2600, 4800)), .09, .07, r["fecha"]+.15+k*.045)      # moedas
sf.write(f"{d}/a.wav", np.clip(mix, -1, 1), sr)
json.dump({"rodadas": rodadas, "total": total, "audio": f"{d}/a.wav", "soros": True}, open(f"{d}/t.json", "w"))
saida = os.path.join(dest, "soros_3")
args = ["node", f"{aqui}/iq.js", f"{d}/t.json", saida+".mp4"]
if os.environ.get("STILLS"):
    a, b, c = rodadas
    args = args[:3] + [saida, ",".join(map(str, [2, a["analise"]+3.5, a["analise"]+5.5, a["call"]+.5, a["fecha"]+1.2, b["call"]-.3, c["call"]-.3, c["fecha"]+1.5, total-1]))]
print("duração", round(total, 1)); subprocess.run(args, check=True)
