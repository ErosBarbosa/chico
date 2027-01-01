// Desenha os emojis do canvas com as imagens no estilo iOS (npm install emoji-datasource-apple).
// A arte é da Apple; sem o pacote instalado, ficam os emojis do sistema.
const fs=require('fs'),path=require('path');
const LISTA={'👇':'1f447','✅':'2705','❌':'274c','⏱':'23f1-fe0f','🏁':'1f3c1','💬':'1f4ac'};
module.exports=async page=>{const dir=path.join(__dirname,'node_modules/emoji-datasource-apple/img/apple/64');
 if(!fs.existsSync(dir)){console.warn('emoji iOS não instalado; usando os do sistema');return}
 const imgs={};for(const[e,c]of Object.entries(LISTA))imgs[e]='data:image/png;base64,'+fs.readFileSync(path.join(dir,c+'.png')).toString('base64');
 await page.evaluate(async imgs=>{const I={};for(const[e,src]of Object.entries(imgs)){I[e]=new Image();I[e].src=src;await I[e].decode()}
  const P=CanvasRenderingContext2D.prototype,fill=P.fillText,re=new RegExp('('+Object.keys(I).join('|')+')\\uFE0F?','u');
  P.fillText=function(s,x,y,max){s=String(s);if(!re.test(s))return max===undefined?fill.call(this,s,x,y):fill.call(this,s,x,y,max);
   const tam=parseFloat(this.font.match(/([\d.]+)px/)[1]),partes=s.split(re).filter(Boolean),larg=p=>I[p]?tam*1.15:this.measureText(p).width;
   const total=partes.reduce((a,p)=>a+larg(p),0),al=this.textAlign;let cx=al==='center'?x-total/2:al==='right'?x-total:x;
   this.save();this.textAlign='left';const meio=this.textBaseline==='middle'?y:y-tam*.35;
   for(const p of partes){if(I[p])this.drawImage(I[p],cx+tam*.05,meio-tam*.55,tam*1.05,tam*1.05);else fill.call(this,p,cx,y);cx+=larg(p)}this.restore()}},imgs)};
