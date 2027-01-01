const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const T=JSON.parse(fs.readFileSync(process.argv[2]));const out=process.argv[3],still=process.argv[4];
function scene(T){
const W=1080,H=1920,g=document.querySelector('canvas').getContext('2d');
const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const F=(s,w=600)=>`${w} ${s}px "Inter","DejaVu Sans",sans-serif`;
const UP='#0ecb81',DN='#f6465d',BG='#0b0e11',GRID='#1c222b',MUTE='#848e9c',TXT='#eaecef';
const r=T.rodada,L=T.tela;let seed=11+T.n*97;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const P=[...r.antes,...r.depois.slice(1)],cut=r.antes.at(-1)[0],end=P.at(-1)[0];
const at=i=>{for(let k=1;k<P.length;k++)if(i<=P[k][0]){const[a,x]=P[k-1],[b,y]=P[k];return x+(y-x)*(i-a)/(b-a)}return P.at(-1)[1]};
const K=[];let prev=P[0][1]-1;for(let i=0;i<=end;i++){const pv=P.some(p=>p[0]===i),c=at(i)+(pv?0:(rnd()-.5)*1.5);K.push({o:prev,c,h:Math.max(prev,c)+rnd()*.9,l:Math.min(prev,c)-rnd()*.9,v:.2+Math.abs(c-prev)/6+rnd()*.5});prev=c}
const text=(s,x,y,size,col=TXT,al='left',w=600,max)=>{g.font=F(size,w);g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y,max)};
const box=(x,y,w,h,rad,fill,stroke)=>{g.beginPath();g.roundRect(x,y,w,h,rad);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=4;g.stroke()}};
const seg=(x0,y0,x1,y1,col,w=2,dash=[])=>{g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.setLineDash([])};
// area do grafico
const L0=20,R0=930,TOP=470,BOT=1260;
const px=p=>(100+(p-100)*.1).toFixed(2);
const clock=i=>{const m=9*60+i*5;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
window.draw=t=>{const E=T.ev;
 const back=ease((t-E.volta)/(T.total-E.volta)); // volta ao comeco para o loop
 const open=mix(cut-3,cut,cl(t/E.conta));
 let v=t<E.revela?open:mix(cut,end,cl((t-E.revela)/2.2));if(t>=E.volta)v=mix(end,cut-3,back);
 const zoom=t<E.revela?0:t<E.volta?ease((t-E.revela)/1.2):1-back;
 const n=mix(cut+7,end+5,zoom),cw=(R0-L0)/n,X=i=>L0+(i+.5)*cw;
 const last=Math.floor(v),seen=K.slice(0,last+1),lo=Math.min(...seen.map(k=>k.l))-1.5,hi=Math.max(...seen.map(k=>k.h),lo+18)+1.5;
 const Y=p=>BOT-150-(p-lo)/(hi-lo)*(BOT-150-TOP-30);
 const k=K[last],u=last<v?cl(v-last):1,now=u<1?mix(K[last].o,K[last].c,u):k.c;
 g.fillStyle=BG;g.fillRect(0,0,W,H);
 // cabecalho do ativo
 text(L.ativo,40,150,58,TXT,'left',800);box(372,124,86,52,10,'#1e2329');text('5m',415,152,32,MUTE,'center');
 const ch=(px(now)/px(K[0].o)-1)*100,pc=now>=(last?K[last-1].c:k.o)?UP:DN;
 text(px(now),40,245,100,pc,'left',700);text((ch>=0?'+':'')+ch.toFixed(2)+'%',430,262,40,ch>=0?UP:DN);
 const hh=Math.max(...seen.map(x=>x.h)),ll=Math.min(...seen.map(x=>x.l));
 text('High',730,222,30,MUTE);text(px(hh),1040,222,32,TXT,'right');text('Low',730,272,30,MUTE);text(px(ll),1040,272,32,TXT,'right');
 seg(0,330,W,330,GRID,2);text('MA(7)',40,372,28,'#f0b90b');text('VOL',170,372,28,MUTE);
 // grade e eixos
 const step=(hi-lo)/6;for(let i=0;i<=6;i++){const p=lo+i*step;seg(0,Y(p),R0,Y(p),GRID);text(px(p),W-20,Y(p),26,MUTE,'right')}
 for(let i=4;i<n;i+=8){seg(X(i),TOP-60,X(i),BOT,GRID);text(clock(i),X(i),BOT+34,26,MUTE,'center')}
 for(let i=0;i<=last;i++){const c=K[i],f=i<last?1:Math.max(u,.15),cc=mix(c.o,c.c,f),col=cc>=c.o?UP:DN;
  g.fillStyle=col+'55';const vh=c.v*70*f;g.fillRect(X(i)-cw*.36,BOT-vh,cw*.72,vh);
  seg(X(i),Y(mix(c.o,c.h,f)),X(i),Y(mix(c.o,c.l,f)),col,3);g.fillStyle=col;const a=Y(Math.max(c.o,cc)),b=Y(Math.min(c.o,cc));g.fillRect(X(i)-cw*.36,a,cw*.72,Math.max(3,b-a))}
 g.strokeStyle='#f0b90b';g.lineWidth=3;g.beginPath();for(let i=0;i<=last;i++){const s=K.slice(Math.max(0,i-6),i+1),m=s.reduce((a,c)=>a+c.c,0)/s.length;i?g.lineTo(X(i),Y(m)):g.moveTo(X(i),Y(m))}g.stroke();
 // linhas que explicam a resposta
 const ex=t>=E.volta?0:ease((t-E.revela-1.4)/.8);
 if(ex>0){for(const[p,a,b]of r.linhas||[])seg(X(a),Y(p),X(mix(a,b,ex)),Y(p),'#f0b90b',5,[16,12]);
  if(T.n==0)for(const d of[0,-3.4])seg(X(12),Y(108+d),X(mix(12,27,ex)),Y(108+d-4*ex),'#3fa9ff',5)}
 seg(0,Y(now),R0,Y(now),pc,2,[6,6]);box(R0+6,Y(now)-26,138,52,8,pc);text(px(now),R0+75,Y(now)+2,30,'#fff','center',700);
 seg(0,1325,W,1325,GRID,2);
 // pergunta, contagem, resposta
 const shown=t>=E.revela+1.5&&t<E.volta,col=r.sobe?UP:DN;
 if(!shown){text(L.pergunta,W/2,1400,76,TXT,'center',800,1000)}
 else{text(r.sobe?L.subiu:L.caiu,W/2,1390,88,col,'center',800);text(r.nome,W/2,1462,38,MUTE,'center')}
 if(t>=E.conta&&t<E.revela){const left=E.revela-t,d=Math.ceil(left);box(100,1470,880,14,7,'#1e2329');box(100,1470,Math.max(14,880*left/5),14,7,d<=2?DN:'#f0b90b');
  text(String(d),W-70,400,90,d<=2?DN:'#f0b90b','center',800)}
 [[40,true,L.sobe,UP],[555,false,L.desce,DN]].forEach(([x,up,label,c])=>{const dim=shown&&r.sobe!=up;g.globalAlpha=dim?.2:1;box(x,1520,485,150,18,c);text(label,x+242,1598,70,'#fff','center',800);if(shown&&!dim){box(x-8,1512,501,166,24,null,'#fff')}g.globalAlpha=1});
 if(shown)text(L.comenta,W/2,1740,40,TXT,'center',600,1000);
 text(L.aviso,W/2,1860,26,MUTE,'center',500,1030);};}
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<canvas width=1080 height=1920></canvas>');await p.evaluate(`(${scene})(${JSON.stringify(T)})`);
const shot=t=>p.evaluate(t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.94).split(',')[1]},t);
if(still){let i=0;for(const t of still.split(','))fs.writeFileSync(`${out}_${String(i++).padStart(2,'0')}.jpg`,Buffer.from(await shot(+t),'base64'))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-i',T.audio,'-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 for(let f=0;f<T.total*30;f++)if(!ff.stdin.write(Buffer.from(await shot(f/30),'base64')))await new Promise(r=>ff.stdin.once('drain',r));
 ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close()})();
