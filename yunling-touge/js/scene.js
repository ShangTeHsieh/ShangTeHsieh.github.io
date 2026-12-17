/* ── 4. 3D 場景 ── */
if(!T){$('go').firstChild.textContent='載入失敗，請重新整理';throw Error('three')}
let gl;try{gl=new T.WebGLRenderer({canvas:$('view'),antialias:true})}catch(e){$('go').firstChild.textContent='瀏覽器不支援 3D';throw e}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.25,1200),MIST=0xf6c3a4;
scene.fog=new T.Fog(MIST,70,430);
const hemi=new T.HemisphereLight(0xffe6d2,0x3c6a5e,2.1),wGroup=new T.Group();scene.add(hemi,wGroup);
const sun=new T.DirectionalLight(0xffc79a,2.7);sun.position.set(-.75,.5,.8);scene.add(sun);
const sky=new T.Mesh(new T.SphereGeometry(900,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`void main(){gl_FragColor=vec4(1.);}`}));sky.renderOrder=-1;sky.frustumCulled=false;scene.add(sky);

const col=new T.Color();
const label=(t,bg)=>{const c=document.createElement('canvas');c.width=1024;c.height=128;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,1024,128);x.fillStyle='#fff3e6';x.font='900 84px "Noto Sans TC","Microsoft JhengHei",sans-serif';x.textAlign='center';x.fillText(t,512,94);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return m};
/* 原創車型：側面輪廓擠出成形，車頭朝 +Z */
function buildCar(paint,trim){ const g=new T.Group(),phong=c=>new T.MeshPhongMaterial({color:c,shininess:70,specular:0x886655,flatShading:false}),body=phong(paint),dark=phong(0x1b2324),tr=phong(trim);
  const side=(pts,w,m,bev=.05)=>{const sh=new T.Shape();pts.forEach((p,i)=>p.length===3?sh.absarc(p[0],p[1],p[2],Math.PI,0,true):i?sh.lineTo(...p):sh.moveTo(...p));const e=new T.ExtrudeGeometry(sh,{depth:w-bev*2,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:10});e.rotateY(-Math.PI/2);e.translate(w/2-bev,0,0);const o=new T.Mesh(e,m);g.add(o);return o};
  const box=(x,y,z,w,h,l,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,l),m);o.position.set(x,y,z);g.add(o);return o};
  side([[-1.92,.3],[-1.6,.3],[-1.2,.34,.39],[.9,.3],[1.26,.34,.39],[1.95,.28],[2,.5],[1.9,.66],[.82,.84],[-.95,.9],[-1.9,.88],[-1.98,.6]],1.66,body);
  side([[.86,.84],[.2,1.26],[-.85,1.28],[-1.62,.88]],1.4,phong(0x24464c),.06);
  side([[.22,1.25],[.14,1.31],[-.8,1.33],[-.92,1.26]],1.36,body,.04);
  for(const m of[-1,1]){const p=box(m*.7,1.05,-.38,.05,.46,.09,body);p.rotation.x=.12;box(m*.9,.93,.55,.16,.12,.1,body);box(m*.845,.42,.03,.03,.09,1.55,tr);
    box(m*.56,.6,1.985,.4,.12,.06,new T.MeshBasicMaterial({color:0xfff6dc}));box(m*.52,.3,-1.99,.12,.09,.12,dark)}
  box(0,.36,2.0,1.5,.16,.08,dark);box(0,.74,-1.96,1.5,.06,.07,dark);box(0,.5,-2.0,.42,.14,.05,new T.MeshBasicMaterial({color:0xf4efe6}));
  for(const m of[-1,1])box(m*.6,.97,-1.72,.06,.24,.16,dark);box(0,1.1,-1.76,1.56,.05,.34,tr);
  box(-.22,.872,.0,.01,.01,.01,tr);
  const fg=new T.ConeGeometry(.11,1,8);fg.rotateX(-Math.PI/2);fg.translate(0,0,-.5);const fl=[-1,1].map(m=>{const o=new T.Mesh(fg,new T.MeshBasicMaterial({color:0x8fe6ff}));o.position.set(m*.52,.3,-2);o.visible=false;g.add(o);return o});
  const lamps=[-1,1].map(m=>box(m*.55,.66,-1.985,.46,.13,.06,new T.MeshBasicMaterial({color:0xa82015})));
  const tg=new T.CylinderGeometry(.33,.33,.24,18);tg.rotateZ(Math.PI/2);const wheels=[];
  for(const z of[1.26,-1.2])for(const m of[-1,1]){const piv=new T.Group(),spin=new T.Group();piv.position.set(m*.74,.33,z);spin.add(new T.Mesh(tg,new T.MeshLambertMaterial({color:0x15191a})));
    for(let i=0;i<5;i++){const sp=new T.Mesh(new T.BoxGeometry(.26,.45,.07),tr);sp.rotation.x=i*Math.PI/5;spin.add(sp)}piv.add(spin);g.add(piv);wheels.push([piv,spin,z>0])}
  const sc=document.createElement('canvas');sc.width=sc.height=64;const x=sc.getContext('2d'),gr=x.createRadialGradient(32,32,4,32,32,32);gr.addColorStop(0,'#000000c8');gr.addColorStop(.6,'#00000080');gr.addColorStop(1,'#00000000');x.fillStyle=gr;x.fillRect(0,0,64,64);
  const sh=new T.Mesh(new T.PlaneGeometry(2.7,5.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.035;g.add(sh);scene.add(g);
  return(c,dt)=>{const r=at(c.s),burn=c.on||c.pop>0;fl.forEach(f=>{f.visible=burn;f.scale.set(1,1,c.on?1+Math.random()*.6:.45)});g.position.set(...pos(c.s,c.w));g.rotation.set(Math.atan(r.g)*Math.cos(c.h),-(r.a+c.h),0,'YXZ');
    for(const[p,s,f]of wheels){if(f)p.rotation.y=-(c.st||0)*.4+clamp(c.slip||0,-.5,.5)*.7;if(f||!c.hb)s.rotation.x+=c.v*dt/.33}
    for(const l of lamps)l.material.color.set(c.brk?0xff3a20:0xa82015);return g}}
const drawMe=buildCar(0xe8402a,0xf4efe6),drawFoe=FOES.map(f=>buildCar(f[1],f[2])),drawGhost=buildCar(0xbff2ff,0xffffff);
{const g=drawGhost(newCar(),0);g.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.32;o.material.depthWrite=false}})}
/* 輪胎煙與胎痕 */
const puffC=document.createElement('canvas');puffC.width=puffC.height=64;{const x=puffC.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff8f0cc');g.addColorStop(1,'#fff8f000');x.fillStyle=g;x.fillRect(0,0,64,64)}
const PN=90,puffT=new T.CanvasTexture(puffC),puffs=Array.from({length:PN},()=>{const m=new T.Sprite(new T.SpriteMaterial({map:puffT,transparent:true,depthWrite:false}));m.visible=false;scene.add(m);return{m,t:0,v:[0,.7,0],g:3.4}});let pi=0,pt=0;
const MK=400,mkP=new Float32Array(MK*36),mkG=new T.BufferGeometry();mkG.setAttribute('position',new T.BufferAttribute(mkP,3));const mk=new T.Mesh(mkG,new T.MeshBasicMaterial({color:0x14201f,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide}));mk.frustumCulled=false;scene.add(mk);let mi=0,prev=null;
function spark(side){const r=at(me.s);for(let i=0;i<12;i++){const p=puffs[pi++%PN];p.t=.55+Math.random()*.3;p.g=0;p.m.material.color.set(i%2?0xffd27a:0xff8a3c);p.m.position.set(...pos(me.s+Math.random()*2-1,me.w+side*.95,.5));const a=Math.random()*6.3,q=me.v*.75;p.v=[-Math.sin(r.a)*q+Math.cos(a)*4,1+Math.random()*4,Math.cos(r.a)*q+Math.sin(a)*4]}}
/* 速度線：固定在鏡頭前方的短線，越快越明顯 */
const SN=70,sP=new Float32Array(SN*6),sD=Array.from({length:SN},()=>[Math.random()*6.3,3.2+Math.random()*7,-Math.random()*70]),sG=new T.BufferGeometry();sG.setAttribute('position',new T.BufferAttribute(sP,3));
const sL=new T.LineSegments(sG,new T.LineBasicMaterial({color:0xfff6ea,transparent:true,opacity:0,fog:false,depthWrite:false}));sL.frustumCulled=false;cam.add(sL);scene.add(cam);
function streaks(dt){const k=clamp((me.v-38)/34,0,1)+(me.on?.5:0);sL.material.opacity=still||state!=='race'?0:k*.42;if(!k)return;sD.forEach((d,i)=>{d[2]+=me.v*1.5*dt;if(d[2]>-2){d[2]=-70;d[0]=Math.random()*6.3}const x=Math.cos(d[0])*d[1],y=Math.sin(d[0])*d[1]*.7+1,l=2+me.v*.07;sP.set([x,y,d[2],x,y,d[2]-l],i*6)});sG.attributes.position.needsUpdate=true}
const puffAt=(g,z=-1.5)=>{for(const m of[-1,1]){const p=puffs[pi++%PN];p.t=1;p.v=[0,.7,0];p.g=3.4;p.m.material.color.set(0xffffff);p.m.position.copy(g.localToWorld(new T.Vector3(m*.74,.25,z)))}};
function effects(g,dt){ const on=Math.abs(me.slip)>.14&&me.v>8;
  if(on){const now=[];for(const m of[-1,1])for(const o of[.64,.84])now.push(g.localToWorld(new T.Vector3(m*o,.045,-1.2)));
    if(prev)for(const j of[0,2]){[prev[j],prev[j+1],now[j],prev[j+1],now[j+1],now[j]].forEach((v,i)=>v.toArray(mkP,mi*18+i*3));mi=(mi+1)%(MK*2)}
    if(prev)mkG.attributes.position.needsUpdate=true;prev=now;
    if((pt+=dt)>.03){pt=0;puffAt(g)}}else prev=null;
  for(const p of puffs){p.t-=dt*1.2;p.m.visible=p.t>0;if(p.t>0){p.m.position.x+=p.v[0]*dt;p.m.position.y+=p.v[1]*dt;p.m.position.z+=p.v[2]*dt;p.m.scale.setScalar(p.g?.6+(1-p.t)*p.g:.16);p.m.material.opacity=p.t*.6}} }
