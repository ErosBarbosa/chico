const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const T=JSON.parse(fs.readFileSync(process.argv[2]));const out=process.argv[3],still=process.argv[4];
function scene(T){
const W=1080,H=1920,g=document.querySelector('canvas').getContext('2d');
const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const F=(s,w=900)=>`${w} ${s}px "Inter","DejaVu Sans",sans-serif`;
const R=T.rodadas.map((r,n)=>{let seed=11+n*97;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const P=[...r.antes,...r.depois.slice(1)],cut=r.antes.at(-1)[0],end=P.at(-1)[0];
 const at=i=>{for(let k=1;k<P.length;k++)if(i<=P[k][0]){const[a,x]=P[k-1],[b,y]=P[k];return x+(y-x)*(i-a)/(b-a)}return P.at(-1)[1]};
 const K=[];let prev=P[0][1]-1;for(let i=0;i<=end;i++){const pv=P.some(p=>p[0]===i),c=at(i)+(pv?0:(rnd()-.5)*1.4);K.push({o:prev,c,h:Math.max(prev,c)+rnd()*.8,l:Math.min(prev,c)-rnd()*.8});prev=c}
 return{...r,K,cut,end,mid:(Math.min(...P.map(p=>p[1]))+Math.max(...P.map(p=>p[1])))/2}});
let cam;const SX=.9,SY=1.45;
function pr(i,p,z=0){const x=(i-cam[0])*SX,y=(p-cam[1])*SY,a=cam[3],b=cam[4],x1=x*Math.cos(a)-z*Math.sin(a),z1=x*Math.sin(a)+z*Math.cos(a),y1=y*Math.cos(b)-z1*Math.sin(b),z2=y*Math.sin(b)+z1*Math.cos(b),f=1900/Math.max(4,cam[2]+z2);return[W/2+x1*f,H*.46-y1*f,f]}
const path=(p,c)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(c)g.closePath()};
const line=(a,b,col,w,dash=[])=>{g.save();g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.setLineDash(dash);g.shadowColor=col;g.shadowBlur=22;path([a,b]);g.stroke();g.restore()};
const face=(p,c)=>{g.fillStyle=c;path(p,1);g.fill()};
function candle(k,i,u){const up=k.c>=k.o,fr=up?'#19e6a2':'#ff2d55',c=mix(k.o,k.c,u);line(pr(i,mix(k.o,k.l,u)),pr(i,mix(k.o,k.h,u)),fr,4);
 let a=Math.min(k.o,c),b=Math.max(k.o,c);if(b-a<.2)b=a+.2;const x0=i-.34,x1=i+.34,s=pr(i,a)[0]<W/2?x1:x0;
 face([pr(s,a,-.35),pr(s,a,.35),pr(s,b,.35),pr(s,b,-.35)],up?'#0b7d59':'#8f1530');face([pr(x0,b,-.35),pr(x1,b,-.35),pr(x1,b,.35),pr(x0,b,.35)],up?'#8cffd8':'#ff8aa0');
 g.save();g.shadowColor=fr;g.shadowBlur=18;face([pr(x0,a,-.35),pr(x1,a,-.35),pr(x1,b,-.35),pr(x0,b,-.35)],fr);g.restore()}
function box(x,y,w,h,col,fill,s=1,a=1){g.save();g.globalAlpha=a;g.translate(x,y);g.scale(s,s);g.fillStyle=fill;g.strokeStyle=col;g.lineWidth=6;g.shadowColor=col;g.shadowBlur=30;g.beginPath();g.roundRect(-w/2,-h/2,w,h,26);g.fill();g.stroke();g.restore()}
function text(s,x,y,size,col='#fff',max=W-80){g.save();g.font=F(size);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*.18;g.strokeStyle='#000c';g.strokeText(s,x,y,max);g.fillStyle=col;g.fillText(s,x,y,max);g.restore()}
const arrow=(x,y,up,col)=>{g.save();g.fillStyle=col;g.translate(x,y);if(!up)g.scale(1,-1);path([[0,-34],[34,4],[13,4],[13,34],[-13,34],[-13,4],[-34,4]],1);g.fill();g.restore()};
window.draw=t=>{let n=0;while(n<R.length-1&&t>=T.tempos[n+1].ini)n++;const r=R[n],e=T.tempos[n];
 const u=cl((t-e.ini)/(e.pergunta-e.ini)),v0=mix(5,r.cut,u),rev=ease((t-e.revela)/2.4),v=t<e.revela?v0:mix(r.cut,r.end,rev);
 const z=ease((t-e.revela)/1.2);cam=[mix(v0-7,r.end/2+3,z),r.mid,mix(48,62,z)+(r.end>35?4*z:0),-.26+.4*u+Math.sin(t*.6)*.04,.07];
 const bg=g.createRadialGradient(W/2,H*.45,100,W/2,H*.5,1300);bg.addColorStop(0,'#1b1f4a');bg.addColorStop(1,'#05070f');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.strokeStyle='#5873b52e';g.lineWidth=2;for(let i=-40;i<=80;i+=4){path([pr(i,60,4),pr(i,145,4)]);g.stroke()}for(let p=60;p<=145;p+=3){path([pr(-40,p,4),pr(80,p,4)]);g.stroke()}
 if(t>=e.revela)for(const[p,a,b,c]of r.linhas||[])line(pr(a,p,-.5),pr(mix(a,b,z),p,-.5),c,8,[22,16]);
 if(t>=e.revela&&n==0){for(const d of[0,-3.4])line(pr(12,108+d,-.5),pr(mix(12,27,z),108+d-mix(0,4,z),-.5),'#c94bff',8)}
 for(let i=0;i<=Math.floor(v);i++)candle(r.K[i],i,i<Math.floor(v)?1:cl(v-i+.15));
 text('SOBE OU DESCE?',W/2,170,92);text(`RODADA ${n+1} DE ${R.length}`,W/2,258,40,'#ffd400');
 const q=t>=e.pergunta&&t<e.revela;
 if(q){const p=pr(r.cut+3,r.K[r.cut].c,-.5);text('?',Math.min(p[0],W-80),p[1],150+18*Math.sin(t*8),'#ffd400')}
 if(t>=e.conta&&t<e.revela){const left=3-(t-e.conta),d=Math.max(1,Math.ceil(left)),f=left%1;
  g.save();g.lineWidth=16;g.strokeStyle='#ffffff30';g.beginPath();g.arc(W/2,420,92,0,7);g.stroke();g.strokeStyle=d==1?'#ff2d55':'#ffd400';g.shadowColor=g.strokeStyle;g.shadowBlur=30;g.beginPath();g.arc(W/2,420,92,-Math.PI/2,-Math.PI/2+Math.PI*2*cl(left/3));g.stroke();g.restore();
  text(String(d),W/2,424,110+25*f*f)}
 const shown=t>=e.revela+1.7;
 [[290,true,'SOBE','#19e6a2'],[790,false,'DESCE','#ff2d55']].forEach(([x,up,label,col])=>{const win=shown&&r.sobe==up,s=win?1.08+.04*Math.sin(t*10):q?1+.025*Math.sin(t*7+(up?0:3)):1;
  box(x,1480,440,150,col,win?col:'#0b1020ee',s,shown&&!win?.25:1);g.save();g.globalAlpha=shown&&!win?.25:1;arrow(x-120,1480,up,win?'#fff':col);text(label,x+40,1484,70);g.restore()});
 if(shown){box(W/2,420,760,190,r.sobe?'#19e6a2':'#ff2d55','#0b1020f2',1+.15*Math.sin(cl((t-e.revela-1.7)/.4)*Math.PI));text(r.sobe?'SUBIU! ✔':'CAIU! ✔',W/2,385,88,r.sobe?'#19e6a2':'#ff2d55');text(r.nome,W/2,468,42,'#fff',700)}
 const cap=T.legendas.find(c=>t>=c[0]&&t<c[1]);if(cap)text(cap[2].toUpperCase(),W/2,1660,50);
 if(t>=T.fim){g.fillStyle='#05070fee';g.fillRect(0,0,W,H);text('QUANTAS VOCÊ',W/2,780,100);text('ACERTOU?',W/2,900,130,'#ffd400');text('COMENTA 0, 1, 2 OU 3 👇',W/2,1090,60)}
 g.save();g.font=F(28,500);g.textAlign='center';g.fillStyle='#ffffff88';g.fillText('Conteúdo educativo, gráficos ilustrativos. Não é recomendação de investimento.',W/2,1860,W-60);g.restore()};}
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<canvas width=1080 height=1920></canvas>');await p.evaluate(`(${scene})(${JSON.stringify(T)})`);
const shot=t=>p.evaluate(t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.93).split(',')[1]},t);
if(still){let i=0;for(const t of still.split(','))fs.writeFileSync(`${out}_${String(i++).padStart(2,'0')}.jpg`,Buffer.from(await shot(+t),'base64'))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-i',T.audio,'-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 for(let f=0;f<T.total*30;f++)if(!ff.stdin.write(Buffer.from(await shot(f/30),'base64')))await new Promise(r=>ff.stdin.once('drain',r));
 ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close()})();
