const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const T=JSON.parse(fs.readFileSync(process.argv[2]));const out=process.argv[3],still=process.argv[4];
function scene(T){
const W=1080,H=1920,g=document.querySelector('canvas').getContext('2d');
const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const UP='#55ad62',DN='#f2624f',OR='#ff7a1a',MA='#f2d93b',MUTE='#8b8f99',TXT='#fff',CARD='#1d1f24',AZ='#3fa9ff';
const text=(s,x,y,size,col=TXT,al='left',w=600,max)=>{g.font=`${w} ${size}px "Inter","DejaVu Sans",sans-serif`;g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y,max)};
const box=(x,y,w,h,rad,fill,stroke)=>{g.beginPath();g.roundRect(x,y,w,h,rad);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=3;g.stroke()}};
const seg=(x0,y0,x1,y1,col,w=2,dash=[])=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.setLineDash(dash);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.setLineDash([])};
const num=x=>x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),din=x=>'$'+num(x).replace(/\.00$/,'');
const tri=(x,y,up,col,s=1)=>{g.fillStyle=col;g.beginPath();g.moveTo(x,y+(up?-18:18)*s);g.lineTo(x+20*s,y+(up?14:-14)*s);g.lineTo(x-20*s,y+(up?14:-14)*s);g.fill()};
const PT=280,PB=1130,RX=892,CT=1158,CB=1300;
// mapa-múndi pontilhado (contornos aproximados, coordenadas de 0 a 1)
const TERRAS=[[[.03,.18],[.16,.08],[.30,.12],[.27,.30],[.22,.44],[.16,.46],[.08,.32]],[[.22,.50],[.31,.54],[.34,.64],[.29,.78],[.25,.92],[.22,.70]],[[.34,.06],[.43,.05],[.40,.16]],
 [[.45,.18],[.52,.12],[.60,.16],[.57,.30],[.47,.32]],[[.45,.38],[.56,.36],[.62,.50],[.57,.66],[.52,.76],[.49,.58],[.43,.48]],[[.60,.12],[.80,.08],[.97,.18],[.90,.34],[.82,.50],[.74,.44],[.70,.56],[.66,.42],[.58,.40],[.62,.28]],[[.82,.66],[.94,.64],[.96,.80],[.84,.82]]];
const dentroDe=(x,y,p)=>{let d=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,e]=p[j];if((b>y)!=(e>y)&&x<(c-a)*(y-b)/(e-b)+a)d=!d}return d};
const PONTOS=[];for(let y=0;y<1;y+=.016)for(let x=0;x<1;x+=.0125)if(TERRAS.some(p=>dentroDe(x,y,p)))PONTOS.push([x,y]);
const chip=(s,x,y,col,a=1,size=34)=>{if(a<=0)return;g.font=`800 ${size}px "Inter","DejaVu Sans",sans-serif`;const w=g.measureText(s).width+44;x=Math.max(16,Math.min(RX-w,x));g.globalAlpha=cl(a);box(x,y-32,w,64,14,'#151926f2',col);text(s,x+22,y+2,size,TXT,'left',800);g.globalAlpha=1};
window.draw=t=>{const R=T.rodadas;let n=0;while(n<R.length-1&&t>=R[n+1].ini)n++;const r=R[n];
 const called=t>=r.call,dentro=t>=r.anda,fim=t>=r.fecha,p=cl((t-r.anda)/(r.fecha-r.anda)),s=Math.min(59,Math.floor(p*60));
 const K=r.velas.map(k=>({t:k[0],o:k[1],h:k[2],l:k[3],c:k[4]})),nb=K.length,H_=K[nb-1];let now=r.entrada;
 // zoom na vela (martelo): a camera aproxima e a vela se forma de novo
 const ham=!r.lta,an=t>=r.analise&&!called,u=t-r.analise,z=ham?ease((t-r.analise)/.9)*(1-ease((t-r.call+.6)/.6)):0;
 if(z>.6){const a=ease((u-.9)/1.3),b=ease((u-r.dur-.5)/1.3);const pr=u<r.dur+.5?mix(H_.o,H_.l,a):mix(H_.l,H_.c,b);
  K[nb-1]={t:H_.t,o:H_.o,c:pr,l:u<r.dur+.5?pr:H_.l,h:u>r.dur+1.8?H_.h:Math.max(H_.o,pr)}}
 if(dentro){const f=p*60-s,a=s>0?r.segundos[s-1]:r.entrada;now=p>=1?r.segundos[59]:mix(a,r.segundos[s],cl(f));const ate=r.segundos.slice(0,s);K.push({t:H_.t+6e4,o:r.entrada,c:now,h:Math.max(r.entrada,now,...ate),l:Math.min(r.entrada,now,...ate)})}
 const closes=[...r.pre,...r.velas.map(k=>k[4])];if(dentro)closes.push(now);
 const ma=(i,n=21)=>{let a=0;for(let j=i+r.pre.length-n+1;j<=i+r.pre.length;j++)a+=closes[j];return a/n};
 const S=Math.max(0,Math.min(nb-17,r.lta?r.lta[0]-2:nb));
 let lo=1e12,hi=0;for(let i=S;i<K.length;i++){const c=i===nb-1?H_:K[i];lo=Math.min(lo,c.l);hi=Math.max(hi,c.h)}const pad=(hi-lo)*.13;lo-=pad;hi+=pad;
 const rng=H_.h-H_.l,zlo=H_.l-rng*.35,zhi=H_.h+rng*.75;lo=mix(lo,zlo,z);hi=mix(hi,zhi,z);
 const cw=mix(830/(nb-S+4),92,z),i0=mix(S,nb-1-3.1,z),X=i=>(i-i0+.5)*cw+6,Y=v=>PB-(v-lo)/(hi-lo)*(PB-PT);
 g.fillStyle='#0c0d0f';g.fillRect(0,0,W,H);
 g.fillStyle='#ffffff14';for(const[x,y]of PONTOS){g.beginPath();g.arc(20+x*860,330+y*720,3.6,0,7);g.fill()}
 // topo: perfil, saldo e botao +
 g.fillStyle='#3a4157';g.beginPath();g.arc(74,88,42,0,7);g.fill();g.fillStyle='#aab1c5';g.beginPath();g.arc(74,76,14,0,7);g.fill();g.beginPath();g.arc(74,112,23,Math.PI,0);g.fill();
 box(128,58,110,58,14,'#2a2208','#f5c542');text('VIP',183,89,36,'#f5c542','center',900);g.fillStyle='#2cbf6e';g.beginPath();g.arc(104,58,15,0,7);g.fill();text('✓',104,59,20,TXT,'center',900);
 // o saldo desconta a entrada na hora do clique e so volta (com o lucro) quando ganha
 const sai=ease((t-r.call)/.35),volta=ease((t-r.fecha)/.9),saldo=r.antes-r.valor*sai+(r.valor+r.delta)*volta,sc=UP;
 text('BALANCE',915,52,28,MUTE,'right');text('$'+num(saldo),915,108,74,sc,'right',800,700);text('▾',945,110,34,sc,'center');
 box(972,50,84,84,18,'#2cbf6e');text('+',1014,90,64,TXT,'center',700);
 if(called&&t<r.call+1.4){const a=(t-r.call)/1.4;g.globalAlpha=1-a;text('−'+din(r.valor),915,170+a*30,46,DN,'right',800);g.globalAlpha=1}
 if(fim&&t<r.fecha+1.8){const a=(t-r.fecha)/1.8;g.globalAlpha=1-a*a;text('+'+din(r.valor+r.delta),915,175-a*20,48,UP,'right',800);g.globalAlpha=1}
 // aba do ativo
 box(24,170,430,90,16,CARD);g.fillStyle=OR;g.beginPath();g.arc(74,215,28,0,7);g.fill();text('₿',74,218,36,TXT,'center',800);text('BTC/USDT',118,200,34,TXT,'left',700);text('Blitz · 87%',118,238,26,MUTE,'left',600);box(24,257,430,5,2,OR);text('▾',425,216,30,MUTE,'center');
 box(470,190,230,50,25,null,OR);text('SIMULATION',585,216,27,OR,'center',800);
 // grade
 for(let i=0;i<=6;i++){const y=PT+i*(PB-PT)/6;seg(0,y,RX,y,'#ffffff0f');text(num(hi-i*(hi-lo)/6),W-12,y,25,MUTE,'right',500)}
 g.save();g.beginPath();g.rect(0,PT-10,RX,PB-PT+20);g.clip();
 for(let i=Math.floor(S/4)*4;i<S+44;i+=4){seg(X(i),PT,X(i),PB,'#ffffff0c')}
 const vence=r.sobe?now>r.entrada:now<r.entrada,ey=Y(r.entrada),xe=X(nb)-cw/2;
 if(dentro){g.fillStyle=(vence?UP:DN)+'24';g.fillRect(xe,r.sobe?PT:ey,RX-xe,r.sobe?ey-PT:PB-ey)}
 for(let i=Math.max(0,Math.floor(i0));i<K.length;i++){const c=K[i],col=c.c>=c.o?UP:DN;seg(X(i),Y(c.h),X(i),Y(c.l),col,mix(3,9,z));g.fillStyle=col;const a=Y(Math.max(c.o,c.c)),b=Y(Math.min(c.o,c.c));g.fillRect(X(i)-cw*.36,a,cw*.72,Math.max(3,b-a))}
 for(const[p_,c_]of[[21,'#f1f1f1'],[7,MA]]){g.strokeStyle=c_;g.lineWidth=4;g.lineJoin='round';g.beginPath();for(let i=0;i<K.length;i++){const x=X(i),y=Y(ma(i,p_));i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
 // linha de tendencia desenhada no proprio grafico
 if(r.lta&&t>=r.analise){const[a,b]=r.lta,up=r.sobe,v=c=>up?c.l:c.h,A=K[a],B=K[b],m=(v(B)-v(A))/(b-a),y=i=>Y(v(A)+m*(i-a)),d=r.dur;
  const u1=ease((u-d)/1.2),u2=ease((u-2*d)/1);if(u>=d)seg(X(a),y(a),X(u>=2*d?mix(b,nb+1,u2):mix(a,b,u1)),y(u>=2*d?mix(b,nb+1,u2):mix(a,b,u1)),AZ,7);
  const anel=(i,q,c)=>{g.strokeStyle=c;g.lineWidth=6;g.beginPath();g.arc(X(i),Y(q),24+4*Math.sin(t*7),0,7);g.stroke()};
  anel(a,v(A),AZ);if(u>.8)anel(b,v(B),AZ);if(u>=2*d+.7)anel(nb-1,v(K[nb-1]),MA)}
 g.restore();
 chip('MA 21',20,PT+36,'#f1f1f1',1-z,26);chip('MA 7',160,PT+36,MA,1-z,26);
 seg(0,CT-14,W,CT-14,'#2a2d33',3);text('Choppiness Index (14)',24,CT+8,24,MUTE);
 {const chop=i=>{let tr=0,h=-1e12,l=1e12;for(let j=i-13;j<=i;j++){const c=K[j],a=K[j-1].c;tr+=Math.max(c.h,a)-Math.min(c.l,a);h=Math.max(h,c.h);l=Math.min(l,c.l)}return 100*Math.log10(tr/(h-l))/Math.log10(14)},CY=v=>CB-(v-20)/60*(CB-CT-20);
  seg(0,CY(61.8),RX,CY(61.8),'#3f7a49',2);seg(0,CY(38.2),RX,CY(38.2),'#8a3a34',2);text('61.8',W-12,CY(61.8),22,MUTE,'right');text('38.2',W-12,CY(38.2),22,MUTE,'right');
  g.save();g.beginPath();g.rect(0,CT,RX,CB-CT+6);g.clip();g.strokeStyle='#6fa8e8';g.lineWidth=3;g.beginPath();let ini=true;for(let i=15;i<K.length;i++){const x=X(i),y=CY(Math.max(20,Math.min(80,chop(i))));ini?g.moveTo(x,y):g.lineTo(x,y);ini=false}g.stroke();g.restore()}
 for(let i=Math.floor(S/8)*8+4;i<S+40;i+=8){const x=X(i);if(x>50&&x<RX-40&&z<.3)text(new Date(K[0].t+i*6e4).toISOString().slice(11,16),x,CB+30,24,MUTE,'center',500)}
 // explicacao em cima do grafico
 if(an){if(ham){const x=X(nb-1)+cw*.75,d=r.dur,ymid=v=>Math.max(PT+110,Math.min(PB-60,Y(v)));
   if(u>1){chip('▼  SELLERS PUSH DOWN',x,ymid(H_.l+rng*.22),DN,ease((u-1)/.4))}
   if(u>d+.9){chip('▲  BUYERS TAKE IT BACK',x,ymid(H_.l+rng*.62),UP,ease((u-d-.9)/.4))}
   if(u>2*d+.3){chip('HAMMER = REVERSAL',X(nb-1)-190,ymid(H_.h)-100,MA,ease((u-2*d-.3)/.4),44);seg(X(nb-1),ymid(H_.h)-66,X(nb-1),Y(H_.h)-14,MA,5)}}
  else{const up=r.sobe,d=r.dur;[up?'1  TWO RISING LOWS':'1  TWO FALLING HIGHS','2  CONNECT THE LINE',up?'3  THIRD TOUCH = BOUNCE':'3  THIRD TOUCH = REJECTION'].forEach((s,k)=>{if(u>=k*d)chip(s,up?420:20,PB-230+k*78,k===2?MA:AZ,ease((u-k*d)/.4))})}}
 // entrada, prazo e preco
 if(called){const xf=X(nb)+cw*1.5;seg(xe,PT,xe,PB,'#ffffff90',3,[10,8]);seg(xf,PT,xf,CB,'#fff',7);g.fillStyle='#ffffff12';g.fillRect(xe,PT,xf-xe,PB-PT);text('⏱',xe-6,PT+26,36,TXT,'center');text('🏁',xf+8,PT+26,36,TXT,'center');
  const col=r.sobe?UP:DN;seg(0,ey,RX,ey,col,3);box(xe-236,ey-34,224,68,34,col);tri(xe-200,ey,r.sobe,TXT,.9);text(din(r.valor),xe-100,ey+2,34,TXT,'center',800,150);g.fillStyle=TXT;g.beginPath();g.arc(xe,ey,9,0,7);g.fill()}
 const py=Y(now);seg(0,py,RX,py,'#ffffff88',2,[4,6]);g.fillStyle=dentro?(vence?UP:DN):'#e06c28';g.beginPath();[[RX-22,py],[RX+6,py-30],[W-4,py-30],[W-4,py+30],[RX+6,py+30]].forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.fill();if(dentro&&!fim){box(RX-150,py-74,120,48,8,'#000d');text('00:'+String(Math.ceil(60*(1-p))).padStart(2,'0'),RX-90,py-49,30,TXT,'center',800)}text(num(now),(RX+W)/2,py+2,30,TXT,'center',800);
 if(!an){g.fillStyle=TXT;g.beginPath();g.arc(X(K.length-1),py,7+3*Math.sin(t*9),0,7);g.fill()}
 // campos e botoes
 const resta=dentro?Math.ceil(60*(1-p)):60,urg=dentro&&resta<=15&&!fim;
 box(24,1360,510,140,16,CARD);text('Amount',54,1396,28,MUTE);text(din(r.valor),54,1456,62,TXT,'left',800,450);
 box(546,1360,510,140,16,CARD);text('Expiration',576,1396,28,MUTE);text('⏱ '+(resta>=60?'01:00':'00:'+String(resta).padStart(2,'0')),576,1456,62,urg?DN:TXT,'left',800);
 text('Profit',W/2,1532,28,MUTE,'center');text(`+87%   +$${num(r.delta)}`,W/2,1576,46,UP,'center',800);
 [[24,true,'HIGHER',UP,'#3f8a4a'],[546,false,'LOWER',DN,'#c54a3a']].forEach(([x,up,s,c,d])=>{const meu=r.sobe===up,ap=meu&&called&&t<r.call+.25?8:0;g.globalAlpha=called&&!meu?.3:1;box(x,1616,510,150,18,d);box(x,1616+ap,510,142-ap,18,c);tri(x+120,1687+ap,up,TXT,1.6);text(s,x+305,1690+ap,60,TXT,'center',800);g.globalAlpha=1;
  if(meu&&t>=r.call-.35&&t<r.call+.6){const a=cl((t-r.call+.35)/.35);g.fillStyle=`rgba(255,255,255,${.55*(1-cl((t-r.call)/.6))})`;g.beginPath();g.arc(x+255+(1-a)*90,1700+(1-a)*110,46-14*(called?1:0),0,7);g.fill()}});
 if(t>=r.conta&&t<r.analise){const left=r.analise-t;text(`YOUR CALL?  ${Math.ceil(left)}`,W/2,1808,50,left<=1?DN:MA,'center',800)}
 else if(called)text(fim?`SOROS ${n+1}/3  ·  WIN ✅`:`SOROS ${n+1}/3  ·  OPEN POSITION`,W/2,1808,44,fim?UP:TXT,'center',800);
 else text(`SOROS ${n+1}/3  ·  ${r.nome}`,W/2,1808,44,TXT,'center',800);
 // aviso de resultado
 if(fim){const a=ease((t-r.fecha)/.3);g.globalAlpha=a;const y=330-(1-a)*40;box(190,y-10,700,230,24,'#171b28f5',UP);text('✅  WIN',W/2,y+36,40,UP,'center',800);text('+$'+num(r.delta),W/2,y+108,90,UP,'center',900);text(`Payout $${num(r.valor+r.delta)}`,W/2,y+180,32,MUTE,'center');g.globalAlpha=1}
 text('Simulation on past data, hand-picked examples. High risk: most people lose.',W/2,1862,25,MUTE,'center',500,1040);
 text('Not financial advice.',W/2,1895,23,MUTE,'center',500);
 const f=t-(T.total-3.6);if(f>0){g.globalAlpha=cl(f/.3);g.fillStyle='#171b28f7';g.fillRect(0,0,W,H);text('SOROS 3/3',W/2,640,90,MA,'center',900);text('$'+num(R[0].antes),W/2,800,80,MUTE,'center',800);text('$'+num(R.at(-1).depois),W/2,940,160,UP,'center',900,1000);
  R.forEach((x,i)=>text('✅',W/2+(i-1)*190,1140,120,TXT,'center'));text('COMMENT YOUR SCORE 👇',W/2,1330,58,MA,'center',800);text('Simulation with hand-picked examples.',W/2,1470,36,TXT,'center');text('One loss would wipe out the whole soros run.',W/2,1525,36,DN,'center');g.globalAlpha=1}
};}
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<canvas width=1080 height=1920></canvas>');await require(__dirname+'/emoji_ios.js')(p);await p.evaluate(`(${scene})(${JSON.stringify(T)})`);
const shot=t=>p.evaluate(t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.95).split(',')[1]},t);
if(still){let i=0;for(const t of still.split(','))fs.writeFileSync(`${out}_${String(i++).padStart(2,'0')}.jpg`,Buffer.from(await shot(+t),'base64'))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-i',T.audio,'-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 for(let f=0;f<T.total*30;f++)if(!ff.stdin.write(Buffer.from(await shot(f/30),'base64')))await new Promise(r=>ff.stdin.once('drain',r));
 ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close()})();
