/* ── 7. 畫面更新 ── */
const mx=$('map').getContext('2d'),ox=$('omap').getContext('2d');
function hud(dt){ tips(dt);rearInfo();if(lesson)caps(state==='race');if(msgT>0&&(msgT-=dt)<=0)$('msg').textContent='';
  const R=opt.mode==='race'||opt.mode==='endu'||opt.mode==='net'||opt.mode==='gp'&&!GP.q,Q=opt.mode==='gp'&&GP.q;$('lt').textContent=R?'名次':opt.mode==='ghost'?'對手 '+(ghost?ghost.name:''):Q?'排位賽':'剩餘秒數';
  gs=opt.mode==='ghost'&&ghost?ghostAt(ghost,state==='count'?0:time):null;
  $('left').textContent=R?rank+' / '+(foes.length+1):gs?(me.s-gs.s>=0?'+':'')+Math.round(me.s-gs.s)+' m':Q?'1 圈':Math.ceil(left);$('tl').className=opt.mode==='time'&&left<10&&state==='race'?'low':'';$('time').textContent=opt.mode==='endu'&&state!=='menu'?'剩餘 '+fmt(Math.max(0,opt.endT*60-time)).replace(/\.\d+$/,'')+'　第 '+(cp+1)+' 圈':(LOOP&&LAPS>1?'圈 '+clamp(cp+1,1,LAPS)+'/'+LAPS+'　':'時間 ')+fmt(time)+(R&&rank>1&&order[rank-2]&&state==='race'?'　前車 '+((order[rank-2].s-me.s)/Math.max(me.v,15)).toFixed(1)+' 秒':'');
  if(!touchOn){$('gNos').style.strokeDasharray=me.nos*100+' 200';$('gNos').setAttribute('class','n1'+(me.on?' on':''))}if(touchOn)$('tNos').style.setProperty('--n',Math.round(me.nos*100));
  $('kmh').textContent=Math.round(me.v*3.6);if(!touchOn){$('gear').textContent=gearTx(me);const g=$('gRpm');g.style.strokeDasharray=clamp(me.rpm,.03,1)*100+' 200';g.setAttribute('class','g1'+(me.rpm>.9?' hot':''))}envHud();
  const a=Math.abs(me.slip)*57.3;$('drift').textContent=me.draft?'尾流加速':a>8&&me.v>8?'甩尾 '+Math.round(a)+'°':'';
  $('bMe').style.left=clamp(me.s/LEN,0,1)*100+'%';dots.forEach((d,i)=>{d.hidden=!foes[i];if(foes[i])d.style.left=clamp(foes[i].s/LEN,0,1)*100+'%'});
  const tr=$('tr');if(R){const i=order.indexOf(me),sh=innerWidth<700||innerHeight<480?order.slice(Math.max(0,i-1),i+2):order;const sg=sh.map(c=>c.name+Math.round(c.s-me.s)).join();if(tr.dataset.g!==sg){tr.dataset.g=sg;tr.replaceChildren(...sh.map(c=>{const e=document.createElement('div'),d=c.s-me.s;e.className=c===me?'me':'';for(const t of[order.indexOf(c)+1,c===me?'您':c.name,c===me?'':(d>0?'+':'')+Math.round(d)]){const x=document.createElement('span');x.textContent=t;e.append(x)}return e}))}}
  else{const b=opt.best[bk()];tr.dataset.g='';tr.textContent=opt.mode==='ghost'?'對手 '+fmt(ghost.t):'最佳 '+(b?fmt(b.t):'無')}
  const t=bends.find(t=>t.s+t.l*.7>me.s),e=$('turn');e.hidden=!t||t.s-me.s>190;
  if(!e.hidden){const sp=t.v*WS*(SIM.on?.76:1),d=Math.max(0,Math.round(t.s-me.s)),A=Math.abs(t.deg),v=Math.round(sp*.36)*10,x=(t.deg>0?1:0)+(A>120?'h':A>70?'s':'c')+v;
    if(e.dataset.x!==x){e.dataset.x=x;const i=document.createElement('i'),b=document.createElement('b');b.textContent=v;i.style.transform=t.deg<0?'scaleX(-1)':'';i.className=x.slice(1,2);e.replaceChildren(i,b);e.setAttribute('aria-label',(t.deg>0?'右':'左')+'彎，建議時速 '+v)}
    e.className='sm'+(me.v>sp*1.12+Math.max(0,d-25)*.2?' over':'')}
  nameTags();miniMap();simHud(dt);if(SCH.on)schHud()}
/* 近距離地圖：車頭永遠朝上，路線依前方彎道急緩變色，對手用箭頭加名次；下面另有整條賽道的全圖 */
const FC=FOES.map(f=>'#'+f[1].toString(16).padStart(6,'0')),bendC=v=>v<22?'#ff5a3c':v<36?'#f2b632':'#fff3e6';let omK='',omB=null,mmN=0;
function miniMap(){if(mmN++%2&&state==='race')return;const r=at(me.s),ca0=Math.cos(r.a),sn=Math.sin(r.a),Z=.62,pt=s=>{const q=at(s),x=q.x-r.x,z=q.z-r.z;return[150-(x*ca0+z*sn)*Z,196-(z*ca0-x*sn)*Z]},a=LOOP?me.s-130:Math.max(-PRE,me.s-130),b=LOOP?me.s+440:Math.min(LEN,me.s+440);
  mx.clearRect(0,0,300,300);mx.save();mx.beginPath();mx.arc(150,150,146,0,7);mx.clip();mx.lineJoin=mx.lineCap='round';mx.strokeStyle='#04191acc';mx.lineWidth=21;mx.beginPath();for(let s=a;s<b;s+=6)mx.lineTo(...pt(s));mx.stroke();
  mx.lineWidth=11;for(let s=a;s<b;s+=12){mx.strokeStyle=s<me.s?'#fff3e680':bendC(paceAt(s+6)*WS);mx.beginPath();mx.moveTo(...pt(s));mx.lineTo(...pt(s+6));mx.lineTo(...pt(s+13));mx.stroke()}
  const arrow=(c,col,z,t)=>{const[x,y]=pt(c.s),q=at(c.s).a-r.a;mx.save();mx.translate(x,y);mx.rotate(q);mx.fillStyle=col;mx.strokeStyle='#04191a';mx.lineWidth=4;mx.beginPath();mx.moveTo(0,-z*1.35);mx.lineTo(z,z);mx.lineTo(0,z*.55);mx.lineTo(-z,z);mx.closePath();mx.stroke();mx.fill();mx.restore();if(t){mx.font='800 22px sans-serif';mx.textAlign='center';mx.lineWidth=5;mx.strokeStyle='#04191a';mx.strokeText(t,x+22,y+8);mx.fillStyle='#fff';mx.fillText(t,x+22,y+8)}};
  for(const c of CPS)if(Math.abs(dS(c-me.s))<430){const[x,y]=pt(me.s+dS(c-me.s));mx.fillStyle='#f2b632';mx.fillRect(x-14,y-3,28,6)}
  foes.forEach((o,i)=>{const d=dS(o.s-me.s);if(Math.abs(d)<430)arrow({s:me.s+d},FC[i],12,order.indexOf(o)+1)});if(gs)arrow(gs,'#bff2ff',12);arrow(me,'#e8402a',16);mx.restore();
  /* 全圖 */const k=CK+LEN;if(omK!==k){omK=k;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const p=[],L=LOOP||LEN;for(let s=0;s<=L;s+=L/220){const q=at(s);p.push([q.x,q.z]);x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z)}const f=Math.min(260/(x1-x0||1),260/(z1-z0||1));omB={p,f:q=>[150-(q[0]-(x0+x1)/2)*f,150-(q[1]-(z0+z1)/2)*f]}}
  ox.clearRect(0,0,300,300);ox.lineJoin=ox.lineCap='round';for(const[c,w]of[['#04191acc',17],['#fff3e6',7]]){ox.strokeStyle=c;ox.lineWidth=w;ox.beginPath();omB.p.forEach(q=>ox.lineTo(...omB.f(q)));if(LOOP)ox.closePath();ox.stroke()}
  const od=(s,c,z)=>{const q=at(s),[x,y]=omB.f([q.x,q.z]);ox.fillStyle=c;ox.strokeStyle='#04191a';ox.lineWidth=4;ox.beginPath();ox.arc(x,y,z,0,7);ox.stroke();ox.fill()};od(LOOP?0:LEN,'#f2b632',8);foes.forEach((o,i)=>od(LOOP?wr(o.s):clamp(o.s,0,LEN),FC[i],9));od(LOOP?wr(me.s):clamp(me.s,0,LEN),'#e8402a',13)}
/* 轉速錶刻度，以及輪胎、天氣小牌 */
{let q='';for(let i=0;i<=8;i++){const a=(135+i*33.75)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);q+='<line x1="'+(100+c*82)+'" y1="'+(100+s*82)+'" x2="'+(100+c*74)+'" y2="'+(100+s*74)+'"/>';if(i%2===0)q+='<text x="'+(100+c*62)+'" y="'+(100+s*62)+'">'+i+'</text>'}$('gTick').innerHTML=q}
function envHud(){const t=$('chT'),w=$('chW');t.hidden=!ENV.tyres;if(ENV.tyres){const p=Math.round(100-(me.tw||0)*100);t.lastChild.textContent='輪胎 '+p+'%';t.firstChild.style.setProperty('--p',p+'%');t.firstChild.style.setProperty('--c',p>55?'#7ee0a8':p>30?'#f2b632':'#ff5a3c')}
  const x=(ENV.wx?ENV.rain>.35?'下雨':ENV.wet>.15?'路面濕':'乾地':'')+(ENV.dn&&ENV.night>.5?(ENV.wx?'・':'')+'夜間':'')+(me.pg<1?'　打滑':'');w.hidden=!x;if(w.textContent!==x)w.textContent=x}
/* 速度壓迫感：高速與噴氮氣時，畫面四周壓暗並拉出光紋 */
/* 速度感：從身邊掠過的氣流線，固定在世界裡，車越快線越長、越明顯 */
const STR=(()=>{const n=64,G=new T.BufferGeometry(),A=new Float32Array(n*6),C=new Float32Array(n*6),O=[];for(let i=0;i<n;i++)O.push({d:Math.random()*70-6,w:0,y:0,k:0});G.setAttribute('position',new T.BufferAttribute(A,3));G.setAttribute('color',new T.BufferAttribute(C,3));const m=new T.LineSegments(G,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));m.frustumCulled=false;m.visible=false;scene.add(m);
  const roll=o=>{const s=Math.random()<.5?-1:1;o.w=s*(3+Math.random()*6.5);o.y=.25+Math.random()*Math.random()*5.5;o.k=.5+Math.random()*.5};O.forEach(roll);
  return dt=>{const u=still||state!=='race'?0:clamp((me.v-20)/38,0,1)*(me.on?1.5:1);m.visible=u>.02;if(!m.visible)return;const L=me.v*(me.on?.085:.055);
    for(let i=0;i<n;i++){const o=O[i];o.d-=me.v*dt;if(o.d<-9){o.d+=70+Math.random()*12;roll(o)}const h=HW(me.s+o.d)/HALF,p=pos(me.s+o.d,me.w*.3+o.w*h,o.y),q=pos(me.s+o.d+L,me.w*.3+o.w*h,o.y);A.set(p,i*6);A.set(q,i*6+3);const a=u*o.k*.5*clamp((62-o.d)/30,0,1);for(let j=0;j<3;j++){C[i*6+j]=a*(me.on&&j<2?.6:1);C[i*6+3+j]=0}}
    G.attributes.position.needsUpdate=G.attributes.color.needsUpdate=true}})();
let ruV=-1;function rush(){const v=still||state!=='race'?0:Math.min(1,clamp((me.v-24)/40,0,.8)+(me.on?.4:0)),q=Math.round(v*20)/20;if(q!==ruV){ruV=q;$('rush').style.opacity=q}$('rush').classList.toggle('n',!!me.on)}
/* 後照鏡：朝後方再畫一次到貼圖，左右翻轉後貼回畫面上方 */
const mRT=new T.WebGLRenderTarget(640,178,{type:T.HalfFloatType}),mCam=new T.PerspectiveCamera(18,3.6,.4,1200),mS=new T.Scene(),mO=new T.OrthographicCamera(-1,1,1,-1,0,1),mG=new T.PlaneGeometry(2,2);
mG.attributes.uv.array.set([1,1,0,1,1,0,0,0]);mS.add(new T.Mesh(mG,new T.MeshBasicMaterial({map:mRT.texture,fog:false,depthTest:false})));let mN=0;
function mirror(g){if(!mirR||state==='end'||state==='menu'||state==='watch')return;const r=at(me.s),P=g.position,A=me.sim?r.a+me.h-me.slip*.5:r.a+me.d*.5+me.slip*.3;
  if(mN++%([6,4,2,fxs().mir][qual()]+eco()*2)===0){const v=g.visible,s=sL.visible;g.visible=sL.visible=false;mCam.position.set(P.x,P.y+1.5,P.z);mCam.lookAt(P.x+Math.sin(A)*20,P.y+1.1+r.g*20,P.z-Math.cos(A)*20);sky.position.copy(mCam.position);gl.setRenderTarget(mRT);gl.render(scene,mCam);gl.setRenderTarget(null);g.visible=v;sL.visible=s}
  if(CBN.on&&CBN.mir)return;/* 立體駕駛艙直接照在車內後視鏡 */
  gl.autoClear=false;gl.setViewport(mirR.x,mirR.y,mirR.w,mirR.h);gl.render(mS,mO);gl.setViewport(0,0,szW,szH);gl.autoClear=true}
/* 高大的車：鏡頭拉遠、抬高 */const CAMK={truck:[1.7,1.95],pickup:[1.14,1.3]};
let ca=0,fov=60,accV=0,lastV=0,rollV=0;const look=new T.Vector3();
/* 鏡頭防穿牆：把鏡頭限制在兩側護欄之間、路面之上；被推回來多少就抬高一些，車子不會被擋住 */
function camFix(C,s0,tall=0){let s=s0,w=0,q;for(let i=0;i<3;i++){q=at(s);const dx=C[0]-q.x,dz=C[2]-q.z;s+=clamp(-dx*Math.sin(q.a)+dz*Math.cos(q.a),-14,14);w=-dx*Math.cos(q.a)-dz*Math.sin(q.a)}q=at(s);w=-(C[0]-q.x)*Math.cos(q.a)-(C[2]-q.z)*Math.sin(q.a);
  const L=7.45*kW(s),v=clamp(w,-L,L),cut=Math.abs(w-v);let y=C[1];if(cut>.01){C[0]-=(v-w)*Math.cos(q.a);C[2]-=(v-w)*Math.sin(q.a);y+=Math.min(cut*.35,1.4)}
  y=Math.max(y,q.y+.45);if(inF('shed',s,2))y=Math.min(y,q.y+4.9);C[1]=y;return C}
function camSet(x,y,z){const C=camFix([x,y,z],me.s);cam.position.set(...C)}
function frame(dt,t){ if(dt>0){accV=mix(accV,clamp((me.v-lastV)/dt,-25,25),1-Math.exp(-5*dt));lastV=me.v}rush();$('hud').classList.toggle('fp',CBN.on||hoodOn);STR(dt);NLIT=nightLit();const g=drawMe(me,dt);
  drawFoe.forEach((f,i)=>{const o=foes[i],m=f(o||{...newCar(),s:-39},dt);m.visible=!!o&&Math.abs(dS(o.s-me.s))<(opt.gfx>1?320:180);if(o&&m.visible&&Math.abs(o.slip)>.18&&Math.random()<dt*(state==='watch'?14:9)&&Math.abs(dS(o.s-me.s))<140)puffAt(m);if(o&&m.visible&&dt>0&&Math.abs(dS(o.s-me.s))<120){markFoe(o,m);if(Math.random()<dt*13)spray(m,o.v)}});
  const gg=drawGhost(gs||{...newCar(),s:-39},dt);gg.visible=!!gs&&state!=='menu';effects(g,dt);streaks(dt);FX.tick(dt,g);
  const r=at(me.s),P=g.position;
  if(state==='menu'){const GA=$('garage').open,a=still?2.4:t*(GA?.00025:.00012)+2.4,KC=CAMK[opt.car]||[1,1],R=(GA?(innerWidth<innerHeight?11.5:6.2):innerWidth<innerHeight?8.5:6.6)*(1+(KC[0]-1)*.6),A=r.a+a;/* 沿著路面繞橢圓：橫向不超出護欄，離得近時加大視角，車子看起來一樣大 */const Rw=Math.min(R,Math.max(3.2,7.3*kW(me.s)-Math.abs(me.w))),C=pos(me.s+Math.cos(a)*R,me.w+Math.sin(a)*Rw,0),dd=Math.hypot(C[0]-P.x,C[2]-P.z),up=GA?1.35:1.7;C[1]=Math.max(C[1]+.6,P.y+up*(.6+.4*dd/R));camFix(C,me.s);cam.position.set(...C);const k=innerWidth<innerHeight?0:1.5,B=Math.atan2(P.x-C[0],C[2]-P.z);look.set(P.x+Math.cos(B)*-k,P.y+(k?.6:.2)*KC[1],P.z-Math.sin(B)*k);cam.lookAt(look);fov=Math.min(74,2*Math.atan(Math.tan(25*Math.PI/180)*R/dd)*57.3)}
  else if(state==='watch')watchCam(dt,g);
  else{if(me.wrap){ca+=2*Math.PI*me.wrap;me.wrap=0}const want=me.sim?r.a+me.h-me.slip*.62:r.a+me.d*.75+me.slip*.22;ca=Math.abs(want-ca)>2?want:mix(ca,want,1-Math.exp(-9*dt));const C3=cabReady();let ck=opt.view!==2?0:state==='count'?clamp(1-cnt/1.4,0,1):state==='end'?Math.max(0,1-swing/.8):1;/* 立體駕駛艙直接切換鏡頭，不穿過車身 */if(C3)ck=ck>.35||state==='count'&&cnt<2.6?1:0;ckW=ck;cabShow(C3&&ck===1,g);const CK2=CAMK[opt.car]||[1,1],vk=still?0:clamp((me.v-12)/48,0,1),V0=opt.view===1?[8.2-vk*.8,3.1-vk*.45,1.1]:[4.75-vk*.55,1.5-vk*.3,.95],D=mix(V0[0]*CK2[0],-.5,ck),H=mix(V0[1]*CK2[1],1.12*CK2[1],ck),Y=mix(V0[2]*CK2[1],1.0*CK2[1],ck);const Z=mix(innerWidth<innerHeight?1.4:1,1,ck)*(1+(still?0:clamp(accV*.012,-.1,.16))*(1-ck));g.visible=ck<.42||CBN.on;
    if(state==='end')swing=Math.min(2.5,swing+dt*1.1);const A=mix(ca,r.a+me.h,ck)+(still?0:state==='count'?Math.max(0,cnt-1.4)*.75:0)+swing*(1-ck);const sh=still?0:(me.hit>.08?Math.sin(t*.09)*.07:0)+(Math.sin(t*.061)+Math.sin(t*.097)*.6)*Math.max(0,me.v-24)*.00115+(me.on?Math.sin(t*.11)*.035:0);camSet(P.x+Math.sin(A)*D*Z,P.y+H*Z+r.g*D*Z+sh,P.z-Math.cos(A)*D*Z);{const q=swing||state==='count'?mix(1,9,ck):9;look.set(P.x-Math.sin(A)*q,P.y+Y*(q===1?.8:1)-r.g*q,P.z+Math.cos(A)*q)};hoodOn=opt.view===3&&(state==='race'||state==='pause'||state==='count'&&cnt<2.6);if(CBN.on)cabCam(dt,g,r,sh);else if(hoodOn)hoodCam(dt,g,r,sh);else cam.lookAt(look);fov=mix(fov,CBN.on||hoodOn?(innerWidth<innerHeight?74:hoodOn?62:seatOf(opt.car)[3])+(still?0:Math.max(0,me.v-6)*(hoodOn?.44:.4)+(me.on?12:0)):(innerWidth<innerHeight?76:60)+(still?0:Math.max(0,me.v-6)*.58+(me.on?15:0)),1-Math.exp(-4*dt))}
  /* 過彎時鏡頭微微側傾 */if((state==='race'||state==='count')&&!still){rollV=mix(rollV,clamp(-r.k*me.v*me.v*.0022-me.slip*.1,-.075,.075)*(opt.view===2?.8:1),1-Math.exp(-4*dt));cam.rotateZ(rollV);if(CBN.on||hoodOn)camBuzz(t)}else hoodOn=false;SPD.tick(dt,CBN.on||hoodOn);
  if((state==='menu'||state==='watch')&&CBN.on)cabShow(false,g);if(state==='menu')g.visible=true;cam.fov=fov;/* 手機直式：畫面上移，車子不被按鈕擋住 */if(state==='menu'&&$('garage').open&&innerWidth<=600)cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*.3,innerWidth,innerHeight);else if(touchOn&&innerWidth<innerHeight&&state!=='menu'&&state!=='watch')cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*.1,innerWidth,innerHeight);else if(cam.view?.enabled)cam.clearViewOffset();cam.updateProjectionMatrix();sky.position.copy(cam.position);weather(dt);poiTick(dt);if(beam.visible){const A=r.a+me.h;beam.position.set(P.x-Math.sin(A)*1.8,P.y+3.4,P.z+Math.cos(A)*1.8);/* 燈位抬高，光才照得到路面而不是平掃過去 */beam.target.position.set(P.x-Math.sin(A)*30,P.y-r.g*30-.4,P.z+Math.cos(A)*30)}drawScene(dt);mirror(g);cockpit() }
/* 駕駛艙視角：A 柱、儀表台、方向盤（跟著轉）、換檔燈、檔位與時速 */
let ckL=null,ckW=0;function cockpit(){const on=opt.view===2&&!CBN.on&&ckW>.92&&(state==='race'||state==='count'||state==='pause'||state==='end'),el=$('cockpit'),d=on?'':'none';if(el.style.display!==d)el.style.display=d;if(!on)return;
  if(!ckL){const g=$('ckLeds');ckL=[];for(let i=0;i<10;i++){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',-90+i*20);c.setAttribute('cy',-108);c.setAttribute('r',7);g.append(c);ckL.push(c)}}
  $('ckWheel').setAttribute('transform','translate(800 820) scale(.72) rotate('+((me.d||0)*135).toFixed(1)+')');const n=Math.round((me.rpm||0)*12)-2;
  ckL.forEach((c,i)=>c.setAttribute('fill',i<n?(i<5?'#3ddc84':i<8?'#ffd23f':'#ff3b30'):'#26282c'));$('ckGear').textContent=gearTx(me);$('ckSpd').textContent=Math.round(me.v*3.6)}
/* 實際畫質：設定為上限，跑不動時自動往下降一級；調整畫質設定會重新開始判斷 */
let slow=0,fA=0,fN=0,fW=0;
function qual(){return Math.max(0,opt.gfx-slow)}
/* 瀏覽器實際使用的顯示卡：用內顯或軟體模擬時給提示 */
const GPU=(()=>{let n='';try{const x=gl.getContext(),e=x.getExtension('WEBGL_debug_renderer_info');n=String(x.getParameter(e?e.UNMASKED_RENDERER_WEBGL:x.RENDERER)||'')}catch{}const soft=/swiftshader|basic render|llvmpipe|software/i.test(n),igpu=/intel|radeon\(?(tm|™)?\)? (graphics|vega)|uhd|iris/i.test(n)&&!/arc|\brx ?\d/i.test(n);const m=n.match(/(NVIDIA|AMD|Intel|Apple|Adreno|Mali|Radeon)[^,()]*(\([RTM™]+\)[^,(]*)*/i);return{n:soft?'軟體模擬（沒有用到顯示卡）':(m?m[0]:n||'無法辨識').replace(/ANGLE \(|Direct3D.*|\((R|TM)\)| vs_.*/gi,'').trim(),soft,igpu}})();
/* 選了「精細」就一直是精細：跑不動時只把解析度和取樣數往下調，倒影、光束、植栽都留著。其他畫質才會往下降級 */
const FXS=[{px:3.4e6,aa:4,ao:1,mb:1,st:30,sh:2048,mir:2},{px:2.1e6,aa:4,ao:1,mb:1,st:24,sh:2048,mir:2},{px:1.35e6,aa:2,ao:1,mb:0,st:18,sh:1280,mir:4},{px:.85e6,aa:2,ao:0,mb:0,st:14,sh:1024,mir:6}];
let fxi=0,fL=[],fBad=0,fKey='',fpsNow=0,fA0=0,fLock=false;const fxs=()=>FXS[fxi];
/* 看中位數、連續兩段都慢才調整，載入或切場景的短暫停頓不算 */
function watchFps(dt,t){if(document.hidden||state==='pause'||dt<=0||capFps()===30)return;const k=state+scn;if(k!==fKey){fKey=k;fW=0;fL.length=0;fBad=0}if(fW<90){fW++;return}fL.push(dt);if(fL.length<90)return;const a=fL.sort((x,y)=>x-y)[45];fL=[];fpsNow=Math.round(1/a);
  if(a<=.0245){fBad=0;return}if(++fBad<2||window.noAuto)return;fBad=0;if(opt.gfx===3){if(fLock)return;if(!fxi)fA0=a;if(fxi<FXS.length-1){fxi+=a>.045&&fxi<2?2:1;size()}else{fLock=true;/* 降了解析度也沒變快，代表不是顯示卡的問題（例如省電模式鎖 30 格），還原畫質 */if(a>fA0*.9){fxi=0;size()}}}else if(qual()>0){slow++;size()}fW=0}
let szW=0,szH=0;
/* 0 極速：解析度降到 6 成、沒有影子和後照鏡；1 省電：原解析度、沒有影子 */
function size(){const Q=qual(),sh=Q>1&&eco()<2;if(sun.castShadow!==sh)sun.castShadow=sh;{const n=eco()?1024:Q>2?fxs().sh:1280;if(sun.shadow.mapSize.x!==n){sun.shadow.mapSize.set(n,n);sun.shadow.map?.dispose();sun.shadow.map=null}if(Q<3&&typeof POST!=='undefined')POST.free()}gl.setPixelRatio(Q>2?Math.min(devicePixelRatio,2,Math.sqrt(fxs().px/(innerWidth*innerHeight))):Q?Math.min(devicePixelRatio,[1,1,[1.5,1.25,1][eco()]][Q]):.6);szW=innerWidth;szH=innerHeight;gl.setSize(szW,szH,false);cam.aspect=innerWidth/innerHeight;if(state!=='menu'&&state!=='watch')layout()}size();addEventListener('resize',size);
let last=performance.now(),acc=0;const H=1/120;
/* 省電：手機最高每秒 60 格（120Hz 螢幕不多畫），選單和暫停時 30 格；「最省」全程 30 格 */
function eco(){return touchOn?opt.eco:0}function capFps(){return !touchOn?0:state==='menu'||state==='pause'||eco()>1?30:60}
function loop(t){ requestAnimationFrame(loop);const cf=capFps();if(cf&&t-last<1000/cf-4)return;const dt=clamp((t-last)/1000,0,.1);last=t;/* 手機轉向或網址列收合後，瀏覽器有時不會通知尺寸變了 */if(innerWidth!==szW||innerHeight!==szH)size();readInput();if(SCH.on)SCH.frame();netFrame(t);watchFps(dt,t);
  acc+=SCH.on?dt*SCH.ts:dt;while(acc>=H){tick(H);acc-=H} frame(state==='pause'?0:dt,t);if(state!=='menu'&&state!=='watch')hud(dt);sound() }
