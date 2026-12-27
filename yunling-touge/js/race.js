/* ── 6. 比賽流程 ── */
let enMin=0,state='menu',me=newCar(),foes=[],ghost=null,gs=null,left=0,time=0,cp=0,cnt=0,msgT=0,splits=[],rank=1,lastHit=0,gasAt=9,rec=[],order=[],swing=0,last500=false;me.s=90;me.v=30;
const DT=.8;   /* 影子車每 0.8 秒記一點 */
const say=(t,d=1.2)=>{$('msg').textContent=t;$('msg').className=state==='race'&&(time>2||me.s>60)?'mini':t.length>4?'long':'';msgT=d};
const marks=()=>{$('bar').querySelectorAll('.cp').forEach(e=>e.remove());CPS.slice(0,-1).forEach(s=>{const i=document.createElement('i');i.className='cp';i.style.left=s/LEN*100+'%';$('bar').append(i)})};
/* 對手名牌：浮在車頂上，看得到誰在哪、差幾公尺；偶爾冒出一句台詞。位置不夠時才新增 */
const nmTags=[],dots=[];function foeSlot(i){const c='#'+FOES[i][1].toString(16).padStart(6,'0');if(!nmTags[i]){const e=document.createElement('div');e.className='tag';e.hidden=true;for(const t of['b','span','i','em'])e.append(document.createElement(t));e.lastChild.hidden=true;$('tags').append(e);nmTags[i]=e;const d=document.createElement('i');$('bar').prepend(d);dots[i]=d}nmTags[i].style.setProperty('--c',c);dots[i].style.background=c;if(typeof FC!=='undefined')FC[i]=c}
FOES.forEach((_,i)=>foeSlot(i));const tV=new T.Vector3();
function nameTags(){const on=opt.tag!==false&&(state==='race'||state==='count')&&opt.mode!=='time'&&opt.mode!=='learn';const used=[];nmTags.map((e,i)=>[e,i,foes[i]?dS(foes[i].s-me.s):1e9]).sort((a,b)=>a[2]-b[2]).forEach(([e,i,d])=>{const o=foes[i];if(!on||!o||o.gone||d<2||d>150){if(!e.hidden)e.hidden=true;return}const g=CARS[i+1].g;tV.copy(g.position);tV.y+=1.95;tV.project(cam);if(tV.z>1||Math.abs(tV.x)>1.05||Math.abs(tV.y)>1.05){HD(e,true);return}
  HD(e,false);/* 只有最近三台顯示名字，其餘縮成名次小點，不擋前面的路 */const dot=used.length>=(CBN.on?2:3)||d>75;if(e._d!==dot){e._d=dot;e.classList.toggle('dot',dot)}const k=clamp(1.02-d/260,.62,1),hw=dot?0:(o.name.length*14+76)/2*k+6,X=hw&&hw*2<szW?clamp((tV.x*.5+.5)*szW,hw,szW-hw):(tV.x*.5+.5)*szW;/* 靠近螢幕邊緣時往內收，名字不會被切掉 */let Y=(-tV.y*.5+.5)*szH;if(!dot)for(const q of used)if(Math.abs(q[0]-X)<150&&Math.abs(q[1]-Y)<27)Y=q[1]-28;used.push([X,Y]);e.style.transform='translate('+X.toFixed(1)+'px,'+Y.toFixed(1)+'px) translate(-50%,-100%) scale('+k.toFixed(2)+')';{const q=clamp((150-d)/40,0,1).toFixed(1);if(e._o!==q){e._o=q;e.style.opacity=q}}const q=e.children[3],sy=o.sayT>0&&(szW>szH||Y>szH*.36)?o.say:'';TX(q,sy);HD(q,!sy);/* 距離數字一秒更新四次就夠看 */if(mmN%15===i%15||!e._t0){e._t0=1;TX(e.children[0],order.indexOf(o)+1);if(!dot){TX(e.children[1],o.name);TX(e.children[2],Math.round(d)+' m')}}})}
const lights=n=>{$('lights').hidden=n<0;[...$('lights').children].forEach((e,i)=>e.className=n===9?'g':i<n?'r':'')};

/* 挑戰碼：暱稱、調校、時間、行車軌跡壓成一串文字 */
function encode(){const b=[],nm=new TextEncoder().encode(opt.name||'朋友').slice(0,24);b.push(nm.length,...nm,...runTune.map(v=>Math.round(v*100)),opt.assist?1:0,Object.keys(SCENES).indexOf(scn));const c=Math.round(time*100);b.push(c>>8,c&255);let q=0;
  for(const[s,w]of rec){const d=clamp(Math.round((s-q)/.28),0,255);q+=d*.28;b.push(d,clamp(Math.round((w+6.5)/13*255),0,255))}
  b.push(b.reduce((a,x)=>(a*31+x)%251,7));return'Y4'+btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function decode(txt){try{const m=txt.match(/Y(4)([\w-]{60,4000})/);if(!m)return null;const b=[...atob(m[2].replace(/-/g,'+').replace(/_/g,'/'))].map(c=>c.charCodeAt(0)),k=b.pop();if(b.reduce((a,x)=>(a*31+x)%251,7)!==k)return null;
  let i=1+b[0];const name=new TextDecoder().decode(new Uint8Array(b.slice(1,i))).slice(0,8),tune=b.slice(i,i+4).map(v=>clamp(v/100,.5,1.7));i+=4;const assist=!!b[i++],track=Object.keys(SCENES)[b[i++]];if(!track)return null;const t=(b[i]*256+b[i+1])/100;i+=2;let q=0;const pts=[];for(;i+1<b.length;i+=2){q+=b[i]*.28;pts.push([q,b[i+1]/255*13-6.5])}
  return t>30&&pts.length>30&&Math.abs(q-lenOf(SCENES[track].course))<90?{name,track,tune,assist,t,pts}:null}catch{return null}}
function ghostAt(g,t){const i=Math.min(t/DT,g.pts.length-1),n=Math.min(i|0,g.pts.length-2),a=g.pts[n],b=g.pts[n+1],f=i-n;const v=(b[0]-a[0])/DT;return{...newCar(),s:mix(a[0],b[0],f),w:mix(a[1],b[1],f),v,h:Math.atan2((b[1]-a[1])/DT,Math.max(v,9))}}

let runTune=opt.tune,runAssist=true,lesson=null,backMode='race';
const LB=bends.find(b=>b.deg===140);
const flash=()=>{const f=$('flash');f.style.transition='none';f.style.opacity=.85;f.offsetWidth;f.style.transition='';f.style.opacity=0};
function startLesson(i=0){auto=false;if(opt.mode!=='learn')backMode=opt.mode;opt.mode='learn';runTrack='dawn';start();lesson={i:0,a:0,b:0,t:0,n:0,why:''};me.s=20;state='race';lights(-1);layout();if(i)step2(i)}
function step2(i,why=''){const L=lesson;if(i===3&&why)L.n++;beep(why?240:900,.2);L.i=i;L.t=0;L.why=why;if(i===3||i===6){flash();const old=me;me=newCar();me.gear=3;me.rpm=.6;me.w=i===3?1.2:0;me.s=i===3?LB.s-62:30;me.v=i===3?25:32;me.nos=i===6?1:.25;me.max=old.max;me.dist=old.dist;prev=null}}
function lessonTick(dt){const L=lesson,S=L.i>=3&&L.i<6?.72:1;time+=dt;L.t+=dt;const j={...inp};if(L.i===3&&me.s<LB.s-14||L.i<3)j.hb=false;
  drive(me,j,dt*S,[1,1,1,1],true);
  if((L.i<3||L.i===6)&&me.s>310){flash();me.s-=240;prev=null}
  const right=inp.x>.5,leftK=inp.x<-.5,G=keyName('gas'),A=touchOn&&opt.autoGas,X=touchOn?(opt.tsteer?'按住 ▶':'左側往右拖住'):padOn?'左搖桿往右推住':'按住 →',H=keyName('hb');want=[];
  const bad=why=>step2(3,why+(L.n>1?'　別急，第 '+(L.n+2)+' 次':''));
  if(L.i===0){want=['gas'];coach('1／7　踩油門',A?'手機會自動踩油門，等車子加速到 100 km/h':'按住 '+G+'，加速到 100 km/h');if(me.v>27.8)step2(1)}
  else if(L.i===1){want=['x'];coach('2／7　左右轉向',(touchOn?(opt.tsteer?'用左下箭頭，':'手指放在畫面左側拖曳，'):'用 '+keyName('x')+' ')+'往左、往右各打一次方向'+(L.a?'（左 完成）':'')+(L.b?'（右 完成）':''));if(leftK)L.a=1;if(right)L.b=1;if(L.a&&L.b&&L.t>.6)step2(2)}
  else if(L.i===2){want=['brk'];coach('3／7　煞車','按住 '+keyName('brk')+'，減到 60 km/h 以下。進急彎前都要先煞車');if(me.v<16.5&&inp.brk)step2(3)}
  else if(L.i===3){const go=me.s>LB.s-14;want=go?['gas','x','hb']:['gas'];coach(go?'就是現在':'4／7　甩出車尾',go?X+'，同時點一下 '+H:'前面是右彎。'+(A?'':'踩住 '+G+'，')+'等提示出現再動作',L.why);
    if(me.dm>0&&me.slip>.2)step2(4);else if(me.dm<0)bad('方向反了，這個彎要往右');else if(me.hit>.2||me.s>LB.s+95)bad(inp.hb||L.t<2?'方向要先按住，再點甩尾鍵':'沒甩出來：方向和甩尾鍵要一起按')}
  else if(L.i===4){want=['gas','x'];coach('5／7　維持甩尾','放開 '+H+(A?'，左手繼續往右':'，油門和右轉繼續按住')+'。方向打越多越往內切，稍微反打角度會變淺、往外走；太快可以輕踩煞車，不會中斷甩尾');if(me.dm)L.h=(L.h||0)+dt;if(L.h>1.25){L.h=0;step2(5)}else if(!me.dm){L.h=0;bad(me.hit>.2?'撞到護欄了，甩尾鍵點一下就好，不要一直按':!inp.gas?'油門放掉就會停止甩尾':'方向太早放開了')}}
  else if(L.i===5){want=['gas'];coach('6／7　回正出彎',(touchOn?'放開左手':padOn?'放開搖桿':'放開方向鍵')+'，車頭馬上回正。往反方向持續打一下也可以');if(!me.dm&&Math.abs(me.slip)<.08){step2(6)}else if(me.hit>.2||L.t>5)bad('出彎時記得放開方向')}
  else{want=['gas','nos'];coach('7／7　氮氣','剛才甩尾已經存了氮氣。'+(A?'':'踩住油門，')+'按住 '+keyName('nos')+' 衝刺');if(me.on)L.h=(L.h||0)+dt;if(L.h>1.1){state='end2';want=[];coach();caps(false);opt.learned=true;save();beep(1175,.6);
    show({title:'教學完成',text:'甩尾、跟在前車後方和超車都會累積氮氣。',buttons:[['開始比賽',()=>{lesson=null;opt.mode='race';save();runTrack=pickTrack();start()}],['再練甩尾',()=>{lesson=null;startLesson(3)}],['主選單',home]]})}}
}
const layout=()=>{touchMode();const on=opt.mir&&(opt.mode==='race'||opt.mode==='endu'||opt.mode==='gp'||opt.mode==='net'||opt.mode==='ghost');$('hud').classList.toggle('m',on);for(const i of['tl','tr','bar','map'])$(i).hidden=opt.mode==='learn'||opt.mode==='school';const b=$('mir').getBoundingClientRect();mirR=on&&b.width?{x:b.left+4,y:innerHeight-b.bottom+4,w:b.width-8,h:b.height-8}:null};
let mirR=null,tipT=0,tipS='';
function tips(dt){ if(opt.mode==='learn'||opt.mode==='school')return;if(SIM.on&&!auto)return simTips(dt);if(auto){caps(false);return coach('','電腦代駕中，按任意方向或踏板接手')}want=[];if(state!=='race'&&state!=='count'||!opt.hint||msgT>0&&state==='race'){coach();caps(opt.hint&&state==='count');return}
  caps(time<14);if(ENV.tyres&&ENV.pit&&(me.tw||0)>.6&&state==='race'){const d=((ENV.pit[0]-wr(me.s))%LOOP+LOOP)%LOOP;if(d<420||inPit(me.s))return coach('','輪胎剩 '+Math.round(100-me.tw*100)+'%：起終點直線靠右，減速停進藍色 PIT 框換胎')}if(state==='count')return coach('',cnt>1.2?'綠燈亮起前一刻按'+(touchOn&&opt.autoGas?'住 '+keyName('nos'):'住 '+keyName('gas'))+'，可以完美起步':'準備起步');
  const t=bends.find(t=>t.s+t.l*.55>me.s),d=t?t.s-me.s:999;let s='';
  if(t&&Math.abs(t.deg)>90&&d<(t.v<24?170:120)){const sp=Math.min(34,t.v*1.12);if(me.v>sp+4&&d>15){s='髮夾彎，先按 '+keyName('brk')+' 減到 '+Math.round(sp*.36)*10;want=['brk']}else if(d<25&&!me.dm){s='按住 '+(t.deg>0?'右':'左')+'轉，點一下 '+keyName('hb')+' 甩尾';want=['x','hb']}else if(me.dm)s=touchOn&&opt.autoGas?'出彎時放開左手':'油門踩住，出彎放開方向'}
  else if(me.nos>.55&&d>130&&!me.on){s='直線到了，按住 '+keyName('nos')+' 噴氮氣';want=['nos']}
  else if(me.draft&&!touchOn)s='正在吃尾流加速，靠近後再切出去超車';
  if(s!==tipS){if(tipT>0&&s===''){tipT-=dt;s=tipS}else{tipS=s;tipT=.8}}coach('',s)}
function rearInfo(){let n=null;for(const o of foes){const d=dS(me.s-o.s);if(d>-3&&d<45&&(!n||d<dS(me.s-n.s)))n=o}const on=n&&(opt.mode==='race'||opt.mode==='endu'||opt.mode==='gp'||opt.mode==='net')&&state==='race',e=$('rear');e.hidden=!on||!mirR;
  if(on&&mirR){const d=dS(me.s-n.s),q=n.w-me.w;e.textContent=n.name+' '+(d<4.5?'並排':Math.round(d)+' m')+(q>1.2?' 右':q<-1.2?' 左':' 正後');e.className='sm'+(d<14?' near':'')}
  let L=false,Rr=false;if(state==='race')for(const o of foes){const d=dS(me.s-o.s);if(d>-3.5&&d<8&&Math.abs(o.w-me.w)<4.2&&Math.abs(o.w-me.w)>.9){if(o.w<me.w)L=true;else Rr=true}}$('sL').classList.toggle('on',L);$('sR').classList.toggle('on',Rr)}

function start(){ if(opt.mode==='learn'&&lesson)return lesson=null,startLesson();if(opt.mode==='school'&&!SCH.boot)return SCH.again();
  if(opt.mode!=='net'&&typeof N!=='undefined'&&N.room)leaveRoom();/* 自己另開一場就退出房間 */
  if(opt.mode!=='learn')lesson=null;simSetup();if(opt.mode==='ghost')runTrack=ghost.track;if(opt.mode==='endu'&&!isCir(runTrack))runTrack='lemans';setScene(runTrack);setLaps(opt.mode==='endu'?99:opt.mode==='race'?opt.laps:opt.mode==='net'?N.laps:opt.mode==='gp'?(GP.q?1:opt.laps):TLAP);marks();shufS=MSTY[2+(Math.random()*5|0)][0];LRN.begin(runTrack+(typeof NEWROAD!=='undefined'&&NEWROAD[runTrack]?NEWROAD[runTrack]>1?'r'+NEWROAD[runTrack]:'2':''));audioOn();applyVol();closeAll();$('menu').hidden=true;$('hud').hidden=false;keys.clear();document.activeElement?.blur();window.scrollTo(0,0);unzoom();
  runTune=opt.mode==='ghost'?ghost.tune:opt.mode==='net'&&presetOf()==='自訂'?[1,1,1,1]:[...opt.tune];if(opt.mode!=='net'&&opt.mode!=='ghost')runTune=carTune(opt.car,runTune);setKind(CARS[0],opt.car);setKind(CARS.at(-1),opt.car);runAssist=opt.mode==='ghost'?ghost.assist:opt.assist;
  me=newCar();const R=opt.mode==='race'||opt.mode==='endu'||opt.mode==='gp'&&!GP.q;me.w=R?2.2:0;enMin=0;
  /* 對手：每場依賽道與宿敵排人；線上固定用基本五位，雙方才會一致 */if(opt.mode==='net')castFoes(BASE5,BASE5.map(k=>RVBY[k].cars[0]));else if(R){const ids=opt.mode==='gp'?gpCast():pickCast(foeCount()),ra=RALLY.includes(runTrack);castFoes(ids,ra?ids.map((k,i)=>i%2===0?'rally':RVBY[k].cars[Math.random()*3|0]):null)}
  foes=R?FOES.map((f,i)=>({...mkFoe(i),...gridAt(i,FOES.length),wait:[.34,.28,.22,.17,.12][opt.level]+Math.random()*.2})):[];rvBegin();
  CARS.forEach(c=>c.dU&&(c.dU.value=0));DIRTC.value.set(COURSES[CK].road||0x6a5238).multiplyScalar(.7);if(opt.mode==='gp')gpGrid();left=SIM.on?Math.round(START*1.5):START;time=0;cp=0;cnt=4.2;splits=[];rank=foes.length+1;lastHit=0;gasAt=9;rec=[];last500=false;swing=0;mkP.fill(0);mkG.attributes.position.needsUpdate=true;prev=null;state='count';$('msg').textContent='';lights(0);envBegin();sortCars();coach();layout();trkCard();engWarm();RLOG.begin() }
let resumeTo='race';
/* 開場賽道卡：這一場跑哪裡、多長、什麼天氣，路線縮圖 */
function trkCard(){const c=$('trk');c.hidden=opt.mode==='learn'||opt.mode==='school';if(c.hidden)return;const k=runTrack,S=SCENES[k],rnd=opt.mode==='gp'?'第 '+(opt.gp.r+1)+' 站'+(GP.q?'　排位賽':'　正賽'):opt.mode==='net'?(N.cfg?.t==='random'?'隨機選到':'線上比賽'):opt.track==='random'?'隨機選到':'本場賽道',km=lapOf(S.course)/1000;
  $('tkK').textContent=rnd;$('tkN').textContent=S.n;$('tkP').textContent=[S.p,LOOP?'一圈 '+km.toFixed(1)+' km':(LEN/1000).toFixed(1)+' km',LOOP&&opt.mode!=='endu'&&!GP.q?Math.max(1,Math.round(LEN/LOOP))+' 圈':'',ENV.wet>.3?'雨天':S.snowy?'雪地':COURSES[CK].gravel?'碎石路':'',foes.length?'對手 '+foes.length+' 人':''].filter(Boolean).join('・');$('tkM').innerHTML=routeSvg(k)}
function pause(){if(opt.mode==='net'&&(state==='race'||state==='count')){keys.clear();return show({title:'比賽進行中',text:'線上比賽不能暫停，您的車還在跑。',buttons:[['回到比賽',closeAll],['退出比賽',()=>{leaveRoom();home()}]]})}
  if(state!=='race'&&state!=='count')return;resumeTo=state;state='pause';keys.clear();Object.assign(tch,{x:0,gas:0,brk:0,hb:0,nos:0});pausePanel()}
function resume(){closeAll();state=resumeTo;last=performance.now();layout()}
const pausePanel=()=>show({title:'暫停',text:opt.mode==='school'?'':SCENES[runTrack].n,buttons:[['繼續',resume],['重新開始',start],...(opt.mode==='school'?[['換課程',()=>{home();SCH.open()}]]:[]),['設定',()=>openSheet('settings')],['主選單',home]]});
function home(){auto=false;if(opt.mode==='net')netQuit();if(opt.mode==='learn'){opt.mode=backMode;lesson=null}if(opt.mode==='school'){SCH.off();opt.mode=backMode}SIM.on=false;SIM.gear=0;$('hud').classList.remove('sim','school');coach();caps(false);closeAll();clearTags();envReset();state='menu';$('menu').hidden=false;$('hud').hidden=true;lights(-1);foes=[];if(opt.track!=='random'&&!N.room)setScene(opt.track);me=newCar();me.s=90;me.v=30;refresh();$('go').focus()}
function sortCars(){order=[me,...foes].sort((a,b)=>(a.fin||1e9)-(b.fin||1e9)||b.s-a.s);return order.indexOf(me)+1}
/* 和最接近的對手差多少，佔總時間的比例；正＝領先 */
/* 對手完賽時間：沒跑完的用整場平均配速推算，名次在前的一定比較早到 */
const etaOf=o=>o.fin||Math.max(time,1)*LEN/Math.max(o.s,60);
function gapPct(){const eta=etaOf;if(!foes.length)return 0;if(opt.mode==='endu')return 0;const b=Math.min(...foes.map(eta));return clamp((b-time)/time,-.2,.2)}
function end(ok,why){ state='end';RLOG.end(ok);let nr=false;if(opt.mode==='net'){netEnd(ok);coach();caps(false);closeAll();$('hud').classList.remove('m');SFX.win(ok?rank:9);if(ok&&rank<=3)FX.party();say(ok?(rank===1?'冠軍':'第 '+rank+' 名'):why,2);return setTimeout(()=>{if(state==='end'){$('msg').textContent='';netPanel()}},2200)}coach();caps(false);$('hud').classList.remove('m');if(!auto&&!SIM.on&&ok&&(opt.mode==='race'||opt.mode==='endu'))BAL.up(rank,gapPct());const learned=opt.mode!=='ghost'&&opt.mode!=='endu'&&!auto&&!SIM.on&&!ENV.wx&&LRN.end(ok,time/(LOOP?LAPS:1));if(learned&&opt.learn)setTimeout(()=>say('對手學會了你這一趟的跑法',2.2),1400);if(opt.mode==='gp')return gpEnd(ok);const EN=opt.mode==='endu',R=opt.mode==='race'||EN,k=bk(),b=opt.best[k];
  if(ok&&!auto&&opt.mode!=='ghost'&&(!b||(R?rank<b.p||rank===b.p&&time<b.t:time<b.t))){opt.best[k]={t:time,sp:splits.slice(),...(R?{p:rank}:{})};nr=true;save()}
  const win=ok&&(R?rank===1:opt.mode==='ghost'?time<ghost.t:true);SFX.win(ok?(R?rank:win?1:4):9);if(ok&&(R?rank<=3:win))FX.party();
  const G=opt.mode==='ghost'&&ok?time-ghost.t:0;say(!ok?why:R?(rank===1?'冠軍':'第 '+rank+' 名'):opt.mode==='ghost'?(G<0?'擊敗 '+ghost.name:'輸給 '+ghost.name):'完賽',2.4);
  const rows=EN?order.map((c,i)=>[(i+1)+'　'+(c===me?'您':c.name),(Math.max(0,c.s-LINE)/LOOP).toFixed(2)+' 圈',c===me]):R?order.map((c,i)=>[(i+1)+'　'+(c===me?'您':c.name),c===me?fmt(time):c.fin?'-'+(time-c.fin).toFixed(2):'約 +'+Math.max(0,etaOf(c)-time).toFixed(2),c===me])
    :opt.mode==='ghost'&&ok?[['您',fmt(time)],[ghost.name,fmt(ghost.t)],['差距',(G<0?'':'+')+G.toFixed(2)]]:[['總時間',fmt(time)],...splits.map((t,i)=>['第 '+(i+1)+(LOOP?' 圈':' 區段'),fmt(t-(splits[i-1]||0))])];
  rows.push(['最高時速',Math.round(me.max*3.6)+' km/h'],['甩尾距離',Math.round(me.dist)+' m']);
  const grown=R&&ok&&!auto?rvGrow(order):[];for(const g of grown.slice(0,3))rows.push([g.o.name+'　進步',ATT.find(a=>a[0]===g.k)[1]+' '+Math.round(g.a)+' → '+Math.round(g.b)]);const S=state;setTimeout(()=>{if(state!==S)return;$('msg').textContent='';show({title:!ok?why:R?(rank===1?'冠軍':'第 '+rank+' 名'):opt.mode==='ghost'?(G<0?'您贏了':'差一點'):nr?'新紀錄':'完賽',text:SCENES[scn].n+(R?'・對手強度：'+LEVELS[opt.level][0]:''),rows,share:ok&&!R,buttons:[...(R&&ok&&rank===1&&opt.level<LEVELS.length-1?[['提高到「'+LEVELS[opt.level+1][0]+'」再比',()=>{setOpt('level',opt.level+1);start()}]]:[]),['再跑一次',start],...(R?[['車手名冊',()=>{home();rvOpen()}]]:[]),...(R&&RLOG.n?[['比賽紀錄',()=>{logOpen()}]]:[]),['更換模式',()=>{home();openSheet('modes')}],['主選單',home]]})},2600) }
function tick(dt){
  if(state==='watch')return watchTick(dt);
  if(state==='menu'){drive(me,$('garage').open?{...autopilot(me,.8),gas:0,brk:1,nos:false}:autopilot(me,.8),dt,[1,1,1,1],true);if(me.s>LEN-60){me=newCar();me.s=90;me.v=30}return}
  if(state==='count'){const a=Math.ceil(cnt);cnt-=dt;const n=Math.ceil(cnt);if(n!==a&&n>0&&n<4){lights(4-n);SFX.count()}
    me.rpm+=((inp.gas?.82:.15)-me.rpm)*(1-Math.exp(-7*dt));if(inp.gas){if(gasAt===9)gasAt=cnt}else gasAt=9;
    if(cnt<=0){state='race';lights(9);SFX.go();const p=gasAt<.4&&!SIM.on;if(SIM.on){me.nos=0;simInit(me,1,0).eng=(simCar(opt.car).idle+me.rpm*(simCar(opt.car).red-simCar(opt.car).idle))/RT}if(p){me.v=11;me.nos=Math.min(1,me.nos+.25)}say(p?'完美起步':'出發',1)}return}
  if(state==='end'){drive(me,{...autopilot(me,.6),gas:0,brk:.45,nos:false},dt,runTune,true);if(opt.mode==='net'){time+=dt;netCars(dt);return}for(const o of foes){driveRival(o,[me,...foes],dt);if(!o.fin&&o.s>=LEN)o.fin=time+.01}return}
  if(state!=='race')return;
  if(lesson)return lessonTick(dt);if(SCH.on)return SCH.tick(dt);
  time+=dt;envTick(dt);if(time>1.2&&!$('lights').hidden)lights(-1);if(time>2.4&&!$('trk').hidden)$('trk').hidden=true;
  if(COURSES[CK].gravel){const up=(c,v)=>{if(c?.dU)c.dU.value=Math.min(.85,c.dU.value+v*dt*.003)};up(CARS[0],me.v);foes.forEach((o,i)=>up(CARS[1+i],o.v))}if(time>=rec.length*DT)rec.push([me.s,me.w]);if(!auto&&!SIM.on&&opt.mode!=='endu'&&(opt.mode==='race'||opt.mode==='time'||opt.mode==='gp'))LRN.rec(me);
  if(auto)inp=autoDrive(me);
  me.draft=0;near.d=99;for(const o of foes){const d=dS(o.s-me.s);if(d>4&&d<34&&Math.abs(o.w-me.w)<1.9&&me.v>25&&!SIM.on)me.draft=1;if(Math.abs(d)<near.d){near.d=Math.abs(d);near.v=o.v}}
  meDrive(inp,dt);
  if(foes.length&&opt.mode!=='net')rvTick(dt);RLOG.tick(dt);
  if(foes.length){if(opt.mode==='net'){netCars(dt);netHit(dt)}else{const all=[me,...foes];for(const o of foes)if(time>o.wait)driveRival(o,all,dt);for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)hitPair(all[i],all[j]);
    for(const o of foes)if(!o.fin&&o.s>=LEN)o.fin=time}
    const n=sortCars();if(opt.mode!=='net')order.forEach((o,i)=>{if(o!==me&&time>3&&o.rk!=null&&i<o.rk)o.nos=Math.min(1,o.nos+.18);o.rk=i});/* 超車存氮氣，對手也有 */if(n!==rank){if(time>3){if(n<rank){if(!SIM.on)me.nos=Math.min(1,me.nos+.18);say(n===1?'奪下第一':'超車　第 '+n+' 名',1);SFX.up()}else{say('掉到第 '+n+' 名',1);SFX.down()}}rank=n}}
  if(!last500&&me.s>LEN-500){last500=true;say(foes.length?(rank===1?'最後 500 m　守住':'最後 500 m　全力衝刺'):'最後 500 m',1.6);beep(1040,.4)}
  if(opt.mode==='time')left-=dt;
  if(me.s>=CPS[cp]){splits.push(time);const b=opt.best[bk()],d=opt.mode==='ghost'?time-ghostTime(CPS[cp]):b&&b.sp&&!foes.length?time-b.sp[cp]:null;cp++;
    if(cp===CPS.length){rec.push([me.s,me.w]);if(foes.length){me.fin=time;rank=sortCars()}return end(true)}
    const dl=d==null?'':(d<0?'快 ':'慢 ')+Math.abs(d).toFixed(2)+' 秒';if(LOOP){const lt=time-(splits[cp-2]||0);say((cp===CPS.length-1?'最後一圈':'第 '+(cp+1)+' 圈')+'　'+fmt(lt),2)}if(opt.mode==='time'){const bn=Math.round(BONUS[cp-1]*(SIM.on?1.5:1));left+=bn;if(!LOOP)say('加時 '+bn+' 秒　'+dl,1.6)}else if(dl)say(dl,1.6);SFX.lap()}
  if(opt.mode==='time'&&left<=0){left=0;end(false,'時間到')}
  /* 耐久賽：時間到時，跑最遠的贏 */
  if(opt.mode==='endu'){const rm=opt.endT*60-time,m=Math.ceil(rm/60);if(m!==enMin&&time>2){enMin=m;if(m<=5||m%5===0)say(rm<=60?'最後 1 分鐘':'剩 '+m+' 分鐘',1.6)}if(rm<=0){rank=sortCars();return end(true)}} }
const ghostTime=s=>{const p=ghost.pts;let i=1;while(i<p.length-1&&p[i][0]<s)i++;return(i-1+(s-p[i-1][0])/Math.max(p[i][0]-p[i-1][0],1))*DT};

/* 電腦代駕：觀看模擬比賽用，玩家一操作就交還 */
let auto=false;
function autoDrive(c){const i=inp;if(Math.abs(i.x)>.3||i.brk>.3||i.hb||!touchOn&&i.gas>.3){auto=false;say('換您開',1);return i}const j=driftInput(c,[.9,.94,.97,.99][opt.level]);for(const q of foes){const d=dS(q.s-c.s);if(d>0&&d<22&&Math.abs(q.w-c.w)<2.4&&!c.dm)j.x=clamp(j.x+(q.w>0?-.4:.4),-1,1)}return j}

/* ── 世界大獎賽：六站，每站先跑一圈排位賽決定起跑位置，再跑正賽拿積分 ── */
const GP={q:true,grid:null},GPTS=[10,8,6,4,2,1],ME='您';
const gpNew=()=>{const cast=pickCast(foeCount());return{r:0,cast,pts:Object.fromEntries([ME,...cast.map(k=>RVBY[k].n)].map(n=>[n,0])),wins:0,log:[]}};
const gpCast=()=>opt.gp.cast?.every(k=>RVBY[k])?opt.gp.cast:BASE5;
const gpTrack=()=>CIRCS[opt.gp.r];
const gpTable=()=>Object.entries(opt.gp.pts).sort((a,b)=>b[1]-a[1]);
function gpOpen(){if(!opt.gp||!opt.gp.pts||!(opt.gp.r<CIRCS.length))opt.gp=gpNew();save();setScene(gpTrack());GP.grid=null;gpBrief()}
function gpBrief(){const k=gpTrack(),S=SCENES[k];show({title:'第 '+(opt.gp.r+1)+' 站　'+S.n,text:S.p+'・一圈 '+(lapOf(S.course)/1000).toFixed(1)+' km・正賽 '+opt.laps+' 圈・對手 '+LEVELS[opt.level][0],rows:opt.gp.r?gpTable().map(([n,p],i)=>[(i+1)+'　'+n,p+' 分',n===ME]):[],
  buttons:[['排位賽',()=>gpGo(true)],['跳過排位，從最後起跑',()=>{GP.grid=[...gpCast().map(k=>RVBY[k].n),ME];gpGo(false)}],...(opt.gp.r?[['重新開始賽季',()=>{opt.gp=gpNew();gpOpen()}]]:[]),['主選單',home]]})}
function gpGo(q){GP.q=q;runTrack=gpTrack();opt.mode='gp';start()}
function gpGrid(){if(GP.q)return;for(const o of foes)o.skill+=(Math.random()-.5)*.02;if(!GP.grid)return;GP.grid.forEach((n,i)=>{const n0=GP.grid.length-1,{s,w}=i<n0?gridAt(i,n0):{s:0,w:2.2},c=n===ME?me:foes.find(o=>o.name===n);if(c){c.s=s;c.w=w}})}
function gpEnd(ok){coach();caps(false);$('hud').classList.remove('m');beep(660,.5);const S=state;
  if(GP.q){/* 對手的排位時間：讓每位對手實際單獨跑一圈 */const T=[[ME,time],...(castFoes(gpCast()),FOES).map((o,i)=>[o[0],soloTime(mkFoe(i),opt.level)])].sort((a,b)=>a[1]-b[1]);GP.grid=T.map(x=>x[0]);const p=GP.grid.indexOf(ME)+1;say(p===1?'桿位':'排位第 '+p,2);
    return setTimeout(()=>{if(state!==S)return;$('msg').textContent='';show({title:p===1?'桿位起跑':'排位第 '+p+' 名',text:'正賽 '+opt.laps+' 圈，依這個順序起跑。',rows:T.map(([n,t],i)=>[(i+1)+'　'+n,i?'+'+(t-T[0][1]).toFixed(2):fmt(t),n===ME]),buttons:[['開始正賽',()=>gpGo(false)],['觀看電腦代駕',()=>{gpGo(false);auto=true}],['再跑一次排位',()=>gpGo(true)],['主選單',home]]})},2200)}
  const R=order.slice(),A=auto;if(ok&&!A)rvGrow(R);if(ok&&!A&&!SIM.on)BAL.up(rank,gapPct());say(rank===1?'分站冠軍':'第 '+rank+' 名',2.2);R.forEach((c,i)=>{const n=c===me?ME:c.name;opt.gp.pts[n]=(opt.gp.pts[n]||0)+(GPTS[i]||0)});if(rank===1)opt.gp.wins++;opt.gp.r++;const last=opt.gp.r>=CIRCS.length,done=SCENES[scn].n;save();
  setTimeout(()=>{if(state!==S)return;$('msg').textContent='';show({title:rank===1?'分站冠軍':'第 '+rank+' 名',text:done+(A?'・電腦代駕':'')+'・拿到 '+(GPTS[rank-1]||0)+' 分',rows:R.map((c,i)=>[(i+1)+'　'+(c===me?ME:c.name),c===me?fmt(time):c.fin?'-'+(time-c.fin).toFixed(2):'約 +'+Math.max(0,etaOf(c)-time).toFixed(2),c===me]),buttons:[['看積分榜',()=>gpStand(last)]]})},2400)}
function gpStand(last){const T=gpTable(),p=T.findIndex(x=>x[0]===ME)+1,w=opt.gp.wins;show({title:last?(p===1?'世界冠軍':'年度第 '+p+' 名'):'積分榜',text:last?'六站全部跑完，您拿下 '+w+' 站冠軍。':'下一站：'+SCENES[gpTrack()].p+'　'+SCENES[gpTrack()].n,rows:T.map(([n,x],i)=>[(i+1)+'　'+n,x+' 分',n===ME]),buttons:last?[['新的賽季',()=>{opt.gp=gpNew();save();home();opt.mode='gp';gpOpen()}],['主選單',()=>{opt.gp=gpNew();save();home()}]]:[['前往下一站',()=>{home();opt.mode='gp';gpOpen()}],['主選單',home]]})}
