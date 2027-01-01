const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const T=JSON.parse(fs.readFileSync(process.argv[2]));const out=process.argv[3],still=process.argv[4];
function scene(T){
const W=1080,H=1920,main=document.querySelector('canvas'),M=main.getContext('2d');
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const chart=mk(W,H),C=chart.getContext('2d'),small=mk(W/4,H/4),B=small.getContext('2d');let g=M;
const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},out=x=>1-Math.pow(1-cl(x),3),back=x=>{x=cl(x);const c=2.2;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},mix=(a,b,t)=>a+(b-a)*t;
const F=(s,w=900)=>`italic ${w} ${s}px "Inter","DejaVu Sans",sans-serif`;
const hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
const UP='#19f5a8',DN='#ff2d6b';
const R=T.rodadas.map((r,n)=>{let seed=11+n*97;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const P=[...r.antes,...r.depois.slice(1)],cut=r.antes.at(-1)[0],end=P.at(-1)[0];
 const at=i=>{for(let k=1;k<P.length;k++)if(i<=P[k][0]){const[a,x]=P[k-1],[b,y]=P[k];return x+(y-x)*(i-a)/(b-a)}return P.at(-1)[1]};
 const K=[];let prev=P[0][1]-1;for(let i=0;i<=end;i++){const pv=P.some(p=>p[0]===i),c=at(i)+(pv?0:(rnd()-.5)*1.5);K.push({o:prev,c,h:Math.max(prev,c)+rnd()*.9,l:Math.min(prev,c)-rnd()*.9,v:.25+Math.abs(c-prev)/6+rnd()*.4});prev=c}
 return{...r,K,cut,end}});
// enquadramento: as velas visiveis sempre cabem entre y=520 e y=1230
let V;const X=i=>(i-V.i0)/(V.i1-V.i0)*920-460,Y=p=>((p-V.lo)/(V.hi-V.lo)-.5)*620;
function pr(x,y,z=0){const a=V.ry,b=.06,x1=x*Math.cos(a)-z*Math.sin(a),z1=x*Math.sin(a)+z*Math.cos(a),y1=y*Math.cos(b)-z1*Math.sin(b),z2=y*Math.sin(b)+z1*Math.cos(b),f=1800/(1800+z2)*V.zoom;return[W/2+x1*f,935-y1*f,f]}
const Q=(i,p,z=0)=>pr(X(i),Y(p),z);
const path=(p,c)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(c)g.closePath()};
const line=(p,col,w,dash=[])=>{g.save();g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.setLineDash(dash);path(p);g.stroke();g.restore()};
const face=(p,c)=>{g.fillStyle=c;path(p,1);g.fill()};
function txt(s,x,y,size,fill='#fff',{glow,max=W-70,stroke=.16,scale=1,rot=0,alpha=1}={}){g.save();g.globalAlpha=alpha;g.translate(x,y);g.rotate(rot);g.scale(scale,scale);g.font=F(size);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 if(glow){g.shadowColor=glow;g.shadowBlur=45}g.lineWidth=size*stroke;g.strokeStyle='#05030f';g.strokeText(s,0,0,max);g.shadowBlur=0;
 if(Array.isArray(fill)){const gr=g.createLinearGradient(0,-size/2,0,size/2);fill.forEach((c,i)=>gr.addColorStop(i/(fill.length-1),c));g.fillStyle=gr}else g.fillStyle=fill;g.fillText(s,0,0,max);g.restore()}
const rect=(x,y,w,h,r,fill,stroke,lw=4)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}};
function candle(k,i,u){const up=k.c>=k.o,col=up?UP:DN,c=mix(k.o,k.c,u),w=920/(V.i1-V.i0)*.34,d=w*1.6,x=X(i);
 line([pr(x,Y(mix(k.o,k.l,u))),pr(x,Y(mix(k.o,k.h,u)))],col,5);
 let a=Y(Math.min(k.o,c)),b=Y(Math.max(k.o,c));if(b-a<5)b=a+5;const s=pr(x,a)[0]<W/2?x+w:x-w;
 face([pr(s,a,0),pr(s,a,d),pr(s,b,d),pr(s,b,0)],up?'#087a55':'#8c0f38');face([pr(x-w,b,0),pr(x+w,b,0),pr(x+w,b,d),pr(x-w,b,d)],up?'#a6ffdf':'#ff9dbb');
 const p0=pr(x,a),p1=pr(x,b),gr=g.createLinearGradient(0,p1[1],0,p0[1]);gr.addColorStop(0,up?'#5dffc4':'#ff5c8d');gr.addColorStop(1,up?'#0fc286':'#e0134f');
 face([pr(x-w,a),pr(x+w,a),pr(x+w,b),pr(x-w,b)],gr)}
function background(t,tint,pulse){g=M;const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0a0624');bg.addColorStop(.55,'#1b0b45');bg.addColorStop(.68,'#05030f');bg.addColorStop(1,'#0b0524');g.fillStyle=bg;g.fillRect(0,0,W,H);
 const sun=g.createRadialGradient(W/2,1240,0,W/2,1240,900);sun.addColorStop(0,tint+'66');sun.addColorStop(.45,tint+'1c');sun.addColorStop(1,tint+'00');g.fillStyle=sun;g.fillRect(0,0,W,H);
 const hz=1290;g.save();g.strokeStyle='#8b5cff';g.lineWidth=2.5;
 for(let i=-14;i<=14;i++){g.globalAlpha=.35;path([[W/2+i*30,hz],[W/2+i*330,H]]);g.stroke()}
 for(let i=0;i<14;i++){const z=(i+(t*1.6)%1)/14,y=hz+(H-hz)*z*z;g.globalAlpha=.1+.5*z;path([[0,y],[W,y]]);g.stroke()}
 g.globalAlpha=1;line([[0,hz],[W,hz]],tint,4);
 for(let i=0;i<90;i++){const sp=30+hash(i)*110,y=((hash(i+9)*H-t*sp)%H+H)%H;g.globalAlpha=.15+hash(i+3)*.5*(1+pulse);g.fillStyle=i%3?'#fff':tint;g.beginPath();g.arc(hash(i+5)*W,y,1+hash(i+7)*3,0,7);g.fill()}g.restore()}
function button(x,up,label,t,state){const col=up?UP:DN,dark=up?'#067a52':'#93093a',w=460,h=170;let s=1,press=0,a=1;
 if(state=='ask')s=1+.035*Math.max(0,Math.sin(t*6+(up?0:3.14)));if(state=='win'){s=1.08+.03*Math.sin(t*10);press=8}if(state=='lose'){a=.22;press=14}
 g.save();g.globalAlpha=a;g.translate(x,1490);g.scale(s,s);g.shadowColor=col;g.shadowBlur=state=='win'?80:35;rect(-w/2,-h/2+20,w,h,40,dark);g.shadowBlur=0;
 const gr=g.createLinearGradient(0,-h/2,0,h/2);gr.addColorStop(0,up?'#6bffca':'#ff6f9c');gr.addColorStop(1,up?'#0bc98a':'#e21250');rect(-w/2,-h/2+press,w,h,40,gr,'#ffffffaa',4);rect(-w/2+22,-h/2+press+12,w-44,h*.3,20,'#ffffff35');
 g.translate(0,press);g.fillStyle='#fff';g.translate(-128,0);if(!up)g.scale(1,-1);path([[0,-48],[46,4],[19,4],[19,46],[-19,46],[-19,4],[-46,4]],1);g.fill();if(!up)g.scale(1,-1);g.translate(128,0);
 txt(label,52,4,96,'#fff',{max:270,stroke:.14,alpha:a});g.restore()}
function burst(x,y,col,dt){if(dt<0||dt>1.8)return;g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<110;i++){const an=hash(i)*6.283,sp=300+hash(i+1)*1100,k=(1-Math.exp(-2.4*dt))/2.4,px=x+Math.cos(an)*sp*k,py=y+Math.sin(an)*sp*k+420*dt*dt;g.globalAlpha=cl(1.8-dt)*.9;g.save();g.translate(px,py);g.rotate(an+dt*9*(hash(i+2)-.5));g.fillStyle=[col,'#fff','#ffd23f',col][i%4];g.fillRect(-9,-4,10+hash(i+3)*22,9);g.restore()}
 for(const d of[0,.12]){const u=(dt-d)/.7;if(u>0&&u<1){g.globalAlpha=1-u;g.strokeStyle=col;g.lineWidth=18*(1-u);g.beginPath();g.arc(x,y,out(u)*950,0,7);g.stroke()}}g.restore()}
window.draw=t=>{let n=0;while(n<R.length-1&&t>=T.tempos[n+1].ini)n++;const r=R[n],e=T.tempos[n],L=T.tela;
 const since=t-e.revela,q=t>=e.pergunta&&since<0,count=t>=e.conta&&since<0,col=r.sobe?UP:DN;
 const u=cl((t-e.ini)/(e.pergunta-e.ini-.1)),v0=mix(r.cut*.45,r.cut,1-Math.pow(1-u,1.6)),v=since<0?v0:mix(r.cut,r.end,ease((since-.15)/2.3));
 const z=ease(since/1.3),i1=mix(r.cut+4,r.end+1,z),seen=r.K.slice(0,Math.floor(v)+1);
 let lo=Math.min(...seen.map(k=>k.l)),hi=Math.max(...seen.map(k=>k.h));lo=Math.min(lo,hi-14);
 const beat=count?Math.pow(1-((t-e.conta)%1),3):0,shake=since>=0?Math.exp(-since*5)*30:0;
 V={i0:-1,i1,lo:lo-1,hi:hi+1,ry:mix(-.2,.16,u)+Math.sin(t*.8)*.05,zoom:1+(count?(t-e.conta)*.015:0)+beat*.025};
 const tint=since>=0?col:count?'#ffd23f':'#7b3cff';
 background(t,tint,beat);
 // grafico numa camada propria para ganhar brilho (bloom)
 g=C;g.clearRect(0,0,W,H);
 for(let k=0;k<=5;k++){const y=-390+k*156;line([pr(-520,y,90),pr(520,y,90)],'#8f7bff30',2)}
 for(const[i,k]of seen.entries()){const h=k.v*90,x=X(i),w=920/(i1+1)*.3;face([pr(x-w,-440,40),pr(x+w,-440,40),pr(x+w,-440+h,40),pr(x-w,-440+h,40)],k.c>=k.o?'#19f5a83a':'#ff2d6b3a')}
 const ma=[];for(let i=0;i<=v;i++){const s=r.K.slice(Math.max(0,i-6),i+1);ma.push(Q(Math.min(i,v),s.reduce((a,k)=>a+k.c,0)/s.length,20))}if(ma.length>1)line(ma,'#3fd8ffaa',5);
 if(since>=0){const a=ease((since-.3)/.8);for(const[p,i0_,i2,c]of r.linhas||[])if(a>0)line([Q(i0_,p,-20),Q(mix(i0_,i2,a),p,-20)],c,9,[26,18]);
  if(n==0&&a>0)for(const d of[0,-3.4])line([Q(12,108+d,-20),Q(mix(12,27,a),108+d-4*a,-20)],'#d65cff',9)}
 const last=Math.floor(v);for(let i=0;i<=last;i++)candle(r.K[i],i,i<last?1:cl(v-i+.2));
 const k=r.K[last],now=mix(k.o,k.c,cl(v-last+.2)),pc=now>=k.o?UP:DN,pp=Q(last,now);
 line([pr(-500,Y(now)),pr(500,Y(now))],pc+'99',3,[10,10]);
 if(q){const a=pp,len=150+20*Math.sin(t*7);for(const[dir,c]of[[-1,UP],[1,DN]]){line([a,[a[0]+len*.75,a[1]+dir*len]],c,11,[20,18])}}
 g=M;B.clearRect(0,0,W/4,H/4);B.filter='blur(9px)';B.drawImage(chart,0,0,W/4,H/4);B.filter='none';
 g.save();g.translate((hash(Math.floor(t*30))-.5)*shake,(hash(Math.floor(t*30)+5)-.5)*shake);
 g.drawImage(chart,0,0);g.globalCompositeOperation='lighter';g.globalAlpha=.85+beat*.15;g.drawImage(small,0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=1;
 // etiqueta de preco
 const px=Math.min(pp[0]+130,W-105);rect(px-82,pp[1]-30,164,60,14,pc,'#fff',3);txt(now.toFixed(2),px,pp[1]+3,34,'#06030f',{stroke:0});
 // cabecalho
 txt(L.titulo,W/2,150,124,['#ffffff','#ffffff','#9fd0ff','#b16bff'],{glow:'#7b3cff',scale:back((t-e.ini)/.5)*(1+beat*.03)});
 const nc=L.cores[n];for(let i=0;i<R.length;i++){const x=W/2-185+i*130;rect(x,240,110,16,8,i<n||(i==n&&since>=0)?'#fff':i==n?nc:'#ffffff30')}
 rect(W/2-170,282,340,66,33,'#0b0724dd',nc,4);txt(`${L.rodada.replace('{n}',n+1).replace('{t}',R.length)} · ${L.niveis[n]}`,W/2,318,34,nc,{max:310,stroke:0});
 // gancho, contagem, resposta
 if(n==0&&t<e.pergunta)txt(L.hook,W/2,440,72,'#ffd23f',{glow:'#ffd23f',scale:back(t/.5)*(1+.03*Math.sin(t*9)),rot:-.035});
 if(q&&!count)txt('?',W/2,450,150,'#ffd23f',{glow:'#ffd23f',scale:back((t-e.pergunta)/.35)});
 if(count){const left=3-(t-e.conta),d=Math.ceil(left),f=(t-e.conta)%1,c=d==1?DN:d==2?'#ff9f1c':'#ffd23f';
  const vg=g.createRadialGradient(W/2,885,450,W/2,885,1200);vg.addColorStop(0,'#0000');vg.addColorStop(1,c+(beat>.3?'66':'30'));g.fillStyle=vg;g.fillRect(0,0,W,H);
  g.lineCap='round';g.lineWidth=20;g.strokeStyle='#ffffff25';g.beginPath();g.arc(W/2,470,104,0,7);g.stroke();g.strokeStyle=c;g.shadowColor=c;g.shadowBlur=40;g.beginPath();g.arc(W/2,470,104,-Math.PI/2,-Math.PI/2+6.283*left/3);g.stroke();g.shadowBlur=0;
  txt(String(d),W/2,476,140,'#fff',{glow:c,scale:1+.6*Math.pow(1-cl(f*4),2)});
  txt(L.travar,W/2,1345,44,'#fff',{alpha:.6+.4*Math.sin(t*12)**2})}
 const state=up=>since>=0?(r.sobe==up?'win':'lose'):q?'ask':'';button(285,true,L.sobe,t,state(true));button(795,false,L.desce,t,state(false));
 g.restore();
 if(since>=0){burst(r.sobe?285:795,1490,col,since);burst(W/2,480,col,since-.05);
  const s=since<.25?mix(3.2,1,out(since/.25)):1+.015*Math.sin(t*8);
  txt(r.sobe?L.subiu:L.caiu,W/2,452,170,r.sobe?['#eafff6',UP,'#06a86f']:['#ffe9f0',DN,'#c1063f'],{glow:col,scale:s,rot:-.05,alpha:cl(since/.1)});
  if(since>.5){const a=back((since-.5)/.35);g.save();g.translate(W/2,1345);g.scale(a,a);rect(-300,-46,600,92,46,'#0b0724ee',col,5);txt(r.nome,0,4,50,'#fff',{max:550,stroke:0});g.restore()}
  if(since<.18){g.fillStyle=`rgba(255,255,255,${.75*(1-since/.18)})`;g.fillRect(0,0,W,H)}}
 // transicao com falha entre rodadas
 const edge=Math.min(...T.tempos.slice(1).map(x=>Math.abs(t-x.ini)),Math.abs(t-T.fim));
 if(edge<.16){const a=1-edge/.16;for(let i=0;i<14;i++){const y=Math.floor(hash(i+Math.floor(t*30))*H),h=30+hash(i)*110;g.drawImage(main,0,y,W,h,(hash(i+Math.floor(t*60))-.5)*260*a,y,W,h);g.fillStyle=i%2?`rgba(25,245,168,${.18*a})`:`rgba(255,45,107,${.18*a})`;g.fillRect(0,y,W,h*.4)}}
 if(t>=T.fim){const d=t-T.fim;background(t,'#7b3cff',0);burst(W/2,800,'#ffd23f',d);
  txt(L.fim1,W/2,700,104,'#fff',{scale:back(d/.4),glow:'#7b3cff'});txt(L.fim2,W/2,850,140,['#fff3b0','#ffd23f','#ff8a00'],{scale:back((d-.1)/.4),glow:'#ffd23f'});
  txt(L.comenta,W/2,1060,58,'#fff',{scale:back((d-.3)/.4)});
  [0,1,2,3].forEach(i=>{const s=back((d-.4-i*.1)/.4);if(s<=0)return;g.save();g.translate(210+i*220,1230);g.scale(s,s);rect(-85,-85,170,170,36,'#120b38',['#ff2d6b','#ff9f1c','#ffd23f','#19f5a8'][i],8);txt(String(i),0,6,100);g.restore()})}
 g.save();g.font='500 27px "Inter","DejaVu Sans",sans-serif';g.textAlign='center';g.fillStyle='#ffffff80';g.fillText(L.aviso,W/2,1865,W-60);g.restore()};}
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<canvas width=1080 height=1920></canvas>');await p.evaluate(`(${scene})(${JSON.stringify(T)})`);
const shot=t=>p.evaluate(t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.93).split(',')[1]},t);
if(still){let i=0;for(const t of still.split(','))fs.writeFileSync(`${out}_${String(i++).padStart(2,'0')}.jpg`,Buffer.from(await shot(+t),'base64'))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-i',T.audio,'-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 for(let f=0;f<T.total*30;f++)if(!ff.stdin.write(Buffer.from(await shot(f/30),'base64')))await new Promise(r=>ff.stdin.once('drain',r));
 ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close()})();
