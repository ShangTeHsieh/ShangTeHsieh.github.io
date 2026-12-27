/* ── 4b-3. 第一視角的手：模型 models/hand.glb（bl/hand.py 雕塑），這裡畫手套與袖子的表面 ──
   展開圖：橫向是手腕到指尖，縱向 0～.5 是手背、.5～1 是掌側（拇指借用掌側的素面） */
const HND=(()=>{let key='',T1=null,B1=null,S1=null,SB=null;
  const F=[.396,.299,.201,.110],W=1024,H=512,cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},tex=(c,srgb)=>{const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
  const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
  /* 縫線：沿著片與片的邊界走一圈短線，凹凸圖上微微凸起 */
  function parts(fn){/* 指背護片 */F.forEach((v,i)=>{const y=v*H,h=[25,27,26,22][i];fn('pad',x=>rr(x,.665*W,y-h/2,.112*W,h,10));fn('pad2',x=>rr(x,.812*W,y-h/2+2,.082*W,h-4,8))});
    /* 手背主片：靠指節寬、靠手腕窄 */fn('plate',x=>{const L=.352*W,R=.612*W,m=.25*H;x.beginPath();x.moveTo(L+14,m-27);x.lineTo(R-34,m-62);x.quadraticCurveTo(R,m-60,R,m-34);x.lineTo(R,m+34);x.quadraticCurveTo(R,m+60,R-34,m+62);x.lineTo(L+14,m+27);x.quadraticCurveTo(L-8,m,L+14,m-27);x.closePath()});
    /* 腕帶 */fn('tab',x=>rr(x,.158*W,.17*H,.066*W,.17*H,7))}
  function draw(trim){const[c,x]=cvs(W,H),[d,y]=cvs(W,H),A=new T.Color(trim),L=A.getHSL({}).l,css=q=>'#'+q.getHexString(),a1=css(A.clone().lerp(new T.Color(L>.75?0x9a9c9e:0x15171a),.32)),a2=css(A.clone().lerp(new T.Color(0x101214),.62)),hs=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5;return s-Math.floor(s)};
    /* 底：彈性布，細網紋 */x.fillStyle='#3a3d42';x.fillRect(0,0,W,H/2);y.fillStyle='#808080';y.fillRect(0,0,W,H);
    for(let j=0;j<H/2;j+=4)for(let i=(j/4%2)*3;i<W;i+=6){x.fillStyle='#2b2d31';x.fillRect(i,j,3,2);y.fillStyle='#5c5c5c';y.fillRect(i,j,3,2)}
    /* 掌側與拇指：皮革顆粒 */x.fillStyle='#232529';x.fillRect(0,H/2,W,H/2);for(let k=0;k<9000;k++){const i=hs(k,1)*W,j=H/2+hs(k,2)*H/2,r=1+hs(k,3)*2.2,v=hs(k,4);x.fillStyle=v>.5?'#2b2d3266':'#17181b77';x.beginPath();x.arc(i,j,r,0,7);x.fill();y.fillStyle=v>.5?'#9a9a9a66':'#5e5e5e77';y.beginPath();y.arc(i,j,r,0,7);y.fill()}
    /* 長筒：收邊兩道車線 */x.fillStyle='#1b1d20';x.fillRect(0,0,.15*W,H);x.fillRect(.15*W,.0,.085*W,H);y.fillStyle='#a8a8a8';y.fillRect(.152*W,0,.08*W,H);
    const st=(X,col,w,dash,fn)=>{X.save();X.lineWidth=w;X.strokeStyle=col;X.setLineDash(dash);fn(X);X.stroke();X.restore()};
    for(const u of[.012,.03,.142]){const ln=X=>{X.beginPath();X.moveTo(u*W,0);X.lineTo(u*W,H)};st(x,'#8d9096',2,[7,5],ln);st(y,'#e8e8e8',3,[7,5],ln)}
    parts((n,p)=>{const lead=n==='pad2';x.save();/* 片的邊緣陰影 */x.shadowColor='#000c';x.shadowBlur=5;x.shadowOffsetY=1;p(x);x.fillStyle=n==='plate'||n==='tab'?a1:lead?'#24262a':a2;x.fill();x.restore();p(y);y.fillStyle=n==='pad2'?'#a0a0a0':'#c4c4c4';y.fill();st(y,'#4a4a4a',2,[],p);
      /* 皮革細紋 */x.save();p(x);x.clip();for(let k=0;k<260;k++){x.fillStyle=k&1?'#ffffff0d':'#00000016';x.beginPath();x.arc(hs(k,n.length)*W,hs(k,9)*H/2,2+hs(k,7)*3,0,7);x.fill()}x.restore();
      const inn=X=>{X.save();p(X);X.restore()};st(x,L>.75?'#3c4046':'#d9dbde',1.8,[6,4],X=>{X.save();X.translate(0,0);inn(X);X.restore()});st(y,'#f4f4f4',2.6,[6,4],inn)});
    /* 指節的橫向伸縮褶 */for(const v of F)for(let k=0;k<4;k++){const u=(.782+k*.0085)*W;y.fillStyle='#d8d8d8';y.fillRect(u,v*H-15,4,30);x.fillStyle='#1c1e21';x.fillRect(u+4,v*H-15,3,30)}
    /* 手指之間的側縫 */for(let i=0;i<3;i++){const v=(F[i]+F[i+1])/2*H,ln=X=>{X.beginPath();X.moveTo(.64*W,v);X.lineTo(W,v)};st(x,'#0d0e10',3,[],ln)}
    /* 主片上的通風孔 */for(let i=0;i<5;i++)for(let j=-1;j<2;j++){const u=(.43+i*.026)*W,v=.25*H+j*15;x.fillStyle='#0009';x.beginPath();x.arc(u,v,3,0,7);x.fill();y.fillStyle='#303030';y.beginPath();y.arc(u,v,3.2,0,7);y.fill()}
    return[c,d]}
  /* 袖子：斜紋布與一條配色 */
  function sleeve(trim){const[c,x]=cvs(256,256),[d,y]=cvs(256,256);x.fillStyle='#b9babc';x.fillRect(0,0,256,256);y.fillStyle='#808080';y.fillRect(0,0,256,256);for(let i=-256;i<256;i+=5){x.strokeStyle='#00000026';y.strokeStyle='#444';x.lineWidth=y.lineWidth=2;for(const X of[x,y]){X.beginPath();X.moveTo(i,0);X.lineTo(i+256,256);X.stroke()}}return[c,d]}
  return{dress(q,n,trim,paint){if(!S1){const[c,d]=sleeve();S1=tex(c,1);SB=tex(d);for(const t of[S1,SB])t.wrapS=t.wrapT=T.RepeatWrapping}
      if(n==='Suit'){q.map=S1;q.bumpMap=SB;q.bumpScale=1;q.vertexColors=true;q.roughness=.9;q.envMapIntensity=.5;q.color.set(paint).lerp(new T.Color(0x101216),.55).multiplyScalar(1.6);return q}
      if(key!==trim){key=trim;T1?.dispose();B1?.dispose();const[c,d]=draw(trim);T1=tex(c,1);B1=tex(d);T1.wrapT=B1.wrapT=T.RepeatWrapping}q.map=T1;q.bumpMap=B1;q.bumpScale=1.6;q.vertexColors=true;q.color.setScalar(1.75);q.roughness=.6;q.envMapIntensity=.9;return q}}})();
