/* ── 5. 設定、輸入 ── */
let opt={song:0,autoGas:true,tsteer:0,bsz:1,lefty:false,mir:true,tag:true,hint:true,learned:false,met:false,sfx:70,mus:60,gfx:2,gfxV:2,eco:1,mode:'race',track:'dawn',fill:6,laps:2,gp:null,level:0,name:'',tune:[1,1,1,1],assist:true,view:0,best:{},learn:true,car:'fr',endT:10,wx:0,dn:true,wear:true,nav:true,phys:0,gear:0,sgear:1,chelp:true,foeN:0,grow:true,cast:[],sbrk:false,ssoft:1,sline:0,sch:{},sk:{},look:{pc:'#a00c06',tc:'#f2b632',st:'swoosh',n:7}};
try{const o=JSON.parse(localStorage.getItem('yunling-v2'));if(o){opt={...opt,...o};if(o.snd===false)opt.sfx=opt.mus=0;delete opt.snd;if(o.gfxV!==2){opt.gfx=Math.min(3,(+o.gfx||1)+1);opt.gfxV=2}}if(!Array.isArray(opt.tune)||opt.tune.length!==4||!opt.tune.every(Number.isFinite))opt.tune=[1,1,1,1];if(!LEVELS[opt.level])opt.level=0;if(opt.mode!=='time')opt.mode='race';if(![0,1].includes(opt.phys))opt.phys=0;for(const k of['gear','sgear'])if(![0,1,2].includes(opt[k]))opt[k]=0;for(const k of['sch','sk'])if(!opt[k]||typeof opt[k]!=='object')opt[k]={};if(opt.track!=='random'&&!SCENES[opt.track])opt.track='dawn';if(![0,4,6].includes(opt.fill))opt.fill=6;if(![1,2,3].includes(opt.laps))opt.laps=2}catch{}
const save=()=>{try{localStorage.setItem('yunling-v2',JSON.stringify(typeof SCH!=='undefined'&&SCH.car0?{...opt,car:SCH.car0,chelp:SCH.help0??opt.chelp}:opt))}catch{}};
const presetOf=()=>Object.keys(PRESETS).find(k=>PRESETS[k].every((v,i)=>v===opt.tune[i]))||'自訂';
/* 這一場的賽道；「隨機」在出發時抽一條 */
let runTrack='dawn';
const pickTrack=()=>{const L=Object.keys(SCENES).filter(k=>k!==scn);return opt.track==='random'?L[Math.random()*L.length|0]:opt.track};
/* 成績分賽道記錄；雲海日出沿用舊紀錄 */
const NEWROAD={lemans:2,tea:4,...Object.fromEntries(Object.keys(SCENES).filter(k=>k!=='tea'&&(!isCir(k)||TOUR.includes(k)||COURSES[SCENES[k].course].loop)).map(k=>[k,41]))};   /* 路線改過的賽道另外計成績 */
const recKey=(k,m)=>(k==='dawn'?'dawn41':k+(NEWROAD[k]?NEWROAD[k]>1?NEWROAD[k]:'2':'')+'|')+(isCir(k)?(m==='race'?opt.laps:TLAP)+'圈|':'')+(m==='race'?'競速・'+LEVELS[opt.level][0]:'計時・'+presetOf())+(opt.phys?'・寫實':'');
const TLAP=2;   /* 計時挑戰在賽車場跑兩圈 */
const bk=()=>opt.mode==='net'?'線上':opt.mode==='gp'?'大獎賽':opt.mode==='endu'?'耐久'+scn+opt.endT:recKey(scn,opt.mode==='race'?'race':'time');
const fmt=t=>(t/60|0)+':'+(t%60).toFixed(2).padStart(5,'0');
const keys=new Set(),tch={x:0,gas:0,brk:0,hb:0,nos:0};
/* 變速與寫實：SIM.on 這一場是否用寫實物理，SIM.gear 0 自動、1 手自排、2 手排＋離合器 */
const SIM={on:false,gear:0,rq:0};
function simSetup(){const s=opt.mode==='school';SIM.on=s||!!opt.phys&&['race','time','endu','gp'].includes(opt.mode);SIM.gear=s?opt.sgear:['learn'].includes(opt.mode)?0:opt.gear;SIM.rq=0;SOFT.x=SOFT.g=SOFT.b=0;$('hud').classList.toggle('sim',SIM.on);$('hud').classList.toggle('school',s);touchMode()}
const reqShift=n=>{if(SIM.gear||SIM.on)SIM.rq=n};
const gearTx=c=>c.gear<0?'R':c.gear===0||!c.sim&&c.v<.5&&!inp.gas?'N':String(c.gear);
/* 玩家的車：依這一場的設定走遊玩或寫實物理 */
function meDrive(i,dt){const n=SIM.rq;SIM.rq=0;if(SIM.on&&!auto){const s=me.sim||simInit(me,1,me.v);if(n&&SIM.gear){const r=simShift(me,n,SIM.gear);if(r===-1)say('先踩住離合器再換檔',1);else if(r===-2)say('轉速太高，先煞車再降檔',1)}const st0=s.stall;if(!SCH.on)i=simSoft(i,dt);simDrive(me,i,dt,runTune,opt.chelp,SIM.gear);if(!SCH.on)simUpright(me,i,dt);if(s.stall>0&&st0<=0)say('熄火了：離合器放太快或油門太少',1.4)}
  else{me.sim=null;me.man=!auto&&SIM.gear>0;if(n)me.shq=n;drive(me,i,dt,runTune,runAssist)}}
let inp={x:0,gas:0,brk:0,hb:false,nos:false},padBtn={};
function readInput(){ const K=(...a)=>a.some(k=>keys.has(k)),p=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.mapping==='standard')||(typeof padLive==='function'&&padLive()?RPAD:null);phoneOn=!!p&&p===window.RPAD;let ax=0,g=0,b=0,h=false,n=false;padOn=!!p;
  if(p){ax=Math.abs(p.axes[0])>.12?p.axes[0]:0;if(p.buttons[14].pressed)ax=-1;if(p.buttons[15].pressed)ax=1;g=p.buttons[7].value;b=p.buttons[6].value;h=p.buttons[0].pressed;const gm=SIM.gear>0&&state==='race';n=SIM.on&&p!==window.RPAD?p.buttons[4].pressed:p.buttons[2].pressed||p.buttons[5].pressed&&!gm;
    const hit=i=>{const d=p.buttons[i].pressed,r=d&&!padBtn[i];padBtn[i]=d;return r};const A=hit(0),S=hit(9),Y=hit(3);{const u=hit(p===window.RPAD?10:SIM.on?1:5),d=hit(p===window.RPAD?11:SIM.on?2:4);if(gm&&u)reqShift(1);if(gm&&d)reqShift(-1);if(SIM.on&&p!==window.RPAD)n=p.buttons[4].pressed}
    if(S){if(state==='race'||state==='count')pause();else if($('panel').open)$('pBtns').firstChild.click()}if(Y&&state!=='menu'&&state!=='watch')view();const U=hit(12),D=hit(13),B=SIM.on&&state==='race'?false:hit(1);if(uiActive()){if(U)moveFocus(-1);if(D)moveFocus(1);if(A){const f=document.activeElement;if(f&&f!==document.body&&f.closest('dialog[open],#nav'))f.click();else(openDlg()?.querySelector('footer .primary')||$('go')).click()}if(B)document.querySelector('.sheet[open]')?.close()}}
  const kx=K('ArrowRight','KeyD')-K('ArrowLeft','KeyA');
  inp={x:kx||tch.x||ax,gas:K('ArrowUp','KeyW')?1:tch.gas||g,brk:K('ArrowDown','KeyS')?1:tch.brk||b,hb:!!(K('Space')||tch.hb||h),nos:!!(K('ShiftLeft','ShiftRight')||tch.nos||n)};if(SIM.on){inp.clu=SIM.gear&&inp.nos?1:0;inp.nos=false}
  /* 自動油門：比賽開始後自己加速；倒數時改用氮氣鍵起步 */
  if(touchOn&&opt.autoGas&&!padOn&&!SIM.on){if(state==='count')inp.gas=tch.nos||tch.hb||inp.gas;else if(!inp.brk){inp.gas=1;/* 入彎輔助：車速遠超過彎道極限時先收油輕煞 */if(opt.assist&&state==='race'&&!me.dm&&!inp.hb&&!inp.nos&&me.v>paceAt(me.s+me.v*.25)*1.1){inp.gas=0;inp.brk=.3}}} }
function mirT(){opt.mir=!opt.mir;save();layout();refresh()}
let padOn=false,phoneOn=false,touchOn=matchMedia('(pointer:coarse)').matches;
const CAPS=[['gas','↑','RT','油門'],['brk','↓','LT','煞車'],['x','← →','左搖桿','轉向'],['hb','空白鍵','A','甩尾'],['nos','Shift','X','氮氣'],['view','C','Y','視角'],['gr','E Q','RB LB','換檔'],['mir','V','','後照鏡'],['pz','P','Menu','暫停']];
CAPS.forEach(([k,,,n])=>{const d=document.createElement('div'),t=document.createElement('span');d.id='c_'+k;t.textContent=n;d.append(document.createElement('kbd'),t);$('caps').append(d)});
const SKEY={up:['E','B','升檔'],dn:['Q','X','降檔'],clu:['Shift','LB','離合器'],hb:['空白鍵','A','手煞車']};
const keyName=k=>{if(SKEY[k]&&(k!=='hb'||SIM.on||$('school')?.open)){const q=SKEY[k];return phoneOn?'手機「'+q[2]+'」':touchOn?'「'+q[2]+'」鈕':padOn?q[1]:q[0]}const c=CAPS.find(c=>c[0]===k);if(phoneOn)return k==='x'?'傾斜手機':'手機「'+c[3]+'」';return touchOn?(k==='x'?(opt.tsteer?'左下箭頭':'左側拖曳'):'「'+c[3]+'」鈕'):padOn?c[2]:c[1]};
let want=[];
function caps(showIt){if(phoneOn)showIt=false;$('caps').hidden=!showIt;const on={gas:inp.gas>.3,brk:inp.brk>.3,x:Math.abs(inp.x)>.3,hb:inp.hb,nos:inp.nos};
  if(showIt)for(const[k,a,b]of CAPS){const d=$('c_'+k);d.className=(on[k]?'on ':'')+(want.includes(k)?'want':'');d.hidden=padOn&&!b||k==='gr'&&!SIM.gear||k==='nos'&&SIM.on&&!SIM.gear;const t=padOn?(SIM.on&&k==='gr'?'B X':SIM.on&&k==='nos'?'LB':b):a,L=SIM.on?{nos:'離合器',hb:'手煞車'}[k]:{nos:'氮氣',hb:'甩尾'}[k];if(L&&d.lastChild.textContent!==L)d.lastChild.textContent=L;if(d.firstChild.textContent!==t)d.firstChild.textContent=t}
  for(const[i,k]of[['tGas','gas'],['tBrk','brk'],['tHb','hb'],['tNos','nos'],['wheel','x']])$(i).classList.toggle('want',want.includes(k))}
function coach(t,d,why){const c=$('coach');c.hidden=!t&&!d;const s=[t,d,why].join('|');if(c.dataset.s===s)return;c.dataset.s=s;c.className=state==='count'?'cnt':opt.mode==='learn'||opt.mode==='school'?'':'tip';c.replaceChildren();if(why){const e=document.createElement('em');e.textContent=why;c.append(e)}if(t){const b=document.createElement('b');b.textContent=t;c.append(b)}if(d)c.append(d)}
function view(){opt.view=(opt.view+1)%4;save()}
addEventListener('keydown',e=>{ if(/INPUT|TEXTAREA/.test(e.target.tagName))return;
  if(uiActive()){if(e.code==='ArrowDown'||e.code==='ArrowUp'){e.preventDefault();moveFocus(e.code==='ArrowDown'?1:-1)}else if(e.code==='Enter'&&state==='menu'&&document.activeElement===document.body)$('go').click();return}
  if(state==='watch'){wake();if(e.repeat)return;const b={Escape:'wExit',KeyC:'wCam',KeyN:'wNext',KeyF:'wFull',KeyO:'wOpt'}[e.code];if(b)$(b).click();return}
  if(/^Arrow|Space/.test(e.code))e.preventDefault(); if(e.repeat)return;
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();return pause()} if(e.code==='KeyC')view(); if(e.code==='KeyV')mirT();if(e.code==='KeyE')reqShift(1);if(e.code==='KeyQ')reqShift(-1); if(e.code==='KeyR')return opt.mode==='net'?0:start(); keys.add(e.code)});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>opt.mode!=='net'&&pause());document.addEventListener('visibilitychange',()=>document.hidden&&opt.mode!=='net'&&pause());
/* ── 觸控：右手按鈕以最近距離判定，按偏、在按鈕間滑動都有效；左手在任何位置按下即可轉向 ── */
const PADS=[['tGas','gas'],['tBrk','brk'],['tHb','hb'],['tNos','nos'],['tUp','up'],['tDn','dn']],ptr=new Map();
const buzz=n=>{try{navigator.vibrate?.(n)}catch{}};
function syncPads(){for(const[id,k]of PADS){const on=[...ptr.values()].includes(k);if(on&&!tch[k]){buzz(12);if(k==='up')reqShift(1);if(k==='dn')reqShift(-1)}tch[k]=on?1:0;$(id).classList.toggle('on',on)}}
function padAt(x,y){let b=null,bd=1e9;for(const[id,k]of PADS){const r=$(id).getBoundingClientRect();if(!r.width)continue;const d=Math.hypot(x-r.x-r.width/2,y-r.y-r.height/2)/(r.width/2);if(d<bd){bd=d;b=k}}return bd<1.75?b:null}
{const p=$('pads'),cap=e=>{try{p.setPointerCapture(e.pointerId)}catch{}};p.onpointerdown=e=>{e.preventDefault();cap(e);ptr.set(e.pointerId,padAt(e.clientX,e.clientY));syncPads()};p.onpointermove=e=>{if(!ptr.has(e.pointerId))return;const k=padAt(e.clientX,e.clientY);if(k&&k!==ptr.get(e.pointerId)){ptr.set(e.pointerId,k);syncPads()}};
  p.onpointerup=p.onpointercancel=p.onlostpointercapture=e=>{if(ptr.delete(e.pointerId))syncPads()};p.oncontextmenu=e=>e.preventDefault()}
{const w=$('wheel'),st=$('stick'),TR=50;let id=null,x0=0;const set=x=>{tch.x=x;st.firstChild.style.transform='translateX('+x*42+'px)';const[a,b]=$('arrows').children;a.classList.toggle('on',x<0);b.classList.toggle('on',x>0)};
  const read=e=>{if(opt.tsteer){const r=$('arrows').getBoundingClientRect();return e.clientX<r.x+r.width/2?-1:1}
    const d=e.clientX-x0;if(Math.abs(d)>TR)x0=e.clientX-Math.sign(d)*TR;const q=clamp(d/TR,-1,1);return Math.abs(q)<.1?0:Math.sign(q)*Math.pow(Math.abs(q),.85)};
  w.onpointerdown=e=>{e.preventDefault();if(id!==null)return;id=e.pointerId;try{w.setPointerCapture(id)}catch{}x0=e.clientX;if(!opt.tsteer){const r=w.getBoundingClientRect();st.style.left=clamp(e.clientX-r.x,80,r.width-40)+'px';st.style.bottom=clamp(r.bottom-e.clientY,40,r.height-40)+'px'}st.classList.add('on');set(read(e))};
  w.onpointermove=e=>{if(e.pointerId===id)set(read(e))};w.onpointerup=w.onpointercancel=w.onlostpointercapture=e=>{if(e.pointerId!==id)return;id=null;st.classList.remove('on');st.style.left=st.style.bottom='';set(0)};w.oncontextmenu=e=>e.preventDefault()}
function touchMode(){/* 手自排由電腦處理離合器，比賽時不放這顆按鈕 */$('tNos').style.display=SIM.on&&SIM.gear===1&&opt.mode!=='school'?'none':'';$('touch').className=(opt.autoGas&&!SIM.on?'':'gas ')+(SIM.on?'sim ':'')+(SIM.gear?'shf ':'')+(opt.tsteer?'keys2 ':'')+['bs ','','bl '][opt.bsz??1]+(opt.lefty?'lefty':'');{const n=SIM.on?'離合器':'氮氣',h=SIM.on?'手煞車':'甩尾';if($('tNos').textContent!==n)$('tNos').textContent=n;if($('tHb').textContent!==h)$('tHb').textContent=h}}
/* ── 防止手機瀏覽器放大整個畫面 ──
   iPhone 會忽略網頁的「禁止縮放」設定：兩指同時操作、快速連點、點輸入框都可能把畫面放大，放大後按鈕跑出畫面就開不了車。
   三種觸發都擋掉；萬一還是被放大，馬上縮回來 */
{const stop=e=>e.preventDefault(),np={passive:false};for(const t of['gesturestart','gesturechange','gestureend'])document.addEventListener(t,stop,np);
 document.addEventListener('touchmove',e=>{if(e.touches.length>1||e.scale!==undefined&&e.scale!==1)e.preventDefault()},np);
 let lt=0;document.addEventListener('touchend',e=>{const n=performance.now(),b=e.target.closest?.('button,input,textarea,a,label,summary');if(!b&&n-lt<350)e.preventDefault();lt=n},np);document.addEventListener('dblclick',stop,np)}
let vpT=0;function unzoom(){const v=window.visualViewport,m=document.querySelector('meta[name=viewport]');if(!v||!m||v.scale<1.02&&Math.abs(v.offsetTop)<2)return;const n=performance.now();if(n-vpT<600)return;vpT=n;if(/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))return;window.scrollTo(0,0);if(v.scale>=1.02){const c=m.content;m.content=c.replace(/initial-scale=[^,]+/,'initial-scale=1.0001');setTimeout(()=>{m.content=c;window.scrollTo(0,0);if(typeof size==='function')size()},60)}}
window.visualViewport?.addEventListener('resize',()=>setTimeout(unzoom,120));if(touchOn)setInterval(()=>document.hidden||unzoom(),800);
