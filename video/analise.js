const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const T=JSON.parse(fs.readFileSync(process.argv[2]));const out=process.argv[3],still=process.argv[4];
function scene(T){
const W=1080,H=1920,g=document.querySelector('canvas').getContext('2d');
const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const UP='#0ecb81',DN='#f6465d',BG='#181a20',LN='#2b3139',MUTE='#848e9c',TXT='#eaecef',YEL='#f0b90b',BLUE='#3fa9ff',PUR='#c57bff';
const c0=T.cena,buy=c0.compra,K=c0.velas.map(([t,o,h,l,c,v])=>({t,o,h,l,c,v})),S=c0.inicio,cut=S+c0.n-1,fim=S+c0.alvo_i,A=S+c0.a,B=S+c0.b,P=S+c0.p,Q=S+c0.q;
const text=(s,x,y,size,col=TXT,al='left',w=500,max)=>{g.font=`${w} ${size}px "Inter","DejaVu Sans",sans-serif`;g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y,max)};
const box=(x,y,w,h,rad,fill,stroke,lw=3)=>{g.beginPath();g.roundRect(x,y,w,h,rad);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}};
const seg=(x0,y0,x1,y1,col,w=2,dash=[])=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.setLineDash(dash);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.setLineDash([])};
const num=(x,d=2)=>x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const R0=915,PT=480,PB=1250,VB=1360;
// pontos do padrao: na venda usa maximas no lugar de minimas
const lo_=i=>buy?K[i].l:K[i].h,hi_=i=>buy?K[i].h:K[i].l,vA=lo_(A),vB=hi_(B),fib=r=>vB+(vA-vB)*r;
const mA=(lo_(P)-vA)/(P-A),mB=(hi_(Q)-vB)/(Q-B),lta=i=>vA+mA*(i-A),ltb=i=>vB+mB*(i-B);
const stop=fib(.82),alvo=vB,E=T.ev;
const NOMES=buy?['UPTREND LINE','FIBONACCI 0.618','DOWNTREND LINE','CONFLUENCE']:['DOWNTREND LINE','FIBONACCI 0.618','UPTREND LINE','CONFLUENCE'];
window.draw=t=>{
 const passo=t<E.analise?-1:Math.min(3,Math.floor((t-E.analise)/E.dur)),pa=i=>ease((t-E.analise-i*E.dur)/1.3),verd=t>=E.veredito;
 const v=t<E.conta?mix(cut-5,cut,cl(t/E.conta)):t<E.anda?cut:mix(cut,fim,cl((t-E.anda)/(E.fecha-E.anda)));
 const last=Math.floor(v+1e-6),u=cl(v-last),forming=u>.001&&last<fim,sh=forming?last+1:last;
 const vis=i=>{const c=K[i];if(!(forming&&i===sh))return c;return{t:c.t,o:c.o,c:mix(c.o,c.c,u),h:mix(c.o,c.h,u),l:mix(c.o,c.l,u),v:c.v*u}};
 const now=vis(sh).c,pc=vis(sh).c>=vis(sh).o?UP:DN,slots=c0.alvo_i+6,cw=R0/slots,X=i=>(i-S+.5)*cw;
 let lo=1e12,hi=0,vm=0;for(let i=S;i<=fim;i++){lo=Math.min(lo,K[i].l);hi=Math.max(hi,K[i].h);vm=Math.max(vm,K[i].v)}lo=Math.min(lo,vA,stop);hi=Math.max(hi,vA);
 const pad=(hi-lo)*.09;lo-=pad;hi+=pad;const Y=p=>PB-(p-lo)/(hi-lo)*(PB-PT);
 let h24=0,l24=1e12,vb=0;for(let i=sh-(c0.tf==='5m'?287:95);i<=sh;i++){const c=vis(i);h24=Math.max(h24,c.h);l24=Math.min(l24,c.l);vb+=c.v}
 const ch=(now/K[Math.max(0,sh-(c0.tf==='5m'?288:96))].c-1)*100;
 g.fillStyle=BG;g.fillRect(0,0,W,H);
 text('BTC/USDT',36,88,50,TXT,'left',700);box(320,64,96,48,8,LN);text('Spot',368,90,28,MUTE,'center');
 text(num(now),36,180,84,pc,'left',700);text((ch>=0?'+':'')+ch.toFixed(2)+'%',38,250,32,ch>=0?UP:DN);
 [['24h High',num(h24),610,155],['24h Low',num(l24),610,235],['24h Vol(BTC)',num(vb),850,155]].forEach(([a,b,x,y])=>{text(a,x,y-18,24,MUTE);text(b,x,y+18,28,TXT)});
 seg(0,295,W,295,LN);[['Time',40],['1m',165],['5m',270],['15m',370],['1h',490],['4h',580]].forEach(([s,x])=>{const on=s===c0.tf;text(s,x,340,30,on?TXT:MUTE,'left',on?700:500);if(on)box(x,365,40,6,3,YEL)});seg(0,385,W,385,LN);
 const dia=new Date(K[S].t).toLocaleDateString('en-US',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
 text(`${dia}  ·  ${new Date(vis(sh).t).toISOString().slice(11,16)} UTC  ·  historical replay`,30,425,24,MUTE);
 for(let i=0;i<=6;i++){const y=PT+i*(PB-PT)/6;seg(0,y,R0,y,'#242930');text(num(hi-i*(hi-lo)/6,0),W-14,y,25,MUTE,'right')}
 for(let i=S+6;i<S+slots-2;i+=16)text(new Date(K[S].t+(i-S)*(K[1].t-K[0].t)).toISOString().slice(11,16),X(i),VB+28,25,MUTE,'center');
 // FIBONACCI (por baixo das velas)
 const f=pa(1);if(f>0){const x0=X(A),x1=mix(x0,R0,f);
  g.fillStyle='#f0b90b22';g.fillRect(x0,Math.min(Y(fib(.5)),Y(fib(.618))),x1-x0,Math.abs(Y(fib(.618))-Y(fib(.5))));
  [[0,MUTE],[.382,'#5ec8b0'],[.5,'#8fd14f'],[.618,YEL],[1,MUTE]].forEach(([r,c])=>{seg(x0,Y(fib(r)),x1,Y(fib(r)),c,r===.618?4:2);if(f>.9)text(String(r),x1-6,Y(fib(r))-15,24,c,'right',700)});
  seg(X(A),Y(vA),mix(X(A),X(B),f),mix(Y(vA),Y(vB),f),'#ffffff60',2,[8,8])}
 for(let i=S;i<=sh;i++){const c=vis(i),col=c.c>=c.o?UP:DN;seg(X(i),Y(c.h),X(i),Y(c.l),col,2);g.fillStyle=col;const a=Y(Math.max(c.o,c.c)),b=Y(Math.min(c.o,c.c));g.fillRect(X(i)-cw*.37,a,cw*.74,Math.max(2,b-a));const vh=c.v/vm*80;g.globalAlpha=.6;g.fillRect(X(i)-cw*.37,VB-vh,cw*.74,vh);g.globalAlpha=1}
 const anel=(i,p,col,s=1)=>{g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.arc(X(i),Y(p),20*s*(1+.1*Math.sin(t*7)),0,7);g.stroke()};
 const etiqueta=(s,x,y,col)=>{g.font='800 28px "Inter","DejaVu Sans",sans-serif';const w=g.measureText(s).width+24;x=Math.max(8,Math.min(R0-w-6,x));box(x,y-24,w,48,8,'#0b0e11ee',col);text(s,x+12,y+2,28,col,'left',800)};
 // linha de tendencia principal
 const l=pa(0);if(l>0){const i1=mix(A,cut+5,l);seg(X(A),Y(vA),X(i1),Y(lta(i1)),BLUE,6);anel(A,vA,BLUE);if(l>.5)anel(P,lo_(P),BLUE);if(l>.95)etiqueta(buy?'UPTREND':'DOWNTREND',X((A+P)/2)-20,Y(lta((A+P)/2))+(buy?52:-52),BLUE)}
 if(f>.9){anel(A,vA,YEL,.6);anel(B,vB,YEL,.6)}
 // linha da correcao
 const b=pa(2);if(b>0){const i1=mix(B,Math.max(c0.rompe_i+S+3,cut+5),b);seg(X(B),Y(vB),X(i1),Y(ltb(i1)),PUR,6);anel(B,vB,PUR);if(b>.5)anel(Q,hi_(Q),PUR);if(b>.95)etiqueta(buy?'DOWNTREND':'UPTREND',X((B+Q)/2),Y(ltb((B+Q)/2))+(buy?-52:52),PUR)}
 // confluencia
 const cf=pa(3);if(cf>0&&t<E.anda){g.strokeStyle=YEL;g.lineWidth=7;g.setLineDash([16,10]);g.beginPath();g.ellipse(X(cut),Y((lta(cut)+fib(.618))/2),mix(220,70,cf),mix(160,62,cf),0,0,7);g.stroke();g.setLineDash([])}
 // plano da operacao
 const pl=ease((t-E.veredito)/.8);if(pl>0){const en=K[cut].c,x0=X(cut);g.fillStyle='#0ecb8124';g.fillRect(x0,Math.min(Y(en),Y(alvo)),(R0-x0)*pl,Math.abs(Y(alvo)-Y(en)));g.fillStyle='#f6465d24';g.fillRect(x0,Math.min(Y(en),Y(stop)),(R0-x0)*pl,Math.abs(Y(stop)-Y(en)));
  [['ENTRY',en,TXT],['STOP',stop,DN],['TARGET',alvo,UP]].forEach(([s,p,c])=>{seg(x0,Y(p),x0+(R0-x0)*pl,Y(p),c,4,[14,9]);if(pl>.9)etiqueta(s,R0-160,Y(p)+(s==='ENTRY'?0:p>en?-28:28),c)})}
 if(t>=E.anda){const i=S+c0.rompe_i;if(v>=i){anel(i,K[i].c,'#fff',1.4);etiqueta(buy?'BREAKOUT':'BREAKDOWN',X(i)-190,Y(K[i].c)+(buy?-60:60),'#fff')}}
 seg(0,Y(now),R0,Y(now),pc,2,[5,6]);box(R0+5,Y(now)-24,W-R0-9,48,6,pc);text(num(now,0),(R0+W)/2+2,Y(now)+2,28,'#fff','center',700);
 seg(0,1410,W,1410,LN);
 const col=buy?UP:DN;
 if(passo<0){text('BUY or SELL?',W/2,1495,80,TXT,'center',800);
  [[36,'BUY',UP],[552,'SELL',DN]].forEach(([x,s,c],k)=>{const p=t>=E.conta?1+.02*Math.sin(t*7+k*3):1;g.save();g.translate(x+246,1645);g.scale(p,p);box(-246,-75,492,150,16,c);text(s,0,4,66,'#fff','center',800);g.restore()});
  if(t>=E.conta){const left=E.analise-t,d=Math.ceil(left);text(String(d),W/2,1790,92,d<=2?DN:YEL,'center',900);box(100,1550,880,8,4,LN);box(100,1550,Math.max(8,880*left/5),8,4,d<=2?DN:YEL)}}
 else{ // lista da analise
  NOMES.forEach((s,i)=>{if(i>passo)return;const y=1455+i*66,a=ease((t-E.analise-i*E.dur)/.4),c=[BLUE,YEL,PUR,YEL][i];g.globalAlpha=a;box(36,y-28,56,56,28,c);text(String(i+1),64,y+2,32,BG,'center',800);text(s,116,y+2,40,TXT,'left',800);if(verd||i<passo)text('✔',560,y+2,40,UP,'center',800);g.globalAlpha=1});
  if(verd){const a=ease((t-E.veredito)/.35);g.save();g.translate(835,1555);g.scale(mix(1.8,1,a),mix(1.8,1,a));g.globalAlpha=a;box(-200,-115,400,230,28,col);text(buy?'BUY':'SELL',0,-8,130,'#fff','center',900);text(t>=E.fecha?'TARGET ✅':buy?'▲':'▼',0,78,t>=E.fecha?40:44,'#fff','center',800);g.restore();g.globalAlpha=1}
  if(t>=E.fecha+.6)text('Did you get it? Comment 👇',W/2,1760,48,YEL,'center',800)}
 text('Educational analysis of past data. Setups also fail. Not financial advice.',W/2,1875,26,MUTE,'center',500,1030);
};}
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<canvas width=1080 height=1920></canvas>');await p.evaluate(`(${scene})(${JSON.stringify(T)})`);
const shot=t=>p.evaluate(t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.95).split(',')[1]},t);
if(still){let i=0;for(const t of still.split(','))fs.writeFileSync(`${out}_${String(i++).padStart(2,'0')}.jpg`,Buffer.from(await shot(+t),'base64'))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-i',T.audio,'-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 for(let f=0;f<T.total*30;f++)if(!ff.stdin.write(Buffer.from(await shot(f/30),'base64')))await new Promise(r=>ff.stdin.once('drain',r));
 ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close()})();
