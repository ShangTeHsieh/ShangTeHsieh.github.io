/* ── 4c. 天氣、日夜、輪胎磨耗與進站、領航員 ──
   只改幾個全域倍率：WETG（抓地）、WS（建議車速），畫面則改天空、燈光、路面反光，不重建場景 */
const ENV={rain:0,wet:0,night:0,wx:0,dn:false,tyres:false,plan:[],life:9000,pit:null,pitT:0,done:false,base:null,last:[-1,-1,-1],baked:-1,note:0,noteT:0,mesh:null};
const V3=new T.Color(),V4=new T.Color(),hx=(c,o=new T.Color())=>o.setRGB((c>>16)/255,(c>>8&255)/255,(c&255)/255);
/* 雨絲：在鏡頭周圍循環落下 */
const RN=900,RB=[22,14,22],rP=new Float32Array(RN*3).map((_,i)=>Math.random()*RB[i%3]),rG=new T.BufferGeometry();rG.setAttribute('position',new T.BufferAttribute(new Float32Array(RN*6),3));
const rM=new T.LineSegments(rG,new T.LineBasicMaterial({color:0xc4d4de,transparent:true,opacity:.5,depthWrite:false,fog:false}));rM.frustumCulled=false;rM.visible=false;scene.add(rM);
const lastCam=new T.Vector3();
function envBegin(){const S=SCENES[scn],ok=opt.mode==='race'||opt.mode==='endu',E=ENV;E.wx=ok&&!S.snowy?opt.wx:0;E.dn=opt.mode==='endu'&&opt.dn;E.tyres=opt.mode==='endu'&&opt.wear;E.pitT=0;E.done=false;E.note=0;E.noteT=0;$('note').hidden=true;
  E.rain=E.wet=E.wx===1?1:0;E.night=0;E.base=S;E.last=[-1,-1,-1];E.baked=0;
  /* 天氣變化：開場隨機乾或濕，中途下雨、放晴 */
  const D=opt.mode==='endu'?opt.endT*60:PAR;E.plan=E.wx===2?[[D*(.12+Math.random()*.2),1],[D*(.5+Math.random()*.15),0],[D*(.78+Math.random()*.1),1]]:[];E.tgt=E.rain;
  E.life=Math.max(9000,opt.endT*60*45*.42,(LOOP||0)*1.5);const pf=COURSES[CK].feats.find(f=>f[0]==='pit');E.pit=E.tyres&&LOOP?[wr((pf?pf[1]:40)+44),50]:null;pitMesh();envGrip();envPaint(true);
  if(E.dn||E.wx)beam.visible=true}
function envGrip(){const g=1-.2*ENV.wet*(COURSES[CK].gravel?.6:1);WETG=g;WS=Math.sqrt(g)}
function envReset(){Object.assign(ENV,{rain:0,wet:0,night:0,wx:0,dn:false,tyres:false,pit:null,pitT:0});WETG=WS=1;rM.visible=false;$('note').hidden=true;pitMesh();if(ENV.base){ENV.last=[-1,-1,-1];const k=scn;envPaint(true);ENV.base=null;beam.visible=SCENES[k].st>0}}
/* 每格更新：時間推進天氣與日夜 */
function envTick(dt){const E=ENV;while(E.plan.length&&time>E.plan[0][0]){E.tgt=E.plan.shift()[1];say(E.tgt?'開始下雨，路面變滑':'雨停了，路面慢慢變乾',2)}
  if(E.wx===2){E.rain+=clamp((E.tgt??0)-E.rain,-dt*.09,dt*.09);E.wet=clamp(E.wet+(E.rain>.3?.05:-.022)*dt,0,1);envGrip()}
  if(E.dn){const u=clamp(time/(opt.endT*60),0,1),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};E.night=sm(.1,.34,u)*(1-sm(.68,.92,u))}
  if(E.tyres&&!auto){me.tw=clamp((me.tw||0)+me.v*dt/E.life*(1+3*Math.abs(me.slip))*(1-.35*E.wet),0,1);pitTick(dt)}
  if(E.tyres)for(const o of foes)o.tw=clamp((o.tw||0)+o.v*dt/E.life*(1+3*Math.abs(o.slip||0))*(1-.35*E.wet),0,1);
  if(opt.nav&&RALLY.includes(scn))navTick(dt)}
/* 進站：起終點直線右側的藍框，減速停進去換胎 */
const inPit=s=>{const p=ENV.pit;return p&&dS(wr(s)-p[0])>=0&&dS(wr(s)-p[0])<p[1]};
function pitTick(dt){const E=ENV;if(!E.pit)return;const z=inPit(me.s);if(E.pitT>0){E.pitT-=dt;me.v=0;me.w+=(4.4-me.w)*Math.min(1,dt*4);me.h=me.d=0;$('msg').textContent='換胎 '+Math.max(0,E.pitT).toFixed(1);$('msg').className='';msgT=.2;if(E.pitT<=0){me.tw=0;me.nos=1;E.done=true;say('新胎裝好，出發',1.4);beep(880,.4)}return}
  if(!z)E.done=false;else if(!E.done&&me.w>2.2&&me.v<9&&(me.tw||0)>.12){E.pitT=3.2;beep(520,.2)}}
function pitRival(o,goal,line){const p=ENV.pit,d=((p[0]+24-wr(o.s))%LOOP+LOOP)%LOOP;if(o.pitT>0||o.tw>.66+(o.skill||0)+((o.form|0)%10)*.012&&d<150&&opt.endT*60-time>60)return[Math.min(goal,Math.sqrt(2*11*Math.max(0,d-3))),4.4,d];return[goal,line,999]}
function pitMesh(){if(ENV.mesh){scene.remove(ENV.mesh);ENV.mesh.geometry.dispose();ENV.mesh=null}if(!ENV.pit)return;const[a,l]=ENV.pit,P=[],U=[],n=16;for(let i=0;i<n;i++)for(const[x,u]of[[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){P.push(...pos(a+(i+x)/n*l,2.75+u*3.2,.035));U.push(u,(i+x)/n)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));ENV.mesh=new T.Mesh(g,pitM());scene.add(ENV.mesh)}
let _pm;function pitM(){if(_pm)return _pm;const c=document.createElement('canvas');c.width=128;c.height=1024;const x=c.getContext('2d');x.fillStyle='#1c5fae';x.globalAlpha=.55;x.fillRect(0,0,128,1024);x.globalAlpha=1;x.strokeStyle='#f4f1ea';x.lineWidth=9;x.strokeRect(5,5,118,1014);x.fillStyle='#f4f1ea';x.font='900 74px system-ui,sans-serif';x.textAlign='center';for(const y of[230,560,890]){x.save();x.translate(64,y);x.fillText('PIT',0,0);x.restore()}const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return _pm=new T.MeshBasicMaterial({map:m,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3})}
/* 天空、霧、日光依雨量與夜色混合 */
const NP=()=>SCENES.night,DUSK={h:0xf4a468,m:0xb06c7c,z:0x3c4478,b:0xb08c8c,g:0xe07840,sun:0xff9a5c};
function envPaint(force){const E=ENV,S=E.base;if(!S)return;const N=E.night,Q=E.rain,W=E.wet,L=E.last;if(!force&&Math.abs(N-L[0])<.006&&Math.abs(Q-L[1])<.01&&Math.abs(W-L[2])<.01)return;E.last=[N,Q,W];
  const U=SK.uniforms,dk=4*N*(1-N),n=NP(),mixC=(k,grey)=>{hx(S[k],V3);if(DUSK[k]!=null)V3.lerp(hx(DUSK[k],V4),dk*.8);V3.lerp(hx(n[k],V4),N*N);if(Q){const l=V3.r*.3+V3.g*.55+V3.b*.15;V3.lerp(V4.setRGB(l*.86,l*.92,l),Q*.8).multiplyScalar(1-Q*grey)}return V3};
  for(const k of['h','m','z','g','b','c','low']){mixC(k,k==='h'?.3:k==='g'?.7:.24);U[k].value.set(V3.r,V3.g,V3.b)}
  S.r.forEach((c,i)=>{hx(c,V3).lerp(hx(n.r[i],V4),N);if(Q)V3.lerp(V4.setRGB(.5,.55,.6),Q*.35).multiplyScalar(1-Q*.2);U['r'+i].value.set(V3.r,V3.g,V3.b)});
  U.st.value=Math.max(S.st||0,N>.55?N*.85*(1-Q):0);U.cov.value=mix(S.cov||0,1.25,Q);U.city.value=Math.max(S.city||0,N*.5);
  mixC('b',.24);scene.fog.color.setRGB(V3.r,V3.g,V3.b,T.SRGBColorSpace);scene.fog.near=mix(S.fog?.[0]??60,24,Q);scene.fog.far=mix(S.fog?.[1]??620,330,Q);
  sun.color.set(S.sun[0]).lerp(V4.set(DUSK.sun),dk*.7).lerp(V4.set(n.sun[0]),N*N);sun.intensity=mix(S.sun[1],Math.min(S.sun[1],.9),N)*(1-Q*.68);
  hemi.color.set(S.hemi[0]).lerp(V4.set(n.hemi[0]),N);hemi.groundColor.set(S.hemi[1]).lerp(V4.set(n.hemi[1]),N);hemi.intensity=mix(S.hemi[2],Math.min(S.hemi[2],1.75),N)*(1-Q*.12);
  roadM.roughness=mix(.86,.27,W);roadM.envMapIntensity=mix(.35,.8,W);roadM.color.setScalar(mix(1,.68,W));beam.intensity=80*Math.max(S.st>0?1:0,N,Q*.35);
  const step=Math.round((N+Q)*7);if(force||step!==E.baked){E.baked=step;bakeSky()}}
/* 車燈強度：夜間與下雨時打開 */
const nightLit=()=>Math.max(SCENES[scn]?.st>0?1:0,ENV.night,ENV.rain*.7);
/* 天空裡會動的東西：熱氣球沿賽道分布、鳥群跟著飛過；夜間、城市與下雨時收起 */
const LIFE={ck:null,g:new T.Group(),bal:[],b:null,t:0,o:[0,0]};scene.add(LIFE.g);
{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(11*18),3));LIFE.b=new T.Mesh(g,new T.MeshBasicMaterial({color:0x20262a,side:T.DoubleSide}));LIFE.b.frustumCulled=false;scene.add(LIFE.b)}
function lifeInit(){LIFE.ck=scn+CK;for(const m of LIFE.bal){LIFE.g.remove(m);m.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}LIFE.bal=[];const c=COURSES[CK],S=SCENES[scn];LIFE.ok=!c.city&&!(S.st>0)&&!S.au;if(!LIFE.ok)return;
  const pr=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI;pr.push(new T.Vector2(Math.max(.02,Math.sin(a)*(i<6?3.1+i*.32:5.2)),-Math.cos(a)*6))}
  const C=[[0xe8402a,0xf6efe2],[0xf2b632,0x0f6b6b],[0x2f7fb8,0xf6efe2],[0x7a4a9c,0xf2b632]],L=LOOP||LEN,n=Math.min(8,Math.max(3,L/900|0));
  for(let i=0;i<n;i++){const g=new T.Group(),bg=new T.LatheGeometry(pr,24).toNonIndexed(),p=bg.attributes.position,K=[],[a,b]=C[i%4].map(x=>new T.Color(x));for(let v=0;v<p.count;v+=3){const x=p.getX(v)+p.getX(v+1)+p.getX(v+2),z=p.getZ(v)+p.getZ(v+1)+p.getZ(v+2),k=(Math.floor((Math.atan2(x,z)+Math.PI)/(Math.PI/6))%2?a:b);for(let q=0;q<3;q++)K.push(k.r,k.g,k.b)}bg.setAttribute('color',new T.Float32BufferAttribute(K,3));bg.computeVertexNormals();
    g.add(new T.Mesh(bg,new T.MeshLambertMaterial({vertexColors:true})));const k=new T.Mesh(new T.BoxGeometry(1.5,1.2,1.5),new T.MeshLambertMaterial({color:0x7a5230}));k.position.y=-9;g.add(k);for(const x of[-.65,.65])for(const z of[-.65,.65]){const r=new T.Mesh(new T.CylinderGeometry(.04,.04,3,4),k.material);r.position.set(x,-7.2,z);g.add(r)}
    const s=L*(i+.5)/n+hsh(i,7,1)*160,w=70+hsh(i,3,2)*80,P=pos(s,w,38+hsh(i,5,3)*34);g.position.set(...P);g.userData={x:P[0],y:P[1],z:P[2],q:i*1.7};LIFE.g.add(g);LIFE.bal.push(g)}}
function lifeFrame(dt){if(LIFE.ck!==scn+CK)lifeInit();const on=LIFE.ok&&ENV.rain<.3&&ENV.night<.35;LIFE.g.visible=on;LIFE.b.visible=on&&qual()>0;if(!on)return;const t=LIFE.t+=dt;for(const g of LIFE.bal){const u=g.userData;g.position.set(u.x+Math.sin(t*.05+u.q)*14,u.y+Math.sin(t*.23+u.q)*2.4,u.z+Math.cos(t*.04+u.q)*14);g.rotation.y=t*.04+u.q}
  if(!LIFE.b.visible)return;/* 鳥群：人字形，走完一段就從新位置再飛 */const T0=26,u=t%T0;if(u<LIFE.o[0]||!LIFE.p){const r=at((state==='watch'?W.tgt||me:me).s+150);LIFE.p=[r.x,r.y+30+Math.random()*18,r.z];LIFE.a=Math.random()*6.3}LIFE.o[0]=u;
  const a=LIFE.b.geometry.attributes.position.array,ca0=Math.cos(LIFE.a),sa=Math.sin(LIFE.a),D=(u-T0/2)*11;for(let i=0;i<11;i++){const k=(i+1>>1),m=i%2?1:-1,f=D-k*1.7,l=m*k*1.5,fl=Math.sin(t*7+i*.9)*.45,q=[[0,0,.35],[0,0,-.3],[1.05,fl,-.15],[0,0,.35],[0,0,-.3],[-1.05,fl,-.15]];q.forEach((v,j)=>{const x=l+v[0],z=f+v[2],o=i*18+j*3;a[o]=LIFE.p[0]+x*ca0+z*sa;a[o+1]=LIFE.p[1]+v[1]+Math.sin(t*.5+i)*.4;a[o+2]=LIFE.p[2]-x*sa+z*ca0})}LIFE.b.geometry.attributes.position.needsUpdate=true}
function envFrame(dt){lifeFrame(dt);roadU.wet.value=Math.max(ENV.wet,SCENES[scn].wet||0,(SCENES[scn].st>0?.35:0));roadU.fine.value=qual()>0?1:0;if(ENV.base)envPaint();rM.visible=ENV.rain>.04;if(rM.visible){const a=rG.attributes.position.array,c=[cam.position.x,cam.position.y,cam.position.z],k=dt>0?1/Math.max(dt,.008):0,lx=clamp((c[0]-lastCam.x)*k,-90,90)*.011,lz=clamp((c[2]-lastCam.z)*k,-90,90)*.011,n=RN*Math.min(1,ENV.rain+.15)|0;
    for(let i=0;i<RN;i++){rP[i*3+1]-=24*dt;const p=[0,1,2].map(q=>{const v=rP[i*3+q]-c[q];return c[q]+((v%RB[q])+RB[q])%RB[q]-RB[q]/2});if(i>n)p[1]=-999;a[i*6]=p[0];a[i*6+1]=p[1];a[i*6+2]=p[2];a[i*6+3]=p[0]-lx;a[i*6+4]=p[1]+.55;a[i*6+5]=p[2]-lz}rG.attributes.position.needsUpdate=true}
  lastCam.copy(cam.position)}
/* 領航員：提前報下一個彎，數字越小越急；兩彎相近會連著報 */
const NUM='一二三四五六';
function noteOf(b){const A=Math.abs(b.deg),d=b.deg>0?'右':'左';if(A>135&&b.v<26)return d+'髮夾';return d+NUM[clamp(Math.round((b.v-13)/6),0,5)]+(b.l>190?'，長':'')}
function navTick(dt){const E=ENV;if(E.noteT>0&&(E.noteT-=dt)<=0)$('note').hidden=true;const i=bends.findIndex(b=>b.s>E.note&&b.s>me.s);if(i<0)return;const b=bends[i],d=b.s-me.s;if(d>me.v*2.3+22)return;let t=noteOf(b),last=b;const c=bends[i+1];if(c&&c.s-b.s-b.l<62){t+='，接'+noteOf(c);last=c}else if(c&&c.s-b.s-b.l>150)t+='，'+Math.round((c.s-b.s-b.l)/50)*50;
  const h=PATCH.find(p=>p[0]>me.s&&p[0]<last.s+last.l+20);if(h)t+='，注意'+HZ[COURSES[CK].haz][1];E.note=last.s;E.noteT=3.4;$('note').textContent=t;$('note').hidden=false;
  if(opt.sfx&&'speechSynthesis'in window)try{const u=new SpeechSynthesisUtterance(t);u.lang='zh-TW';u.rate=1.35;u.volume=clamp(opt.sfx/80,.2,1);if(speechSynthesis.pending)speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}}
