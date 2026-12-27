/* ── 7b. 觀賞模式：自動駕駛、自動運鏡，不需要操作 ── */
const W_PLAY=[['drift','山道甩尾','獨自一台，一彎接一彎'],['race','六車競賽','自動比賽，互相超車'],['pack','車陣混戰','十台擠在一起競速'],['cruise','悠閒兜風','正常車速，路上有來車']];
const W_CAM=[['auto','自動導播'],['chase','追車'],['side','並行'],['road','路邊'],['air','空拍'],['hood','車內']];
const W_MUS=[['chill','輕鬆'],['beat','歐陸快歌'],['rock','飆速搖滾'],['synth','霓虹合成'],['dnb','鼓打貝斯'],['taiko','和風戰鼓'],['off','關閉']];
const W_CAR=[[0,'關閉'],[1,'小'],[2,'中'],[3,'大']];
{const d={play:'drift',scene:'random',cam:'auto',mus:'chill',car:1};opt.w={...d,...opt.w};for(const[k,l]of[['play',W_PLAY],['cam',W_CAM],['mus',W_MUS],['car',W_CAR]])if(!l.some(x=>x[0]===opt.w[k]))opt.w[k]=d[k];if(opt.w.scene!=='random'&&!SCENES[opt.w.scene])opt.w.scene='random'}
const W={sceneT:0,camT:0,cam:'chase',tgt:null,rs:0,rw:0,ang:0,busy:false,idle:0,bag:[],lift:0};
const PAINT=[[0x2fb5a5,0xf4efe6],[0xd8d2c4,0xe8402a],[0x27406b,0xf2b632],[0xe88a2e,0x1b2324],[0x8a9aa0,0x27406b]];
const needCars=n=>{while(drawFoe.length<n){const p=PAINT[(drawFoe.length-5)%PAINT.length];drawFoe.push(buildCar(...p,'fr'));/* 影子車固定排最後，CARS[1+i] 才會對到第 i 位對手 */CARS.splice(CARS.length-2,0,CARS.pop())}};
const pickScene=()=>{if(!W.bag.length)W.bag=Object.keys(SCENES).sort(()=>Math.random()-.5);let k=W.bag.pop();if(k===scn)k=W.bag.pop()||Object.keys(SCENES).find(x=>x!==scn);return k};
const wipe=()=>{mkP.fill(0);mkG.attributes.position.needsUpdate=true;prev=null;for(const p of puffs)p.t=0};

/* 把車隊放到指定位置 */
function wPlace(s){const p=opt.w.play,v=p==='cruise'?16:Math.min(paceAt(s)*.8,45);me=newCar();me.s=s;me.v=v;me.w=p==='cruise'?4.3:0;me.gear=4;foes=[];
  const n=p==='race'?5:p==='pack'?(opt.gfx>1?9:6):p==='cruise'?6:0;if(n)castFoes(pickCast(n,true));
  for(let i=0;i<n;i++){const o={...newCar(),...mkFoe(i),off:[.6,-1,1.2,-.5,.2,1.6,-1.6,.9,-.2][i],v};
    if(p==='cruise'){o.way=i<4?-1:1;o.s=o.way<0?s+90+i*110:s+(i===4?70:-60);o.w=o.way*4.3;o.v=o.way<0?15+i:15.5}
    else{const k=i<Math.ceil(n/2)?i+1:-(i-Math.ceil(n/2)+1);o.s=Math.max(5,s+k*(p==='pack'?6.5:11));o.w=p==='pack'?[-4,0,4][(i+2)%3]:i%2?2.4:-2.4}
    foes.push(o)}
  W.tgt=me;W.camT=0;wipe()}
/* 先蓋上布幕再換場，避免看到瞬移 */
function curtain(fn){if(W.busy)return;W.busy=true;$('fade').classList.add('on');setTimeout(()=>{if(state==='watch')fn();setTimeout(()=>{$('fade').classList.remove('on');W.busy=false},120)},620)}
function wJump(scenery){curtain(()=>{if(scenery)setScene(opt.w.scene==='random'?pickScene():opt.w.scene);W.sceneT=0;if(LOOP)setLaps(5);wPlace(scenery&&opt.w.scene==='random'?60+Math.random()*LEN*.5:60);caption()})}
function startWatch(){if(typeof N!=='undefined'&&N.room)leaveRoom();audioOn();applyVol();closeAll();$('menu').hidden=true;$('hud').hidden=true;$('watch').hidden=false;keys.clear();lesson=null;ghost=opt.mode==='ghost'?ghost:null;gs=null;mirR=null;time=0;state='watch';envReset();
  setScene(opt.w.scene==='random'?pickScene():opt.w.scene);if(LOOP)setLaps(5);W.sceneT=0;wPlace(60);caption();wake();try{navigator.wakeLock?.request('screen').then(l=>W.lock=l,()=>{})}catch{}}
function stopWatch(){if(document.fullscreenElement)document.exitFullscreen?.();W.lock?.release?.().catch?.(()=>{});W.lock=null;$('watch').hidden=true;$('fade').classList.remove('on');setScene('dawn');wipe();if(opt.track==='random')setScene('dawn');home()}
const caption=()=>{$('wName').textContent=SCENES[scn].n;$('wSub').textContent=SCENES[scn].p+'・'+W_PLAY.find(x=>x[0]===opt.w.play)[1]+'・'+W_CAM.find(x=>x[0]===opt.w.cam)[1]};
function wake(){W.idle=0;$('watch').classList.remove('quiet')}

/* 自動甩尾：入彎點一下手煞車，彎中用方向維持路線，出彎放開 */
function driftInput(c,f){const i={...autopilot(c,f),nos:false},b=bends.find(b=>c.s<b.s+b.l);
  if(c.dm){const end=b&&b.s+b.l-c.s<26;i.x=end?0:c.dm*clamp(.56-c.dm*(c.w+c.dm*.5)*.13,.2,1);i.gas=1;i.brk=0}
  else if(b&&Math.abs(b.deg)>44&&c.s>b.s-4&&c.s<b.s+b.l*.45&&c.v>17){i.x=Math.sign(b.deg);i.hb=true;i.brk=0;i.gas=1}
  else if(Math.abs(at(c.s+90).k)<.002&&Math.abs(at(c.s).k)<.002&&c.nos>.5)i.nos=c.v<58;
  return i}
function watchTick(dt){wKeys();time+=dt;W.sceneT+=dt;const p=opt.w.play;near.d=99;
  if(p==='cruise'){const lead=foes.find(o=>o.way>0&&o.s>me.s&&o.s-me.s<26),go=Math.min(18.5,paceAt(me.s+10)*.62,lead?lead.v:99);me.brk=go<me.v-.6;me.v+=clamp(go-me.v,-4*dt,1.6*dt);me.s+=me.v*dt;me.w=mix(me.w,4.3,dt);me.st=clamp(at(me.s+5).k*28,-1,1);me.slip=me.d=0;me.h=at(me.s+6).k*2;me.rpm=.2+me.v/70;inp.gas=.25;
    for(const o of foes){o.s+=o.way*o.v*dt;o.h=o.way<0?Math.PI:0;if(o.way<0?o.s<me.s-90:Math.abs(o.s-me.s)>220){o.s=o.way<0?me.s+330+Math.random()*140:me.s+(Math.random()<.5?-70:120);o.v=o.way<0?14+Math.random()*6:15+Math.random()*2}if(o.way>0)o.v=mix(o.v,o.s<me.s&&me.s-o.s<16?me.v*.96:16,dt)}}
  else{const avg=foes.length?foes.reduce((x,o)=>x+o.s,0)/foes.length-me.s:0,f=p==='drift'?.86:clamp(.9+avg/260,.8,1.02),i=driftInput(me,f);
    for(const q of foes){const d=q.s-me.s;if(d>0&&d<20&&Math.abs(q.w-me.w)<2.3&&!me.dm){i.x=clamp(i.x+(q.w>0?-.4:.4),-1,1);if(d<6.5&&me.v>q.v)i.gas=.2}}
    inp=i;drive(me,i,dt,p==='drift'?[1.05,1.1,1.05,1.6]:[1.05,1.1,1,1.25],true);
    const all=[me,...foes];for(const o of foes){driveRival(o,all,dt)}
    for(let x=0;x<all.length;x++)for(let y=x+1;y<all.length;y++)hitPair(all[x],all[y])}
  for(const o of foes){const d=Math.abs(o.s-me.s);if(d<near.d){near.d=d;near.v=o.v}}
  if(!W.busy){if(me.s>LEN-40)wJump(opt.w.scene==='random');else if(opt.w.scene==='random'&&W.sceneT>(p==='cruise'?150:95))wJump(true)}
  W.idle+=dt;if(W.idle>3.5&&!openDlg())$('watch').classList.add('quiet')}

/* 自動運鏡：所有鏡位都用賽道座標，鏡頭不會穿進山壁 */
/* 從鏡頭到車之間取樣，判斷視線有沒有被山壁、地形或明隧道擋住 */
function seen(cs,cw,ch,s,w){const A=pos(cs,cw,ch),B=pos(s,w,.8);for(let i=1;i<9;i++){const t=i/9,x=mix(A[0],B[0],t),y=mix(A[1],B[1],t),z=mix(A[2],B[2],t);let bs=0,bd=1e9;for(let q=Math.min(s,cs)-6;q<=Math.max(s,cs)+6;q+=5){const p=at(q),d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;bs=q}}
    const p=at(bs),l0=-((x-p.x)*Math.cos(p.a)+(z-p.z)*Math.sin(p.a)),/* 路比較窄時，山壁也比較近 */lw=l0+Math.sign(l0)*8.3*(1-kW(bs)),h=y-p.y;if(lw<-8.1&&h<ground(bs,lw)+.25||lw>8&&h<ground(bs,lw)+(lw>11.5?5:.9))return false}return true}
/* 試多個路邊位置，選車子經過時看得最清楚的那個 */
function pickRoad(c){let best=null;const tall=COURSES[CK].city?[1.2,2.6]:[1.2,2.2,3.8,5.4];for(let i=0;i<12;i++){const rs=c.s+38+c.v*.75+Math.random()*38;if(rs>LEN+60)continue;const m=i%2?1:-1,h=tun(rs,6)?1.2:tall[i%tall.length],rw=m*Math.min(h>3?7.9:7.3,7.6*kW(rs)-.25);let v=0;for(const[o,q]of[[-62,1],[-42,1.4],[-24,1.6],[-9,1.6],[14,1],[28,.7]])if(seen(rs,rw,h,rs+o,c.w*.5))v+=q;v=v/7.3-h*.02+Math.random()*.06;if(!best||v>best.v)best={v,rs,rw,h}}return best}
/* 指定跟拍的車手（0＝自動） */
const wDriver=()=>opt.w.play==='race'&&W.pick?W.pick===1?me:foes[W.pick-2]:null;
const wCar=c=>c===me?'主角車':c.name;
/* 操作顯示：被拍的那台車，這一刻實際按了哪些鍵 */
function wKeys(){const c=W.tgt,e=$('wKeys'),on=opt.w.play!=='cruise'&&!!c;e.hidden=!on;if(!on)return;const i=c===me?inp:c.inp||{};$('wWho').textContent=wCar(c)+'　'+Math.round(c.v*3.6)+' km/h　'+(c.gear||1)+' 檔';$('wSt').style.transform='translateX('+(clamp(i.x||0,-1,1)*50)+'%)';
  for(const[k,v]of[['wG',i.gas],['wB',i.brk],['wH',i.hb||c.dm],['wN',c.on]])$(k).classList.toggle('on',!!(v>.05||v===true))}
$('wDrv').onclick=()=>{wake();if(opt.w.play!=='race')return setW('play','race');W.pick=((W.pick||0)+1)%(foes.length+2);W.camT=0;W.tgt=null;caption();if(W.pick)$('wSub').textContent='跟拍：'+wCar(wDriver())};
function cutCam(){const c=opt.w.cam;if(c!=='auto'){W.cam=c;W.camT=1e9;W.tgt=wDriver()||me}else{const L=['chase','chase','side','front','road','road','orbit','air'].filter(x=>x!==W.cam&&!(x==='road'&&performance.now()<(W.noRoad||0))/* 路邊被山壁擋住的路段，先不用路邊鏡頭 */);W.cam=L[Math.random()*L.length|0];W.camT=6+Math.random()*5;W.tgt=wDriver()||(foes.length&&opt.w.play!=='cruise'&&Math.random()<.3?foes.filter(o=>Math.abs(o.s-me.s)<40)[0]||me:me)}
  W.side=Math.random()<.5?-1:1;W.ang=Math.random()*6.3;W.rs=-1;W.camN=(W.camN||0)+1;ca=at(me.s).a}
function watchCam(dt,g){W.camT-=dt;if(W.camT<=0||!W.tgt)cutCam();if(W.cam==='air'&&(tun(W.tgt.s,34)||inF('bridge',W.tgt.s,20))&&opt.w.cam==='auto')W.cam='front';const c=W.tgt,s=c.s,w=c.w,P=new T.Vector3(...pos(s,w)),r=at(s),tall=innerWidth<innerHeight;let C,f=48,ly=.75;g.visible=!(W.cam==='hood');
  if(W.cam==='air'&&opt.w.cam==='auto'&&(W.airT=(W.airT||0)-dt)<=0){W.airT=.3;if(!seen(s-25,-2,11.5,s,w)){W.cam='chase';W.camN=(W.camN||0)+1}}
  const tw=x=>clamp(x,-7.5,7.2);
  if(W.cam==='chase'){const want=r.a+(c.d||0)*.7+(c.slip||0)*.3;ca=mix(ca,want,1-Math.exp(-6*dt));const D=tall?8:6.2;C=[P.x+Math.sin(ca)*D,P.y+1.7+r.g*D,P.z-Math.cos(ca)*D];P.x-=Math.sin(ca)*5;P.z+=Math.cos(ca)*5;P.y-=r.g*5;f=58}
  else if(W.cam==='hood'){const A=r.a+c.h;C=[P.x-Math.sin(A)*.4,P.y+1.12,P.z+Math.cos(A)*.4];const A2=mix(A,at(s+14).a,.5);P.x-=Math.sin(A2)*9;P.z+=Math.cos(A2)*9;P.y-=r.g*9;ly=.95;f=66}
  else if(W.cam==='side'){const side=w>2.5?-1:w<-2.5?1:W.side;C=pos(s+2.2+Math.sin(time*.4)*1.6,tw(w+side*5.4),1+Math.sin(time*.3)*.25);f=tall?74:54}
  else if(W.cam==='front'){C=pos(s+7.5,tw(w*.6+W.side*2.2),1.15);f=tall?62:46}
  else if(W.cam==='orbit'){W.ang+=dt*.32;C=pos(s-Math.cos(W.ang)*7,tw(w+Math.sin(W.ang)*7),1.5);f=tall?66:50}
  else if(W.cam==='air'){C=pos(s-25+Math.sin(time*.15)*5,-2+Math.sin(time*.1)*5,tun(s,34)?4.6:11.5);f=tall?58:46}
  else{W.seeT=(W.seeT||0)-dt;if(W.seeT<=0&&W.rs>0){W.seeT=.2;W.blind=seen(W.rs,W.rw,W.rh,s,w)?0:(W.blind||0)+.2}
    if(W.rs<0||s-W.rs>34||W.rs-s>160||W.blind>.3){if(opt.w.cam==='auto'&&W.rs>0){W.camT=0;if(W.blind>.3)W.noRoad=performance.now()+15000}const b=pickRoad(c);W.blind=0;if(b){W.rs=b.rs;W.rw=b.rw;W.rh=b.h}else{W.rs=s+50;W.rw=7;W.rh=2}if(opt.w.cam==='auto'&&(!b||b.v<.62)){W.camT=0;W.noRoad=performance.now()+15000}W.snap=1}C=pos(W.rs,W.rw,W.rh);const D=Math.hypot(C[0]-P.x,C[2]-P.z);f=clamp(2*Math.atan((tall?5:3.6)/Math.max(D,4))*57.3,9,66)}
  /* 近距離鏡位若和其他車重疊，就把鏡頭升高 */
  if('side front orbit chase'.includes(W.cam)){const ds=W.cam==='chase'?-6.2:W.cam==='front'?7.5:W.cam==='side'?2.2+Math.sin(time*.4)*1.6:-Math.cos(W.ang)*7,q=at(s+ds),cw=-(C[0]-q.x)*Math.cos(q.a)-(C[2]-q.z)*Math.sin(q.a);
    const hit=[me,...foes].some(o=>o!==c&&Math.abs(o.s-s-ds)<4.2&&Math.abs(o.w-cw)<2);W.lift=mix(W.lift,hit?1.9:0,W.camT0!==W.camN?1:1-Math.exp(-5*dt));W.camT0=W.camN;C[1]+=W.lift}
  if('chase side front orbit'.includes(W.cam))camFix(C,s);cam.position.set(...C);look.set(P.x,P.y+ly,P.z);cam.lookAt(look);fov=W.cam==='road'&&!W.snap?mix(fov,f,1-Math.exp(-7*dt)):f;W.snap=0}

/* 控制列 */
$('wOpt').onclick=()=>openSheet('watchSet');$('wNext').onclick=()=>{wake();if(opt.w.scene!=='random'){const k=Object.keys(SCENES);setW('scene',k[(k.indexOf(opt.w.scene)+1)%k.length])}else wJump(true)};
$('wCam').onclick=()=>{wake();const i=W_CAM.findIndex(x=>x[0]===opt.w.cam);setW('cam',W_CAM[(i+1)%W_CAM.length][0])};
$('wFull').onclick=()=>{wake();try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p?.catch?.(()=>{})}catch{}};$('wExit').onclick=stopWatch;
for(const e of['pointermove','pointerdown'])$('watch').addEventListener(e,wake);
function setW(k,v){opt.w={...opt.w,[k]:v};save();refresh();if(state!=='watch'){if(k==='scene'&&v!=='random')setScene(v);return}
  if(k==='cam'){W.camT=0;caption()}else if(k==='car')applyVol();else if(k==='mus')music();else if(k==='scene')wJump(true);else curtain(()=>{wPlace(60);caption()})}
