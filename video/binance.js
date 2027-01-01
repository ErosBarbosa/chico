const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const T=JSON.parse(fs.readFileSync(process.argv[2]));const out=process.argv[3],still=process.argv[4];
function scene(T){
const W=1080,H=1920,g=document.querySelector('canvas').getContext('2d');
const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const UP='#0ecb81',DN='#f6465d',BG='#181a20',LN='#2b3139',MUTE='#848e9c',TXT='#eaecef',YEL='#f0b90b',PINK='#e84fc4',PUR='#8f6cf6';
const r=T.trecho,K=r.velas.map(([t,o,h,l,c,v])=>({t,o,h,l,c,v})),S=r.inicio,cut=S+r.n_antes-1,end=cut+r.n_depois,sobe=K[end].c>K[cut].c;
const text=(s,x,y,size,col=TXT,al='left',w=500,max)=>{g.font=`${w} ${size}px "Inter","DejaVu Sans",sans-serif`;g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y,max)};
const box=(x,y,w,h,rad,fill,stroke)=>{g.beginPath();g.roundRect(x,y,w,h,rad);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=4;g.stroke()}};
const seg=(x0,y0,x1,y1,col,w=2,dash=[])=>{g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.setLineDash([])};
const num=(x,d=2)=>x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const short=x=>x>=1e9?(x/1e9).toFixed(2)+'B':x>=1e6?(x/1e6).toFixed(2)+'M':x>=1e3?(x/1e3).toFixed(2)+'K':x.toFixed(2);
const ma=(i,n)=>{let s=0;for(let k=i-n+1;k<=i;k++)s+=K[k].c;return s/n};
const dt=ms=>new Date(ms).toISOString();
const data=new Date(K[S].t).toLocaleDateString('en-US',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
const R0=905,PT=520,PB=1150,VT=1185,VB=1300;
// mini desenho de cada motivo: (x,y) de 0 a 1 dentro do quadro
function pictograma(nome,passo,a){const PX=x=>180+x*600,PY=y=>1505+y*180;
 const traco=(pts,col,w,u=1,dash=[])=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.setLineDash(dash);g.beginPath();g.moveTo(PX(pts[0][0]),PY(pts[0][1]));
  const n=(pts.length-1)*u;for(let i=1;i<=Math.ceil(n);i++){const f=Math.min(1,n-i+1),[x0,y0]=pts[i-1],[x1,y1]=pts[i];g.lineTo(PX(mix(x0,x1,f)),PY(mix(y0,y1,f)))}g.stroke();g.setLineDash([])};
 const seta=(x,y,sobe,col)=>{if(a<.8)return;g.save();g.translate(PX(x),PY(y));if(!sobe)g.scale(1,-1);g.fillStyle=col;g.beginPath();[[0,-42],[36,0],[14,0],[14,38],[-14,38],[-14,0],[-36,0]].forEach(([p,q],i)=>i?g.lineTo(p,q):g.moveTo(p,q));g.fill();g.restore()};
 const emoji=(e,x=920,y=1610,sz=110)=>{if(a<.5)return;text(e,x,y,sz*(1+.06*Math.sin(a*9)),'#fff','center')};
 const vol=(x,hs,col)=>hs.forEach((h,i)=>{g.fillStyle=col;const u=cl(a*2-i*.2);g.fillRect(PX(x+i*.06),PY(1)-h*150*u,26,h*150*u)});
 const linha=(y,col=TXT)=>traco([[0,y],[1,y]],col,5,1,[18,14]);
 if(nome==='falso'){
  if(passo==0){linha(.4);traco([[0,.95],[.2,.4],[.35,.75],[.55,.4],[.68,.7],[.88,.18]],UP,10,a);emoji('\u{1F914}')}
  if(passo==1){linha(.4);traco([[0,.08],[1,.16]],PUR,16);traco([[0,.95],[.2,.4],[.35,.75],[.55,.4],[.68,.7],[.85,.18]],UP,10,a);if(a>.8)text('\u274C',PX(.85),PY(.16),52,DN,'center');emoji('\u{1F9F1}')}
  if(passo==2){linha(.4);traco([[0,.75],[.2,.4],[.35,.18]],UP,10,cl(a*3));traco([[.35,.18],[.62,1]],DN,12,cl(a*1.5-.3));vol(.68,[.25,.55,.95],DN);emoji('\u{1F631}')}}
 if(nome==='topo'){
  if(passo==0){linha(.12,DN);traco([[0,.95],[.25,.13],[.45,.65],[.65,.13],[.85,.6]],TXT,10,a);emoji('\u{1F6D1}')}
  if(passo==1){traco([[0,.02],[1,.5]],PUR,16);traco([[0,.25],[.15,.65],[.3,.4],[.5,.8],[.65,.6],[.9,1]],DN,10,a);emoji('\u{1F4C9}')}
  if(passo==2){linha(.65,YEL);traco([[0,.9],[.2,.1],[.35,.65],[.52,.12],[.75,1]],TXT,10,a);if(a>.8)text('\u{1F4A5}',PX(.66),PY(.65),66,'#fff','center');seta(.9,.8,false,DN);emoji('\u{1F53B}')}}
 if(nome==='bull'){
  if(passo==0){traco([[0,1],[.2,.72],[.3,.8],[.65,.08]],UP,14,a);seta(.85,.3,true,UP);emoji('\u{1F680}')}
  if(passo==1){traco([[0,1],[.4,.1]],UP,14);traco([[.4,.1],[.5,.38],[.6,.24],[.72,.5],[.82,.36]],TXT,8,a);traco([[.4,.03],[.9,.33]],MUTE,4,a,[12,10]);traco([[.4,.34],[.9,.64]],MUTE,4,a,[12,10]);emoji('\u{1F6A9}')}
  if(passo==2){traco([[0,1],[.25,.4],[.33,.62],[.42,.5],[.5,.68]],TXT,8);traco([[.25,.35],[.6,.6]],MUTE,4,1,[12,10]);traco([[.5,.68],[.72,.02]],UP,14,a);vol(.76,[.3,.6,1],UP);emoji('\u{1F4A5}')}}}
window.draw=t=>{const E=T.ev,L=T.tela;
 const back=ease((t-E.volta)/(T.total-E.volta)),open=cut-3+3*cl(t/E.conta);
 let v=t<E.revela?open:mix(cut,end,cl((t-E.revela)/2.4));
 // passos 1 e 2 voltam ao momento da pergunta; o passo 3 mostra o que veio depois
 const fase=t>=E.explica&&t<E.volta?t-E.explica:-1,ida=fase<0?0:ease((fase-2*E.dur)/1.4),volto=fase<0?0:ease(fase/.7);
 if(fase>=0)v=fase<2*E.dur?mix(end,cut,volto):mix(cut,end,ida);if(t>=E.volta)v=mix(end,cut-3,back);
 const last=Math.floor(v+1e-6),u=cl(v-last),forming=u>.001&&last<end,z=t<E.revela?0:fase>=0?(fase<2*E.dur?1-volto:ida):t<E.volta?ease((t-E.revela)/1.3):1-back;
 // vela atual: a proxima vai se formando
 const F=forming?K[last+1]:K[last],f=forming?u:1,now=forming?mix(F.o,F.c,f):F.c,shownN=forming?last+1:last;
 const vis=i=>i===shownN&&forming?{o:F.o,c:now,h:mix(F.o,F.h,f),l:mix(F.o,F.l,f),v:F.v*f,t:F.t}:K[i];
 const n=mix(r.n_antes+5,r.n_antes+r.n_depois+3,z),cw=R0/n,X=i=>(i-S+.5)*cw;
 let lo=1e12,hi=0,vm=0;for(let i=S;i<=shownN;i++){const c=vis(i);lo=Math.min(lo,c.l);hi=Math.max(hi,c.h);vm=Math.max(vm,c.v)}
 const pad=(hi-lo)*.1;lo-=pad;hi+=pad;const Y=p=>PB-(p-lo)/(hi-lo)*(PB-PT);
 // estatisticas de 24h calculadas dos dados reais
 let h24=0,l24=1e12,vb=0,vu=0;for(let i=shownN-287;i<=shownN;i++){const c=vis(i);h24=Math.max(h24,c.h);l24=Math.min(l24,c.l);vb+=c.v;vu+=c.v*c.c}
 const ref=K[shownN-288>=0?shownN-288:0].c,ch=(now/ref-1)*100,pc=vis(shownN).c>=vis(shownN).o?UP:DN;
 g.fillStyle=BG;g.fillRect(0,0,W,H);
 text('‹',36,92,64,MUTE);text('BTC/USDT',90,95,52,TXT,'left',700);box(388,70,96,48,8,'#2b3139');text('Spot',436,96,28,MUTE,'center');text('☆',1030,95,50,MUTE,'center');
 text(num(now),36,190,86,pc,'left',700);text('≈$'+num(now),38,262,30,TXT);text((ch>=0?'+':'')+ch.toFixed(2)+'%',330,262,32,ch>=0?UP:DN);
 [['24h High',num(h24),610,165],['24h Low',num(l24),610,245],['24h Vol(BTC)',short(vb),850,165],['24h Vol(USDT)',short(vu),850,245]].forEach(([a,b,x,y])=>{text(a,x,y-18,24,MUTE);text(b,x,y+18,28,TXT)});
 seg(0,305,W,305,LN);
 [['Time',40],['15m',165],['1h',270],['4h',360],['1D',450],['5m',560]].forEach(([s,x])=>{const on=s==='5m';text(s,x,350,30,on?TXT:MUTE,'left',on?700:500);if(on)box(x,375,40,6,3,YEL)});
 seg(0,395,W,395,LN);
 let x=30;[[7,YEL],[25,PINK],[99,PUR]].forEach(([k,c])=>{const s=`MA(${k}): ${num(ma(last,k))}`;text(s,x,430,25,c);x+=g.measureText(s).width+28});
 text(`${data}  ·  ${dt(vis(shownN).t).slice(11,16)} UTC  ·  historical replay`,30,475,24,MUTE);
 for(let i=0;i<=5;i++){const y=PT+i*(PB-PT)/5;seg(0,y,R0,y,'#242930');text(num(hi-i*(hi-lo)/5),W-14,y,25,MUTE,'right')}
 for(let k=1;k<5;k++)seg(k*R0/5,PT,k*R0/5,VB,'#242930');
 for(let i=S+3;i<S+n-1;i+=9){const ms=K[S].t+(i-S)*3e5;text(dt(ms).slice(11,16),X(i),1328,25,MUTE,'center')}
 g.save();g.beginPath();g.rect(0,PT-20,R0,VB-PT+20);g.clip();
 for(let i=S;i<=shownN;i++){const c=vis(i),col=c.c>=c.o?UP:DN;seg(X(i),Y(c.h),X(i),Y(c.l),col,3);g.fillStyle=col;const a=Y(Math.max(c.o,c.c)),b=Y(Math.min(c.o,c.c));g.fillRect(X(i)-cw*.38,a,cw*.76,Math.max(2,b-a));const vh=c.v/vm*(VB-VT);g.fillRect(X(i)-cw*.38,VB-vh,cw*.76,vh)}
 for(const[k,c]of[[7,YEL],[25,PINK],[99,PUR]]){g.strokeStyle=c;g.lineWidth=2.5;g.beginPath();for(let i=S;i<=last;i++)i>S?g.lineTo(X(i),Y(ma(i,k))):g.moveTo(X(i),Y(ma(i,k)));g.stroke()}
 // explicacao: cada passo destaca um motivo no grafico
 const passo=t<E.explica||t>=E.volta?-1:Math.min(2,Math.floor((t-E.explica)/E.dur));
 if(passo>=0){const a=ease((t-E.explica-passo*E.dur)/.6),pulso=1+.12*Math.sin(t*6);
  const line=(i0,p0,i1,p1,col='#fff',w=4,d=[14,10])=>seg(X(i0),Y(p0),mix(X(i0),X(i1),a),mix(Y(p0),Y(p1),a),col,w,d);
  const anel=(i,p)=>{if(i>v+.5)return;g.strokeStyle=YEL;g.lineWidth=7;g.beginPath();g.arc(X(i),Y(p),34*pulso*(2-a),0,7);g.stroke()};
  const faixa=(i0,i1,col,y0=PT,y1=PB)=>{g.globalAlpha=a;g.fillStyle=col;g.fillRect(X(i0)-cw/2,y0,X(i1)-X(i0)+cw,y1-y0);g.globalAlpha=1};
  const media=(k,col)=>{g.strokeStyle=col;g.lineWidth=11*pulso;g.globalAlpha=a*.85;g.beginPath();for(let i=S;i<=cut;i++)i>S?g.lineTo(X(i),Y(ma(i,k))):g.moveTo(X(i),Y(ma(i,k)));g.stroke();g.globalAlpha=1};
  const primeiro=cond=>{for(let i=S;i<=end;i++)if(cond(i))return i;return end};
  if(T.nome==='falso'){line(S,r.res,end,r.res);
   if(passo==0)anel(cut,K[cut].c);
   if(passo==1){media(99,PUR);anel(cut,ma(cut,99))}
   if(passo==2){faixa(cut+1,end,'#f6465d2e');faixa(cut+1,end,'#f0b90b40',VT,VB);anel(primeiro(i=>i>cut&&K[i].c<r.res),r.res)}}
  if(T.nome==='topo'){const i=S+r.topos[0],j=S+r.topos[1],top=(K[i].h+K[j].h)/2;line(i-3,top,j+3,top);
   if(passo==0){anel(i,K[i].h);anel(j,K[j].h)}
   if(passo==1)media(99,PUR);
   if(passo==2){line(i,r.vale,end,r.vale,YEL,5);anel(primeiro(k=>k>j&&K[k].c<r.vale),r.vale)}}
  if(T.nome==='bull'){const p=S+r.pico,A=Array.from({length:cut-p},(_,k)=>K[p+1+k]),hp=K[p].h;
   const m=Math.max(...A.map((c,k)=>(c.h-hp)/(k+1))),d=Math.min(...A.map((c,k)=>c.l-(hp+m*(k+1))));
   let ini=S;for(let i=S;i<p;i++)if(K[i].l<K[ini].l)ini=i;
   if(passo==0){faixa(ini,p,'#0ecb8130');line(ini,K[ini].l,p,hp,UP,8,[])}
   if(passo>=1){line(p,hp,cut,hp+m*(cut-p));line(p,hp+d,cut,hp+d+m*(cut-p))}
   if(passo==2){const b=primeiro(i=>i>cut&&K[i].c>hp);anel(b,K[b].c);faixa(cut+1,end,'#f0b90b40',VT,VB)}}}
 g.restore();
 text(`Vol(BTC): ${num(vis(shownN).v)}`,30,VT-12,24,MUTE);
 seg(0,Y(now),R0,Y(now),pc,2,[5,6]);box(R0+6,Y(now)-25,W-R0-10,50,6,pc);text(num(now),(R0+W)/2+2,Y(now)+2,28,'#fff','center',700);
 seg(0,1360,W,1360,LN);
 const shown=t>=E.revela+1.8&&t<E.volta;
 if(passo<0){
  if(!shown)text('BUY or SELL?',W/2,1435,72,TXT,'center',800);
  else{text(sobe?L.subiu:L.caiu,W/2,1420,84,sobe?UP:DN,'center',800);}
  if(t>=E.conta&&t<E.revela){const left=E.revela-t,d=Math.ceil(left);box(100,1500,880,12,6,'#2b3139');box(100,1500,Math.max(12,880*left/5),12,6,d<=2?DN:YEL);text(String(d),W-55,470,80,d<=2?DN:YEL,'center',800)}
  [[36,true,'Buy',UP],[552,false,'Sell',DN]].forEach(([x,up,s,c])=>{const dim=shown&&sobe!==up;g.globalAlpha=dim?.2:1;box(x,1550,492,130,14,c);text(s,x+246,1618,58,'#fff','center',700);if(shown&&!dim)box(x-8,1542,508,146,20,null,'#fff');g.globalAlpha=1});
 }else{
  const a=ease((t-E.explica-passo*E.dur)/.35),col=sobe?UP:DN;
  text(`\u2753 \u279c ${sobe?'BUY':'SELL'}`,W/2,1425,62,col,'center',800);
  box(36,1480,1008,270,24,'#232830',LN);box(62,1505,70,70,35,YEL);text(String(passo+1),97,1542,40,BG,'center',800);
  pictograma(T.nome,passo,cl((t-E.explica-passo*E.dur)/1.1));
  for(let i=0;i<3;i++){box(440+i*70,1722,56,10,5,'#3a414b');const f=cl((t-E.explica-i*E.dur)/E.dur);if(f>0)box(440+i*70,1722,Math.max(10,56*f),10,5,YEL)}
 }
 if(passo==2)text('\u{1F4AC} \u{1F447}',W/2,1805,54,TXT,'center');
 text('Educational quiz with past market data. Not financial advice.',W/2,1865,26,MUTE,'center',500,1030);};}
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<canvas width=1080 height=1920></canvas>');await p.evaluate(`(${scene})(${JSON.stringify(T)})`);
const shot=t=>p.evaluate(t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.95).split(',')[1]},t);
if(still){let i=0;for(const t of still.split(','))fs.writeFileSync(`${out}_${String(i++).padStart(2,'0')}.jpg`,Buffer.from(await shot(+t),'base64'))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-i',T.audio,'-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 for(let f=0;f<T.total*30;f++)if(!ff.stdin.write(Buffer.from(await shot(f/30),'base64')))await new Promise(r=>ff.stdin.once('drain',r));
 ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close()})();
