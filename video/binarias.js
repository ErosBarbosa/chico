const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const T=JSON.parse(fs.readFileSync(process.argv[2]));const out=process.argv[3],still=process.argv[4];
function scene(T){
const W=1080,H=1920,g=document.querySelector('canvas').getContext('2d');
const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const UP='#25b86a',DN='#f0533f',OR='#ff8a1e',MUTE='#8a90a2',TXT='#fff',CARD='#2a2f40';
const text=(s,x,y,size,col=TXT,al='left',w=600,max)=>{g.font=`${w} ${size}px "Inter","DejaVu Sans",sans-serif`;g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y,max)};
const box=(x,y,w,h,rad,fill,stroke)=>{g.beginPath();g.roundRect(x,y,w,h,rad);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=3;g.stroke()}};
const seg=(x0,y0,x1,y1,col,w=2,dash=[])=>{g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.setLineDash([])};
const num=x=>x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const tri=(x,y,up,col,s=1)=>{g.fillStyle=col;g.beginPath();g.moveTo(x,y+(up?-18:18)*s);g.lineTo(x+20*s,y+(up?14:-14)*s);g.lineTo(x-20*s,y+(up?14:-14)*s);g.fill()};
const PT=330,PB=1240;
window.draw=t=>{const R=T.rodadas;let n=0;while(n<R.length-1&&t>=R[n+1].ini)n++;const r=R[n];
 const dentro=t>=r.anda,p=cl((t-r.anda)/(r.fecha-r.anda)),s=Math.min(59,Math.floor(p*60)),fim=t>=r.fecha,called=t>=r.call;
 // vela do minuto em formacao, com o preco real de cada segundo
 const K=r.velas.map(k=>({t:k[0],o:k[1],h:k[2],l:k[3],c:k[4]}));let now=r.entrada;
 if(dentro){const u=p*60-s,a=s>0?r.segundos[s-1]:r.entrada;now=p>=1?r.segundos[59]:mix(a,r.segundos[s],cl(u));const ate=r.segundos.slice(0,s);K.push({t:K.at(-1).t+6e4,o:r.entrada,c:now,h:Math.max(r.entrada,now,...ate),l:Math.min(r.entrada,now,...ate)})}
 const S=K.length>34?K.length-34:0,cw=820/38,X=i=>(i-S+.5)*cw+6;
 let lo=1e12,hi=0;for(const c of K.slice(S)){lo=Math.min(lo,c.l);hi=Math.max(hi,c.h)}const pad=(hi-lo)*.14;lo-=pad;hi+=pad;const Y=v=>PB-(v-lo)/(hi-lo)*(PB-PT);
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#242939');bg.addColorStop(1,'#161a26');g.fillStyle=bg;g.fillRect(0,0,W,H);
 // topo: ativo e saldo demo
 box(30,56,400,120,14,CARD);g.fillStyle=OR;g.beginPath();g.arc(92,116,34,0,7);g.fill();text('₿',92,119,42,TXT,'center',800);text('BTC/USDT',144,98,40,TXT,'left',700);text('1 min  ·  87%',144,140,30,UP,'left',700);
 const q=ease((t-r.fecha)/.8),saldo=mix(r.antes,r.depois,q);
 text('BALANCE',1050,72,32,MUTE,'right');text('$'+num(saldo),1050,132,80,fim?(r.ganhou?UP:DN):'#3ddc84','right',800);box(760,170,290,48,24,null,OR);text('SIMULATION',905,196,28,OR,'center',800);
 const dia=new Date(K[0].t).toLocaleDateString('en-US',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});text(`${dia} · historical replay`,34,215,26,MUTE);
 text(T.soros?`SOROS ${n+1}/3  ·  ${r.nome}`:r.lta?'TRENDLINE SETUP':r.martelo?'HAMMER SETUP':`TRADE ${n+1}/${R.length}`,34,262,30,TXT,'left',700);
 for(let i=0;i<=6;i++){const y=PT+i*(PB-PT)/6;seg(0,y,W,y,'#ffffff10');text(num(hi-i*(hi-lo)/6),W-12,y-16,24,MUTE,'right',500)}
 for(let i=S+4;i<S+38;i+=8){seg(X(i),PT,X(i),PB,'#ffffff10');const ms=K[0].t+i*6e4;text(new Date(ms).toISOString().slice(11,16),X(i),PB+28,24,MUTE,'center',500)}
 // zona ganhadora depois da entrada
 const xe=X(r.velas.length)-cw/2,ey=Y(r.entrada),vence=r.sobe?now>r.entrada:now<r.entrada;
 if(dentro){g.fillStyle=(vence?UP:DN)+'26';g.fillRect(xe,r.sobe?PT:ey,880-xe,r.sobe?ey-PT:PB-ey)}
 for(let i=S;i<K.length;i++){const c=K[i],col=c.c>=c.o?UP:DN;seg(X(i),Y(c.h),X(i),Y(c.l),col,3);g.fillStyle=col;const a=Y(Math.max(c.o,c.c)),b=Y(Math.min(c.o,c.c));g.fillRect(X(i)-cw*.36,a,cw*.72,Math.max(3,b-a))}
 if(called){const xf=X(r.velas.length)+cw*1.5;seg(xe,PT,xe,PB,'#ffffff90',3,[10,8]);seg(xf,PT,xf,PB,DN,4);text('⏱',xe,PT-24,32,TXT,'center');text('🏁',xf,PT-24,32,TXT,'center');
  const col=r.sobe?UP:DN;seg(0,ey,880,ey,col,3);box(xe-232,ey-32,220,64,32,col);tri(xe-196,ey,r.sobe,TXT,.9);text('$'+num(r.valor||10).replace('.00',''),xe-96,ey+2,34,TXT,'center',800,150);g.fillStyle=TXT;g.beginPath();g.arc(xe,ey,9,0,7);g.fill()}
 const y=Y(now);seg(0,y,880,y,'#ffffffaa',2,[4,6]);box(884,y-28,192,56,10,dentro?(vence?UP:DN):'#5b6278');text(num(now),980,y+2,30,TXT,'center',800);
 g.fillStyle=TXT;g.beginPath();g.arc(X(K.length-1),y,7+3*Math.sin(t*9),0,7);g.fill();
 // relogio de expiracao
 const resta=dentro?Math.ceil(60*(1-p)):60,urg=dentro&&resta<=15&&!fim;
 box(30,1300,330,170,16,CARD);text('EXPIRATION',195,1338,28,MUTE,'center');text(resta>=60?'01:00':'00:'+String(resta).padStart(2,'0'),195,1415,76,urg?DN:TXT,'center',800);
 box(375,1300,300,170,16,CARD);text('AMOUNT',525,1338,28,MUTE,'center');text('$'+num(r.valor||10).replace('.00',''),525,1415,72,TXT,'center',800,270);
 box(690,1300,360,170,16,CARD);text('PROFIT',870,1334,28,MUTE,'center');text('+87%',870,1392,70,'#3ddc84','center',800);text('+$'+num(r.delta>0?r.delta:(r.valor||10)*.87),870,1446,36,'#3ddc84','center',600);
 [[30,true,'HIGHER',UP],[550,false,'LOWER',DN]].forEach(([x,up,s,c])=>{const dim=called&&r.sobe!==up;g.globalAlpha=dim?.22:1;box(x,1495,500,170,16,c);tri(x+110,1580,up,TXT,1.5);text(s,x+290,1583,62,TXT,'center',800);if(called&&!dim)box(x-7,1488,514,184,22,null,'#fff');g.globalAlpha=1});
 if(t>=r.conta&&t<(r.martelo?r.analise:r.call)){const left=(r.martelo?r.analise:r.call)-t;text(`YOUR CALL?  ${Math.ceil(left)}`,W/2,1725,62,left<=1?DN:'#ffd23f','center',800);box(100,1768,880,10,5,CARD);box(100,1768,Math.max(10,880*left/(r.martelo?r.analise-r.conta:3)),10,5,'#ffd23f')}
 else if(called&&!fim)text(`MY CALL: ${r.sobe?'HIGHER':'LOWER'}`,W/2,1735,56,r.sobe?UP:DN,'center',800);
 else if(fim)text(r.ganhou?'WIN ✅':'LOSS ❌',W/2,1735,66,r.ganhou?UP:DN,'center',800);
 if(fim){const a=ease((t-r.fecha)/.3),c=r.ganhou?UP:DN;g.save();g.translate(W/2,760);g.scale(.7+.3*a,.7+.3*a);g.globalAlpha=a;box(-330,-170,660,340,28,'#1b1f2df2',c);text(r.ganhou?'WIN':'LOSS',0,-90,56,c,'center',800);text((r.ganhou?'+':'−')+'$'+num(Math.abs(r.delta)),0,25,130,c,'center',900);text(`${num(r.entrada)} → ${num(r.segundos[59])}`,0,120,34,MUTE,'center');g.restore();g.globalAlpha=1}
 text('Simulation on past data. At 87% payout you need 54% wins just to break even.',W/2,1840,26,TXT,'center',600,1040);
 text('High risk: most people lose. Not financial advice.',W/2,1880,25,MUTE,'center',500,1040);
 const capa=r.martelo?0:cl((1.5-t)/.3);if(capa>0){g.globalAlpha=capa;g.fillStyle='#1b1f2df7';g.fillRect(0,0,W,H);text('1 MINUTE',W/2,760,150,TXT,'center',900);text('87%',W/2,990,260,'#3ddc84','center',900);text('WIN OR LOSE?',W/2,1190,80,'#ffd23f','center',800);text('SIMULATION · BTC',W/2,1300,38,MUTE,'center');g.globalAlpha=1}
 const desenhaLTA=()=>{const[a,b]=r.lta,A=K[a],B=K[b],up=r.sobe,v=c=>up?c.l:c.h,m=(v(B)-v(A))/(b-a),y=i=>Y(v(A)+m*(i-a)),u=t-r.analise,d=r.dur,az='#3fa9ff';
  const u1=ease((u-d)/1.2),u2=ease((u-2*d)/1),fimL=r.velas.length-1;
  if(u>=d){const i1=u>=2*d?mix(b,fimL+2,u2):mix(a,b,u1);seg(X(a),y(a),X(i1),y(i1),az,7)}
  const anel=(i,v,c)=>{g.strokeStyle=c;g.lineWidth=6;g.beginPath();g.arc(X(i),Y(v),24+4*Math.sin(t*7),0,7);g.stroke()};
  anel(a,v(A),az);if(u>.8)anel(b,v(B),az);if(u>=2*d+.7)anel(fimL,v(K[fimL]),'#ffd23f');
  if(u>=d+1){box(X((a+b)/2),y((a+b)/2)+(up?30:-82),230,52,10,'#1b1f2d',az);text(up?'UPTREND':'DOWNTREND',X((a+b)/2)+115,y((a+b)/2)+(up?57:-55),30,az,'center',800)}
  if(t<r.call){box(20,1285,1040,500,24,CARD);const passo=Math.min(2,Math.floor(u/d));
   [[1380,up?'TWO RISING LOWS':'TWO FALLING HIGHS',az,'1'],[1535,'CONNECT THE LINE',az,'2'],[1690,up?'3RD TOUCH = BOUNCE':'3RD TOUCH = REJECTION','#ffd23f','3']].forEach(([yy,s,c,ic],k)=>{if(passo<k)return;g.globalAlpha=ease((u-k*d)/.4);box(90,yy-42,84,84,42,c);text(ic,132,yy+3,46,'#161a26','center',900);text(s,214,yy+3,54,TXT,'left',800,820);g.globalAlpha=1})}};
 // analise do martelo: circulo no grafico e vela ampliada mostrando como se formou
 if(r.lta&&t>=r.analise){desenhaLTA()}
 else if(r.martelo&&t>=r.analise&&!dentro){const h=K.at(-1),i=K.length-1;g.strokeStyle='#ffd23f';g.lineWidth=6;g.setLineDash([14,9]);g.beginPath();g.ellipse(X(i),(Y(h.h)+Y(h.l))/2,34+4*Math.sin(t*6),(Y(h.l)-Y(h.h))/2+28,0,0,7);g.stroke();g.setLineDash([]);
  box(X(i)-260,Y(h.l)-18,190,52,10,'#1b1f2d','#ffd23f');text('HAMMER',X(i)-165,Y(h.l)+9,32,'#ffd23f','center',800);
  if(t<r.call){box(20,1285,1040,500,24,CARD);const p=t-r.analise,top=1330,bot=1740,Z=v=>top+(h.h-v)/(h.h-h.l)*(bot-top),cx=200,passo=Math.min(2,Math.floor(p/r.dur));
   const desce=ease((p-.2)/1.4),sobe=ease((p-r.dur)/1.4),pr=p<r.dur?mix(h.o,h.l,desce):mix(h.l,h.c,sobe),mn=p<r.dur?pr:h.l,mx=p>=r.dur+1.4?h.h:Math.max(h.o,pr),cc=pr>=h.o?UP:DN;
   seg(cx,Z(mx),cx,Z(mn),cc,10);g.fillStyle=cc;g.fillRect(cx-70,Z(Math.max(h.o,pr)),140,Math.max(8,Math.abs(Z(pr)-Z(h.o))));
   [[1430,'SELLERS PUSH DOWN',DN,'▼'],[1535,'BUYERS TAKE IT BACK',UP,'▲'],[1640,'LONG WICK = REVERSAL','#ffd23f','!']].forEach(([y,s,c,ic],k)=>{if(passo<k)return;g.globalAlpha=ease((p-k*r.dur-.3)/.5);box(340,y-34,68,68,34,c);text(ic,374,y+3,36,'#161a26','center',900);text(s,432,y+3,42,TXT,'left',800,600);g.globalAlpha=1})}}
 if(r.martelo&&fim&&(!T.soros||n==2))text('Did you get it? Comment 👇',W/2,1795,42,'#ffd23f','center',800);
 const fs_=t-(T.total-3.6);if(T.soros&&fs_>0){g.globalAlpha=cl(fs_/.3);g.fillStyle='#1b1f2df7';g.fillRect(0,0,W,H);text('SOROS 3/3',W/2,640,90,'#ffd23f','center',900);text('$'+num(R[0].antes),W/2,800,80,MUTE,'center',800);text('$'+num(R.at(-1).depois),W/2,940,160,UP,'center',900,1000);
  R.forEach((x,i)=>text('✅',W/2+(i-1)*190,1140,120,TXT,'center'));text('COMMENT YOUR SCORE 👇',W/2,1330,58,'#ffd23f','center',800);text('Simulation with hand-picked examples.',W/2,1470,36,TXT,'center');text('One loss would wipe out the whole soros run.',W/2,1525,36,DN,'center');g.globalAlpha=1}
 const final=t-(T.total-2.4);if(!r.martelo&&final>0){g.globalAlpha=cl(final/.3);g.fillStyle='#1b1f2df7';g.fillRect(0,0,W,H);const u=R.at(-1).depois;text('$100 → $'+num(u),W/2,800,100,u>=100?UP:DN,'center',900);
  R.forEach((x,i)=>text(x.ganhou?'✅':'❌',W/2+(i-1)*170,1000,110,TXT,'center'));text('COMMENT YOUR SCORE 👇',W/2,1190,58,'#ffd23f','center',800);text('Simulation. Past results prove nothing.',W/2,1290,34,MUTE,'center');g.globalAlpha=1}
};}
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<canvas width=1080 height=1920></canvas>');await require(__dirname+'/emoji_ios.js')(p);await p.evaluate(`(${scene})(${JSON.stringify(T)})`);
const shot=t=>p.evaluate(t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.95).split(',')[1]},t);
if(still){let i=0;for(const t of still.split(','))fs.writeFileSync(`${out}_${String(i++).padStart(2,'0')}.jpg`,Buffer.from(await shot(+t),'base64'))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-i',T.audio,'-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 for(let f=0;f<T.total*30;f++)if(!ff.stdin.write(Buffer.from(await shot(f/30),'base64')))await new Promise(r=>ff.stdin.once('drain',r));
 ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close()})();
