/* ── 4a. 場景產生器：依路線資料把路面、地形、樹木與地標蓋出來 ── */
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const nz=(s,w)=>{const t=Math.sin(Math.round(s)*12.9898+w*78.233)*43758.5453;return t-Math.floor(t)};
const wave=(s,p)=>{const i=Math.floor(s/p),f=s/p-i,u=f*f*(3-2*f);return mix(nz(i,p),nz(i+1,p),u)};
const inF=(t,s,pad=0)=>COURSES[CK].feats.some(f=>f[0]===t&&s>f[1]-pad&&s<f[1]+f[2]+pad);
const span=(t,s)=>{let m=0;for(const f of COURSES[CK].feats)if(f[0]===t)m=Math.max(m,clamp(Math.min(s-f[1],f[1]+f[2]-s)/14+1,0,1));return m};
/* 兩側斷面：擋牆與山勢高低沿路變化，橋段下切 */
const wallH=s=>{const c=COURSES[CK];return c.city?1:Math.max(.25,c.wall*(wave(s,170)>.62?.3:1)*(.8+wave(s+50,90)*.45))*(1-span('bridge',s))};
function profile(s){const c=COURSES[CK];if(c.city)return[[[-60,-17],[-40,-17],[-20,-17],[-8.6,-17],[-8.5,0]],[[8.2,0],[8.3,-17],[20,-17],[40,-17],[60,-17]]];
  const b=span('bridge',s),H=wallH(s),m=c.land*(.45+1.15*wave(s,210)),v=c.vale*(.6+.8*wave(s+900,190));
  const L=[[-40,25*m],[-28,17*m],[-17,9*m],[-10.4,H+1.7*m],[-8.3,H]],V=[[8,0],[9.6,-1*v],[15,-6*v],[24,-13*v],[38,-25*v]];
  if(b){const l=[-24,-23,-20,-13,-.2],r=[-.2,-9,-18,-22,-25];for(let i=0;i<5;i++){L[i][1]=mix(L[i][1],l[i],b);V[i][1]=mix(V[i][1],r[i],b)}}return[L,V]}
const ground=(s,w)=>{const[L,V]=profile(s),t=w<0?L:V;if(w<=t[0][0])return t[0][1];for(let i=0;i<4;i++)if(w<=t[i+1][0])return mix(t[i][1],t[i+1][1],(w-t[i][0])/(t[i+1][0]-t[i][0]));return t[4][1]};
const lam=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const std=c=>new T.MeshLambertMaterial({color:c,flatShading:true,side:T.DoubleSide});
const GEO={pine:[[new T.ConeGeometry(2.3,4.6,6).translate(0,3.6,0),'a'],[new T.ConeGeometry(1.7,3.8,6).translate(0,6.2,0),'b'],[new T.CylinderGeometry(.21,.3,2.4,5).translate(0,1,0),0x5a4637]],
 round:[[new T.IcosahedronGeometry(2.7,1).translate(0,4.3,0),'a'],[new T.IcosahedronGeometry(2,1).translate(.5,6.3,.3),'b'],[new T.CylinderGeometry(.21,.3,3,5).translate(0,1,0),0x5a4637]],
 palm:[[new T.ConeGeometry(3.3,1.5,7,1,true).translate(0,7.4,0),'a'],[new T.ConeGeometry(2.2,1.2,7,1,true).translate(.2,8.1,0),'b'],[new T.CylinderGeometry(.16,.3,8,6).translate(0,3.6,0),0x8a6a4a]],
 cactus:[[new T.CylinderGeometry(.38,.42,4.4,7).translate(0,2.4,0),'a'],[new T.BoxGeometry(2.3,.5,.5).translate(0,2.7,0),'b'],[new T.BoxGeometry(.5,1.7,.5).translate(1.1,3.5,0),0x4f8a58]]};
const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#ffffffb0');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const winT=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');x.fillStyle='#101a30';x.fillRect(0,0,64,128);for(let i=0;i<6;i++)for(let j=0;j<14;j++){const r=nz(i,j);x.fillStyle=r>.8?'#ffe9b8':r>.55?'#c9a86a':r>.45?'#8fb8e0':'#18243e';x.fillRect(4+i*10,4+j*9,6,5)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;return t})();
const seaT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#e4e4e4';x.fillRect(0,0,256,256);for(let i=0;i<150;i++){x.fillStyle=nz(i,4)>.5?'#ffffff':'#cfcfcf';x.fillRect(nz(i,1)*256,nz(i,2)*256,8+nz(i,3)*30,2)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(26,26);return t})();

function buildWorld(key){const S=SCENES[key],c=COURSES[S.course],W0=new T.Group(),chunks=[],live=[];seed=7;const geos=[];
  const add=(m,s)=>{W0.add(m);if(s!=null)chunks.push([m,s]);return m},mesh=(g,m,s)=>{geos.push(g);return add(new T.Mesh(g,m),s)};
  const rail=c.city?0x8fa0b8:0xe8402a;
  for(let b=-PRE;b<LEN+340;b+=100){const P=[],C=[],LP=[],LC=[],GP=[],GU=[];
    const push=(A,B,p,q,r,t,cc,l)=>{A.push(...p,...q,...r,...p,...r,...t);col.set(cc).multiplyScalar(l);for(let i=0;i<6;i++)B.push(col.r,col.g,col.b)};
    const quad=(p,q,r,t,cc,l=1)=>push(P,C,p,q,r,t,cc,l),glow=(p,q,r,t,cc)=>push(LP,LC,p,q,r,t,cc,1);
    /* 沿路面座標的方塊：s 起點、w 中心、y 底、寬高深 */
    const block=(s,w,y,wd,h,d,cc,f=quad)=>{const p=(i,j,k)=>pos(s+(k?d:0),w+(i?wd/2:-wd/2),y+(j?h:0));f(p(0,0,0),p(1,0,0),p(1,1,0),p(0,1,0),cc,.8);f(p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1),cc,.8);f(p(0,0,0),p(0,0,1),p(0,1,1),p(0,1,0),cc,.9);f(p(1,0,0),p(1,0,1),p(1,1,1),p(1,1,0),cc,.9);f(p(0,1,0),p(1,1,0),p(1,1,1),p(0,1,1),cc,1);f(p(0,0,0),p(1,0,0),p(1,0,1),p(0,0,1),cc,.6)};
    for(let s=b;s<b+100;s+=4){const e=s+4,k=at(s).k,[L0,V0]=profile(s),[L1,V1]=profile(e),shed=inF('shed',s),br=inF('bridge',s);
      const strip=(w1,h1,w2,h2,cc,l=1,a=s,z=e,f=quad)=>f(pos(a,w1,h1),pos(a,w2,h2),pos(z,w2,h2),pos(z,w1,h1),cc,l);
      const rc=c.city?0x3c4658:0x50575f;strip(-8.3,0,-2.5,0,rc,.94+nz(s,1)*.1);strip(-2.5,0,2.5,0,rc,.98+nz(s,2)*.1);strip(2.5,0,8.1,0,rc,.94+nz(s,3)*.1);
      if(s%12===0)for(const w of[-2.4,2.28])strip(w,.02,w+.13,.02,0xf4efe6,1,s,s+5);for(const w of[-6.75,6.6])strip(w,.02,w+.15,.02,0xf4efe6);
      if(Math.abs(k)>.004&&!c.city)for(const m of[-1,1])strip(m*6.9,.03,m*7.9,.06,(s>>2)%2?0xe8402a:0xfff8ee);
      const h0=L0[4][1],h1=L1[4][1];if(h0>.1||h1>.1){quad(pos(s,-8.3,0),pos(s,-8.3,h0),pos(e,-8.3,h1),pos(e,-8.3,0),c.rock?S.land[2]:c.city?0x6a7890:0xb9ae9f,.86+nz(s>>3,5)*.2);if(!c.rock||c.rock<1){quad(pos(s,-8.36,h0),pos(s,-8.14,h0),pos(e,-8.14,h1),pos(e,-8.36,h1),0xd6cbb8);strip(-8.15,0,-8.15,Math.min(.8,h0),(s>>3)%2?0xf4efe6:rail,.9)}}
      if(br)strip(-7.9,.5,-7.9,.95,0xf1ebe0);
      [[L0,L1,S.land,9],[V0,V1,S.vale,20]].forEach(([A,B,pal,o])=>{for(let i=0;i<4;i++){const j=(t,q)=>{const[w,h]=q;return pos(t,w,h+(Math.abs(w)>9&&!c.city?(nz(t,w)-.5)*Math.abs(w)*(c.rock?.2:.13):0))};let cc=c.city?0x1a2740:pal[i],l=.8+nz(s,i+o)*.35;if(c.rock&&!c.city&&nz(s>>2,i)>.72)l*=.82;quad(j(s,A[i]),j(s,A[i+1]),j(e,B[i+1]),j(e,B[i]),cc,l)}
        /* 茶園：順著坡面的矮樹籬 */
        if(c.rows&&!span('bridge',s))for(let i=0;i<9;i++){const w=o===9?-12-i*2.7:11.5+i*2.8,y=ground(s,w)+.1,y1=ground(e,w)+.1;if(nz(s>>4,i)>.12){quad(pos(s,w-.75,y),pos(s,w,y+1.15),pos(e,w,y1+1.15),pos(e,w-.75,y1),0x3c7a3e,.9+nz(s,i)*.25);quad(pos(s,w+.75,y),pos(s,w,y+1.15),pos(e,w,y1+1.15),pos(e,w+.75,y1),0x4c8c46,.9+nz(s,i)*.25)}}});
      strip(7.82,.42,7.82,.86,c.city?0xa8b6cc:0xf1ebe0);strip(7.8,.58,7.8,.7,rail);block(s,7.95,0,.14,.86,.14,0x8f8d86);
      if(c.city){strip(8.2,0,8.2,1,0x6a7890)}
      if(s%12===0){quad(pos(s-.02,7.76,.86),pos(s-.02,7.88,.86),pos(s-.02,7.88,.98),pos(s-.02,7.76,.98),0xe8402a);
        if(Math.abs(k)>.009){const m=k>0?-1:1,w=m*7.65,f=c.lamp?glow:quad;f(pos(s-.05,w-.58,1),pos(s-.05,w+.58,1),pos(s-.05,w+.58,1.95),pos(s-.05,w-.58,1.95),0xd8361f);
          for(const o of[0,.45]){const t=-m,x=w-t*.4+t*o;for(const y of[1.1,1.85])f(pos(s-.09,x,y),pos(s-.09,x+t*.2,y),pos(s-.09,x+t*.42,1.475),pos(s-.09,x+t*.22,1.475),0xffffff)}}}
      /* 明隧道：靠山實牆、臨谷立柱 */
      if(shed){strip(-8.28,0,-8.28,5.6,0xa69f94,.85);strip(-8.4,5.6,8.7,5.6,0x8f8a82,.75);strip(-8.4,6.3,8.9,6.1,0xb9b2a6);strip(8.8,5.5,8.8,6.2,0xc9c2b6);if(s%8===0)block(s,8.45,0,.55,5.6,.7,0xc9c2b6);if(s%16===0)block(s,-3,5.42,1.6,.12,.5,0xffe9c0,glow)}
      /* 橋：兩側紅色拱肋與吊索 */
      if(br){const f=c.feats.find(f=>f[0]==='bridge'&&s>f[1]&&s<f[1]+f[2]),u=t=>11*Math.max(0,Math.sin(Math.PI*clamp((t-f[1])/f[2],0,1)));const bc=c.city?0xe9eef6:key==='canyon'?0x6c7f8c:0xd9432c;for(const m of[-1,1]){const w=m*8.7;quad(pos(s,w,u(s)),pos(s,w,u(s)+.8),pos(e,w,u(e)+.8),pos(e,w,u(e)),bc);quad(pos(s,w-.35,u(s)+.8),pos(s,w+.35,u(s)+.8),pos(e,w+.35,u(e)+.8),pos(e,w-.35,u(e)+.8),bc,1.1);if(s%8===0)strip(w,0,w,u(s),0xf4efe6,1,s,s+.14)}strip(-9,-.9,9,-.9,0x77716a,.7);strip(8.9,-.9,8.9,0,bc,.9);strip(-8.9,-.9,-8.9,0,bc,.9)}
      if(inF('torii',s)&&s%16===0){for(const m of[-1,1])block(s,m*8.15,0,.55,7.4,.55,0xd9432c);block(s,0,7.3,19.6,.65,.75,0xd9432c);block(s,0,6.1,17,.45,.4,0xd9432c);block(s-.05,0,7.95,20.4,.22,.9,0x2a2f33)}
      if(c.lamp&&s%c.lamp===0&&!shed)for(const m of c.city?[-1,1]:[1]){const w=m*8.5;block(s,w,0,.16,7,.16,0x56616c);block(s,w-m*1.3,6.95,2.8,.12,.16,0x56616c);block(s,w-m*2.4,6.82,1,.12,.34,0xfff0c8,glow);if(S.st){const y=.05,x=w-m*3.6,q=[pos(s-7,x-5.5,y),pos(s-7,x+5.5,y),pos(s+7,x+5.5,y),pos(s+7,x-5.5,y)];GP.push(...q[0],...q[1],...q[2],...q[0],...q[2],...q[3]);GU.push(0,0,1,0,1,1,0,0,1,1,0,1)}}}
    const mk=(P,C,m,uv)=>{if(!P.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));if(C)g.setAttribute('color',new T.Float32BufferAttribute(C,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();mesh(g,m,b+50)};
    mk(P,C,lam);mk(LP,LC,lit);mk(GP,null,poolM,GU)}
  /* 樹木分段建立，遠處整段略過 */
  const[kind,dl,dr]=c.trees,TM=GEO[kind].map(([,cc])=>std(cc==='a'?S.tree[0]:cc==='b'?S.tree[1]:cc));const M=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0);
  if(dl+dr)for(let b=-40;b<LEN+300;b+=200){const sp=[];for(let s=b;s<b+200;s+=3.2)for(const m of[-1,1]){const arch=kind==='round'&&inF('arch',s),thin=wave(s+m*400,130);if(span('bridge',s)>.05)continue;
        if(arch&&Math.round(s/3.2)%3===0)sp.push([s,m*(m<0?10.6:10.2),1.45]);else if(rnd()<(m<0?dl:dr)*(thin>.6?.35:1.15)){const w=m*(12+rnd()*25);if(inF('shed',s)&&w<0||c.water!=null&&ground(s,w)<c.water+1.2)continue;sp.push([s+rnd()*3,w,(kind==='cactus'?.6:.7)+rnd()*.9])}}
    if(!sp.length)continue;GEO[kind].forEach(([g],j)=>{const im=new T.InstancedMesh(g,TM[j],sp.length);sp.forEach(([s,w,z],i)=>{M.compose(new T.Vector3(...pos(s,w,ground(s,w)-.7)),Q.setFromAxisAngle(Y,s),new T.Vector3(z,z*1.15,z));im.setMatrixAt(i,M);if(j<2)im.setColorAt(i,col.set(0xffffff).multiplyScalar(.75+nz(s,w)*.6))});im.frustumCulled=false;add(im,b+100)})}
  /* 檢查點門架與觀眾（比賽路線） */
  const gate=(s,t,cc)=>{const g=new T.Group(),r=at(s);g.position.set(...pos(s));g.rotation.y=-r.a;const bx=(x)=>{const m=new T.Mesh(new T.BoxGeometry(.4,6.4,.35),std(cc));m.position.set(x,3.2,0);g.add(m)};bx(-7.6);bx(7.6);
    for(const z of[-.2,.2]){const p=new T.Mesh(new T.PlaneGeometry(15.4,1.9),new T.MeshBasicMaterial({map:label(t,cc)}));p.position.set(0,5.9,z);if(z<0)p.rotation.y=Math.PI;g.add(p)}add(g,s)};
  if(c.gates){gate(46,'起　點','#0a2a2b');CPS.forEach((s,i)=>gate(s,i<2?'檢查點 '+(i+1):'終　點','#e8402a'))}
  for(const f of c.feats)if(f[0]==='sign')gate(f[1],['都會環線','中央車站','港灣大橋','星光廣場'][Math.round(f[1]/700)%4],'#1d6b52');
  if(c.crowd){const ps=[];for(let s=-20;s<LEN+60;s+=.9){const b=bends.some(t=>s>t.s&&s<t.s+t.l&&Math.abs(t.deg)>80);if((s<150||s>LEN-260||b)&&rnd()<.62)ps.push([s,-8.9-rnd()*1.3])}
    const im=new T.InstancedMesh(new T.BoxGeometry(.46,1.25,.36),new T.MeshLambertMaterial(),ps.length),hd=new T.InstancedMesh(new T.SphereGeometry(.2,6,5),new T.MeshLambertMaterial({color:0xe9b48f}),ps.length);
    ps.forEach(([s,w],i)=>{const p=pos(s,w,ground(s,w)),j=rnd()*.3;M.makeTranslation(p[0],p[1]+.6+j,p[2]);im.setMatrixAt(i,M);im.setColorAt(i,col.set([0xe8402a,0xf4efe6,0xf2b632,0x2f7fb8,0x3c9a63,0x1b2324][i%6]));M.makeTranslation(p[0],p[1]+1.42+j,p[2]);hd.setMatrixAt(i,M)});im.frustumCulled=hd.frustumCulled=false;add(im);add(hd)}
  /* 城市大樓 */
  if(c.city){const bs=[];for(let s=-40;s<LEN+330;s+=15)for(const m of[-1,1])for(const[w,h0,h1]of[[19,6,20],[38,14,44],[66,24,80]])if(rnd()<.82)bs.push([s+rnd()*8,m*(w+rnd()*9),10+rnd()*7,h0+rnd()*(h1-h0)]);
    const ok=bs.filter(([s,w,d])=>{const p=pos(s,w);for(let i=-40;i<LEN+300;i+=12){const q=at(i);if(Math.hypot(q.x-p[0],q.z-p[2])<d*.75+10)return false}return true});
    for(let z=0;z<LEN+340;z+=500){const a=ok.filter(b=>b[0]>=z-40&&b[0]<z+460);if(!a.length)continue;const im=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({map:winT}),a.length);a.forEach(([s,w,d,h],i)=>{const p=pos(s,w,-17);M.compose(new T.Vector3(p[0],p[1]+(h+17)/2,p[2]),Q.setFromAxisAngle(Y,-at(s).a),new T.Vector3(d,h+17,d));im.setMatrixAt(i,M);im.setColorAt(i,col.set([0xffffff,0xb8c8ff,0xffd8b0,0x9fd8e0][i%4]).multiplyScalar(.55+nz(i,3)*.45))});im.frustumCulled=false;add(im)}}
  /* 單體地標 */
  const obj=(s,w,y)=>{const g=new T.Group();g.position.set(...pos(s,w,y));g.rotation.y=-at(s).a;add(g,s);return g},part=(g,geo,cc,x=0,y=0,z=0,basic)=>{const m=new T.Mesh(geo,basic?new T.MeshBasicMaterial({color:cc}):std(cc));m.position.set(x,y,z);g.add(m);return m};
  for(const[t,s,w]of c.feats){
    if(t==='turbine'){const g=obj(s,w,ground(s,w)-1);part(g,new T.CylinderGeometry(.35,.8,24,8),0xf4f4f0,0,12,0);const h=new T.Group();h.position.set(1,24,0);h.rotation.y=.5;g.add(h);for(let i=0;i<3;i++){const b=new T.Mesh(new T.BoxGeometry(.25,10,.8).translate(0,5.4,0),std(0xffffff));b.rotation.x=i*2.094;h.add(b)}live.push(d=>{h.rotation.x+=d*.9})}
    if(t==='balloon'){const g=obj(s,w,18+nz(s,1)*22),cc=[0xe8402a,0xf2b632,0x2f7fb8,0xf4efe6][s%4];part(g,new T.SphereGeometry(5,14,10),cc,0,8,0);part(g,new T.ConeGeometry(3.6,4.5,12).rotateX(Math.PI),cc,0,3,0);part(g,new T.SphereGeometry(5.05,14,3,0,6.3,1.3,.5),0xfff3e6,0,8,0);part(g,new T.BoxGeometry(1.6,1.2,1.6),0x7a5638,0,-.8,0);const y=g.position.y;live.push((d,t)=>{g.position.y=y+Math.sin(t*.4+s)*1.6})}
    if(t==='light'){const g=obj(s,w,c.water-.5);part(g,new T.CylinderGeometry(7,10,10,9),0x8a7a66,0,2,0);for(let i=0;i<4;i++)part(g,new T.CylinderGeometry(2-i*.2,2.2-i*.2,4.5,12),i%2?0xe8402a:0xffffff,0,9+i*4.5,0);part(g,new T.CylinderGeometry(1.2,1.2,2,10),0xfff0b0,0,26,0,1);part(g,new T.ConeGeometry(1.9,1.8,10),0xe8402a,0,28,0)}
    if(t==='boat'){const g=obj(s,w,c.water);part(g,new T.BoxGeometry(3,1.6,9),0xffffff,0,.6,0);part(g,new T.BoxGeometry(2.2,1.6,3),0x2f7fb8,0,2,-1);part(g,new T.ConeGeometry(3,9,3),0xfff3e6,0,7,1);live.push((d,t)=>{g.rotation.z=Math.sin(t*.8+s)*.06;g.translateZ(d*1.4)})}
    if(t==='pagoda'){const g=obj(s,w,ground(s,w)-1);for(let i=0;i<4;i++){const z=6.4-i*1.1;part(g,new T.BoxGeometry(z,2.6,z),0xe9dcc6,0,1.6+i*3.6,0);part(g,new T.ConeGeometry(z*1.05,1.5,4).rotateY(Math.PI/4),0x8c2f24,0,3.6+i*3.6,0)}part(g,new T.CylinderGeometry(.1,.2,4,6),0xf2b632,0,18,0)}
    if(t==='house')for(let i=0;i<9;i++){const q=s+i*13,m=i%3?-1:1,x=m<0?-13.5-nz(i,s)*7:13+nz(i,s)*3;if(span('bridge',q)>.05)continue;const g=obj(q,x,ground(q,x)-.6),H=3+nz(i,2);part(g,new T.BoxGeometry(5.2,H,6.5),[0xf1e6d2,0xe4d2b8,0xd8c4a8][i%3],0,H/2,0);part(g,new T.CylinderGeometry(3.7,3.7,7.4,3,1).rotateX(Math.PI/2).rotateZ(Math.PI/2*0).scale(1.15,-.62,-1),key==='snow'?0xf4f8fa:[0x8c3b2c,0x4a5a64,0x9a5a34][i%3],0,H+1,0);for(const z of[-1.6,1.6])part(g,new T.BoxGeometry(.1,1.1,1.1),0xffe2a0,-m*2.62,H*.5,z,1)}
    if(t==='fall'){const tx=seaT.clone();tx.repeat.set(1,3);tx.rotation=Math.PI/2;tx.needsUpdate=true;const g=obj(s,-19,0),h=26;const m=new T.Mesh(new T.PlaneGeometry(7,h),new T.MeshBasicMaterial({map:tx,color:0xe6f4fa,side:T.DoubleSide}));m.position.set(0,h/2-1,0);m.rotation.y=-Math.PI/2;m.rotation.order='YXZ';m.rotation.x=-.28;g.add(m);for(let i=0;i<7;i++)part(g,new T.IcosahedronGeometry(2.4+nz(i,s),0),0x7a7f80,-1-nz(i,4)*2,nz(i,6)*h*.9,(i%2?1:-1)*(4.6+nz(i,7)));live.push(d=>{tx.offset.x-=d*.5})}
    if(t==='rockarch'){const g=obj(s,0,0);for(const m of[-1,1])for(let i=0;i<5;i++){const z=4.6-i*.45;part(g,new T.IcosahedronGeometry(z,0),i%2?S.land[1]:S.land[2],m*(14.4-i*i*.28),1+i*4,nz(i,m+2)*3-1.5)}for(let i=-2;i<3;i++)part(g,new T.IcosahedronGeometry(4.2,0),i%2?S.land[2]:S.land[1],i*4.2,20.5-i*i*.35,nz(i+9,3)*2)}}
  /* 水面 */
  if(c.water!=null){const m=new T.Mesh(new T.PlaneGeometry(1100,1100).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:S.water,map:seaT.clone()}));m.material.map.needsUpdate=true;add(m);live.push((d,t)=>{m.position.set(cam.position.x,at(me.s).y*0+c.water,cam.position.z);const z=26/1100;m.material.map.offset.set(cam.position.x*z+t*.004,-cam.position.z*z+t*.006)})}
  W0.userData={chunks,live,geos};return W0}
const poolM=new T.MeshBasicMaterial({map:glowT,color:0xffd89a,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
/* 路線切換：比賽路線常駐，其他只保留目前這一條，避免記憶體越用越多 */
const worlds={};let world=null,wTime=0;
function showWorld(k){if(world)wGroup.remove(world);for(const x in worlds)if(x!=='dawn'&&x!==k){const w=worlds[x];w.userData.geos.forEach(g=>g.dispose());const sh=new Set(Object.values(GEO).flat().map(g=>g[0]));w.traverse(o=>{if(o.geometry&&!sh.has(o.geometry))o.geometry.dispose();if(o.isInstancedMesh)o.dispose();if(o.material&&![lam,lit,poolM].includes(o.material)){if(o.material.map&&o.material.map!==winT)o.material.map.dispose();o.material.dispose()}});delete worlds[x]}
  world=worlds[k]??=buildWorld(k);wGroup.add(world)}
function worldTick(dt){wTime+=dt;if(!world)return;for(const[m,s]of world.userData.chunks)m.visible=Math.abs(s-me.s)<620;for(const f of world.userData.live)f(dt,wTime)}
