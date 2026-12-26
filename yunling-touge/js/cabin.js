/* ── 6b. 立體駕駛艙 ──
   內裝模型 models/interior.glb 只在第一次切到駕駛艙視角時載入。四種風格：sport 跑車、race 賽車、tech 電動、classic 經典。
   自己的車仍然會畫（只留車漆與碳纖維），所以看得到引擎蓋和葉子板。
   CABK：車種 → [眼睛 x, y, z, 風格, 外殼, 皮革色]；內裝以參考眼點 (.33,.985,-.25) 製作，依眼點平移 */
const CABK={super:[.33,.985,-.26,'sport','low',0x5a1c10],wedge:[.33,.975,-.28,'sport','low',0x8a6410],hyper:[.33,.985,-.26,'race','race',0x3a1010],volt:[.33,.97,-.22,'tech','low',0x9aa4ac],speedster:[.33,.99,-.2,'sport',null,0x8a4014],
 gt:[.33,1.065,-.42,'race','race',0x22262c],proto:[0,.925,-.3,'race','proto',0x22262c],rally:[.33,1.27,-.36,'race','tallr',0x22262c],drift:[.33,1.09,-.36,'race','race',0x5a1040],
 fr:[.33,1.09,-.36,'sport','mid',0x24282c],grand:[.33,1.105,-.48,'classic','mid',0x7a3c1a],muscle:[.33,1.17,-.42,'classic','cls',0x2a1c16],hatch:[.33,1.27,-.36,'sport','tall',0x5c1414],roadster:[.33,.995,-.22,'classic','open',0x84421c],classic:[.33,1.045,-.46,'classic','cls',0x6a2c14],pickup:[.33,1.44,-.33,'race','tallr',0x22262c],truck:[.5,2.12,1.12,'truck','truck',0x22262c]};
/* 坐姿：[眼睛比儀表台高多少, 離擋風玻璃多遠, 視線往下多少, 視野角度]。超跑躺得低、只看到一條路；卡車坐得高，往下看 */
const SEAT={super:[-.035,-.03,.5,53],wedge:[-.05,-.02,.4,51],hyper:[-.03,0,.5,53],volt:[-.01,.05,.6,56],speedster:[.01,0,.7,58],gt:[-.03,-.08,.55,51],proto:[-.055,.02,.35,57],rally:[.045,.02,.95,58],drift:[.02,-.02,.8,55],fr:[.02,0,.75,55],grand:[.01,-.1,.7,51],muscle:[.03,-.04,.8,53],hatch:[.055,.03,.95,59],roadster:[.035,0,.8,58],classic:[.045,-.06,.85,52],pickup:[.09,.02,1.35,58],truck:[.17,0,2.2,62]},seatOf=k=>SEAT[k]||SEAT.fr;
/* 車內後照鏡：依外殼高度掛在擋風玻璃上緣 [x, y, z, 大小] */
const CMIR={low:[.17,1.092,.2,.78],mid:[.17,1.137,.17,.84],tall:[.15,1.238,.2,.95],tallr:[.15,1.225,.2,.95],cls:[.17,1.13,.21,.78],race:[.17,1.125,.18,.8],proto:[-.02,1.09,.28,.7],open:[.17,1.05,.2,.8]};
const CBN={st:0,on:false,M:null,root:new T.Group(),kind:null,wh:null,hands:[],arms:[],n:0};
const gauT=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return{c,x:c.getContext('2d'),t,m:new T.MeshBasicMaterial({map:t,toneMapped:false,fog:false})}},GA1=gauT(768,256),GA2=gauT(384,224);
/* 車外後照鏡的鏡面：反射天空和環境 */const cabGlass=new T.MeshStandardMaterial({color:0xc8d4dc,roughness:.05,metalness:1,envMapIntensity:1.6,fog:false});
const cabMir=new T.MeshBasicMaterial({map:mRT.texture,fog:false}),cabMirG=new T.PlaneGeometry(.285,.079);cabMirG.attributes.uv.array.set([1,1,0,1,1,0,0,0]);
function cabLoad(){if(CBN.st||!window.GLTFLoader)return;CBN.st=1;new GLTFLoader().load('models/interior.glb',f=>{CBN.M={};for(const o of[...f.scene.children])CBN.M[o.name]=o;CBN.st=2},undefined,()=>{CBN.st=3})}
function cabBuild(k){const K=CABK[k]||CABK.fr,[ex,ey,ez,sty,sh,lc]=K,R=CBN.root;R.clear();CBN.kind=k;CBN.K=K;CBN.hands=[];CBN.arms=[];const tc=drawMe&&CARS[0].trim,in1=new T.Group();R.add(in1);const[sy,sz]=seatOf(k);in1.position.set(k==='truck'?ex-.33:0,ey-.985-sy,ez+.25-sz);
  const mats={},n0=/^(Soft|Leather|Carbon|Alu|Black|Grip|Wood|Cage|Glove|GloveA|Suit)$/,mt=m=>mats[m.name]??=(()=>{const q=m.clone();q.name=m.name;q.fog=false;if(m.name==='Leather')q.color.set(lc).multiplyScalar(.42);if(m.name==='Accent'){q.color.set(tc);q.emissive.set(tc);q.emissiveIntensity=1.1}if(m.name==='Suit'||m.name==='GloveA')q.color.set(tc).multiplyScalar(.09).addScalar(.01);if(m.name==='Cage')q.color.set(k==='rally'?0xe8e6e0:k==='drift'?0xd02c84:0x9a9ea4);if(m.name==='Soft')q.envMapIntensity=.35;return n0.test(m.name)?SPD.lit(q):q})();
  /* 壓縮過的模型把縮放放在節點上，外面再包一層才能自由擺放 */
  const get=(n,p=in1)=>{const o=new T.Group();o.add(CBN.M[n].clone());o.traverse(m=>{if(m.isMesh){m.material=mt(m.material);m.receiveShadow=true;m.castShadow=n.startsWith('Shell');if(m.material.name==='Alu'&&n.startsWith('Shell'))m.material=cabGlass}});p.add(o);return o};
  const dx=k==='truck'?0:ex-.33,D=get('Dash_'+sty);if(sh)get('Shell_'+sh);if(k==='truck')get('MirrorTruck');
  if(k==='proto')D.position.x=dx;
  const col=new T.Group(),wh=new T.Group();if(k==='truck'){col.position.set(.33,.72,.13);col.rotation.x=.8}else{col.position.set(.33+dx,.742,.115);col.rotation.x=.3}in1.add(col);col.add(wh);get('Wheel_'+sty,wh);CBN.wh=wh;
  const Rm={sport:.168,race:.158,tech:.18,classic:.178,truck:.225}[sty];
  for(const m of[1,-1]){const h=get('Hand',wh);h.scale.x=m;h.position.set(m*Rm,sty==='race'||sty==='tech'?.004:.012,0);const a=get('Arm');CBN.hands.push(h);CBN.arms.push([a,h,new T.Vector3(.33+dx+m*.25,.52,-.12),m])}
  const pl=(w,h,x,y,z,g,p=in1,rx=0)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),g.m);o.position.set(x,y,z);o.rotation.set(-rx,Math.PI,0);p.add(o);return o};
  if(sty==='classic'){for(const[i,x]of[[0,.415],[1,.245]]){const g=new T.CircleGeometry(.055,40),u=g.attributes.uv;for(let q=0;q<u.count;q++)u.setX(q,(u.getX(q)*256+(i?456:56))/768);const o=new T.Mesh(g,GA1.m);o.position.set(x+dx,.8,.3575);o.rotation.y=Math.PI;in1.add(o)}}
  else if(sty==='truck'){pl(.4,.092,.33,.782,.352,GA1,in1,-.3)}
  else if(sty==='race'){pl(.255,.085,.33+dx,.806,.349,GA1,in1,.12);pl(.135,.045,0,.052,-.0135,GA1,wh)}
  else if(sty==='tech'){pl(.42,.105,.33,.8,.375,GA1,in1,.14);pl(.19,.105,-.06,.8,.375,GA2,in1,.14)}
  else{pl(.33,.105,.33,.8,.3735,GA1,in1,.1);pl(.262,.142,-.02,.795,.3745,GA2,in1,.12)}
  CBN.mir=null;const mp=CMIR[sh];if(mp){const g=new T.Group();g.position.set(mp[0],mp[1],mp[2]);g.scale.setScalar(mp[3]);const b=get('MirrorBox',g);b.scale.set(1.12,1.24,1);const p=new T.Mesh(cabMirG,cabMir);p.rotation.y=Math.PI;p.position.z=-.0165;g.add(p);in1.add(g);g.lookAt(0,0,0);/* 鏡面朝駕駛 */g.rotation.set(-.08,-.3*(k==='proto'?.3:1),0);CBN.mir=g}
  R.traverse(o=>{o.frustumCulled=false;o.userData.live=1})}
/* 儀表：轉速、檔位、車速、氮氣；中控：圈數、名次、賽道 */
function cabGauge(sty){const{c,x,t}=GA1,W=768,H=256,r=clamp(me.rpm||0,0,1),v=Math.round(me.v*3.6),gr=gearTx(me),A='#'+new T.Color(CARS[0].trim).getHexString();x.fillStyle='#05070a';x.fillRect(0,0,W,H);x.textBaseline='middle';x.textAlign='center';
  const F='"Segoe UI",system-ui,sans-serif';
  if(sty==='classic'){const dial=(cx,val,max,step,lb,red)=>{x.fillStyle='#0b0d10';x.beginPath();x.arc(cx,128,126,0,7);x.fill();const an=q=>Math.PI*(.75+1.5*q);for(let q=0;q<=max;q+=step/2){const a=an(q/max),M=q%step===0,R=112;x.strokeStyle=red&&q>=red?'#ff4a30':'#f2ead8';x.lineWidth=M?5:2.5;x.beginPath();x.moveTo(cx+Math.cos(a)*R,128+Math.sin(a)*R);x.lineTo(cx+Math.cos(a)*(R-(M?16:9)),128+Math.sin(a)*(R-(M?16:9)));x.stroke();if(M){x.fillStyle='#f2ead8';x.font='700 '+(max>20?19:24)+'px '+F;x.fillText(q,cx+Math.cos(a)*(R-34),128+Math.sin(a)*(R-34))}}
      x.fillStyle='#a8a08c';x.font='600 15px '+F;x.fillText(lb,cx,176);const a=an(clamp(val/max,0,1));x.strokeStyle='#ff5a30';x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(cx-Math.cos(a)*18,128-Math.sin(a)*18);x.lineTo(cx+Math.cos(a)*92,128+Math.sin(a)*92);x.stroke();x.fillStyle='#22262c';x.beginPath();x.arc(cx,128,13,0,7);x.fill()};
    dial(184,r*8,8,1,'x1000',7);dial(584,v,320,40,'km/h');x.fillStyle='#f2ead8';x.font='800 34px '+F;x.fillText(gr,184,212);/* 氮氣存量 */x.fillStyle='#22262c';x.fillRect(544,206,80,11);x.fillStyle='#4cc4ff';x.fillRect(544,206,80*(me.nos||0),11)}
  else{/* 換檔燈列 */const n=16,on=Math.round(clamp((r-.35)/.6,0,1)*n),fl=r>.93&&(performance.now()/70|0)%2;for(let i=0;i<n;i++){x.fillStyle=i<on&&!fl?(i<6?'#2fe07c':i<11?'#ffd23f':'#ff3b30'):fl?'#3aa0ff':'#1a1e24';x.beginPath();x.roundRect(28+i*45,14,36,20,6);x.fill()}
    x.fillStyle='#141920';x.beginPath();x.roundRect(28,48,712,16,8);x.fill();x.fillStyle=r>.88?'#ff4a30':A;x.beginPath();x.roundRect(28,48,Math.max(16,712*r),16,8);x.fill();
    x.fillStyle='#fff';x.font='800 150px '+F;x.fillText(gr,384,156);x.font='800 92px '+F;x.textAlign='right';x.fillText(v,262,142);x.font='600 26px '+F;x.fillStyle='#8d99a6';x.fillText('km/h',262,206);
    x.textAlign='left';x.fillText('氮氣',508,104);x.fillStyle='#141920';x.beginPath();x.roundRect(508,126,220,26,8);x.fill();x.fillStyle='#4cc4ff';x.beginPath();x.roundRect(508,126,Math.max(8,220*(me.nos||0)),26,8);x.fill();x.fillStyle='#fff';x.font='700 34px '+F;x.fillText(fmt(time),508,196)}
  t.needsUpdate=true;
  if(CBN.n%3===0&&(sty==='sport'||sty==='tech')){const x=GA2.x;x.fillStyle='#070a0e';x.fillRect(0,0,384,224);x.fillStyle=A;x.fillRect(0,0,384,6);x.textBaseline='middle';x.textAlign='left';x.fillStyle='#fff';x.font='700 25px '+F;x.fillText(SCENES[scn].n,18,34,348);const row=(l,v,y)=>{x.fillStyle='#8d99a6';x.font='600 22px '+F;x.textAlign='left';x.fillText(l,18,y);x.fillStyle='#fff';x.font='800 34px '+F;x.textAlign='right';x.fillText(v,366,y)};
    row(foes.length?'名次':'時間',foes.length?rank+' / '+(foes.length+1):fmt(time),86);row(LOOP&&LAPS>1?'圈數':'進度',LOOP&&LAPS>1?clamp(cp+1,1,LAPS)+' / '+LAPS:Math.round(clamp(me.s/LEN,0,1)*100)+'%',138);const b=bends.find(t=>t.s+t.l*.7>me.s);row('下一彎',b?(b.deg>0?'右 ':'左 ')+Math.max(0,Math.round(b.s-me.s))+' m':'直線',190);GA2.t.needsUpdate=true}}
/* 是否使用立體駕駛艙；沒載入完成前沿用平面版 */
const cabReady=()=>{if(opt.view!==2)return false;cabLoad();return CBN.st===2&&!!CARS[0].mdl[0]};
let cabHid=[];
function cabShow(on,g){if(on&&CBN.kind!==opt.car+CARS[0].trim){cabBuild(opt.car);CBN.kind=opt.car+CARS[0].trim}
  if(on===CBN.on&&(!on||CBN.body===CARS[0].mdl[0]))return;for(const o of cabHid)o.visible=true;cabHid=[];CBN.on=on;CBN.body=CARS[0].mdl[0];$('hud').classList.toggle('cab',on&&!!CBN.mir);$('hud').classList.toggle('cabin',on);const cu=CARS[0].dU?.cab;if(cu)cu.value=on?.8+CBN.K[2]+.25:-99;if(!on){CBN.root.removeFromParent();cam.near=.25;return}
  cam.near=.05;g.add(CBN.root);CBN.body.traverse(o=>{if(o.isMesh&&(CBN.kind.startsWith('truck')||!/^(Paint|Carbon|HeadLamp|Accent)$/.test(o.material.name||'Paint')||o.material.name==='Carbon'&&/^(rally|gt|pickup)/.test(CBN.kind)/* 車頂進氣口、尾翼會擋到視線 */)){o.visible=false;cabHid.push(o)}})}
const cabV=new T.Vector3(),cabA=new T.Vector3(),cabQ=new T.Vector3(0,0,-1);let cabS=0,cabHX=0,cabHZ=0;
function cabCam(dt,g,r,sh){const K=CBN.K,e=1-Math.exp(-6*dt),lat=clamp(r.k*me.v*me.v*.0017,-.06,.06);cabHX=mix(cabHX,still?0:lat,e);cabHZ=mix(cabHZ,still?0:clamp(-accV*.0034,-.05,.075),e);
  g.updateMatrixWorld();cabV.set(K[0]+cabHX,K[1]+.02+sh*.18,K[2]+cabHZ);g.localToWorld(cabV);cam.position.copy(cabV);const A=r.a+me.h-me.slip*.55+clamp(at(me.s+16+me.v*.3).a-r.a,-.6,.6)*.24;look.set(cabV.x-Math.sin(A)*10,cabV.y-r.g*10-seatOf(opt.car)[2],cabV.z+Math.cos(A)*10);cam.lookAt(look);
  const w=-(clamp(me.st||0,-1,1)*.32-clamp(me.slip||0,-.5,.5)*.7)*5.4;cabS=mix(cabS,w,1-Math.exp(-16*dt));CBN.wh.rotation.z=-cabS;
  for(const[a,h,el,m]of CBN.arms){cabV.set(.075,-.045,.0).applyMatrix4(h.matrix);cabV.applyMatrix4(CBN.wh.matrix);CBN.wh.updateMatrix();CBN.wh.parent.updateMatrix();cabV.applyMatrix4(CBN.wh.parent.matrix);a.position.copy(cabV);cabA.copy(el).sub(cabV);const L=cabA.length();a.quaternion.setFromUnitVectors(cabQ,cabA.normalize());a.scale.set(1,1,L)}
  const B=CARS[0].mdl[0];CBN.root.rotation.copy(B.rotation);CBN.root.position.copy(B.position);if(!still&&state==='race'){const q=clamp((me.v-15)/50,0,1)**2*(COURSES[CK].gravel?.003:.0012),t=performance.now();CBN.root.position.y+=Math.sin(t*.127)*q+Math.sin(t*.083+1)*q*.7;CBN.root.position.x+=Math.sin(t*.101+2)*q*.5;CBN.wh.position.set(Math.sin(t*.211)*q*.35,Math.cos(t*.187)*q*.35,0)}if(CBN.n++%2===0)cabGauge(K[3])}
