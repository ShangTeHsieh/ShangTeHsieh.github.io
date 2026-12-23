/* ── 7. 畫面更新 ── */
const mx=$('map').getContext('2d');
function hud(dt){ tips(dt);rearInfo();if(lesson)caps(state==='race');if(msgT>0&&(msgT-=dt)<=0)$('msg').textContent='';
  const R=opt.mode==='race'||opt.mode==='endu'||opt.mode==='net'||opt.mode==='gp'&&!GP.q,Q=opt.mode==='gp'&&GP.q;$('lt').textContent=R?'名次':opt.mode==='ghost'?'對手 '+(ghost?ghost.name:''):Q?'排位賽':'剩餘秒數';
  gs=opt.mode==='ghost'&&ghost?ghostAt(ghost,state==='count'?0:time):null;
  $('left').textContent=R?rank+' / '+(foes.length+1):gs?(me.s-gs.s>=0?'+':'')+Math.round(me.s-gs.s)+' m':Q?'1 圈':Math.ceil(left);$('tl').className=opt.mode==='time'&&left<10&&state==='race'?'low':'';$('time').textContent=opt.mode==='endu'&&state!=='menu'?'剩餘 '+fmt(Math.max(0,opt.endT*60-time)).replace(/\.\d+$/,'')+'　第 '+(cp+1)+' 圈':(LOOP&&LAPS>1?'圈 '+clamp(cp+1,1,LAPS)+'/'+LAPS+'　':'時間 ')+fmt(time)+(R&&rank>1&&order[rank-2]&&state==='race'?'　前車 '+((order[rank-2].s-me.s)/Math.max(me.v,15)).toFixed(1)+' 秒':'');
  if(!touchOn){$('gNos').style.strokeDasharray=me.nos*100+' 200';$('gNos').setAttribute('class','n1'+(me.on?' on':''))}if(touchOn)$('tNos').style.setProperty('--n',Math.round(me.nos*100));
  $('kmh').textContent=Math.round(me.v*3.6);if(!touchOn){$('gear').textContent=me.v<.5&&!inp.gas?'N':me.gear;const g=$('gRpm');g.style.strokeDasharray=clamp(me.rpm,.03,1)*100+' 200';g.setAttribute('class','g1'+(me.rpm>.9?' hot':''))}envHud();
  const a=Math.abs(me.slip)*57.3;$('drift').textContent=me.draft?'尾流加速':a>8&&me.v>8?'甩尾 '+Math.round(a)+'°':'';
  $('bMe').style.left=clamp(me.s/LEN,0,1)*100+'%';dots.forEach((d,i)=>{d.hidden=!foes[i];if(foes[i])d.style.left=clamp(foes[i].s/LEN,0,1)*100+'%'});
  const tr=$('tr');if(R){const i=order.indexOf(me),sh=innerWidth<700||innerHeight<480?order.slice(Math.max(0,i-1),i+2):order;tr.replaceChildren(...sh.map(c=>{const e=document.createElement('div'),d=c.s-me.s;e.className=c===me?'me':'';for(const t of[order.indexOf(c)+1,c===me?'您':c.name,c===me?'':(d>0?'+':'')+Math.round(d)]){const x=document.createElement('span');x.textContent=t;e.append(x)}return e}))}
  else{const b=opt.best[bk()];tr.textContent=opt.mode==='ghost'?'對手 '+fmt(ghost.t):'最佳 '+(b?fmt(b.t):'無')}
  const t=bends.find(t=>t.s+t.l*.7>me.s),e=$('turn');e.hidden=!t||t.s-me.s>190;
  if(!e.hidden){const sp=t.v*WS,d=Math.max(0,Math.round(t.s-me.s)),A=Math.abs(t.deg),v=Math.round(sp*.36)*10,x=(t.deg>0?1:0)+(A>120?'h':A>70?'s':'c')+v;
    if(e.dataset.x!==x){e.dataset.x=x;const i=document.createElement('i'),b=document.createElement('b');b.textContent=v;i.style.transform=t.deg<0?'scaleX(-1)':'';i.className=x.slice(1,2);e.replaceChildren(i,b);e.setAttribute('aria-label',(t.deg>0?'右':'左')+'彎，建議時速 '+v)}
    e.className='sm'+(me.v>sp*1.12+Math.max(0,d-25)*.2?' over':'')}
  mx.clearRect(0,0,300,300);const r=at(me.s),pt=(s)=>{const q=at(s),x=q.x-r.x,z=q.z-r.z,c=Math.cos(r.a),n=Math.sin(r.a);return[150-(x*c+z*n)*.62,190-(z*c-x*n)*.62]};
  mx.save();mx.beginPath();mx.arc(150,150,146,0,7);mx.clip();mx.lineWidth=9;mx.lineJoin='round';mx.strokeStyle='#fff3e6';mx.beginPath();for(let s=LOOP?me.s-120:Math.max(-PRE,me.s-120);s<(LOOP?me.s+420:Math.min(LEN,me.s+420));s+=6)mx.lineTo(...pt(s));mx.stroke();
  const dot=(s,c,z)=>{mx.fillStyle=c;mx.beginPath();mx.arc(...pt(s),z,0,7);mx.fill()};for(const c of CPS)if(Math.abs(c-me.s)<420)dot(c,'#f2b632',11);foes.forEach((o,i)=>dot(o.s,'#'+FOES[i][1].toString(16).padStart(6,'0'),11));if(gs)dot(gs.s,'#bff2ff',11);dot(me.s,'#e8402a',14);mx.restore() }
/* 轉速錶刻度，以及輪胎、天氣小牌 */
{let q='';for(let i=0;i<=8;i++){const a=(135+i*33.75)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);q+='<line x1="'+(100+c*82)+'" y1="'+(100+s*82)+'" x2="'+(100+c*74)+'" y2="'+(100+s*74)+'"/>';if(i%2===0)q+='<text x="'+(100+c*62)+'" y="'+(100+s*62)+'">'+i+'</text>'}$('gTick').innerHTML=q}
function envHud(){const t=$('chT'),w=$('chW');t.hidden=!ENV.tyres;if(ENV.tyres){const p=Math.round(100-(me.tw||0)*100);t.lastChild.textContent='輪胎 '+p+'%';t.firstChild.style.setProperty('--p',p+'%');t.firstChild.style.setProperty('--c',p>55?'#7ee0a8':p>30?'#f2b632':'#ff5a3c')}
  const x=(ENV.wx?ENV.rain>.35?'下雨':ENV.wet>.15?'路面濕':'乾地':'')+(ENV.dn&&ENV.night>.5?(ENV.wx?'・':'')+'夜間':'')+(me.pg<1?'　打滑':'');w.hidden=!x;if(w.textContent!==x)w.textContent=x}
/* 後照鏡：朝後方再畫一次到貼圖，左右翻轉後貼回畫面上方 */
const mRT=new T.WebGLRenderTarget(640,178,{type:T.HalfFloatType}),mCam=new T.PerspectiveCamera(18,3.6,.4,1200),mS=new T.Scene(),mO=new T.OrthographicCamera(-1,1,1,-1,0,1),mG=new T.PlaneGeometry(2,2);
mG.attributes.uv.array.set([1,1,0,1,1,0,0,0]);mS.add(new T.Mesh(mG,new T.MeshBasicMaterial({map:mRT.texture,fog:false,depthTest:false})));let mN=0;
function mirror(g){if(!mirR||qual()===0||state==='end'||state==='menu'||state==='watch')return;const r=at(me.s),P=g.position,A=r.a+me.d*.5+me.slip*.3;
  if(mN++%(opt.gfx>1?2:4)===0){const v=g.visible,s=sL.visible;g.visible=sL.visible=false;mCam.position.set(P.x,P.y+1.5,P.z);mCam.lookAt(P.x+Math.sin(A)*20,P.y+1.1+r.g*20,P.z-Math.cos(A)*20);sky.position.copy(mCam.position);gl.setRenderTarget(mRT);gl.render(scene,mCam);gl.setRenderTarget(null);g.visible=v;sL.visible=s}
  gl.autoClear=false;gl.setViewport(mirR.x,mirR.y,mirR.w,mirR.h);gl.render(mS,mO);gl.setViewport(0,0,innerWidth,innerHeight);gl.autoClear=true}
let ca=0,fov=60;const look=new T.Vector3();
function frame(dt,t){ NLIT=nightLit();const g=drawMe(me,dt);
  drawFoe.forEach((f,i)=>{const o=foes[i],m=f(o||{...newCar(),s:-39},dt);m.visible=!!o&&Math.abs(dS(o.s-me.s))<(opt.gfx>1?320:180);if(o&&m.visible&&Math.abs(o.slip)>.18&&Math.random()<dt*(state==='watch'?14:9)&&Math.abs(dS(o.s-me.s))<140)puffAt(m);if(o&&m.visible&&dt>0&&Math.abs(dS(o.s-me.s))<120){markFoe(o,m);if(Math.random()<dt*13)spray(m,o.v)}});
  const gg=drawGhost(gs||{...newCar(),s:-39},dt);gg.visible=!!gs&&state!=='menu';effects(g,dt);streaks(dt);
  const r=at(me.s),P=g.position;
  if(state==='menu'){const GA=$('garage').open,a=still?2.4:t*(GA?.00025:.00012)+2.4,R=GA?(innerWidth<innerHeight?11.5:6.2):innerWidth<innerHeight?8.5:6.6,A=r.a+a;cam.position.set(P.x-Math.sin(A)*R,P.y+(GA?1.35:1.7),P.z+Math.cos(A)*R);const k=innerWidth<innerHeight?0:1.5;look.set(P.x+Math.cos(A)*-k,P.y+(k?.6:.2),P.z-Math.sin(A)*k);cam.lookAt(look);fov=50}
  else if(state==='watch')watchCam(dt,g);
  else{const want=r.a+me.d*.75+me.slip*.22;ca=Math.abs(want-ca)>2?want:mix(ca,want,1-Math.exp(-9*dt));const ck=opt.view!==2?0:state==='count'?clamp(1-cnt/1.4,0,1):state==='end'?Math.max(0,1-swing/.8):1;ckW=ck;const V0=opt.view===1?[8.2,3.1,1.1]:[5.1,1.75,1.0],D=mix(V0[0],-.5,ck),H=mix(V0[1],1.12,ck),Y=mix(V0[2],1.0,ck);const Z=mix(innerWidth<innerHeight?1.4:1,1,ck);g.visible=ck<.42;
    if(state==='end')swing=Math.min(2.5,swing+dt*1.1);const A=mix(ca,r.a+me.h,ck)+(still?0:state==='count'?Math.max(0,cnt-1.4)*.75:0)+swing*(1-ck);const sh=still?0:(me.hit>.08?Math.sin(t*.09)*.07:0)+Math.sin(t*.061)*Math.max(0,me.v-35)*.0007+(me.on?Math.sin(t*.11)*.02:0);cam.position.set(P.x+Math.sin(A)*D*Z,P.y+H*Z+r.g*D*Z+sh,P.z-Math.cos(A)*D*Z);{const q=swing||state==='count'?mix(1,9,ck):9;look.set(P.x-Math.sin(A)*q,P.y+Y*(q===1?.8:1)-r.g*q,P.z+Math.cos(A)*q)};cam.lookAt(look);fov=mix(fov,(innerWidth<innerHeight?76:60)+(still?0:me.v*.3+(me.on?9:0)),1-Math.exp(-4*dt))}
  if(state==='menu')g.visible=true;cam.fov=fov;/* 手機直式：畫面上移，車子不被按鈕擋住 */if(state==='menu'&&$('garage').open&&innerWidth<=600)cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*.3,innerWidth,innerHeight);else if(touchOn&&innerWidth<innerHeight&&state!=='menu'&&state!=='watch')cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*.1,innerWidth,innerHeight);else if(cam.view?.enabled)cam.clearViewOffset();cam.updateProjectionMatrix();sky.position.copy(cam.position);weather(dt);if(beam.visible){const A=r.a+me.h;beam.position.set(P.x-Math.sin(A)*1.8,P.y+3.4,P.z+Math.cos(A)*1.8);/* 燈位抬高，光才照得到路面而不是平掃過去 */beam.target.position.set(P.x-Math.sin(A)*30,P.y-r.g*30-.4,P.z+Math.cos(A)*30)}drawScene(dt);mirror(g);cockpit() }
/* 駕駛艙視角：A 柱、儀表台、方向盤（跟著轉）、換檔燈、檔位與時速 */
let ckL=null,ckW=0;function cockpit(){const on=opt.view===2&&ckW>.92&&(state==='race'||state==='count'||state==='pause'||state==='end'),el=$('cockpit'),d=on?'':'none';if(el.style.display!==d)el.style.display=d;if(!on)return;
  if(!ckL){const g=$('ckLeds');ckL=[];for(let i=0;i<10;i++){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',-90+i*20);c.setAttribute('cy',-108);c.setAttribute('r',7);g.append(c);ckL.push(c)}}
  $('ckWheel').setAttribute('transform','translate(800 820) scale(.72) rotate('+((me.d||0)*135).toFixed(1)+')');const n=Math.round((me.rpm||0)*12)-2;
  ckL.forEach((c,i)=>c.setAttribute('fill',i<n?(i<5?'#3ddc84':i<8?'#ffd23f':'#ff3b30'):'#26282c'));$('ckGear').textContent=me.v<.5&&!inp.gas?'N':me.gear;$('ckSpd').textContent=Math.round(me.v*3.6)}
/* 實際畫質：設定為上限，跑不動時自動往下降一級；調整畫質設定會重新開始判斷 */
let slow=0,fA=0,fN=0,fW=0;
function qual(){return Math.max(0,opt.gfx-slow)}
function watchFps(dt,t){if(document.hidden||state==='pause'||dt<=0)return;if(fW<60){fW++;return}fA+=dt;if(++fN<100)return;const a=fA/fN;fA=fN=0;if(a>.0245&&qual()>0&&!window.noAuto){slow++;fW=0;size()}}
/* 0 極速：解析度降到 6 成、沒有影子和後照鏡；1 省電：原解析度、沒有影子 */
function size(){const Q=qual(),sh=Q>1;if(sun.castShadow!==sh)sun.castShadow=sh;{const n=Q>2?2048:1280;if(sun.shadow.mapSize.x!==n){sun.shadow.mapSize.set(n,n);sun.shadow.map?.dispose();sun.shadow.map=null}if(Q<3&&typeof POST!=='undefined')POST.free()}gl.setPixelRatio(Q?Math.min(devicePixelRatio,[1,1,1.5,2][Q]):.6);gl.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;if(state!=='menu'&&state!=='watch')layout()}size();addEventListener('resize',size);
let last=performance.now(),acc=0;const H=1/120;
function loop(t){ requestAnimationFrame(loop);const dt=clamp((t-last)/1000,0,.1);last=t;readInput();netFrame(t);watchFps(dt,t);
  acc+=dt;while(acc>=H){tick(H);acc-=H} frame(state==='pause'?0:dt,t);if(state!=='menu'&&state!=='watch')hud(dt);sound() }
