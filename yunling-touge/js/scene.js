/* ── 4. 3D 場景：燈光、影子、天空、車輛 ── */
if(!T){$('go').firstChild.textContent='載入失敗，請重新整理';throw Error('three')}
let gl;try{gl=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'})}catch(e){$('go').firstChild.textContent='瀏覽器不支援 3D';throw e}
gl.debug.checkShaderErrors=false;/* 除錯檢查會拖慢載入 */gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.25,1600);
scene.fog=new T.Fog(0xf6c3a4,70,560);
const hemi=new T.HemisphereLight(0xffe6d2,0x3c6a5e,2.1),wGroup=new T.Group();scene.add(hemi,wGroup);
const sun=new T.DirectionalLight(0xffc79a,2.7);scene.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(1280,1280);{const c=sun.shadow.camera;c.left=c.bottom=-46;c.right=c.top=46;c.near=10;c.far=330;sun.shadow.bias=-.0006;sun.shadow.normalBias=.06}
const sunDir=new T.Vector3(-.75,.5,.8);
function followSun(P,A){const x=P.x-Math.sin(A)*26,z=P.z+Math.cos(A)*26;sun.target.position.set(x,P.y,z);sun.position.set(x+sunDir.x*150,P.y+sunDir.y*150,z+sunDir.z*150)}
const sky=new T.Mesh(new T.SphereGeometry(1200,40,28),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`void main(){gl_FragColor=vec4(1.);}`}));sky.renderOrder=9;/* 最後才畫，被遮住的部分不用算 */sky.frustumCulled=false;scene.add(sky);
/* 車身倒影：把目前的天空烘成環境貼圖 */
const pmrem=new T.PMREMGenerator(gl);let envRT=null;
function bakeSky(){const s=new T.Scene(),m=new T.Mesh(sky.geometry,sky.material);m.position.set(0,0,0);const f=new T.Mesh(new T.CircleGeometry(400,24).rotateX(-Math.PI/2).translate(0,-9,0),new T.MeshBasicMaterial({color:0x3a3d40}));s.add(m,f);const r=pmrem.fromScene(s,0,.1,2000);envRT?.dispose();envRT=r;scene.environment=r.texture;f.geometry.dispose();f.material.dispose()}

const col=new T.Color();
/* 把一組固定不動的零件依材質合併，大幅減少繪圖次數；標記 live 的零件保留 */
function bake(g){const by=new Map();g.updateMatrix();for(const o of[...g.children])if(o.isMesh&&!o.isInstancedMesh&&!o.userData.live&&!Array.isArray(o.material)&&!o.material.transparent&&!o.material.vertexColors){const k=o.material.uuid+(o.castShadow?1:0)+(o.receiveShadow?1:0);by.has(k)?by.get(k).push(o):by.set(k,[o])}
  for(const L of by.values()){if(L.length<2)continue;const G=L.map(o=>{o.updateMatrix();const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();return q.applyMatrix4(o.matrix)}),n=G.reduce((a,q)=>a+q.attributes.position.count,0),P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let i=0;for(const q of G){P.set(q.attributes.position.array,i*3);if(q.attributes.normal)N.set(q.attributes.normal.array,i*3);if(q.attributes.uv)U.set(q.attributes.uv.array,i*2);i+=q.attributes.position.count}
    const m=new T.BufferGeometry();m.setAttribute('position',new T.BufferAttribute(P,3));m.setAttribute('normal',new T.BufferAttribute(N,3));m.setAttribute('uv',new T.BufferAttribute(U,2));const o=new T.Mesh(m,L[0].material);o.castShadow=L[0].castShadow;o.receiveShadow=L[0].receiveShadow;for(const x of L)g.remove(x);g.add(o)}return g}
const label=(t,bg)=>{const c=document.createElement('canvas');c.width=1024;c.height=128;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,1024,128);x.fillStyle='#fff3e6';x.font='900 84px "Noto Sans TC","Microsoft JhengHei",sans-serif';x.textAlign='center';x.fillText(t,512,94,960);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return m};
/* 原創車型：車身由多個橫斷面放樣成曲面，輪拱由斷面下緣讓出；車頭朝 +Z */
const CARG=(()=>{const lerp=(K,z)=>{let i=0;while(i<K.length-2&&z>K[i+1][0])i++;const a=K[i],b=K[i+1],t=clamp((z-a[0])/(b[0]-a[0]),0,1),s=t*t*(3-2*t);return a.slice(1).map((v,k)=>mix(v,b[k+1],s))};
  /* z, 上緣高, 腰線高, 半寬, 底高 */
  const B=[[-2.12,.78,.66,.70,.44],[-2.04,.86,.72,.80,.30],[-1.75,.9,.76,.87,.24],[-1.2,.91,.77,.905,.2],[-.5,.89,.74,.88,.19],[.4,.87,.72,.88,.19],[1.0,.85,.71,.9,.2],[1.55,.77,.65,.89,.2],[1.95,.67,.56,.83,.2],[2.12,.58,.48,.72,.26],[2.18,.5,.44,.6,.34]];
  const arch=[-1.22,1.3],R=.405;
  const loft=(rows,cap)=>{const P=[],I=[],n=rows[0].length;for(const r of rows)for(const p of r)P.push(...p);for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+1,c=a+n,d=c+1;I.push(a,c,b,b,c,d)}const g=new T.BufferGeometry();/* 前後封口 */for(const r of cap?[0,rows.length-1]:[]){const o=P.length/3,q=rows[r];for(const p of q)P.push(...p);for(let j=0;j<n>>1;j++){const a=o+j,b=a+1,c=o+n-1-j,d=c-1;if(b<d)I.push(a,b,c,b,d,c)}}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
  const rows=[];for(let i=0;i<=92;i++){const z=-2.12+i*4.3/92,[t,b,w,o]=lerp(B,z);let low=o,cut=0;for(const a of arch){const d=Math.abs(z-a);if(d<R){low=Math.max(low,.33+Math.sqrt(R*R-d*d));cut=1}}const fl=1+.022*Math.exp(-(((z+1.22)/.5)**2))+.018*Math.exp(-(((z-1.3)/.5)**2));const half=[];const W=w*fl;
    for(const[q,y]of[[0,t+.012],[.35,t+.008],[.62,t-.004],[.82,t-.03],[.93,t-.075],[.985,b],[1,mix(b,low,.35)],[.995,mix(b,low,.7)],[.975,low+.015],[.93,low]])half.push([W*q,Math.max(y,low),z]);rows.push([...half.slice(1).reverse().map(([x,y,z])=>[-x,y,z]),...half])}
  const body=loft(rows,1);
  /* 車艙：玻璃與車頂 */
  const C=[[-1.62,.9,.62,.0],[-1.25,1.06,.64,.6],[-.85,1.245,.61,1],[-.3,1.3,.6,1],[.1,1.275,.6,1],[.55,1.07,.65,.5],[1.02,.855,.7,0]];const gr=[];for(let i=0;i<=40;i++){const z=-1.62+i*2.64/40,[t,w]=lerp(C,z),bw=.8,bt=.86,h=t-bt,half=[];for(const[q,k]of[[0,1],[.5,.995],[.82,.965],[.95,.9],[1,.8]])half.push([w*q*(1),bt+h*k,z]);half.push([mix(w,bw,.5),bt+h*.4,z],[bw,bt,z]);gr.push([...half.slice(1).reverse().map(([x,y,z])=>[-x,y,z]),...half])}
  const glass=loft(gr);const rf=[];for(let i=0;i<=16;i++){const z=-.98+i*1.16/16,[t,w]=lerp(C,z),e=Math.sin(i/16*Math.PI),half=[];for(const q of[0,.4,.75,.94])half.push([w*q*1.0,t+.014*(q<.9?1:.2)-(q>.8?.02:0)+.002,z]);half.push([w*1.0,t-.075,z]);rf.push([...half.slice(1).reverse().map(([x,y,z])=>[-x,y,z]),...half])}
  return{body,glass,roof:loft(rf),tyre:new T.TorusGeometry(.245,.088,10,26).rotateY(Math.PI/2).scale(1.35,1,1),rim:new T.CylinderGeometry(.205,.205,.2,22).rotateZ(Math.PI/2)}})();
const tyreM=new T.MeshStandardMaterial({color:0x141516,roughness:.92,envMapIntensity:.4}),darkM=new T.MeshStandardMaterial({color:0x111315,roughness:.65,side:T.DoubleSide,envMapIntensity:.5}),glassM=new T.MeshStandardMaterial({color:0x0b1114,roughness:.06,metalness:.55,side:T.DoubleSide,envMapIntensity:1.5}),rimM=new T.MeshStandardMaterial({color:0xb9bdc2,roughness:.3,metalness:.95}),discM=new T.MeshStandardMaterial({color:0x54575b,roughness:.45,metalness:.9});
function buildCar(paint,trim,kind,liv){ const g=new T.Group(),body=new T.MeshPhysicalMaterial({color:paint,roughness:.4,metalness:.1,clearcoat:1,clearcoatRoughness:.06,side:T.DoubleSide,envMapIntensity:.95}),tr=new T.MeshStandardMaterial({color:trim,roughness:.4,metalness:.2});
  const add=(geo,m,x=0,y=0,z=0,sh=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=!!sh;g.add(o);return o},box=(x,y,z,w,h,l,m,sh=0)=>add(new T.BoxGeometry(w,h,l),m,x,y,z,sh);
  add(CARG.body,body);add(CARG.glass,glassM);add(CARG.roof,body);add(new T.BoxGeometry(1.26,.3,3.7),darkM,0,.4,0,0);add(new T.BoxGeometry(1.46,.24,3.3),darkM,0,.56,0,0);
  for(const m of[-1,1]){const p=box(m*.705,1.02,-.42,.035,.36,.07,body);p.rotation.z=m*.42;box(m*.9,.92,.62,.2,.11,.12,body);box(m*.9,.92,.555,.16,.08,.02,glassM);box(m*.885,.27,.04,.06,.09,1.62,darkM);box(m*.9,.6,-.12,.012,.018,.2,rimM);
    /* 車門縫 */box(m*.893,.52,.55,.006,.42,.012,darkM);box(m*.893,.52,-.62,.006,.42,.012,darkM);
    const hl=add(new T.SphereGeometry(.17,16,10).scale(1.15,.36,.55),new T.MeshStandardMaterial({color:0xe8eef4,emissive:0xfff0d0,emissiveIntensity:.9,roughness:.08,metalness:.2}),m*.58,.585,2.03,0);hl.rotation.y=m*.35;hl.rotation.x=-.3;
    add(new T.CylinderGeometry(.048,.048,.16,12).rotateX(Math.PI/2),rimM,m*.5,.29,-2.1,0)}
  box(0,.405,2.17,.94,.15,.07,darkM);for(const m of[-1,1])box(m*.62,.36,2.02,.26,.12,.2,darkM);box(0,.7,-2.1,1.3,.15,.06,darkM);for(let i=0;i<3;i++)box(0,.36+i*.045,2.215,.8,.007,.012,rimM);box(0,.22,2.06,1.5,.035,.26,darkM);box(0,.3,-2.06,1.3,.16,.1,darkM);box(0,.5,-2.125,.4,.13,.02,new T.MeshBasicMaterial({color:0xdcdad2}));box(0,.47,2.225,.36,.1,.02,new T.MeshBasicMaterial({color:0xdcdad2}));
  for(const m of[-1,1]){box(m*.58,1.0,-1.82,.035,.2,.14,darkM);box(m*.8,1.13,-1.85,.025,.12,.3,tr)}const wing=box(0,1.12,-1.85,1.6,.03,.28,tr,1);wing.rotation.x=.1;
  const fg=new T.CylinderGeometry(.004,.07,1,14,8,true).rotateX(-Math.PI/2).translate(0,0,-.5);{const p=fg.attributes.position,C=[];for(let i=0;i<p.count;i++){const z=-p.getZ(i),v=Math.pow(1-z,1.6)*1.5,b=1+Math.sin(z*9)*.35;p.setX(i,p.getX(i)*b);p.setY(i,p.getY(i)*b);C.push(v,v,v)}/* 噴口最亮、往外淡出，才像火焰而不是實心錐 */fg.setAttribute('color',new T.Float32BufferAttribute(C,3))}const fl=[-1,1].map(m=>{const o=new T.Mesh(fg,new T.MeshBasicMaterial({color:0x5fb4ff,vertexColors:true,side:T.DoubleSide,fog:false,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}));o.position.set(m*.5,.29,-2.16);o.visible=false;o.userData.live=1;g.add(o);return o});
  const lampM=new T.MeshStandardMaterial({color:0x5a0c08,emissive:0xff2410,emissiveIntensity:.6,roughness:.2});for(const m of[-1,1]){const l=box(m*.44,.7,-2.125,.38,.085,.04,lampM);l.rotation.y=-m*.04}box(0,.7,-2.135,.5,.015,.015,lampM);
  const wheels=[];for(const z of[1.3,-1.22])for(const m of[-1,1]){const piv=new T.Group(),spin=new T.Group();piv.position.set(m*.79,.333,z);const ty=new T.Mesh(CARG.tyre,tyreM);ty.castShadow=true;spin.add(ty,new T.Mesh(CARG.rim,darkM));const dk=new T.Mesh(new T.CylinderGeometry(.15,.15,.03,18).rotateZ(Math.PI/2),discM);dk.position.x=m*.095;spin.add(dk);
    for(let i=0;i<5;i++)for(const k of[-.13,.13]){const sp=new T.Mesh(new T.BoxGeometry(.022,.2,.032).translate(0,.1,0),rimM);sp.position.x=m*.118;sp.rotation.x=i*1.2566+k;spin.add(sp)}const ring=new T.Mesh(new T.TorusGeometry(.2,.014,6,24).rotateY(Math.PI/2),rimM);ring.position.x=m*.115;const hub=new T.Mesh(new T.CylinderGeometry(.036,.036,.03,10).rotateZ(Math.PI/2),rimM);hub.position.x=m*.12;spin.add(ring,hub);
    bake(spin);piv.add(spin);g.add(piv);wheels.push([piv,spin,z>0]);}
  const sc=document.createElement('canvas');sc.width=sc.height=64;const x=sc.getContext('2d'),gr=x.createRadialGradient(32,32,4,32,32,32);gr.addColorStop(0,'#000000d0');gr.addColorStop(.62,'#00000090');gr.addColorStop(1,'#00000000');x.fillStyle=gr;x.fillRect(0,0,64,64);
  const sh=new T.Mesh(new T.PlaneGeometry(2.3,4.9),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.035;sh.userData.live=1;g.add(sh);bake(g);scene.add(g);
  const L={m:lampM},me0={fl,g,paint,trim,L,wheels,old:g.children.filter(o=>o.isMesh&&!o.userData.live),kind:null,mdl:[],liv:liv||{}};CARS.push(me0);setKind(me0,kind||'fr');
  const M0=()=>({drop:me0.kind==='rally'?.004:.018});
  return(c,dt)=>{const r=at(c.s),burn=c.on||c.pop>0;fl.forEach(f=>{f.visible=burn;f.material.color.set(c.on?0x5fb4ff:0xff7a24);f.scale.set(c.on?1:.7,c.on?1:.7,c.on?.8+Math.random()*.7:.22+Math.random()*.2)});g.position.set(...pos(c.s,c.w));g.rotation.set(Math.atan(r.g)*Math.cos(c.h),-(r.a+c.h),0,'YXZ');
    /* 車身動態：加速抬頭、煞車點頭、過彎往外側傾（只動車身，輪子留在地上） */
    if(dt>0){const B=me0.mdl[0],hd=r.a+c.h,acc=(c.v-(c._pv??c.v))/dt,yr=((hd-(c._ph??hd)+Math.PI)%(2*Math.PI)-Math.PI)/dt,k=1-Math.exp(-7*dt);c._pv=c.v;c._ph=hd;
      c._pt=(c._pt||0)+(clamp(-acc*.0024,-.024,.028)-(c._pt||0))*k;c._rl=(c._rl||0)+(clamp(-c.v*yr*.0026,-.042,.042)-(c._rl||0))*k;
      /* 懸吊：車速越快，路面細碎起伏傳到車身越明顯；碎石路更大 */const q=(COURSES[CK].gravel?.011:.0035)*clamp(c.v/40,0,1),bp=Math.sin(c.s*1.7+(c.form|0))*.6+Math.sin(c.s*.63)*.4;if(B){B.rotation.set(c._pt+bp*q*.35,0,c._rl);B.position.y=-(M0().drop||.028)+bp*q}}
    for(const[p,s,f]of wheels){const u=s.userData;if(u.sp){const fast=c.v>9;u.sp.visible=!fast;u.bl.visible=fast;u.bl.rotation.x=-s.rotation.x}if(u.disc)u.disc.emissiveIntensity=c._heat=clamp((c._heat||0)+(c.brk&&c.v>12?dt*.9:-dt*.35),0,1.6);if(f){/* 前輪：平常跟著方向轉，甩尾時改成反打，兩者不互相抵銷 */const sl=clamp(c.slip||0,-.6,.6),ds=clamp(Math.abs(sl)*2.6-.15,0,1),wa=clamp(-(c.st||0)*.5*(1-ds)-(c.st||0)*.1*ds+sl*1.15*ds,-.62,.62);u.sa=mix(u.sa||0,wa,1-Math.exp(-14*Math.max(dt,.001)));p.rotation.y=u.sa}if(c.sim&&c===me)s.rotation.x+=(f?c.sim.wf:c.sim.wr)*dt/.33;else if(f||!c.hb)s.rotation.x+=c.v*dt/.33}
    if(typeof drvTick==='function')drvTick(me0,c,dt,r);L.m.emissiveIntensity=c.brk?3.2:.55+NLIT*.9;const G=me0.glow;if(G){const on=NLIT>.2;for(const o of G.all)o.visible=on;if(on){G.tm.opacity=(c.brk?.95:.4)*NLIT;G.hm.opacity=.8*NLIT;G.pool.visible=me0!==CARS[0]}}return g}}
let NLIT=0;
/* ── Blender 模型：每種車一個檔 models/car_<車種>.glb，用到才載入；載入前沿用程式拼出的車 ── */
const CARS=[],MODELS={},LOADING={};
/* ── 賽車塗裝：用車身座標投影兩張畫布（側面、上面），不需要 UV ── */
const hex=c=>'#'+new T.Color(c).getHexString();
function livery(c,M){const W=1024,[z0,z1]=M.spec.len||[-2.2,2.2],HT=M.spec.ht||1.6,H=Math.round(W*HT/(z1-z0)),TW=Math.round(W*2/(z1-z0)),door=M.spec.door??0,belt=M.spec.belt??.75,lv=c.liv,st=lv.st||'stripes',num=String(lv.n??7),A=hex(c.trim),A2=lv.a2||'#f4efe6',P=hex(c.paint);
  const X=z=>(z-z0)/(z1-z0)*W,Y=y=>H*(1-y/HT),cs=document.createElement('canvas');cs.width=W;cs.height=H;const x=cs.getContext('2d');
  const ct=document.createElement('canvas');ct.width=TW;ct.height=W;const y=ct.getContext('2d'),TX=v=>(v*.5+.5)*TW,TZ=z=>W-(z-z0)/(z1-z0)*W;
  const roundel=(zc,yc,r)=>{x.fillStyle='#f6f4ee';x.beginPath();x.arc(X(zc),Y(yc),r,0,7);x.fill();x.lineWidth=5;x.strokeStyle=A;x.stroke();x.fillStyle='#111';x.font='900 '+(r*1.25|0)+'px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(num,X(zc),Y(yc)+2)};
  const text=(t,zc,yc,sz,col)=>{x.fillStyle=col;x.font='800 '+sz+'px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,X(zc),Y(yc))};
  if(st==='stripes'){x.fillStyle=A;x.fillRect(0,Y(.42),W,Y(.33)-Y(.42));x.fillStyle=A2;x.fillRect(0,Y(.455),W,5);
    for(const s2 of[-1,1]){y.fillStyle=A2;y.fillRect(TX(s2*.11)-20,0,40,W);y.fillStyle=A;y.fillRect(TX(s2*.11)-16,0,32,W)}}
  if(st==='swoosh'){x.fillStyle=A;x.beginPath();x.moveTo(X(z1),Y(.3));x.lineTo(X(z1),Y(.52));x.bezierCurveTo(X(z1-1.4),Y(.5),X(z0+1.6),Y(belt+.02),X(z0+.2),Y(belt+.06));x.lineTo(X(z0+.2),Y(belt-.04));x.bezierCurveTo(X(z0+1.8),Y(belt-.12),X(z1-1.6),Y(.3),X(z1),Y(.3));x.fill();
    x.strokeStyle=A2;x.lineWidth=6;x.beginPath();x.moveTo(X(z1),Y(.56));x.bezierCurveTo(X(z1-1.4),Y(.54),X(z0+1.6),Y(belt+.06),X(z0+.2),Y(belt+.1));x.stroke();
    y.fillStyle=A;y.beginPath();y.moveTo(TX(-.6),TZ(z1));y.lineTo(TX(0),TZ(z1-1.1));y.lineTo(TX(.6),TZ(z1));y.closePath();y.fill()}
  if(st==='endurance'){const g=x.createLinearGradient(X(z1),0,X(z1-1.6),0);g.addColorStop(0,A);g.addColorStop(1,A+'00');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle='#f6f4ee';x.fillRect(X(door-.32),Y(belt-.04),X(door+.32)-X(door-.32),Y(.38)-Y(belt-.04));x.fillStyle='#111';x.font='900 92px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(num,X(door),Y((belt+.34)/2)+4);
    x.fillStyle=A;x.fillRect(X(z0+.25),Y(.62),X(z0+1.25)-X(z0+.25),Y(.46)-Y(.62));text('YUNLING',z0+.75,.54,30,'#fff');
    y.fillStyle='#f6f4ee';y.fillRect(TX(-.32),TZ(door+.5),TX(.32)-TX(-.32),110);y.fillStyle='#111';y.font='900 80px system-ui';y.textAlign='center';y.textBaseline='middle';y.save();y.translate(TW/2,TZ(door+.5)+55);y.rotate(Math.PI);y.fillText(num,0,4);y.restore();
    y.fillStyle=A;y.fillRect(0,0,TW,TZ(z1-.9))}
  if(st==='split'){x.fillStyle=A;x.fillRect(0,Y(belt-.12),W,H);x.fillStyle=A2;x.fillRect(0,Y(belt-.12)-6,W,6);y.fillStyle=A;y.fillRect(TX(-.07),0,TX(.07)-TX(-.07),W)}
  if(st==='checker'){const q=18;for(let i=0;i*q<X(z0+.9);i++)for(let j=0;j*q<H;j++)if((i+j)%2){x.fillStyle='#111';x.fillRect(i*q,j*q,q,q)}else{x.fillStyle='#f4f2ec';x.fillRect(i*q,j*q,q,q)}
    for(let i=0;i<Math.ceil(TW/18);i++)for(let j=0;j<Math.ceil((W-TZ(z0+.9))/18);j++){y.fillStyle=(i+j)%2?'#111':'#f4f2ec';y.fillRect(i*18+2,TZ(z0+.9)+j*18,18,18)}x.fillStyle=A;x.fillRect(X(z0+.9),Y(.5),W,14)}
  if(st==='retro'){const y0=Y(belt-.02),h=(Y(.3)-Y(belt-.02))/5;[A2,A,A2].forEach((c,i)=>{x.fillStyle=c;x.beginPath();const b=y0+h*(1+i);x.moveTo(W,b);x.lineTo(X(door+.7),b);x.lineTo(X(z0+.5),b-h*1.6);x.lineTo(0,b-h*1.6);x.lineTo(0,b-h*.8);x.lineTo(X(z0+.6),b-h*.8);x.lineTo(X(door+.7),b+h*.8);x.lineTo(W,b+h*.8);x.fill()});y.fillStyle=A;y.fillRect(TX(-.3),0,TX(.3)-TX(-.3),W);y.fillStyle=A2;for(const s2 of[-.3,.3])y.fillRect(TX(s2)-5,0,10,W)}
  if(st==='tech'){let q=7;const R=()=>(q=q*16807%2147483647)/2147483647;const net=(c,w,h,n,L)=>{c.lineWidth=3;for(let i=0;i<n;i++){let a=R()*w,b=R()*h;c.strokeStyle=i%4?A:A2;c.globalAlpha=.35+R()*.6;c.beginPath();c.moveTo(a,b);for(let k=0;k<4;k++){const d=R()<.5;const l=(R()-.5)*L;if(d)a+=l;else{b+=l*.35;a+=l*.35}c.lineTo(a,b)}c.stroke();c.fillStyle=c.strokeStyle;c.beginPath();c.arc(a,b,5,0,7);c.fill()}c.globalAlpha=1};net(x,W*.62,H,46,240);const g=y;net(g,TW,W*.55,30,200);x.fillStyle=A;x.beginPath();x.moveTo(0,Y(belt+.05));x.lineTo(X(z0+1.1),Y(belt-.06));x.lineTo(X(z0+1.5),Y(.3));x.lineTo(X(z0+1.42),Y(.3));x.lineTo(X(z0+1.03),Y(belt-.1));x.lineTo(0,Y(belt+.01));x.fill()}
  if(st==='plain'){x.fillStyle=A;x.fillRect(X(z0+.5),Y(.215),X(z1-.5)-X(z0+.5),5)}
  if(st!=='endurance'&&st!=='plain')roundel(door,M.spec.ht?1.36:(belt+.4)/2,40);
  if(st!=='plain'){const zm=(z0+z1)/2;text('雲嶺疾走',zm-.62,belt-.14,27,st==='split'?'#fff':A2);text('TOUGE RACING',zm,.29,19,'#fff')}
  const tx=cv=>{const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};return{side:tx(cs),top:tx(ct),z:new T.Vector2(z0,z1),ht:HT}}
/* 泥巴：uDirt 0~1，越下面越髒，顏色跟著路面 */
const DIRTC={value:new T.Color(0x6a5238)};
function liveryMat(base,L,node,D,ub){const m=base.clone();const T0=ub?{s:1,p:new T.Vector3()}:node.userData.T0??={s:node.scale.x,p:node.position.clone()},sc=T0.s,tr=T0.p;D??={value:0};
  const F=sh=>{Object.assign(sh.uniforms,{uSide:{value:L.side},uTop:{value:L.top},uS:{value:sc},uT:{value:tr},uZ:{value:L.z},uDirt:D,uCab:D.cab??={value:-99},uDC:DIRTC,uHT:{value:L.ht}});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uS;uniform vec3 uT;varying vec3 vCP;varying vec3 vCN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCP=position*uS+uT;vCN=normal;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nfloat hs3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs3(i),hs3(i+vec3(1,0,0)),f.x),mix(hs3(i+vec3(0,1,0)),hs3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs3(i+vec3(0,0,1)),hs3(i+vec3(1,0,1)),f.x),mix(hs3(i+vec3(0,1,1)),hs3(i+vec3(1,1,1)),f.x),f.y),f.z);}\nuniform float uDirt,uCab,uHT;uniform vec3 uDC;uniform sampler2D uSide;uniform sampler2D uTop;uniform vec2 uZ;varying vec3 vCP;varying vec3 vCN;').replace('#include <color_fragment>',`#include <color_fragment>
{/* 駕駛艙視角：座艙範圍內的車身蓋板不畫，免得擋住內裝 */BACKif(PAINT&&uCab>-50.&&vCP.z<uCab&&abs(vCP.x)<.835)discard;vec3 n=normalize(vCN);float zs=(vCP.z-uZ.x)/(uZ.y-uZ.x);float ws=smoothstep(.3,.65,abs(n.x)),wt=smoothstep(.35,.75,n.y);
vec4 a=texture2D(uSide,vec2(vCP.x<0.?zs:1.-zs,clamp(vCP.y/uHT,0.,1.)));vec4 b=texture2D(uTop,vec2(vCP.x*.5+.5,zs));
float sw=ws/(ws+wt+1e-4);vec4 L=mix(b,a,sw);if(PAINT)diffuseColor.rgb=mix(diffuseColor.rgb,L.rgb,L.a*max(ws,wt));
if(PAINT&&uDirt>0.){float nz=vn(vCP*vec3(5.,8.,5.))*.6+vn(vCP*vec3(21.,29.,21.))*.4;float h=(1.-smoothstep(.2+.42*uDirt,.5+.5*uDirt,vCP.y+(nz-.5)*.3))*min(1.,uDirt*1.5);diffuseColor.rgb=mix(diffuseColor.rgb,uDC*(.75+.5*nz),clamp(h*(.6+.45*nz),0.,.88));}}`.replace('BACK',ub?'if(vPn>.5&&!gl_FrontFacing)discard;':'').replaceAll('PAINT',ub?'vPn>.5':'true'))};
  if(ub){m.color.set(0xffffff);return UB.wire(m,ub.pal,ub.em,'livery',F)}m.onBeforeCompile=F;m.customProgramCacheKey=()=>'livery';return m}
/* 煞車碟盤：打孔、劃線，重煞時燒紅；胎壁：品牌字、尺寸標示（虛構品牌） */
const ringGeo=(a,b,n=64)=>{const g=new T.RingGeometry(a,b,n,1),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);u.setXY(i,.5+x/(2*b),.5+y/(2*b))}return g.rotateY(Math.PI/2)};
const wheelTex=(n,fn)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.translate(n/2,n/2);fn(x,n/2);const t=new T.CanvasTexture(c);t.anisotropy=8;return t};
const DISCG=ringGeo(.1,.196),DISCM=(()=>{const paint=(em)=>wheelTex(256,(x,R)=>{x.fillStyle=em?'#ff5a1c':'#8d9196';x.beginPath();x.arc(0,0,R,0,7);x.fill();if(!em)for(let r=R*.52;r<R;r+=1.6){x.strokeStyle=r%5<2?'#a4a8ad':'#777b80';x.lineWidth=.8;x.beginPath();x.arc(0,0,r,0,7);x.stroke()}x.fillStyle=em?'#a02808':'#2a2c2f';for(let i=0;i<24;i++)for(let k=0;k<3;k++){const a=i/24*6.283+k*.11,r=R*(.62+k*.14);x.beginPath();x.arc(Math.cos(a)*r,Math.sin(a)*r,R*.022,0,7);x.fill()}}),a=paint(0),e=paint(1);a.colorSpace=e.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:a,emissiveMap:e,emissive:0xffffff,emissiveIntensity:0,metalness:.85,roughness:.32})})();
const SIDEG=ringGeo(.262,.312,72),SIDEM=(()=>{const t=wheelTex(512,(x,R)=>{const arc=(s,a0,r,sz,col)=>{x.font='900 '+sz+'px system-ui,sans-serif';x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';const st=sz*.68/r;[...s].forEach((ch,i)=>{const a=a0+(i-(s.length-1)/2)*st;x.save();x.rotate(a);x.translate(0,-r);x.fillText(ch,0,0);x.restore()})};const r=R*.922;for(const a of[0,Math.PI]){arc('YUNLING',a,r,33,'#e8e6e0');arc('245/40ZR18',a+Math.PI/2,r,15,'#7c7f84')}x.strokeStyle='#e8c23a';x.lineWidth=3;x.beginPath();x.arc(0,0,R*.862,0,7);x.stroke()});t.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:t,transparent:true,roughness:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})})();
/* 夜間與雨天的車燈光暈，以及投在路面的燈光 */
function carGlow(c,[z0,z1]){if(c.ghost)return;if(!c.glow){const mk=(col,o)=>new T.SpriteMaterial({map:dotT2(),color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,opacity:o}),hm=mk(0xfff0d0,.8),tm=mk(0xff2a14,.4),all=[];for(const m of[-1,1]){const h=new T.Sprite(hm),t=new T.Sprite(tm);h.scale.setScalar(1.15);t.scale.setScalar(.62);h.userData.m=t.userData.m=m;h.userData.h=1;all.push(h,t)}
    const pool=new T.Mesh(new T.PlaneGeometry(5.4,15).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:dotT2(),color:0xffe8c0,transparent:true,opacity:.24,blending:T.AdditiveBlending,depthWrite:false}));all.push(pool);for(const o of all){o.userData.live=1;o.visible=false;c.g.add(o)}c.glow={all,hm,tm,pool}}
  for(const o of c.glow.all)if(o.isSprite)o.position.set(o.userData.m*.62,o.userData.h?.6:.74,o.userData.h?z1+.12:z0-.12);c.glow.pool.position.set(0,.07,z1+8.2)}
let _d2;const dotT2=()=>_d2||(_d2=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.18,'#ffffffb0');g.addColorStop(.5,'#ffffff30');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})());
/* 高速輪框模糊圓盤 */
const BLUR=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),g=x.createRadialGradient(64,64,6,64,64,62);
  g.addColorStop(0,'#3a1010');g.addColorStop(.12,'#b8bcc2');g.addColorStop(.3,'#8f949b');g.addColorStop(.75,'#a7acb3');g.addColorStop(.86,'#d6d9de');g.addColorStop(.93,'#6a6e74');g.addColorStop(1,'#6a6e7400');
  x.fillStyle=g;x.beginPath();x.arc(64,64,63,0,7);x.fill();for(let r=20;r<56;r+=5){x.strokeStyle='rgba(40,42,46,.18)';x.lineWidth=2;x.beginPath();x.arc(64,64,r,0,7);x.stroke()}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:t,transparent:true,metalness:.6,roughness:.35,depthWrite:false})})();
const BLURK={};
function setKind(c,k){if(!CARTYPES[k])k='fr';c.kind=k;if(MODELS[k])return useModel(c);if(LOADING[k]||!window.GLTFLoader)return;LOADING[k]=1;
  new GLTFLoader().load('models/car_'+k+'.glb',f=>{const by=n=>f.scene.getObjectByName(n),M={car:by('Car'),carL:by('CarLOD'),wheel:by('Wheel'),wheelL:by('WheelLOD'),wheelR:by('WheelR'),wheelRL:by('WheelRLOD'),sp:by('Spokes'),spR:by('SpokesR'),cal:by('Caliper'),calR:by('CaliperR')};
    if(!M.car||!M.wheel)return;M.wheelR??=M.wheel;M.wheelRL??=M.wheelL;M.spR??=M.sp;M.calR??=M.cal;try{M.spec=JSON.parse(M.car.userData.spec)}catch{M.spec={wh:[1.3,.335,-1.22,.335,.79]}}
    M.car.traverse(o=>{if(!o.isMesh)return;const m=o.material,n=m.name;if(n==='TailLamp')M.tail=m;if(n==='Glass'){m.roughness=.04;m.metalness=.45;m.envMapIntensity=1.6;m.transparent=true;m.opacity=.62}if(n==='HeadLamp')m.emissiveIntensity=1.1;if(n==='Chrome'||n==='Rim')m.envMapIntensity=1.3});
    if(!M.tail)M.tail=new T.MeshStandardMaterial({color:0x5a0c08,emissive:0xff2410});MODELS[k]=M;for(const c of CARS)if(c.kind===k)useModel(c)},undefined,()=>{})}
/* 換塗裝：車色、配色、樣式、車號 */
function setLook(c,lk){c.paint=parseInt(lk.pc.slice(1),16);c.trim=parseInt(lk.tc.slice(1),16);c.liv={...c.liv,st:lk.st,n:lk.n};if(MODELS[c.kind])useModel(c)}
/* 合併後的零件，同車種共用一份：車身近／遠、玻璃、輪胎、輪框、影子用的簡化模型 */
function uberOf(M){if(M.u)return M.u;const ID={Paint:1,TailLamp:2,Accent:3},f=o=>UB.meshes(o).map(m=>[m,m.material,ID[m.material.name]||0]),op=l=>l.filter(x=>x[1].name!=='Glass'),gl=l=>l.filter(x=>x[1].name==='Glass');
  const FR=/^(Paint|HeadLamp|Accent)$/,n=f(M.car),l=f(M.carL),w=o=>o?UB.merge(o,f(o)):null,u={pf:UB.merge(M.car,n.filter(x=>FR.test(x[1].name))),pc:n.some(x=>x[1].name==='Carbon')?UB.merge(M.car,n.filter(x=>x[1].name==='Carbon')):null,pr:UB.merge(M.car,op(n).filter(x=>!FR.test(x[1].name)&&x[1].name!=='Carbon')),near:UB.merge(M.car,op(n)),far:UB.merge(M.carL,l),glass:null,glassM:n.find(x=>x[1].name==='Glass')?.[1]};
  if(u.glassM)u.glass=UB.merge(M.car,gl(n));for(const k of['wheel','wheelR','wheelL','wheelRL','sp','spR','cal','calR'])u[k]=w(M[k]);
  /* 影子：遠景車身＋四個簡化輪子 */const[zF,rF,zR,rR,TR]=M.spec.wh,G=new T.Group(),add=(o,x,y,z,r)=>{const q=o.clone();const h=new T.Group();h.position.set(x,y,z);h.rotation.y=r;h.add(q);G.add(h)};for(const m of[-1,1]){add(M.wheelL,m*TR,rF,zF,m<0?Math.PI:0);add(M.wheelRL,m*TR,rR,zR,m<0?Math.PI:0)}G.add(M.carL.clone());
  const pos=L=>{const q=UB.merge(G,L);for(const a of['normal','aC','aM','aE'])q.deleteAttribute(a);return q},A=f(G);u.sF=pos(A);u.sC=pos(A.filter(x=>!/^(Glass|Seat|Trim)$/.test(x[1].name)));return M.u=u}
const shpM=new T.MeshBasicMaterial({side:T.DoubleSide});
function useModel(c){if(c.ghost)return useModel0(c);const{g,paint,trim,L,wheels,old}=c,M=MODELS[c.kind];if(!M)return;const u=uberOf(M),mine=c===CARS[0];for(const o of old)g.remove(o);for(const o of c.mdl)o.parent?.remove(o);c.mdl=[];
  c.lvT?.forEach(t=>t.dispose());c.um?.forEach(m=>m.dispose());const Lv=livery(c,M);c.lvT=[Lv.side,Lv.top];const tl=L.m={color:M.tail.color,emissive:M.tail.emissive,emissiveIntensity:1};
  const pm=new T.MeshPhysicalMaterial({color:0xffffff,clearcoat:1,clearcoatRoughness:.04,side:T.DoubleSide}),ub={pal:[paint,tl.color,trim],em:{i:2,c:tl.emissive,v:()=>tl.emissiveIntensity}},bm=liveryMat(pm,Lv,null,c.dU??={value:0},ub);bm.name='Paint';c.um=[bm];
  c.fl?.forEach((f,i)=>{const e=(M.spec.exh||[])[0],m=i?1:-1;f.position.set(e?m*e[0]:m*.3,e?e[1]:.4,(M.spec.len||[-2.1])[0]-.04);});
  const body=new T.LOD(),hi=new T.Group(),nm=(q,m,n)=>{const o=UB.mesh(q,m);o.name=n;hi.add(o);return o};
  if(mine){nm(u.pf,bm,'Paint');if(u.pc)nm(u.pc,bm,'Carbon');nm(u.pr,bm,'Rest')}else nm(u.near,bm,'Body');if(u.glass)nm(u.glass,u.gm??=(()=>{const m=UB.plain(null,{transparent:true,opacity:.62},'g');return m})(),'Glass');
  body.addLevel(hi,0);const fo=UB.mesh(u.far,bm);fo.name=mine?'Rest':'Body';body.addLevel(fo,mine?60:16);g.add(body);c.mdl.push(body);
  c.shF=u.sF;c.shC=u.sC;c.shp??=(()=>{const o=new T.Mesh(u.sF,shpM);o.castShadow=true;o.visible=false;o.userData.live=1;g.add(o);return o})();
  const[zF,rF,zR,rR,TR]=M.spec.wh,W=UB.shared();
  for(const[p,s]of wheels){const f=p.position.z>0,left=p.position.x<0,r=f?rF:rR;p.position.set((left?-1:1)*TR,r,f?zF:zR);s.clear();s.userData={};const l=new T.LOD(),near=new T.Group(),k=f?'wheel':'wheelR',hw=M[k].userData?.wd||.112;near.add(new T.Mesh(u[k],W));
    if(M.sp){const sp=new T.Mesh(u[f?'sp':'spR'],W),bl=new T.Mesh((M.blG??={})[r]??=new T.CircleGeometry(.226*r/.335,32).rotateY(Math.PI/2),BLUR),dm=c.discM??=DISCM.clone(),dk=new T.Mesh(DISCG,dm),tx=new T.Mesh(SIDEG,SIDEM);bl.scale.setScalar(1.06);bl.position.x=hw*.985;bl.visible=false;dk.scale.setScalar(r/.335);dk.position.x=.045*hw/.112+.0145;tx.scale.set(1,r/.335,r/.335);tx.position.x=hw*1.103;
      bl.material=BLURK[c.kind]??=(()=>{const m=BLUR.clone();m.color.set(0xffffff);M.sp.traverse(o=>{if(o.material?.name==='RimDark')m.color.copy(o.material.color).lerp(new T.Color(0xffffff),.16)});return m})();near.add(sp,bl,dk,tx);s.userData={sp,bl,disc:dm};
      const cal=new T.Mesh(u[f?'cal':'calR'],W);if(left)cal.rotation.y=Math.PI;p.add(cal);c.mdl.push(cal);cal.userData.far=1}
    l.addLevel(near,0);l.addLevel(new T.Mesh(u[f?'wheelL':'wheelRL'],W),mine?40:10);if(left)l.rotation.y=Math.PI;s.add(l)}
  carGlow(c,M.spec.len||[-2.1,2.1]);if(typeof drvAdd==='function')drvAdd(c)}
/* 影子對手（半透明）不合併，用原本的零件 */
function useModel0(c){const{g,paint,trim,L,wheels,old}=c,M=MODELS[c.kind];if(!M)return;c.lvT?.forEach(t=>t.dispose());for(const o of old)g.remove(o);for(const o of c.mdl)o.parent?.remove(o);c.mdl=[];
  const ac2=new T.MeshStandardMaterial({color:trim,emissive:trim,emissiveIntensity:1.5,roughness:.3});ac2.name='Accent';
  const pm=new T.MeshPhysicalMaterial({color:paint,roughness:.3,metalness:.25,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.05}),tl=M.tail.clone();L.m=tl;
  const Lv=livery(c,M);c.lvT=[Lv.side,Lv.top];const pmN=liveryMat(pm,Lv,M.car,c.dU??={value:0}),pmF=liveryMat(pm,Lv,M.carL,c.dU);
  const dress=(o,p2=pm)=>{o.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.material=m.material.name==='Paint'?p2:m.material.name==='TailLamp'?tl:m.material.name==='Accent'?ac2:m.material});return o};
  /* 發光飾線跟著使用者的配色；沒有排氣管的車，火焰改從尾部中央噴出 */
  c.fl?.forEach((f,i)=>{const e=(M.spec.exh||[])[0],m=i?1:-1;f.position.set(e?m*e[0]:m*.3,e?e[1]:.4,(M.spec.len||[-2.1])[0]-.04);});
  const lod=(a,b,d,pa,pb)=>{const l=new T.LOD(),f=dress(b.clone(),pb);f.traverse(m=>{if(m.isMesh)m.castShadow=false});l.addLevel(dress(a.clone(),pa),0);l.addLevel(f,d);return l};
  const body=lod(M.car,M.carL,c===CARS[0]?60:16,pmN,pmF);g.add(body);c.mdl.push(body);
  /* 車輪位置照車種：軸距、輪距、輪徑 */
  const[zF,rF,zR,rR,TR]=M.spec.wh;
  for(const[p,s]of wheels){const f=p.position.z>0,left=p.position.x<0,r=f?rF:rR;p.position.set((left?-1:1)*TR,r,f?zF:zR);s.clear();s.userData={};
    if(M.sp){const near=new T.Group(),tyre=M[f?'wheel':'wheelR'].clone(),sp=M[f?'sp':'spR'].clone(),bl=new T.Mesh(new T.CircleGeometry(.226*r/.335,32).rotateY(Math.PI/2),BLUR);const hw=M[f?'wheel':'wheelR'].userData?.wd||.112;bl.scale.setScalar(1.06);bl.position.x=hw*.985;bl.visible=false;const dm=c.discM??=DISCM.clone(),dk=new T.Mesh(DISCG,dm),tx=new T.Mesh(SIDEG,SIDEM);dk.scale.setScalar(r/.335);dk.position.x=.045*hw/.112+.0145;tx.scale.set(1,r/.335,r/.335);tx.position.x=hw*1.103;bl.material=BLURK[c.kind]??=(()=>{const m=BLUR.clone();m.color.set(0xffffff);M.sp.traverse(o=>{if(o.material?.name==='RimDark')m.color.copy(o.material.color).lerp(new T.Color(0xffffff),.16)});return m})();near.add(tyre,sp,bl,dk,tx);
      const l=new T.LOD();l.addLevel(near,0);l.addLevel(M[f?'wheelL':'wheelRL'].clone(),c===CARS[0]?40:10);if(left)l.rotation.y=Math.PI;s.add(l);s.userData={sp,bl,disc:dm};
      const cal=M[f?'cal':'calR'].clone();if(left)cal.rotation.y=Math.PI;p.add(cal);c.mdl.push(cal);cal.userData.far=1}
    else{const w=f?lod(M.wheel,M.wheelL,c===CARS[0]?40:10):lod(M.wheelR,M.wheelRL,c===CARS[0]?40:10);if(left)w.rotation.y=Math.PI;s.add(w)}}
  carGlow(c,M.spec.len||[-2.1,2.1]);
  if(typeof drvAdd==='function'){c.drv=null;drvAdd(c)}
  if(c.ghost)g.traverse(o=>{if(o.material&&!o.userData.live){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.3;o.material.depthWrite=false;o.castShadow=false}})}
const drawMe=buildCar(0xa00c06,0xf2b632,'fr',{st:'swoosh',n:7}),drawFoe=FOES.slice().map((f,i)=>buildCar(f[1],f[2],f[6],{st:['swoosh','endurance','stripes','split','checker'][i],n:[11,3,66,22,9][i]})),drawGhost=buildCar(0xbff2ff,0xffffff,'fr');CARS.at(-1).ghost=1;drawMe.p=drawMe(newCar(),0).position;
{const g=drawGhost(newCar(),0);g.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.3;o.material.depthWrite=false;o.castShadow=false}})}
/* 輪胎煙與胎痕 */
const puffC=document.createElement('canvas');puffC.width=puffC.height=128;{const x=puffC.getContext('2d');for(let i=0;i<26;i++){const a=hsh(i,1)*6.283,r=hsh(i,2)*30,q=16+hsh(i,3)*18,X=64+Math.cos(a)*r,Y=64+Math.sin(a)*r,g=x.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,'#f4f2ee30');g.addColorStop(1,'#f4f2ee00');x.fillStyle=g;x.fillRect(0,0,128,128)}}
const dotC=document.createElement('canvas');dotC.width=dotC.height=32;{const x=dotC.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#ffffffb0');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,32,32)}const dotT=new T.CanvasTexture(dotC);
const PN=130,puffT=new T.CanvasTexture(puffC),puffs=Array.from({length:PN},()=>{const m=new T.Sprite(new T.SpriteMaterial({map:puffT,transparent:true,depthWrite:false}));m.visible=false;scene.add(m);return{m,t:0,v:[0,.7,0],g:3.4}});let pi=0,pt=0;
const MK=1100,mkP=new Float32Array(MK*36),mkG=new T.BufferGeometry();mkG.setAttribute('position',new T.BufferAttribute(mkP,3));const mk=new T.Mesh(mkG,new T.MeshBasicMaterial({color:0x0e1011,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide}));mk.frustumCulled=false;scene.add(mk);let mi=0,prev=null;
function spark(side){if(typeof FX!=='undefined')FX.spark(side);const r=at(me.s);for(let i=0;i<12;i++){const p=puffs[pi++%PN];p.t=.55+Math.random()*.3;p.g=0;p.m.material.map=dotT;p.m.material.color.set(i%2?0xffd27a:0xff8a3c);p.m.position.set(...pos(me.s+Math.random()*2-1,me.w+side*.95,.5));const a=Math.random()*6.3,q=me.v*.75;p.v=[-Math.sin(r.a)*q+Math.cos(a)*4,1+Math.random()*4,Math.cos(r.a)*q+Math.sin(a)*4]}}
/* 速度線：固定在鏡頭前方的短線，越快越明顯 */
const SN=70,sP=new Float32Array(SN*6),sD=Array.from({length:SN},()=>[Math.random()*6.3,3.2+Math.random()*7,-Math.random()*70]),sG=new T.BufferGeometry();sG.setAttribute('position',new T.BufferAttribute(sP,3));
const sL=new T.LineSegments(sG,new T.LineBasicMaterial({color:0xfff6ea,transparent:true,opacity:0,fog:false,depthWrite:false}));sL.frustumCulled=false;cam.add(sL);scene.add(cam);
function streaks(dt){const k=clamp((me.v-38)/34,0,1)+(me.on?.5:0);sL.material.opacity=still||state!=='race'?0:Math.min(.75,k*.6);if(!k)return;sD.forEach((d,i)=>{d[2]+=me.v*1.5*dt;if(d[2]>-2){d[2]=-70;d[0]=Math.random()*6.3}const x=Math.cos(d[0])*d[1],y=Math.sin(d[0])*d[1]*.7+1,l=2+me.v*.07;sP.set([x,y,d[2],x,y,d[2]-l],i*6)});sG.attributes.position.needsUpdate=true}
/* 煙的顏色跟著環境光：白天灰白、黃昏帶天色、夜間變暗，不會自己發亮 */const smC=new T.Color(),smF=new T.Color();function smokeC(){const g=COURSES[CK]?.gravel;smC.set(g?(COURSES[CK].road||0xb08a5c):0xffffff);if(!g)smC.lerp(smF.copy(scene.fog.color),.45);return smC.multiplyScalar(mix(.62,.13,typeof NLIT==='number'?clamp(NLIT,0,1):0))}
const puffAt=(g,z=-1.5)=>{for(const m of[-1,1]){const p=puffs[pi++%PN];p.t=1;p.v=[0,.7,0];p.g=3.4;p.m.material.map=puffT;p.m.material.rotation=Math.random()*6;p.m.material.color.copy(smokeC());p.m.position.copy(g.localToWorld(new T.Vector3(m*.74,.25,z)))}};
/* 對手的胎痕 */
function markFoe(o,g){if(Math.abs(o.slip||0)<.17||o.v<9){o._mk=null;return}const now=[];for(const m of[-1,1])for(const q of[.64,.84])now.push(g.localToWorld(new T.Vector3(m*q,.044,-1.2)));if(o._mk&&o._mk[0].distanceToSquared(now[0])<30){for(const j of[0,2]){[o._mk[j],o._mk[j+1],now[j],o._mk[j+1],now[j+1],now[j]].forEach((v,i)=>v.toArray(mkP,mi*18+i*3));mi=(mi+1)%(MK*2)}mkG.attributes.position.needsUpdate=true}o._mk=now}
let wsT=0;function spray(g,v){if(ENV.wet<.35||v<16)return;for(const m of[-1,1]){const p=puffs[pi++%PN];p.t=.42;p.v=[0,1.5,0];p.g=2.6;p.m.material.map=puffT;p.m.material.color.set(0xc8d2da);p.m.position.copy(g.localToWorld(new T.Vector3(m*.74,.55,-2.3)))}}
let gdT=0;function effects(g,dt){if((wsT+=dt)>.055){wsT=0;spray(g,me.v)} const on=me.sim?(me.spin||0)>2.2||me.lockR||Math.abs(me.slip)>.14&&me.v>5&&me.sim.sr>.14:Math.abs(me.slip)>.14&&me.v>8;if(COURSES[CK]?.gravel&&me.v>12&&!on&&(gdT+=dt)>.09){gdT=0;puffAt(g)}
  if(on){const now=[];for(const m of[-1,1])for(const o of[.64,.84])now.push(g.localToWorld(new T.Vector3(m*o,.045,-1.2)));
    if(prev)for(const j of[0,2]){[prev[j],prev[j+1],now[j],prev[j+1],now[j+1],now[j]].forEach((v,i)=>v.toArray(mkP,mi*18+i*3));mi=(mi+1)%(MK*2)}
    if(prev)mkG.attributes.position.needsUpdate=true;prev=now;
    if((pt+=dt)>.03){pt=0;puffAt(g)}}else prev=null;
  for(const p of puffs){p.t-=dt*1.2;p.m.matrixWorldAutoUpdate=p.m.visible=p.t>0;if(p.t>0){p.m.position.x+=p.v[0]*dt;p.m.position.y+=p.v[1]*dt;p.m.position.z+=p.v[2]*dt;p.m.scale.setScalar(p.g?1.05+(1-p.t)*p.g*1.15:.16);p.m.material.opacity=p.t*(p.g?.38:.6)}} }
/* 影子：每台車用一個簡化模型投影子就好；後照鏡沿用主畫面剛算好的影子，不必重算 */
{const S=gl.shadowMap,R0=S.render;S.render=function(L,s,c){if(!L.length)return;if(typeof mCam!=='undefined'&&c===mCam&&sun.shadow.map)return;const on=[];for(const q of CARS)if(q.shp&&!q.ghost&&q.g.visible){q.shp.geometry=q===CARS[0]&&typeof CBN!=='undefined'&&CBN.on?q.shC:q.shF;q.shp.visible=true;on.push(q.shp)}
  try{R0.call(this,L,s,c)}finally{for(const o of on)o.visible=false}}}
