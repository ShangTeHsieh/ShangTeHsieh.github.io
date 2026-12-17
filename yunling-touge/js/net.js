/* ── 7c. 線上對戰：同場即時比賽 ──
   大廳用來列出房間；每個房間一條獨立頻道。所有資料都放在各自的「現況」裡，收到的一律先檢查再使用。
   每台車由自己的裝置計算，對手位置依「比賽時間」推算，所以網路延遲不影響名次。 */
/* OPEN：獨立網站版，使用免帳號中繼；否則使用 Claude 內建連線 */
const OPEN=typeof RELAY==='function';
const N={api:null,st:'idle',slow:false,room:null,code:'',seen:0,err:'',busy:false,c0:0,sent:0,off:null,live:false};
const MAXP=6,NET=()=>opt.mode==='net';
const cleanName=x=>String(typeof x==='string'?x:'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u2069]/g,'').trim().slice(0,8)||'車手';
const num=(x,a,b,d=0)=>typeof x==='number'&&Number.isFinite(x)?clamp(x,a,b):d;
const r2=x=>Math.round(x*100)/100;
async function netConnect(){if(N.api||N.st==='conn')return;N.st='conn';N.slow=false;netDraw();const z=setTimeout(()=>{N.slow=true;netDraw()},9000);let r=null;try{r=await(OPEN?RELAY():window.claude?.use?.('room'))}catch{}clearTimeout(z);
  if(!r){N.st='none';return netDraw()}N.api=r;const dead=()=>{N.st='none';N.api=null;netGone();netDraw()};
  r.onConnection(c=>{N.st=c?'ready':'conn';if(!c)setTimeout(()=>{if(N.st==='conn'){N.slow=true;netDraw()}},9000);netDraw()},dead);r.onPeers(netDraw,dead)}
const say2=p=>N.api?.presence(p).catch(()=>{});
const players=()=>!N.room?[]:N.room.peers().filter(p=>p.kind!=='agent'&&Number.isFinite(p.presence.j)).sort((a,b)=>a.presence.j-b.presence.j||(a.peer<b.peer?-1:1));
const amHost=()=>players()[0]?.sameTab===true;
const roomList=()=>{const m=new Map();for(const p of N.api?.peers()||[]){const q=p.presence;if(!p.sameTab&&typeof q.r==='string'&&/^[a-z0-9]{6}$/.test(q.r)&&!m.has(q.r))m.set(q.r,{code:q.r,name:cleanName(q.n),n:num(q.q,1,MAXP,1)|0,race:!!q.b})}return[...m.values()]};
async function joinRoom(code,mine){if(!N.api||N.busy)return;N.busy=true;N.err='';netDraw();let r;try{r=await N.api.join('r-'+code)}catch(e){N.busy=false;N.err=e?.code==='not_permitted'?'這個帳號不能加入房間。':'加入失敗，請再試一次。';return netDraw()}
  if(!mine)await new Promise(f=>setTimeout(f,OPEN?2000:1100));N.room=r;const ps=players();
  if(!mine&&(!ps.length||ps.length>=MAXP)){N.err=ps.length?'房間已滿。':'房間已經關閉。';N.room=null;N.busy=false;r.leave().catch(()=>{});return netDraw()}
  N.code=code;N.seen=num(ps[0]?.presence.g?.i,0,1e9);N.busy=false;r.presence({n:cleanName(opt.name),j:ps.length?Math.max(...ps.map(p=>p.presence.j))+1:1,s:'idle'}).catch(()=>{});
  N.off=r.onPeers(netPeers,()=>{netGone();N.err='和房間的連線中斷了。';netDraw()});netPeers()}
/* 離開房間或斷線時的清理 */
function netGone(){N.off?.();N.off=null;N.room=null;N.code='';say2({r:null,q:null,b:null});if(NET()&&(state==='race'||state==='count')){home();show({title:'連線中斷',text:'和房間的連線斷了，這場比賽無法繼續。',buttons:[['重新進入大廳',()=>{closeAll();openNet()}],['主選單',closeAll]]})}}
function leaveRoom(){const r=N.room;if(!r)return;N.off?.();N.off=null;N.room=null;N.code='';r.leave().catch(()=>{});say2({r:null,q:null,b:null});netDraw()}
function netPeers(){if(!N.room)return;const ps=players(),h=ps[0];
  if(amHost())say2({n:cleanName(opt.name),r:N.code,q:ps.length,b:ps.some(p=>p.presence.s==='race')});else say2({r:null,q:null,b:null});
  const g=h?.presence.g;if(g&&num(g.i,0,1e9)>N.seen&&Array.isArray(g.p)){N.seen=g.i;if(g.p.includes(ps.find(p=>p.sameTab)?.peer))return netStart(g.p.filter(x=>typeof x==='string').slice(0,MAXP))}
  netDraw();if(state==='end'&&NET())netResult()}
function netGo(){const ps=players().slice(0,MAXP);if(!amHost()||ps.length<2||ps.some(p=>p.presence.s==='race'))return;const i=N.seen+1,p=ps.map(x=>x.peer);N.seen=i;N.room.presence({g:{i,p}}).catch(()=>{});netStart(p)}

/* 開賽：起跑格每場輪替 */
const tags=[];
const tagOf=name=>{const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='900 38px "Noto Sans TC","Microsoft JhengHei",sans-serif';const w=Math.min(250,x.measureText(name).width+28);x.fillStyle='#0a2a2bd0';x.fillRect(128-w/2,6,w,52);x.fillStyle='#fff3e6';x.textAlign='center';x.fillText(name,128,46,236);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));scene.add(s);return s};
function clearTags(){for(const t of tags.splice(0)){scene.remove(t);t.material.map.dispose();t.material.dispose()}}
function netStart(ids){if(state==='watch')return;clearTags();setScene('dawn');opt.mode='net';N.live=false;start();const ps=players(),n=ids.length;needCars(5);foes=[];
  ids.forEach((id,i)=>{const k=(i+N.seen)%n,s=(n-1-k)*4.5,w=[-3.6,3.6,0][k%3],p=ps.find(p=>p.peer===id);if(p?.sameTab){me.s=s;me.w=w}else{const o={...newCar(),s,w,name:cleanName(p?.presence.n),peer:id,remote:true,tx:null,seenAt:performance.now()};foes.push(o);tags.push(tagOf(o.name))}});
  rank=sortCars();N.c0=performance.now();N.sent=0;N.room.presence({n:cleanName(opt.name),s:'race',f:null,p:null,e:N.seen}).catch(()=>{});mkP.fill(0);prev=null}
/* 每個畫面：校正時鐘、送出自己的位置、讀取對手 */
function netFrame(now){if(!NET()||!N.room||!['count','race','end'].includes(state))return;const wall=(now-N.c0)/1000-4.2;
  if(state==='race'&&wall>time+.2)time=wall;if(state==='count'&&wall>-cnt+.2)cnt=Math.max(.001,-wall);
  if(now-N.sent>66){N.sent=now;N.room.presence({p:[r2(state==='count'?0:time),r2(me.s),r2(me.w),r2(me.v),r2(me.h),r2(me.slip),(me.on?1:0)|(me.brk?2:0)]}).catch(()=>{})}
  const L=N.room.peers();for(const o of foes){const p=L.find(p=>p.peer===o.peer);if(!p){if(now-o.seenAt>5000)o.gone=true;continue}o.seenAt=now;const q=p.presence;if(q.e!==N.seen)continue;
    if(Array.isArray(q.p)&&q.p!==o.raw){o.raw=q.p;const a=q.p;o.tx={t:num(a[0],0,900),s:num(a[1],-5,LEN+400),w:num(a[2],-HALF,HALF),v:num(a[3],0,90),h:num(a[4],-3,3),sl:num(a[5],-1,1),f:num(a[6],0,3)|0}}
    if(typeof q.f==='number'){if(q.f>20)o.fin=q.f;else o.gone=true}}
  foes.forEach((o,i)=>{const t=tags[i];if(!t)return;t.visible=!o.gone&&Math.abs(o.s-me.s)<160;const P=pos(o.s,o.w,2.25);t.position.set(...P);const d=cam.position.distanceTo(t.position),z=clamp(d*.05,.8,4.5);t.scale.set(z,z/4,1)});
  /* 第一名抵達後 45 秒仍未完賽就結束 */
  if(state==='race'){const f=foes.filter(o=>o.fin).map(o=>o.fin);if(f.length&&time>Math.min(...f)+45)end(false,'時間到');else if(foes.length&&foes.every(o=>o.gone)&&!N.live){N.live=true;say('對手都離開了',2)}}}
function netMove(o,dt){if(o.gone){o.s=-900;return}const x=o.tx;if(!x)return;const run=state==='count'?0:clamp(time-x.t,-1.5,1.2),ts=x.s+x.v*run,e=ts-o.s;o.v=x.v;
  if(Math.abs(e)>25)o.s=ts;else o.s+=x.v*(state==='count'?0:1)*dt+e*Math.min(1,7*dt);o.w=mix(o.w,x.w,1-Math.exp(-9*dt));o.h=mix(o.h,x.h,1-Math.exp(-10*dt));o.slip=mix(o.slip,x.sl,1-Math.exp(-10*dt));o.on=!!(x.f&1);o.brk=!!(x.f&2);o.st=o.h*2}
/* 碰撞只推動自己的車，對方由對方的裝置處理 */
const netHit=()=>{for(const o of foes)if(!o.gone)hitPair(me,{...o})};
function netEnd(ok){N.room?.presence({f:ok?r2(time):-1,s:'idle'}).catch(()=>{})}
function netTable(){const L=[{n:'您',me:1,f:me.fin,dnf:!me.fin}];for(const o of foes)L.push({n:o.name,f:o.fin,dnf:o.gone&&!o.fin,s:o.s});L.sort((a,b)=>(a.f||1e9)-(b.f||1e9)||(a.dnf?1:0)-(b.dnf?1:0)||(b.s||0)-(a.s||0));return L}
function netResult(){if(!$('panel').open||!N.panel)return;const L=netTable(),i=L.findIndex(x=>x.me);$('pTitle').textContent=me.fin?(i===0?'冠軍':'第 '+(i+1)+' 名'):'未完賽';$('pText').textContent=L.some(x=>!x.f&&!x.dnf)?'還有人在跑，名次會即時更新。':'全部完賽。';
  setRows(L.map((x,k)=>[(x.f?k+1+'　':'')+x.n,x.f?fmt(x.f):x.dnf?'未完賽':'比賽中',x.me]))}
const netPanel=()=>{N.panel=true;show({title:'成績',text:' ',buttons:[['回到房間',()=>{N.panel=false;home();openNet()}],['離開房間',()=>{N.panel=false;leaveRoom();home()}]]});netResult()};

/* 大廳畫面 */
function openNet(){$('modes').close();netConnect();if(!$('net').open)openSheet('net');netDraw()}
function netDraw(){if(!$('net').open)return;const ready=N.st==='ready',inR=!!N.room;$('netHelp').hidden=!(N.st==='none'||N.slow&&!ready);$('netSt').textContent=ready?(inR?'':'已連線'):N.st==='none'?'無法連線':'連線中';$('netSt').hidden=ready&&inR;
  $('netLobby').hidden=!ready||inR;$('netRoom').hidden=!inR;$('netErr').textContent=N.err;const b=$('netGo');
  if(inR){const ps=players(),host=amHost(),race=ps.some(p=>p.presence.s==='race');$('netList').replaceChildren(...ps.map((p,i)=>{const d=el('div',p.sameTab?'me':'');d.append(el('b','',cleanName(p.presence.n)+(p.sameTab?'（您）':'')),el('span','',p.presence.s==='race'?'比賽中':i===0?'房主':'已就緒'));return d}));
    $('netTip').textContent=race?'這場比賽還在進行，結束後就能一起開始下一場。':ps.length<2?'請朋友打開遊戲，進入「線上對戰」，就會看到您的房間。':host?'人到齊就按開始，所有人會同時起跑。':'等房主按下開始。';b.hidden=!host;b.disabled=ps.length<2||race;b.textContent='開始比賽（'+ps.length+' 人）'}
  else{const L=ready?roomList():[];$('netRooms').replaceChildren(...L.map(r=>{const c=el('button','card');c.append(el('b','',r.name+' 的房間'),el('i','',r.n+' / '+MAXP),el('span','',r.race?'比賽中，可以先進房等下一場':'等待中，點一下加入'));c.disabled=N.busy||r.n>=MAXP;c.onclick=()=>joinRoom(r.code);return c}));$('netNone').hidden=L.length>0;b.hidden=!ready;b.disabled=N.busy;b.textContent=N.busy?'處理中':'建立房間'}}
$('netGo').onclick=()=>{if(N.room)netGo();else joinRoom(Array.from({length:6},()=>'abcdefghjkmnpqrstuvwxyz23456789'[Math.random()*31|0]).join(''),true)};
$('netName').oninput=e=>{opt.name=e.target.value.slice(0,8);save();N.room?.presence({n:cleanName(opt.name)}).catch(()=>{})};
$('net').addEventListener('close',()=>{if(state==='menu')leaveRoom()});$('netLeave').onclick=leaveRoom;$('netAlt').onclick=()=>{$('net').close();opt.mode='ghost';save();openSheet('modes')};
/* 獨立網站版：邀請連結 網址#r=房號，朋友點開直接進房 */
if(OPEN){$('netHelpT').textContent='連不上線上伺服器。請檢查網路；公司或學校的網路可能會擋，改用手機網路再試。';$('optNet').firstChild.textContent='和朋友同時起跑，最多 6 人。不用帳號，把邀請連結傳給朋友就能加入。';$('netLink').hidden=false;
  $('netLink').onclick=async()=>{const u=location.href.split('#')[0]+'#r='+N.code,b=$('netLink');try{await navigator.clipboard.writeText('來雲嶺疾走和我比一場：'+u);b.textContent='已複製，貼給朋友'}catch{$('netErr').textContent=u}setTimeout(()=>b.textContent='複製邀請連結',2500)};
  const enter=()=>{const m=location.hash.match(/^#r=([a-z0-9]{6})$/);if(!m||N.room||state!=='menu')return;history.replaceState(null,'',location.pathname+location.search);opt.mode='net';opt.met=true;openNet();let n=0;const z=setInterval(()=>{if(N.st==='ready'){clearInterval(z);joinRoom(m[1])}else if(++n>60||!$('net').open)clearInterval(z)},300)};enter();addEventListener('hashchange',enter)}
requestAnimationFrame(loop);
