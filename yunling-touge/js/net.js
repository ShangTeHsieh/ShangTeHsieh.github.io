/* ── 7c. 線上對戰：同場即時比賽 ──
   大廳用來列出房間；每個房間一條獨立頻道。所有資料都放在各自的「現況」裡，收到的一律先檢查再使用。
   每台車由自己的裝置計算，對手位置依「比賽時間」推算，所以網路延遲不影響名次。 */
/* OPEN：獨立網站版，使用免帳號中繼；否則使用 Claude 內建連線 */
const OPEN=typeof RELAY==='function';
const N={api:null,st:'idle',slow:false,room:null,code:'',seen:0,err:'',busy:false,c0:0,sent:0,off:null,live:false,laps:2,cfg:{t:'dawn',f:6,l:0,n:2},ids:[],boss:false,lv:0};
const MAXP=6,NET=()=>opt.mode==='net';
const cleanName=x=>String(typeof x==='string'?x:'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u2069]/g,'').trim().slice(0,8)||'車手';
/* 房間設定由房主決定：t 賽道、f 補到幾台、l 虛擬對手強度 */
const cfgOf=c=>({t:c&&typeof c.t==='string'&&(c.t==='random'||Object.hasOwn(SCENES,c.t))?c.t:'dawn',f:[0,4,6].includes(c?.f)?c.f:0,l:LEVELS[c?.l]?c.l:0,n:[1,2,3].includes(c?.n)?c.n:2});
function netCfg(p){if(!amHost())return;N.cfg=cfgOf({...N.cfg,...p});opt.fill=N.cfg.f;opt.level=N.cfg.l;opt.laps=N.cfg.n;opt.track=N.cfg.t;save();N.room.presence({c:N.cfg}).catch(()=>{});netDraw()}
/* 賽道可以維持「隨機」：每次開賽由房主抽一條，不和上一場重複 */
const trName=t=>t==='random'?'隨機賽道（每場換一條）':SCENES[t].n;let lastRnd='';
function rollTrack(){const L=Object.keys(SCENES).filter(k=>k!==lastRnd&&k!=='lemans');return lastRnd=L[Math.random()*L.length|0]}
const num=(x,a,b,d=0)=>typeof x==='number'&&Number.isFinite(x)?clamp(x,a,b):d;
const r2=x=>Math.round(x*100)/100;
async function netConnect(){if(N.api||N.st==='conn')return;N.st='conn';N.slow=false;netDraw();const z=setTimeout(()=>{N.slow=true;netDraw()},9000);let r=null;try{r=await(OPEN?RELAY():window.claude?.use?.('room'))}catch{}clearTimeout(z);
  if(!r){N.st='none';return netDraw()}N.api=r;const dead=()=>{N.st='none';N.api=null;netGone();netDraw()};
  r.onConnection(c=>{N.st=c?'ready':'conn';if(!c)setTimeout(()=>{if(N.st==='conn'){N.slow=true;netDraw()}},9000);netDraw()},dead);r.onPeers(netDraw,dead);hello()}
const say2=p=>N.api?.presence(p).catch(()=>{});
const players=()=>!N.room?[]:N.room.peers().filter(p=>p.kind!=='agent'&&Number.isFinite(p.presence.j)).sort((a,b)=>a.presence.j-b.presence.j||(a.peer<b.peer?-1:1));
/* 房主暫時離開（切到別的 App）時，由下一位代理 */
const hostOf=ps=>ps.find(p=>!p.away)||ps[0],amHost=()=>hostOf(players())?.sameTab===true;
const roomList=()=>{const m=new Map();for(const p of N.api?.peers()||[]){const q=p.presence;if(!p.sameTab&&typeof q.r==='string'&&/^[a-z0-9]{6}$/.test(q.r)&&!m.has(q.r))m.set(q.r,{code:q.r,name:cleanName(q.n),n:num(q.q,1,MAXP,1)|0,race:!!q.b,away:!!p.away,t:cfgOf({t:q.t}).t})}return[...m.values()]};
async function joinRoom(code,mine){if(!N.api||N.busy)return;N.busy=true;N.err='';netDraw();let r;try{r=await N.api.join('r-'+code)}catch(e){N.busy=false;N.err=e?.code==='not_permitted'?'這個帳號不能加入房間。':'加入失敗，請再試一次。';return netDraw()}
  N.room=r;if(!mine)for(let i=0;i<(OPEN?16:4);i++){await new Promise(f=>setTimeout(f,300));if(i>2&&players().length)break}const ps=players();if(mine)N.cfg=cfgOf({t:opt.track,f:opt.fill,l:opt.level,n:opt.laps});
  if(!mine&&(!ps.length||ps.length>=MAXP)){N.err=ps.length?'房間已滿。':'房間已經關閉。';N.room=null;N.busy=false;r.leave().catch(()=>{});return netDraw()}
  N.code=code;const pc=ps.find(p=>p.presence.c);if(!mine&&pc)N.cfg=cfgOf(pc.presence.c);N.seen=Math.max(0,...ps.map(p=>num(p.presence.g?.i,0,1e9)),...ps.map(p=>num(p.presence.e,0,1e9)));N.busy=false;r.presence({k:opt.car,l:opt.look,n:cleanName(opt.name),j:ps.length?Math.max(...ps.map(p=>p.presence.j))+1:1,s:'idle',rd:false,pk:false,c:mine?N.cfg:null}).catch(()=>{});
  N.off=r.onPeers(netPeers,()=>{netGone();N.err='和房間的連線中斷了。';netDraw()});netPeers()}
/* 離開房間或斷線時的清理 */
function netGone(){N.off?.();N.off=null;N.room=null;N.code='';say2({r:null,q:null,b:null});if(NET()&&(state==='race'||state==='count')){home();show({title:'連線中斷',text:'和房間的連線斷了，這場比賽無法繼續。',buttons:[['重新進入大廳',()=>{closeAll();openNet()}],['主選單',closeAll]]})}}
function leaveRoom(){const r=N.room;if(!r)return;N.off?.();N.off=null;N.room=null;N.code='';r.leave().catch(()=>{});say2({r:null,q:null,b:null});netDraw()}
function netPeers(){if(!N.room)return;const ps=players(),h=hostOf(ps);if(h&&!h.sameTab&&h.presence.c)N.cfg=cfgOf(h.presence.c);
  if(amHost())say2({n:cleanName(opt.name),r:N.code,t:N.cfg.t,q:ps.length,b:ps.some(p=>p.presence.s==='race')});else say2({r:null,q:null,b:null});
  /* 房主把沒有回應的人請出房間 */
  const my=ps.find(p=>p.sameTab)?.peer;if(h&&!h.sameTab&&Array.isArray(h.presence.x)&&h.presence.x.includes(my)&&state==='menu'){leaveRoom();N.err='房主把您移出房間了，可以重新加入。';return netDraw()}
  const g=h?.presence.g;if(g&&num(g.i,0,1e9)>N.seen&&Array.isArray(g.p)){N.seen=g.i;if(g.p.includes(ps.find(p=>p.sameTab)?.peer))return netStart(g.p.filter(x=>typeof x==='string').slice(0,MAXP),cfgOf(g.c))}
  netDraw();if(state==='end'&&NET())netResult()}
const ready2=()=>players().filter(p=>!p.away).slice(0,MAXP);
/* 準備：房主以外的人都按「準備」，房主就能開始；舊版沒有這個欄位，視為已準備 */
const isRd=p=>p.presence.rd!==false,waitFor=()=>{const H=hostOf(players());return ready2().filter(p=>p!==H&&!isRd(p))};
const netMe=p=>N.room?.presence(p).catch(()=>{});
/* 換車、換塗裝立刻讓房裡的人看到 */
function netLook(){if(N.room){netMe({k:opt.car,l:opt.look});netDraw()}}
function netKick(id){const x=[...N.kick||[],id].slice(-6);N.kick=x;netMe({x});setTimeout(()=>{N.kick=(N.kick||[]).filter(k=>k!==id);netMe({x:N.kick.length?N.kick:null})},4000)}
function netReady(v){netMe({rd:v,pk:false});setTimeout(netDraw,30)}
function netGo(){const ps=ready2();if(!amHost()||waitFor().length||Math.max(ps.length,N.cfg.f)<2||ps.some(p=>p.presence.s==='race'))return;const i=Math.max(N.seen,...players().map(p=>num(p.presence.e,0,1e9)))+1,p=ps.map(x=>x.peer),c={...N.cfg,t:N.cfg.t==='random'?rollTrack():N.cfg.t};N.seen=i;N.room.presence({c:N.cfg,g:{i,p,c}}).catch(()=>{});netStart(p,c)}

/* 開賽：起跑格每場輪替 */
const tags=[];
const tagOf=name=>{const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='900 38px "Noto Sans TC","Microsoft JhengHei",sans-serif';const w=Math.min(250,x.measureText(name).width+28);x.fillStyle='#0a2a2bd0';x.fillRect(128-w/2,6,w,52);x.fillStyle='#fff3e6';x.textAlign='center';x.fillText(name,128,46,236);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));scene.add(s);return s};
function clearTags(){for(const t of tags.splice(0)){if(!t)continue;scene.remove(t);t.material.map.dispose();t.material.dispose()}}
function netStart(ids,c){if(state==='watch')return;clearTags();runTrack=c.t;opt.mode='net';N.live=false;N.lv=c.l;N.laps=c.n;N.ids=ids;N.boss=false;start();const ps=players(),all=[...ids,...FOES.map((_,i)=>i).slice(0,Math.max(0,c.f-ids.length))],n=all.length;needCars(5);foes=[];
  all.forEach((id,i)=>{const k=(i+N.seen)%n,s=(n-1-k)*4.5,w=[-3.6,3.6,0][k%3],p=ps.find(p=>p.peer===id);if(typeof id==='number'){foes.push({...newCar(),s,w,name:FOES[id][0],ai:id,tx:null,skill:FOES[id][3],agg:FOES[id][4],form:N.seen*7+id,off:[.6,-1,1.2,-.5,.2][id],wait:.15+id*.05});tags.push(null)}else if(p?.sameTab){me.s=s;me.w=w}else{const o={...newCar(),s,w,name:cleanName(p?.presence.n),peer:id,remote:true,tx:null,seenAt:performance.now()};foes.push(o);tags.push(tagOf(o.name))}});
  rank=sortCars();N.c0=performance.now();N.sent=0;N.room.presence({n:cleanName(opt.name),s:'race',f:null,p:null,a:null,e:N.seen,k:opt.car,l:opt.look}).catch(()=>{});mkP.fill(0);prev=null}
/* 每個畫面：校正時鐘、送出自己的位置、讀取對手 */
function netFrame(now){if(!NET()||!N.room||!['count','race','end'].includes(state))return;const wall=(now-N.c0)/1000-4.2;
  if(state==='race'&&wall>time+.2)time=wall;if(state==='count'&&wall>-cnt+.2)cnt=Math.max(.001,-wall);
  bossPick();const bots=foes.filter(o=>o.ai!=null);
  if(now-N.sent>66){N.sent=now;N.room.presence({a:N.boss&&bots.length?bots.map(o=>[o.ai,r2(o.s),r2(o.w),r2(o.v),r2(o.h),o.fin?r2(o.fin):0,r2(o.slip),(o.on?1:0)|(o.brk?2:0)]):null,p:[r2(state==='count'?0:time),r2(me.s),r2(me.w),r2(me.v),r2(me.h),r2(me.slip),(me.on?1:0)|(me.brk?2:0)]}).catch(()=>{})}
  const L=N.room.peers();if(bots.length){const hs=[me.s,...foes.filter(o=>o.ai==null&&!o.gone&&o.tx).map(o=>o.s)],ref=hs.reduce((a,b)=>a+b,0)/hs.length;for(const o of bots)o.ref=ref}
  if(!N.boss&&bots.length){const q=L.find(p=>p.peer===N.ids.find(up2))?.presence;if(q&&q.e===N.seen&&Array.isArray(q.a)&&q.a!==N.rawA){N.rawA=q.a;const t=num(q.p?.[0],0,900);for(const a of q.a.slice(0,5)){const o=Array.isArray(a)&&bots.find(o=>o.ai===a[0]);if(!o)continue;o.tx={t,s:num(a[1],-5,LEN+400),w:num(a[2],-HALF,HALF),v:num(a[3],0,90),h:num(a[4],-3,3),sl:num(a[6]??0,-.9,.9),f:num(a[7]??0,0,3)};if(num(a[5],0,900)>20)o.fin=a[5]}}}
  for(const o of foes){if(o.ai!=null)continue;const p=L.find(p=>p.peer===o.peer);if(!p){if(now-o.seenAt>5000)o.gone=true;continue}o.seenAt=now;const q=p.presence;if(!o.lk&&q.k){o.lk=1;remoteLook(o,q)}o.quit=q.e!==N.seen?time>6:q.p==null&&time>3;if(q.e!==N.seen)continue;
    if(Array.isArray(q.p)&&q.p!==o.raw){o.raw=q.p;const a=q.p;o.tx={t:num(a[0],0,900),s:num(a[1],-5,LEN+400),w:num(a[2],-HALF,HALF),v:num(a[3],0,90),h:num(a[4],-3,3),sl:num(a[5],-1,1),f:num(a[6],0,3)|0}}
    if(typeof q.f==='number'){if(q.f>20)o.fin=q.f;else o.gone=true}}
  foes.forEach((o,i)=>{const t=tags[i];if(!t)return;t.visible=opt.tag===false&&!o.gone&&Math.abs(dS(o.s-me.s))<160;const P=pos(o.s,o.w,2.25);t.position.set(...P);const d=cam.position.distanceTo(t.position),z=clamp(d*.05,.8,4.5);t.scale.set(z,z/4,1)});
  /* 第一名抵達後 45 秒仍未完賽就結束 */
  if(state==='race'){const f=foes.filter(o=>o.fin&&o.ai==null).map(o=>o.fin),hm=foes.filter(o=>o.ai==null);if(f.length&&time>Math.min(...f)+45)end(false,'時間到');else if(hm.length&&hm.every(o=>o.gone)&&!N.live){N.live=true;say('對手都離開了',2)}}}
/* 虛擬對手由名單中第一位還在場上的玩家計算，其他人跟著他的資料；他離開就由下一位接手 */
const up2=id=>{const o=foes.find(o=>o.peer===id);return o?!o.gone&&!o.quit:true};
function bossPick(){const b=N.ids.find(up2),mine=!foes.some(o=>o.peer===b);if(mine&&!N.boss)for(const o of foes)if(o.ai!=null)o.tx=null;N.boss=mine}
function netCars(dt){const all=[me,...foes.filter(o=>!o.gone)];for(const o of foes)if(o.ai!=null&&N.boss){if(time>o.wait)driveRival(o,all,dt,N.lv);if(!o.fin&&o.s>=LEN)o.fin=time}else netMove(o,dt)}
function netQuit(){N.boss=false;N.room?.presence({p:null,a:null,s:'idle',rd:false}).catch(()=>{})}
function netMove(o,dt){if(o.gone){o.s=-900;return}const x=o.tx;if(!x)return;const run=state==='count'?0:clamp(time-x.t,-1.5,1.2),ts=x.s+x.v*run,e=ts-o.s;o.v=x.v;
  if(Math.abs(e)>25)o.s=ts;else o.s+=x.v*(state==='count'?0:1)*dt+e*Math.min(1,7*dt);o.w=mix(o.w,x.w,1-Math.exp(-9*dt));o.h=mix(o.h,x.h,1-Math.exp(-10*dt));o.slip=mix(o.slip,x.sl,1-Math.exp(-10*dt));o.on=!!(x.f&1);o.brk=!!(x.f&2);o.st=o.h*2;o.d=o.h-o.slip;o.dm=0;o.inp=null}
/* 碰撞只推動自己的車，對方由對方的裝置處理。
   對方的位置有網路延遲，兩邊看到的不一樣，如果照單機的方式每個畫面都互推、互相減速，兩台車會黏在一起動不了。
   所以：起跑後 2.5 秒內不碰撞；接觸時慢慢往旁邊讓開；減速只在剛碰到的那一下，而且不會低於對方的車速 */
function netTouch(c,o,dt){if(time<2.5)return;const ds=dS(c.s-o.s),dx=c.w-o.w,ox=1.8-Math.abs(dx),os=4.15-Math.abs(ds);if(ox<=0||os<=0)return;
  const side=Math.abs(dx)>.05?Math.sign(dx):c===me&&N.ids.indexOf(o.peer)>N.ids.findIndex(id=>!foes.some(f=>f.peer===id))?1:-1,h=HW(c.s),mine=c===me,tm=c.tch??=new Map(),fresh=time-(tm.get(o)??-9)>.7;
  /* 旁邊沒空間就讓到另一邊 */
  c.w=clamp(c.w+(Math.abs(c.w)>h-.2&&Math.sign(c.w)===side?-side:side)*Math.min(ox*.5,(1.6+ox*2)*dt),-h,h);
  if(Math.abs(ds)>2.4){if(ds<0&&c.v>o.v){const d=c.v-o.v;if(fresh){c.v-=d*.4;if(mine&&d>2){thud(d);spark(0)}}else c.v-=d*Math.min(1,1.5*dt)}else if(ds>0&&o.v>c.v&&fresh)c.v+=Math.min(3,(o.v-c.v)*.3)}
  else if(mine&&fresh){thud(3);spark(-side)}
  if(fresh)c.hit=Math.max(c.hit||0,.1);tm.set(o,time)}
const netHit=dt=>{const far=o=>o.ai==null||!N.boss;for(let i=0;i<foes.length;i++){const o=foes[i];if(o.gone)continue;far(o)?netTouch(me,o,dt):hitPair(me,o);if(N.boss)for(let j=i+1;j<foes.length;j++){const q=foes[j];if(q.gone||far(o)&&far(q))continue;far(o)?netTouch(q,o,dt):far(q)?netTouch(o,q,dt):hitPair(o,q)}}};
function netEnd(ok){N.room?.presence({f:ok?r2(time):-1,s:'idle',rd:false}).catch(()=>{})}
function netTable(){const L=[{n:'您',me:1,f:me.fin,dnf:!me.fin}];for(const o of foes)L.push({n:o.name+(o.ai!=null?'（虛擬）':''),f:o.fin,dnf:o.gone&&!o.fin,s:o.s});L.sort((a,b)=>(a.f||1e9)-(b.f||1e9)||(a.dnf?1:0)-(b.dnf?1:0)||(b.s||0)-(a.s||0));return L}
function netResult(){if(!$('panel').open||!N.panel)return;const L=netTable(),i=L.findIndex(x=>x.me);$('pTitle').textContent=me.fin?(i===0?'冠軍':'第 '+(i+1)+' 名'):'未完賽';$('pText').textContent=L.some(x=>!x.f&&!x.dnf)?'還有人在跑，名次會即時更新。':'全部完賽。';
  setRows(L.map((x,k)=>[(x.f?k+1+'　':'')+x.n,x.f?fmt(x.f):x.dnf?'未完賽':'比賽中',x.me]))}
const netPanel=()=>{N.panel=true;show({title:'成績',text:' ',buttons:[['回到房間',()=>{N.panel=false;home();openNet()}],['離開房間',()=>{N.panel=false;leaveRoom();home()}]]});netResult()};

/* 大廳畫面 */
function openNet(){$('modes').close();netConnect();if(!$('net').open)openSheet('net');hello();netDraw()}
/* 只有打開大廳時才讓別人看到暱稱 */
const hello=()=>{if(N.api&&!N.room&&$('net').open)say2({n:cleanName(opt.name)})};
for(const[id,L,k]of[['netFill',[[0,'不加入'],[4,'補到 4 台'],[6,'補滿 6 台']],'f'],['netLv',LEVELS.map((l,i)=>[i,l[0]]),'l'],['netLap',[1,2,3].map(n=>[n,n+' 圈']),'n']])for(const[v,n]of L){const b=el('button','',n);b.dataset.v=v;b.onclick=()=>netCfg({[k]:v});$(id).append(b)}
$('netTrBtn').onclick=()=>openSheet('tracks');
function netBadge(){if(!OPEN)return;const L=N.st==='ready'?roomList().filter(r=>r.code!==N.code):[],n=N.st==='ready'?N.api.peers().length:0,e=$('netSub');if(N.room){const k=players().length;e.textContent='房間裡，共 '+k+' 人';e.className='live';return}e.textContent=L.length?L.length+' 間房開放中':n>1?n+' 人在線':'';e.className=L.length?'live':''}
function netDraw(){netBadge();if(N.room&&state==='menu'&&N.cfg.t!=='random'&&scn!==N.cfg.t)setScene(N.cfg.t);if(!$('net').open)return;const ready=N.st==='ready',inR=!!N.room;$('netHelp').hidden=!(N.st==='none'||N.slow&&!ready);$('netSt').textContent=ready?(inR?'':'已連線'):N.st==='none'?'無法連線':'連線中';$('netSt').hidden=ready&&inR;
  $('netLobby').hidden=!ready||inR;$('netRoom').hidden=!inR;$('netErr').textContent=N.err;const b=$('netGo');
  if(inR){const ps=players(),H=hostOf(ps),host=amHost(),me1=ps.find(p=>p.sameTab),iRd=me1?isRd(me1):false,cars=Math.max(ready2().length,N.cfg.f),race=ps.some(p=>p.presence.s==='race');$('netList').replaceChildren(...ps.map((p,i)=>{const d=el('div',p.sameTab?'me':p.away?'off':'');const q=p.presence,n=el('b','',cleanName(q.n)+(p.sameTab?'（您）':'')),c=el('small','',(CARTYPES[q.k]||CARTYPES.fr).n),w=el('i');if(/^#[0-9a-f]{6}$/i.test(q.l?.pc||''))w.style.background=q.l.pc;c.prepend(w);n.append(c);d.append(n,el('span',p===H||isRd(p)?'ok':'',q.s==='race'?'比賽中':p.away?'暫時離開':p===H?'房主':q.pk?'選車中':isRd(p)?'已準備':'未準備'));if(host&&!p.sameTab&&!p.away&&!isRd(p)&&q.s!=='race'){const k=el('button','kick','請出');k.setAttribute('aria-label','把 '+cleanName(q.n)+' 請出房間');k.onclick=()=>netKick(p.peer);d.append(k)}return d}));
    $('netTrack').textContent=trName(N.cfg.t);$('netTrBtn').hidden=!host;$('netLapBox').hidden=N.cfg.t!=='random'&&!isCir(N.cfg.t);for(const[id,v]of[['netFill',N.cfg.f],['netLv',N.cfg.l],['netLap',N.cfg.n]])for(const b of $(id).children){b.setAttribute('aria-pressed',+b.dataset.v===v);b.disabled=!host}$('netLvBox').hidden=!(N.cfg.f>ready2().length);
    $('netTip').textContent=race?'這場比賽還在進行，結束後就能一起開始下一場。':host?(ps.length<2?'朋友打開「線上對戰」就會看到您的房間，或把邀請連結傳給他。':waitFor().length?'全部的人都按「準備」後才能開始。還沒準備：'+waitFor().map(p=>cleanName(p.presence.n)).join('、')+'。':'大家都準備好了，按開始就會同時起跑。'):iRd?'已準備，等房主開始。想換車可以先取消準備。':'選好車就按「準備」。';$('netCar').textContent=(CARTYPES[opt.car]||CARTYPES.fr).n;$('netCarBtn').disabled=race&&false;b.hidden=false;b.disabled=host?cars<2||race||waitFor().length>0:race;if(!host)b.textContent=race?'比賽進行中':iRd?'取消準備':'準備';else b.textContent=cars<2?'等朋友加入':waitFor().length?'等待準備（'+(ready2().length-waitFor().length)+' / '+ready2().length+'）':'開始比賽（'+ready2().length+' 人'+(cars>ready2().length?'＋'+(cars-ready2().length)+' 台虛擬對手':'')+'）'}
  else{const L=ready?roomList():[],sig=JSON.stringify([L,N.busy]);/* 內容沒變就不重畫，避免手指按到一半按鈕被換掉 */if($('netRooms').dataset.g!==sig){$('netRooms').dataset.g=sig;$('netRooms').replaceChildren(...L.map(r=>{const c=el('button','card');c.append(el('b','',r.name+' 的房間'),el('i','',r.n+' / '+MAXP),el('span','',trName(r.t)+'・'+(r.race?'比賽中，可以先進房等下一場':r.away?'房主暫時離開，可以先加入':'等待中，點一下加入')));c.disabled=N.busy||r.n>=MAXP;c.onclick=()=>joinRoom(r.code);return c}))}$('netNone').hidden=L.length>0;const who=ready?N.api.peers().filter(p=>!p.sameTab&&!p.presence.r&&typeof p.presence.n==='string').map(p=>cleanName(p.presence.n)).slice(0,12):[];$('netOn').hidden=!who.length;$('netWho').textContent=who.join('、');b.hidden=!ready;b.disabled=N.busy;b.textContent=N.busy?'處理中':'建立房間'}}
$('netCarBtn').onclick=()=>{netMe({pk:true,rd:false});openSheet('garage')};$('garage').addEventListener('close',()=>{if(N.room){netMe({pk:false});netLook()}});
$('netGo').onclick=()=>{if(N.room){if(amHost())netGo();else{const p=players().find(p=>p.sameTab);netReady(!(p&&isRd(p)))}}else joinRoom(Array.from({length:6},()=>'abcdefghjkmnpqrstuvwxyz23456789'[Math.random()*31|0]).join(''),true)};
$('netName').oninput=e=>{opt.name=e.target.value.slice(0,8);save();N.room?.presence({n:cleanName(opt.name)}).catch(()=>{});hello()};
/* 按返回只是回主選單，人還留在房間裡；要離開請按「離開房間」 */
$('net').addEventListener('close',()=>{if(state==='menu'&&!N.room){say2({n:null});if(opt.track!=='random')setScene(opt.track);refresh()}});$('netLeave').onclick=leaveRoom;$('netAlt').onclick=()=>{$('net').close();opt.mode='ghost';save();openSheet('modes')};
/* 獨立網站版：邀請連結 網址#r=房號，朋友點開直接進房 */
if(OPEN){$('netHelpT').textContent='連不上線上伺服器。請檢查網路；公司或學校的網路可能會擋，改用手機網路再試。';$('optNet').firstChild.textContent='和朋友同時起跑，最多 6 人。不用帳號，把邀請連結傳給朋友就能加入。';$('netLink').hidden=false;
  $('netLink').onclick=async()=>{const u=location.href.split('#')[0]+'#r='+N.code,b=$('netLink');try{await navigator.clipboard.writeText('來雲嶺疾走和我比一場（'+trName(N.cfg.t)+'）：'+u);b.textContent='已複製，貼給朋友'}catch{$('netErr').textContent=u}setTimeout(()=>b.textContent='複製邀請連結',2500)};
  const enter=()=>{const m=location.hash.match(/^#r=([a-z0-9]{6})$/);if(!m||N.room||state!=='menu')return;history.replaceState(null,'',location.pathname+location.search);opt.mode='net';opt.met=true;openNet();let n=0;const z=setInterval(()=>{if(N.st==='ready'){clearInterval(z);joinRoom(m[1])}else if(++n>60||!$('net').open)clearInterval(z)},300)};enter();addEventListener('hashchange',enter);setTimeout(netConnect,1200)}
refresh();$('go').focus({focusVisible:false});
requestAnimationFrame(loop);

/* 朋友的車種與塗裝：只接受合法的值 */
function remoteLook(o,q){const i=foes.indexOf(o),c=CARS[1+i];if(!c||i<0)return;const k=CARTYPES[q.k]?q.k:'fr',l=q.l||{},hx=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);o.kind=k;setKind(c,k);c._rl=1;
  if(hx(l.pc)&&hx(l.tc))setLook(c,{pc:l.pc,tc:l.tc,st:['swoosh','endurance','stripes','split','checker','retro','tech','plain'].includes(l.st)?l.st:'swoosh',n:Math.max(0,Math.min(99,Math.round(+l.n||0)))})}
