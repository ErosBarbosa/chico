const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const T=JSON.parse(fs.readFileSync(process.argv[2]));const out=process.argv[3];const still=process.argv[4];
function scene(T){
const W=1080,H=1920,c=document.querySelector('canvas'),g=c.getContext('2d');
// caminho do preço: [índice da vela, preço]
const P=[[0,112],[5,104],[7,107],[12,90],[17,100],[23,90.3],[29,99],[31,102],[33,103],[36,100.3],[39,104],[42,102.5],[48,110.6],[51,109]];
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const at=i=>{for(let k=1;k<P.length;k++)if(i<=P[k][0]){const[a,x]=P[k-1],[b,y]=P[k];return x+(y-x)*(i-a)/(b-a)}return P.at(-1)[1]};
const K=[];let prev=112.6;for(let i=0;i<=51;i++){const pivot=P.some(p=>p[0]===i);const cl=at(i)+(pivot?0:(rnd()-.5)*1.1);
 K.push({o:prev,c:cl,h:Math.max(prev,cl)+rnd()*.7,l:Math.min(prev,cl)-rnd()*.7});prev=cl}
const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const S=T.starts,D=T.durs;
// vela visível em função do tempo
const R=[[0,51],[S[1]-.35,51],[S[1],3],[S[1]+D[1]*.8,13],[S[2],13],[S[2]+D[2]*.9,24],[S[3],24],[S[3]+D[3]*.85,33],[S[4],33],[S[4]+D[4]*.7,36.4],[S[6]+D[6],36.4],[S[7]+D[7]*.9,51],[999,51]];
const key=(A,t)=>{for(let k=1;k<A.length;k++)if(t<=A[k][0]){const a=A[k-1],b=A[k],u=ease((t-a[0])/(b[0]-a[0]||1));return a.map((v,j)=>mix(v,b[j],u))}return A.at(-1)};
// câmera: [t, xcentro, preço centro, distância, giro, inclinação]
const C=[[0,28,101,72,-.42,.1],[S[1]-.35,28,101,66,-.15,.08],[S[1],8,100,36,-.28,.06],[S[2],15,97,42,.22,.05],[S[3],22,99,48,-.16,.08],[S[4],31,99,40,.25,.04],[S[5],36,99,39,.08,.03],[S[6],36,102,45,-.18,.05],[S[7],37,101,47,.16,.04],[S[8],27,101,70,-.1,.06],[999,27,101,70,.12,.06]];
let cam;const SX=.9,SY=1.45;
function pr(i,p,z=0){let x=(i-cam[1])*SX,y=(p-cam[2])*SY,zz=z;const a=cam[4],b=cam[5];
 let x1=x*Math.cos(a)-zz*Math.sin(a),z1=x*Math.sin(a)+zz*Math.cos(a);let y1=y*Math.cos(b)-z1*Math.sin(b),z2=y*Math.sin(b)+z1*Math.cos(b);
 const f=1900/Math.max(4,cam[3]+z2);return[W/2+x1*f,H*.47-y1*f,f]}
const path=(pts,close)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));if(close)g.closePath()};
const line=(a,b,col,w,dash=[],u=1)=>{if(u<=0)return;const m=[mix(a[0],b[0],u),mix(a[1],b[1],u),a[2]];g.save();g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.setLineDash(dash);g.shadowColor=col;g.shadowBlur=22;path([a,m]);g.stroke();g.restore()};
const zone=(i0,i1,p0,p1,col,u)=>{if(u<=0)return;const e=mix(i0,i1,u);g.fillStyle=col;path([pr(i0,p0,.5),pr(e,p0,.5),pr(e,p1,.5),pr(i0,p1,.5)],1);g.fill()};
function tag(pt,txt,col,u,size=44){if(u<=0||pt[0]<40||pt[0]>W-40||pt[1]>1500||pt[1]<290)return;g.save();const s=1+.25*Math.sin(cl(u)*Math.PI);g.globalAlpha=cl(u*2);g.font=`900 ${size}px "Inter","DejaVu Sans",sans-serif`;
 const w=g.measureText(txt).width+36,x=Math.max(w/2+24,Math.min(W-w/2-24,pt[0]));g.translate(x,pt[1]);g.scale(s,s);g.fillStyle='#0b1020ee';g.strokeStyle=col;g.lineWidth=4;g.shadowColor=col;g.shadowBlur=24;
 g.beginPath();g.roundRect(-w/2,-size*.75,w,size*1.5,14);g.fill();g.stroke();g.shadowBlur=0;g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,3);g.restore()}
const face=(pts,col)=>{g.fillStyle=col;path(pts,1);g.fill()};
function candle(k,i,grow){const up=k.c>=k.o,front=up?'#19e6a2':'#ff2d55',side=up?'#0b7d59':'#8f1530',top=up?'#8cffd8':'#ff8aa0';
 const c_=mix(k.o,k.c,grow),hi=mix(k.o,k.h,grow),lo=mix(k.o,k.l,grow);
 line(pr(i,lo),pr(i,hi),front,Math.max(2,pr(i,lo)[2]*.08));
 let a=Math.min(k.o,c_),b=Math.max(k.o,c_);if(b-a<.15)b=a+.15;const x0=i-.34,x1=i+.34,z0=-.35,z1=.35;
 const q=(x,y,z)=>pr(x,y,z);const s=pr(i,a)[0]<W/2?x1:x0;
 face([q(s,a,z0),q(s,a,z1),q(s,b,z1),q(s,b,z0)],side);
 face([q(x0,b,z0),q(x1,b,z0),q(x1,b,z1),q(x0,b,z1)],top);
 g.save();g.shadowColor=front;g.shadowBlur=18;face([q(x0,a,z0),q(x1,a,z0),q(x1,b,z0),q(x0,b,z0)],front);g.restore()}
window.draw=t=>{cam=key(C,t).slice();if(t>=S[1]-.35&&t<S[8])cam[3]*=1.3;cam[4]+=Math.sin(t*.7)*.035;
 const bg=g.createRadialGradient(W/2,H*.45,100,W/2,H*.5,1300);bg.addColorStop(0,'#172242');bg.addColorStop(1,'#05070f');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.strokeStyle='#5873b52e';g.lineWidth=2;for(let i=-40;i<=96;i+=4){path([pr(i,60,4),pr(i,145,4)]);g.stroke()}for(let p=60;p<=145;p+=3){path([pr(-40,p,4),pr(96,p,4)]);g.stroke()}
 const since=(n,f=0,d=.6)=>cl((t-S[n]-D[n]*f)/d);
 // zonas
 zone(36,56,100.4,95.2,'#ff2d5538',since(5,0,.8));zone(36,56,100.4,110,'#19e6a22c',since(6,0,.8));
 const v=key(R.map(r=>r),t)[1];for(let i=0;i<=Math.floor(v);i++)candle(K[i],i,i<Math.floor(v)?1:cl(v-i+.15));
 // suporte e W
 line(pr(8,89.6,-.4),pr(28,89.6,-.4),'#3ea8ff',9,[],since(1,.75));
 const W_=[[5,104],[12,90],[17,100],[23,90.3],[31,102]];for(let k=1;k<W_.length;k++){const[a,x]=W_[k-1],[b,y]=W_[k];line(pr(a,x,-.5),pr(b,y,-.5),'#ffffffcc',6,[],cl((v-a)/(b-a)))}
 tag(pr(12,87.6,-.5),'1º FUNDO','#3ea8ff',since(1,.75)*(1-since(7)));tag(pr(23,87.6,-.5),'2º FUNDO','#3ea8ff',since(2,.65)*(1-since(7)));
 line(pr(10,100,-.5),pr(46,100,-.5),'#ffd400',8,[22,16],since(3,0,.9));tag(pr(t>S[3]&&t<S[7]?27:15,102.2,-.5),'LINHA DE PESCOÇO','#ffd400',since(3,.1),36);
 tag(pr(29,106,-.5),'ROMPEU ✔','#ffd400',since(3,.75)*(1-since(4,.5)));
 const e=since(4,.7);if(e>0){const p=pr(36,100.4,-.6),r=p[2]*(.55+.12*Math.sin(t*8));g.save();g.strokeStyle='#fff';g.fillStyle='#19e6a2';g.lineWidth=5;g.shadowColor='#19e6a2';g.shadowBlur=35;g.beginPath();g.arc(p[0],p[1],r*e,0,7);g.fill();g.stroke();g.restore()}
 tag(pr(42,98.6,-.7),'ENTRADA 100,4','#19e6a2',e);
 line(pr(33,95.2,-.5),pr(56,95.2,-.5),'#ff2d55',8,[],since(5));tag(pr(43,93.4,-.5),'STOP 95,2','#ff2d55',since(5,.2));
 line(pr(30,110,-.5),pr(56,110,-.5),'#19e6a2',8,[],since(6,.4));tag(pr(40,112,-.5),'ALVO 110','#19e6a2',since(6,.6));
 const h=since(6,0,1.2);line(pr(28,90,-.7),pr(28,100,-.7),'#ffd400',7,[],h);line(pr(34,100,-.7),pr(34,110,-.7),'#ffd400',7,[],since(6,.45,1));
 tag(pr(28,95,-.7),'100%','#ffd400',h*(1-since(7)),34);tag(pr(34,106,-.7),'100%','#ffd400',since(6,.6)*(1-since(7)),34);
 tag([W/2,1370],'RISCO 5  →  GANHO 9,6','#fff',since(7,.1)*(1-since(8)),50);tag([W/2,1480],'≈ 1 : 1,9','#19e6a2',since(7,.6)*(1-since(8)),76);
 tag([Math.min(pr(47,111)[0],800),pr(47,115.2)[1]],'ALVO BATIDO ✔','#19e6a2',since(7,.85)*(1-since(8)));
 // título e legenda
 g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#fff';g.font='900 92px "Inter","DejaVu Sans",sans-serif';g.shadowColor='#3ea8ff';g.shadowBlur=30;g.fillText(T.titulo,W/2,190);g.shadowBlur=0;
 g.font='700 36px "Inter","DejaVu Sans",sans-serif';g.fillStyle='#ffd400';g.fillText('ONDE ENTRAR · STOP · ALVO',W/2,250);
 let n=0;while(n<S.length-1&&t>=S[n+1])n++;const ws=T.falas[n].split(' '),groups=[];for(let i=0;i<ws.length;i+=4)groups.push(ws.slice(i,i+4).join(' '));
 let tot=T.falas[n].length,acc=0,cap=groups.at(-1);for(const q of groups){acc+=(q.length+1)/tot;if((t-S[n])/D[n]<acc){cap=q;break}}
 g.font='900 54px "Inter","DejaVu Sans",sans-serif';g.lineWidth=12;g.lineJoin='round';g.strokeStyle='#000';g.strokeText(cap.toUpperCase(),W/2,1620);g.fillStyle='#fff';g.fillText(cap.toUpperCase(),W/2,1620);
 g.font='500 28px "Inter","DejaVu Sans",sans-serif';g.fillStyle='#ffffff88';g.fillText('Conteúdo educativo. Não é recomendação de investimento.',W/2,1860);
};}
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.setContent('<canvas width=1080 height=1920></canvas>');
await p.evaluate(`(${scene})(${JSON.stringify(T)})`);
const shot=t=>p.evaluate(t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.93).split(',')[1]},t);
if(still){let i=0;for(const t of still.split(',')){fs.writeFileSync(`${out}_${String(i++).padStart(2,'0')}.jpg`,Buffer.from(await shot(+t),'base64'))}}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-i',T.audio,'-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 for(let f=0;f<T.total*30;f++){if(!ff.stdin.write(Buffer.from(await shot(f/30),'base64')))await new Promise(r=>ff.stdin.once('drain',r))}
 ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close()})();
