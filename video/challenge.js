const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const T=JSON.parse(fs.readFileSync(process.argv[2]));const out=process.argv[3],still=process.argv[4];
function scene(T){
const W=1080,H=1920,g=document.querySelector('canvas').getContext('2d');
const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const UP='#0ecb81',DN='#f6465d',BG='#181a20',LN='#2b3139',MUTE='#848e9c',TXT='#eaecef',YEL='#f0b90b';
const text=(s,x,y,size,col=TXT,al='left',w=500,max)=>{g.font=`${w} ${size}px "Inter","DejaVu Sans",sans-serif`;g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y,max)};
const box=(x,y,w,h,rad,fill,stroke)=>{g.beginPath();g.roundRect(x,y,w,h,rad);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=4;g.stroke()}};
const seg=(x0,y0,x1,y1,col,w=2,dash=[])=>{g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.setLineDash([])};
const num=(x,d=2)=>x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const short=x=>x>=1e9?(x/1e9).toFixed(2)+'B':x>=1e3?(x/1e3).toFixed(2)+'K':x.toFixed(2);
const R0=905,PT=510,PB=1150,VT=1185,VB=1300;
window.draw=t=>{const R=T.rodadas;let n=0;while(n<R.length-1&&t>=R[n+1].ini)n++;const r=R[n];
 const K=r.velas.map(([t,o,h,l,c,v])=>({t,o,h,l,c,v})),S=r.inicio,cut=r.corte,fim=r.aberta?cut:r.fim;
 const v=t<r.anda||r.aberta?mix(cut-3,cut,cl((t-r.ini)/1.2)):mix(cut,fim,cl((t-r.anda)/(r.fecha-r.anda)));
 const last=Math.floor(v+1e-6),u=cl(v-last),forming=u>.001&&last<fim,sh=forming?last+1:last;
 const vis=i=>{const c=K[i];if(!(forming&&i===sh))return c;return{t:c.t,o:c.o,c:mix(c.o,c.c,u),h:mix(c.o,c.h,u),l:mix(c.o,c.l,u),v:c.v*u}};
 const called=t>=r.call,done=!r.aberta&&t>=r.fecha,now=vis(sh).c,pc=vis(sh).c>=vis(sh).o?UP:DN;
 const ma=(i,k)=>{let s=0;for(let j=i-k+1;j<=i;j++)s+=K[j].c;return s/k};
 const slots=Math.max(cut-S+7,fim-S+4),cw=R0/slots,X=i=>(i-S+.5)*cw;
 let lo=1e12,hi=0,vm=0;for(let i=S;i<=sh;i++){const c=vis(i);lo=Math.min(lo,c.l);hi=Math.max(hi,c.h);vm=Math.max(vm,c.v)}
 const z=ease((t-r.call)/.6);lo=mix(lo,Math.min(lo,r.stop,r.alvo),z);hi=mix(hi,Math.max(hi,r.stop,r.alvo),z);
 const pad=(hi-lo)*.08;lo-=pad;hi+=pad;const Y=p=>PB-(p-lo)/(hi-lo)*(PB-PT);
 let h24=0,l24=1e12,vb=0,vu=0;for(let i=sh-287;i<=sh;i++){const c=vis(i);h24=Math.max(h24,c.h);l24=Math.min(l24,c.l);vb+=c.v;vu+=c.v*c.c}
 const ch=(now/K[Math.max(0,sh-288)].c-1)*100;
 g.fillStyle=BG;g.fillRect(0,0,W,H);
 text('BTC/USDT',36,88,50,TXT,'left',700);box(320,64,96,48,8,LN);text('Spot',368,90,28,MUTE,'center');
 box(700,60,344,56,28,null,YEL);text('SIMULATION',872,90,32,YEL,'center',800);
 text(num(now),36,180,84,pc,'left',700);text('≈$'+num(now),38,250,30,TXT);text((ch>=0?'+':'')+ch.toFixed(2)+'%',320,250,32,ch>=0?UP:DN);
 [['24h High',num(h24),610,155],['24h Low',num(l24),610,235],['24h Vol(BTC)',short(vb),850,155],['24h Vol(USDT)',short(vu),850,235]].forEach(([a,b,x,y])=>{text(a,x,y-18,24,MUTE);text(b,x,y+18,28,TXT)});
 seg(0,295,W,295,LN);[['Time',40],['15m',165],['1h',270],['4h',360],['1D',450],['5m',560]].forEach(([s,x])=>{const on=s==='5m';text(s,x,340,30,on?TXT:MUTE,'left',on?700:500);if(on)box(x,365,40,6,3,YEL)});seg(0,385,W,385,LN);
 let x=30;[[7,YEL],[25,'#e84fc4'],[99,'#8f6cf6']].forEach(([k,c])=>{const s=`MA(${k}): ${num(ma(last,k))}`;text(s,x,420,25,c);x+=g.measureText(s).width+28});
 const dia=new Date(K[S].t).toLocaleDateString('en-US',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
 text(`${dia}  ·  ${new Date(vis(sh).t).toISOString().slice(11,16)} UTC  ·  historical replay`,30,465,24,MUTE);
 for(let i=0;i<=5;i++){const y=PT+i*(PB-PT)/5;seg(0,y,R0,y,'#242930');text(num(hi-i*(hi-lo)/5),W-14,y,25,MUTE,'right')}
 for(let i=S+3;i<S+slots-1;i+=9)text(new Date(K[S].t+(i-S)*3e5).toISOString().slice(11,16),X(i),1328,25,MUTE,'center');
 // zonas de lucro e prejuizo
 const niveis=[['ENTRY',r.entrada,TXT],['STOP',r.stop,DN],['TARGET',r.alvo,UP]];
 if(called){const x0=X(cut),w=(R0-x0)*z;g.fillStyle='#0ecb8124';g.fillRect(x0,Math.min(Y(r.entrada),Y(r.alvo)),w,Math.abs(Y(r.alvo)-Y(r.entrada)));g.fillStyle='#f6465d24';g.fillRect(x0,Math.min(Y(r.entrada),Y(r.stop)),w,Math.abs(Y(r.stop)-Y(r.entrada)))}
 for(let i=S;i<=sh;i++){const c=vis(i),col=c.c>=c.o?UP:DN;seg(X(i),Y(c.h),X(i),Y(c.l),col,3);g.fillStyle=col;const a=Y(Math.max(c.o,c.c)),b=Y(Math.min(c.o,c.c));g.fillRect(X(i)-cw*.38,a,cw*.76,Math.max(2,b-a));const vh=c.v/vm*(VB-VT);g.fillRect(X(i)-cw*.38,VB-vh,cw*.76,vh)}
 g.save();g.beginPath();g.rect(0,PT-20,R0,PB-PT+40);g.clip();for(const[k,c]of[[7,YEL],[25,'#e84fc4'],[99,'#8f6cf6']]){g.strokeStyle=c;g.lineWidth=2.5;g.beginPath();for(let i=S;i<=last;i++)i>S?g.lineTo(X(i),Y(ma(i,k))):g.moveTo(X(i),Y(ma(i,k)));g.stroke()}g.restore();
 if(called)for(const[s,p,c]of niveis){seg(0,Y(p),mix(0,R0,z),Y(p),c,4,[16,10]);box(14,Y(p)-24,s==='TARGET'?170:150,48,8,BG,c);text(s,s==='TARGET'?99:89,Y(p)+2,28,c,'center',800)}
 seg(0,Y(now),R0,Y(now),pc,2,[5,6]);box(R0+6,Y(now)-25,W-R0-10,50,6,pc);text(num(now),(R0+W)/2+2,Y(now)+2,28,'#fff','center',700);
 seg(0,1360,W,1360,LN);
 // saldo
 const q=ease((t-r.fecha)/.9),saldo=done?mix(r.antes,r.depois,q):r.antes,sc=done?(r.ganhou?UP:DN):TXT;
 box(36,1385,1008,170,24,'#232830',done?sc:LN);text(`BALANCE · TRADE ${n+1}`,70,1425,28,MUTE,'left',600);text('$'+num(saldo),70,1495,96,sc,'left',800);
 if(done){text(`${r.ganhou?'+':'−'}$${Math.abs(r.delta)}`,1010,1430,64,sc,'right',800);text(r.ganhou?'TARGET HIT ✅':'STOP HIT ❌',1010,1505,40,sc,'right',800)}
 else text('risk $10 → win $15',1010,1470,34,MUTE,'right',600);
 // decisao
 const call=r.compra?'BUY':'SELL',cc=r.compra?UP:DN;
 [[36,true,'Buy',UP],[552,false,'Sell',DN]].forEach(([x,up,s,c])=>{const dim=called&&!r.aberta&&r.compra!==up;g.globalAlpha=dim?.2:1;box(x,1590,492,120,14,c);text(s,x+246,1652,56,'#fff','center',700);if(called&&!r.aberta&&!dim)box(x-8,1582,508,136,20,null,'#fff');g.globalAlpha=1});
 if(t>=r.conta&&t<r.call){const left=r.call-t;text(`YOUR CALL?  ${Math.ceil(left)}`,W/2,1755,60,left<=2?DN:YEL,'center',800);box(100,1800,880,10,5,LN);box(100,1800,Math.max(10,880*left/4),10,5,left<=2?DN:YEL)}
 else if(called&&!r.aberta)text(`MY CALL: ${call}`,W/2,1765,56,cc,'center',800);
 else if(called){text('COMMENT YOUR CALL 👇',W/2,1755,54,YEL,'center',800);text('Result in EP. '+(T.ep+1),W/2,1815,34,TXT,'center',600)}
 text('Simulation on past data, fees not included. Not financial advice.',W/2,1880,25,MUTE,'center',500,1030);
 // abertura e troca de rodada
 const capa=cl((1.6-t)/.3);if(capa>0){g.globalAlpha=capa;g.fillStyle='#181a20f5';g.fillRect(0,0,W,H);text('$100',W/2,760,300,TXT,'center',900);text('CHALLENGE',W/2,990,120,YEL,'center',900);text('EP. '+T.ep,W/2,1120,64,TXT,'center',700);text('SIMULATION · BTC',W/2,1220,38,MUTE,'center',600);g.globalAlpha=1}
};}
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<canvas width=1080 height=1920></canvas>');await p.evaluate(`(${scene})(${JSON.stringify(T)})`);
const shot=t=>p.evaluate(t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.95).split(',')[1]},t);
if(still){let i=0;for(const t of still.split(','))fs.writeFileSync(`${out}_${String(i++).padStart(2,'0')}.jpg`,Buffer.from(await shot(+t),'base64'))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-i',T.audio,'-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 for(let f=0;f<T.total*30;f++)if(!ff.stdin.write(Buffer.from(await shot(f/30),'base64')))await new Promise(r=>ff.stdin.once('drain',r));
 ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close()})();
