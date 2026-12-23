/* ── 3b. 材質：全部在開啟時由程式產生，不需下載圖片 ── */
const hsh=(x,y,q=0)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(q|0,974634777)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
/* 可無縫拼接的雲狀雜訊 */
function tileNoise(N,base,oct,q=0,gain=.5){const o=new Float32Array(N*N);let amp=1,sum=0;for(let k=0,f=base;k<oct;k++,f*=2){const c=N/f,g=new Float32Array(f*f);for(let i=0;i<g.length;i++)g[i]=hsh(i%f,i/f|0,q+k);
    for(let y=0;y<N;y++){const v=y/c,j=v|0,b=v-j,t=b*b*(3-2*b),r0=j%f*f,r1=(j+1)%f*f;for(let x=0;x<N;x++){const u=x/c,i=u|0,a=u-i,s=a*a*(3-2*a),i0=i%f,i1=(i+1)%f;o[y*N+x]+=amp*((g[r0+i0]*(1-s)+g[r0+i1]*s)*(1-t)+(g[r1+i0]*(1-s)+g[r1+i1]*s)*t)}}sum+=amp;amp*=gain}
  for(let i=0;i<o.length;i++)o[i]/=sum;return o}
const texOf=(c,rep=1,srgb=1)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const cnv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
function px(N,fn){const[c,x]=cnv(N),d=x.createImageData(N,N);for(let i=0;i<N*N;i++){const v=fn(i%N,i/N|0,i);if(typeof v==='number'){d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v}else{d.data[i*4]=v[0];d.data[i*4+1]=v[1];d.data[i*4+2]=v[2]}d.data[i*4+3]=255}x.putImageData(d,0,0);return c}
const NF=tileNoise(256,8,5,1,.55),NG=tileNoise(256,32,4,9,.7),NW=tileNoise(256,4,6,20,.5);
/* 細節貼圖以中灰為基準，顏色由頂點決定 */
const grassT=texOf(px(256,(x,y,i)=>128+(NF[i]-.5)*110+(NG[i]-.5)*190));
const rockT=texOf(px(256,(x,y,i)=>{const r=Math.abs(NF[i]-.5)*2,e=NW[i]-NW[(y+2)%256*256+(x+2)%256];return 128+(Math.min(r*3,1)-.75)*42+e*330+(NG[i]-.5)*56}));
const roadT=texOf(px(256,(x,y,i)=>{const u=x/256,tr=Math.exp(-(((u-.2)/.05)**2))+Math.exp(-(((u-.34)/.05)**2))+Math.exp(-(((u-.66)/.05)**2))+Math.exp(-(((u-.8)/.05)**2));const v=122+(hsh(x,y,3)-.5)*58+(NW[i]-.5)*26-tr*15;return[v,v*1.005,v*1.02]}));
const stoneT=texOf((()=>{const[c,x]=cnv(256);x.fillStyle='#6e6a64';x.fillRect(0,0,256,256);for(let r=0;r<8;r++){let a=r%2?-20:0;while(a<256){const w=28+hsh(a,r)*30,l=118+hsh(a,r,5)*48;x.fillStyle=`rgb(${l},${l*.97},${l*.92})`;x.fillRect(a+1.5,r*32+1.5,w-3,29);x.fillStyle='#ffffff20';x.fillRect(a+1.5,r*32+1.5,w-3,3);x.fillStyle='#00000030';x.fillRect(a+1.5,r*32+27,w-3,3.5);a+=w}}const d=x.getImageData(0,0,256,256);for(let i=0;i<65536;i++){const n=.8+NF[i]*.2+NG[i]*.22;for(let k=0;k<3;k++)d.data[i*4+k]*=n}x.putImageData(d,0,0);return c})());
const plainT=texOf(px(256,(x,y,i)=>205+(NF[i]-.5)*70+(NG[i]-.5)*50));
const cloudT=texOf(px(256,(x,y,i)=>[NW[i]*255,NF[i]*255,NG[i]*255]),1,0);
/* 水波法線 */
const waveT=(()=>{const h=(x,y)=>NF[(y&255)*256+(x&255)]*.8+NW[(y&255)*256+(x&255)]*1.4;const t=texOf(px(256,(x,y)=>{const a=(h(x+1,y)-h(x-1,y))*9,b=(h(x,y+1)-h(x,y-1))*9,l=Math.hypot(a,b,1);return[128-a/l*127,128-b/l*127,128+127/l]}),1,0);return t})();

/* ── 植物與人物：畫成帶透明的貼圖 ── */
const rgb=c=>[c>>16&255,c>>8&255,c&255],css=(c,l=1,a=1)=>{const[r,g,b]=rgb(c);return`rgba(${Math.min(255,r*l)|0},${Math.min(255,g*l)|0},${Math.min(255,b*l)|0},${a})`};
const PAINT_TREE={
 round(x,A,B){x.strokeStyle='#4a3a2c';x.lineCap='round';x.lineWidth=15;x.beginPath();x.moveTo(256,512);x.quadraticCurveTo(250,400,258,300);x.stroke();for(let i=0;i<9;i++){x.lineWidth=7-i*.4;x.beginPath();x.moveTo(255,400-i*14);x.quadraticCurveTo(256+(i%2?40:-40),350-i*16,256+(i%2?1:-1)*(110-i*4),300-i*18);x.stroke()}
   const C=[];for(let i=0;i<46;i++){const a=hsh(i,1)*6.283,r=Math.sqrt(hsh(i,2));C.push([256+Math.cos(a)*r*172,208+Math.sin(a)*r*152,34+hsh(i,3)*32])}C.sort((a,b)=>b[1]-a[1]);
   for(const[cx,cy,r]of C)for(let k=0;k<150;k++){const a=hsh(k,cx,1)*6.283,q=Math.sqrt(hsh(k,cy,2))*r,px=cx+Math.cos(a)*q,py=cy+Math.sin(a)*q*.8,l=clamp(.62-(py-cy)/r*.34-(py-208)/152*.22-(px-256)/172*.12+hsh(k,cx,7)*.34,.28,1.3);x.fillStyle=css(hsh(k,cy,4)>.5?A:B,l);x.beginPath();x.ellipse(px,py,3+hsh(k,9)*4.5,2+hsh(k,8)*3,a,0,7);x.fill()}},
 pine(x,A,B){x.fillStyle='#4b3a2d';x.beginPath();x.moveTo(249,512);x.lineTo(254,20);x.lineTo(258,20);x.lineTo(264,512);x.fill();x.lineCap='round';
   for(let i=0;i<64;i++){const u=i/64,y=14+u*462,L=14+u*152*(.8+hsh(i,2)*.35);for(const m of[-1,1])for(let j=0;j<2;j++){const l=L*(j?.62:1)*(.82+hsh(i,j,m+5)*.3),dy=l*.34;for(let k=0;k<l/2.1;k++){const t=k/(l/2.1),bx=256+m*t*l,by=y+t*dy-Math.sin(t*3.1)*7;const s=clamp(.5+t*.38+(m<0?.12:-.04)+hsh(k,i)*.22,.3,1.25);x.strokeStyle=css(hsh(k,i,3)>.45?A:B,s);x.lineWidth=1.7;x.beginPath();x.moveTo(bx,by);x.lineTo(bx+m*(2+hsh(k,i,6)*6),by+4+hsh(k,i,5)*11);x.stroke()}}}},
 palm(x,A,B){x.strokeStyle='#7d6a52';x.lineWidth=13;x.lineCap='butt';x.beginPath();x.moveTo(240,512);x.quadraticCurveTo(238,330,262,170);x.stroke();x.strokeStyle='#5c4c3a';x.lineWidth=13;for(let i=0;i<34;i++){const t=i/34,px=(1-t)**2*240+2*(1-t)*t*238+t*t*262,py=(1-t)**2*512+2*(1-t)*t*330+t*t*170;x.fillStyle='#4d3f3060';x.fillRect(px-7,py,14,2)}
   for(let i=0;i<19;i++){const a=-3.6+i/18*4.1,L=165+hsh(i,3)*45,ex=262+Math.cos(a)*L,ey=170+Math.sin(a)*L*.62+60+Math.abs(Math.cos(a))*55,mx=262+Math.cos(a)*L*.55,my=170+Math.sin(a)*L*.9-28;for(let k=0;k<46;k++){const t=k/46,q=1-t,px=q*q*262+2*q*t*mx+t*t*ex,py=q*q*170+2*q*t*my+t*t*ey,dx=2*q*(mx-262)+2*t*(ex-mx),dy=2*q*(my-170)+2*t*(ey-my),h=Math.atan2(dy,dx),l=(34*Math.sin(Math.min(t*3,1)*1.57)*(1-t*.55));x.lineWidth=2.6;for(const m of[-1,1]){x.strokeStyle=css(i%2?A:B,.55+hsh(k,i)*.55+(m<0?.15:0));x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(h+m*.95)*l,py+Math.sin(h+m*.95)*l+5);x.stroke()}}}},
 bamboo(x,A,B){for(let i=0;i<9;i++){const bx=70+i*46+hsh(i,1)*20,lean=(hsh(i,2)-.5)*70,top=10+hsh(i,3)*70,l=.55+hsh(i,4)*.6;for(let k=0;k<17;k++){const t=k/17,y=512-t*(512-top),y2=512-(t+1/17)*(512-top),X=t=>bx+lean*t*t;x.strokeStyle=css(A,l*(.8+hsh(k,i)*.25));x.lineWidth=8-t*4.6;x.beginPath();x.moveTo(X(t),y-1);x.lineTo(X(t+1/17),y2+2);x.stroke();if(t>.36)for(let j=0;j<15;j++){const a=(hsh(j,k,i)-.5)*3+(j%2?0:Math.PI),r=10+hsh(j,k,i+9)*44,px=X(t)+Math.cos(a)*r,py=y+Math.sin(a)*r*.5+6;x.fillStyle=css(B,.5+hsh(j,i,k)*.62);x.beginPath();x.ellipse(px,py,11,2.3,a*.3+.5*(j%2?1:-1),0,7);x.fill()}}}},
 dead(x,A){const g=(px,py,a,l,w,n)=>{const ex=px+Math.cos(a)*l,ey=py+Math.sin(a)*l;x.strokeStyle=css(A,.7+hsh(px,py)*.6);x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(px,py);x.lineTo(ex,ey);x.stroke();if(n)for(let i=0;i<3;i++)g(ex,ey,a+(hsh(ex,i)-.5)*1.5,l*(.6+hsh(ey,i)*.22),w*.62,n-1)};g(256,512,-1.55,120,22,6)},
 cactus(x,A,B){const arm=(p,w)=>{for(let k=w;k>0;k-=3){x.strokeStyle=css(k%2?A:B,.5+(1-k/w)*.55);x.lineWidth=k;x.lineCap=x.lineJoin='round';x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()}};arm([[256,512],[256,90]],62);arm([[256,330],[150,320],[142,200]],42);arm([[256,270],[356,262],[366,130]],40)},
 /* 葉叢：一小枝帶葉，給立體樹冠和灌木用 */
 leaf(x,A,B){for(let i=0;i<9;i++){const a=hsh(i,61)*6.283,r=70+hsh(i,62)*150;x.strokeStyle='#3c3024';x.lineWidth=5;x.beginPath();x.moveTo(256,256);x.quadraticCurveTo(256+Math.cos(a)*r*.5+20,256+Math.sin(a)*r*.5-20,256+Math.cos(a)*r,256+Math.sin(a)*r);x.stroke()}
   for(let i=0;i<430;i++){const a=hsh(i,51)*6.283,r=Math.pow(hsh(i,52),.62)*226,px=256+Math.cos(a)*r,py=256+Math.sin(a)*r,l=.5+hsh(i,53)*.75-(py-256)/256*.2,q=13+hsh(i,54)*13,t=a+(hsh(i,55)-.5)*2.2;x.save();x.translate(px,py);x.rotate(t);x.fillStyle=css(hsh(i,56)>.5?A:B,l);x.beginPath();x.moveTo(-q,0);x.quadraticCurveTo(0,-q*.62,q,0);x.quadraticCurveTo(0,q*.62,-q,0);x.fill();x.strokeStyle=css(B,l*1.25,.5);x.lineWidth=1.4;x.beginPath();x.moveTo(-q,0);x.lineTo(q,0);x.stroke();x.restore()}},
 fern(x,A,B){for(let i=0;i<13;i++){const a=-2.75+i/12*2.36+(hsh(i,71)-.5)*.16,L=230+hsh(i,72)*180;for(let k=0;k<30;k++){const t=k/30,px=256+Math.cos(a)*L*t,py=500+Math.sin(a)*L*t+t*t*L*.36,h=a+t*.55*(Math.cos(a)>0?1:-1),l=52*Math.sin(Math.min(1,t*4+.2)*1.57)*(1-t);x.lineCap='round';x.lineWidth=5.5;for(const m of[-1,1]){x.strokeStyle=css(i%2?A:B,.5+hsh(k,i,73)*.6+t*.25);x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(h+m*1.15)*l,py+Math.sin(h+m*1.15)*l);x.stroke()}}}},
 grass(x,A,B){for(let i=0;i<190;i++){const bx=40+hsh(i,1)*432,h=120+hsh(i,2)*350,l=(hsh(i,3)-.5)*150;x.strokeStyle=css(i%3?A:B,.5+hsh(i,4)*.75);x.lineWidth=3+hsh(i,5)*5;x.lineCap='round';x.beginPath();x.moveTo(bx,512);x.quadraticCurveTo(bx,512-h*.6,bx+l,512-h);x.stroke()}},
 people(x){for(let i=0;i<8;i++){const c=32+i*64,h=.86+hsh(i,1)*.12,S=['#b8372c','#e9e6de','#2d5a86','#39424c','#d19a2a','#3f7a55','#8c93a0','#7a4b68'][i],P=['#2a3140','#4a4640','#23282e','#5b6672'][i%4],k=['#d9a07c','#b87a54','#e8b898','#8c5a3c'][i%4],H=['#1d1a18','#3a2a1e','#161616','#5a4630'][i%4],up=i%3===0,wv=i%4===1;
   x.save();x.translate(c,512);x.scale(1,h);x.lineCap='round';x.lineJoin='round';
   /* 腿與鞋 */x.fillStyle=P;for(const m of[-1,1]){x.beginPath();x.moveTo(m*1,-232);x.lineTo(m*17,-232);x.lineTo(m*15,-14);x.lineTo(m*4,-14);x.closePath();x.fill()}x.fillStyle='#ece8e0';x.beginPath();x.roundRect(-19,-15,16,14,5);x.roundRect(3,-15,16,14,5);x.fill();
   /* 手臂 */x.lineWidth=9;x.strokeStyle=S;const arm=(m,u)=>{x.strokeStyle=S;x.beginPath();x.moveTo(m*17,-370);x.lineTo(m*26,u?-398:-318);x.stroke();x.beginPath();x.moveTo(m*26,u?-398:-318);x.lineTo(m*(u?23:21),u?-440:-272);x.stroke();x.fillStyle=k;x.beginPath();x.arc(m*(u?23:20),u?-450:-262,6.5,0,7);x.fill()};arm(-1,up);arm(1,wv||up&&i>3);
   /* 上衣：肩寬腰窄 */x.fillStyle=S;x.beginPath();x.moveTo(-9,-388);x.quadraticCurveTo(-23,-384,-22,-362);x.lineTo(-18,-226);x.lineTo(18,-226);x.lineTo(22,-362);x.quadraticCurveTo(23,-384,9,-388);x.closePath();x.fill();x.fillStyle='#00000020';x.fillRect(6,-384,14,156);x.fillStyle=['#ffffff66','#00000033'][i%2];x.fillRect(-18,-318,36,i%2?5:14);
   /* 頭：頸、臉、頭髮、耳（貼圖會被橫向拉寬，先收窄） */x.translate(0,-392);x.scale(.56,1.35);x.translate(0,396);x.fillStyle=k;x.fillRect(-6,-402,12,18);x.beginPath();x.ellipse(0,-424,17,22,0,0,7);x.fill();x.beginPath();x.arc(-17,-423,4,0,7);x.arc(17,-423,4,0,7);x.fill();x.fillStyle=H;x.beginPath();x.ellipse(0,-433,19,18,0,Math.PI,0);x.lineTo(19,-426);x.quadraticCurveTo(10,-438,-4,-436);x.quadraticCurveTo(-14,-436,-19,-424);x.closePath();x.fill();
   x.fillStyle='#1a1614';x.fillRect(-8,-425,4,4);x.fillRect(5,-425,4,4);x.fillStyle='#8a3c30';x.fillRect(-4,-412,9,2.4);
   if(i%4===2){x.fillStyle=['#e8402a','#2c6cc8'][i>>2];x.beginPath();x.ellipse(0,-436,20,13,0,Math.PI,0);x.fill();x.fillRect(-2,-438,27,5)}x.restore()}}};
const sprites=new Map();
function spriteMat(kind,A=0,B=0){const k=kind+A+'-'+B;if(sprites.has(k))return sprites.get(k);const[c,x]=cnv(512);PAINT_TREE[kind](x,A,B);/* 透明處填入鄰近顏色，避免邊緣發白 */
  const[c2,y]=cnv(512);y.fillStyle=kind==='people'?'#3a3a3a':css(A,.6);y.globalAlpha=.012;y.fillRect(0,0,512,512);y.globalAlpha=1;y.drawImage(c,0,0);const t=texOf(c2,0);t.generateMipmaps=true;
  const m=new T.MeshLambertMaterial({map:t,alphaTest:.42,side:T.DoubleSide});/* 兩面都用朝上的法線，背光面才不會變黑 */m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')+'';if(kind==='leaf'||kind==='fern')/* 葉片透光：背光時也有陽光穿過來 */s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
  #if NUM_DIR_LIGHTS>0
  {float bk=max(0.,dot(normalize(-vViewPosition),directionalLights[0].direction));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.05,1.1,.55)*directionalLights[0].color*(.05+.16*bk*bk);}
  #endif`)};if(kind==='leaf'||kind==='fern')m.customProgramCacheKey=()=>'leaf';m.userData.keep=true;sprites.set(k,m);SPR.push({kind,A,B,y,t});if(BT[kind]?.ok)blTree(SPR.at(-1));return m}
/* ── Blender 算圖的樹：models/tree_*.png（光影）與 mask_*.png（紅＝葉、綠＝葉片編號）。
   載入後依各賽道的葉色重新著色；載入前沿用手繪的樹 ── */
const SPR=[],BT={};
function blTree(e){const b=BT[e.kind],N=512,[c,x]=cnv(N);x.drawImage(b.img,0,0,N,N);const d=x.getImageData(0,0,N,N),D=d.data;let M=null;
  if(b.mask){const[c2,x2]=cnv(N);x2.imageSmoothingEnabled=false;x2.drawImage(b.mask,0,0,N,N);M=x2.getImageData(0,0,N,N).data}
  const a=rgb(e.A),bb=rgb(e.B);
  for(let i=0;i<N*N;i++){const o=i*4;if(D[o+3]<8)continue;
    if(M&&M[o]>110){const g=M[o+1]/255,l=Math.min(1.6,(D[o]*.3+D[o+1]*.55+D[o+2]*.15)/150);for(let k=0;k<3;k++)D[o+k]=Math.min(255,(a[k]+(bb[k]-a[k])*g)*l)}
    else if(e.kind==='dead'){const l=(D[o]*.3+D[o+1]*.55+D[o+2]*.15)/105;for(let k=0;k<3;k++)D[o+k]=Math.min(255,a[k]*l)}}
  x.putImageData(d,0,0);e.y.clearRect(0,0,N,N);e.y.drawImage(c,0,0);e.t.needsUpdate=true}
for(const k of['round','pine','palm','dead']){const img=new Image(),b=BT[k]={img};let n=k==='dead'?1:2;const go=()=>{if(--n)return;b.ok=1;for(const e of SPR)if(e.kind===k)blTree(e)};
  img.onload=go;img.src='models/tree_'+k+'.png';if(k!=='dead'){b.mask=new Image();b.mask.onload=go;b.mask.src='models/mask_'+k+'.png'}}
/* 建築立面：依風格畫出樓層與窗戶 */
const FACADE={
 paris:['#d9cdb6',6,7,(x,w,h,i,j)=>{x.fillStyle='#b8ab92';x.fillRect(-3,-4,w+6,h+8);x.fillStyle=hsh(i,j)>.75?'#8f8570':'#39434c';x.fillRect(0,0,w,h);x.fillStyle='#e8e2d4';x.fillRect(w/2-1,0,2,h);x.fillRect(0,h*.4,w,2);x.fillStyle='#24282b';for(let k=0;k<=w;k+=5)x.fillRect(k-2,h*.66,1.4,h*.34+2);x.fillRect(-4,h*.64,w+8,2)}],
 riviera:['#f4ead6',6,6,(x,w,h,i,j)=>{x.fillStyle='#fffaf0';x.fillRect(-3,-3,w+6,h+6);x.fillStyle=hsh(i,j)>.7?'#7c98a8':'#4c6474';x.fillRect(0,0,w,h);x.fillStyle=['#5c8878','#6c88a0'][j%2];x.fillRect(-9,0,7,h);x.fillRect(w+2,0,7,h);x.fillStyle='#e4d8c0';x.fillRect(-8,h+3,w+16,4)}],
 brick:['#8a5040',7,7,(x,w,h,i,j)=>{x.fillStyle='#cfc2ac';x.fillRect(-2,-3,w+4,h+6);x.fillStyle=hsh(i,j,2)>.45?'#ffd690':'#2b343e';x.fillRect(0,0,w,h);x.fillStyle='#e8e2d4';x.fillRect(w/2-.7,0,1.4,h);x.fillRect(0,h/2-.7,w,1.4)}],
 glass:['#1a2634',12,18,(x,w,h,i,j)=>{const r=hsh(i,j,4);x.fillStyle=r>.7?'#ffe3ac':r>.5?'#c9d8e8':r>.38?'#b98f58':'#223246';x.fillRect(0,0,w,h)}],
 block:['#9a958c',8,12,(x,w,h,i,j)=>{const r=hsh(i,j,6);x.fillStyle=r>.62?'#ffdc9c':r>.5?'#dfe9f2':'#2a3440';x.fillRect(0,0,w,h);x.fillStyle='#00000040';x.fillRect(0,h,w,4)}],
 white:['#f6f3ec',2,2,(x,w,h,i,j)=>{x.fillStyle='#2c5f96';x.fillRect(w*.2,h*.1,w*.6,h*.9);x.fillStyle='#e2ddd2';x.fillRect(w*.1,h*1.02,w*.8,5)}],
 wood:['#7a5436',4,3,(x,w,h,i,j)=>{x.fillStyle='#f4ead6';x.fillRect(-3,-3,w+6,h+6);x.fillStyle='#ffdf9e';x.fillRect(0,0,w,h);x.fillStyle='#5a3a24';x.fillRect(w/2-1.5,0,3,h);x.fillRect(0,h/2-1.5,w,3)}],
 nordic:['#a8392f',4,3,(x,w,h,i,j)=>{x.fillStyle='#f6f4ee';x.fillRect(-5,-5,w+10,h+10);x.fillStyle='#ffd98e';x.fillRect(0,0,w,h);x.fillStyle='#f6f4ee';x.fillRect(w/2-2,0,4,h);x.fillRect(0,h/2-2,w,4)}]};
const facades=new Map();
function facade(k,lit=false,tint=0xffffff){const id=k+lit+tint;if(facades.has(id))return facades.get(id);const[bg,nx,ny,f]=FACADE[k],[c,x]=cnv(256);x.fillStyle=bg;x.fillRect(0,0,256,256);const d=x.getImageData(0,0,256,256);for(let i=0;i<65536;i++){const n=.86+NF[i]*.18+NG[i]*.1;for(let q=0;q<3;q++)d.data[i*4+q]*=n}x.putImageData(d,0,0);if(k==='brick')for(let y=0;y<256;y+=6){x.fillStyle='#00000018';x.fillRect(0,y,256,1)}if(k==='wood'||k==='nordic')for(let y=0;y<256;y+=14){x.fillStyle='#00000030';x.fillRect(0,y,256,2)}
  const w=256/nx,h=256/ny;for(let j=0;j<ny;j++){if(k==='paris'||k==='brick'){x.fillStyle='#00000022';x.fillRect(0,j*h+h-5,256,3)}for(let i=0;i<nx;i++){x.save();x.translate((i+.26)*w,(j+.2)*h);f(x,w*.48,h*.56,i,j);x.restore()}}
  const t=texOf(c),m=lit?new T.MeshBasicMaterial({map:t,color:tint}):new T.MeshLambertMaterial({map:t,color:tint,side:T.DoubleSide});m.userData.keep=true;facades.set(id,m);return m}
