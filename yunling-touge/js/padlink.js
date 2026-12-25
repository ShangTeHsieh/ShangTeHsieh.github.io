/* ── 手機方向盤：電腦顯示畫面，手機掃 QR Code 當方向盤 ──
   配對訊息走公開 MQTT 中繼；配對後盡量改用 WebRTC 點對點直連（同一個 Wi-Fi 延遲最低），
   直連不成時就繼續走中繼。手機送來的操作當成一支「虛擬手把」交給 readInput，選單、暫停、視角都能用。
   只傳操作與車速，不傳個人資料。 */
var RPAD={mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
const PADL={code:null,st:'off',via:'',last:0,seq:0,peer:null,pc:null,dc:null,cs:[],fb:0,hitV:0,drift:false,timer:0};
function PAD_RELAYS(){return window.RELAY_URLS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://public:public@public.cloud.shiftr.io']}
function padLive(){return PADL.st==='on'&&performance.now()-PADL.last<600}
/* 手機送來 [序號, 方向, 油門, 煞車, 按鈕位元] */
function padFrame(f){if(!Array.isArray(f)||f.length<5||!(f[0]>PADL.seq))return;PADL.seq=f[0];
  const c=(v,a)=>Math.max(a,Math.min(1,+v||0)),b=f[4]|0,B=RPAD.buttons,set=(i,v)=>{B[i].value=v;B[i].pressed=v>.1};
  RPAD.axes[0]=c(f[1],-1);set(7,c(f[2],0));set(6,c(f[3],0));set(0,b&1);set(2,b&2?1:0);set(1,b&4?1:0);set(3,b&8?1:0);set(9,b&16?1:0);set(12,b&32?1:0);set(13,b&64?1:0);set(10,b&128?1:0);set(11,b&256?1:0);
  PADL.last=performance.now();if(PADL.st!=='on'){PADL.st='on';padDraw();/* 配對成功後自動收起配對頁，手機按「確定」就能出發 */setTimeout(()=>{if($('padSheet').open&&PADL.st==='on')$('padSheet').close()},1800)}}
function padToast(){const s=$('padSub');if(s)s.textContent=PADL.st==='on'?'已連線（'+(PADL.via||'中繼')+'）':PADL.code?'等待手機…':''}
/* i 指定只走某一個中繼站（手機量出來最快的那個），沒指定就全部送 */
function padSend(m,i){const s=JSON.stringify(m);if(i!=null&&!PADL.cs[i]?.connected)i=null;PADL.cs.forEach((c,k)=>{if(c.connected&&(i==null||i===k))c.publish(RBASE+'pad/'+PADL.code+'/h',s,{qos:0})})}
function padRTC(id){try{PADL.pc?.close()}catch{}PADL.dc=null;PADL.via='中繼';
  if(!window.RTCPeerConnection)return;const pc=PADL.pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun.cloudflare.com:3478']}]}),dc=pc.createDataChannel('pad',{ordered:false,maxRetransmits:0});
  dc.onopen=()=>{if(PADL.pc!==pc)return;PADL.dc=dc;PADL.via='直連';padDraw()};dc.onclose=()=>{if(PADL.dc===dc){PADL.dc=null;PADL.via='中繼';padDraw()}};
  dc.onmessage=e=>{try{const m=JSON.parse(e.data);if(Array.isArray(m))padFrame(m);else if(m.t==='pg')dc.send(JSON.stringify({t:'po',n:m.n}));else if(m.t==='c')padTap(m)}catch{}};
  pc.onicecandidate=e=>{if(e.candidate&&PADL.pc===pc)padSend({t:'i',to:id,c:e.candidate})};
  pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>padSend({t:'o',to:id,sdp:pc.localDescription})).catch(()=>{})}
function padRecv(txt,bi){let m;try{m=JSON.parse(txt)}catch{return}if(!m||typeof m!=='object'||typeof m.id!=='string'||m.id.length>20)return;
  if(m.t==='hi'){if(m.id!==PADL.peer||!PADL.pc||PADL.pc.connectionState==='failed'){PADL.peer=m.id;PADL.seq=0;padRTC(m.id)}padSend({t:'ok',to:m.id});return}
  if(m.t==='pg'){padSend({t:'po',to:m.id,n:m.n,b:bi},bi);return}
  if(m.id!==PADL.peer)return;const pc=PADL.pc;
  if(m.t==='c')return padTap(m);
  if(m.t==='f'){const q=PADL.seq;padFrame(m.f);if(PADL.seq>q)PADL.bi=bi}
  else if(m.t==='a'&&pc&&pc.signalingState==='have-local-offer')pc.setRemoteDescription(m.sdp).catch(()=>{});
  else if(m.t==='i'&&pc&&m.c)pc.addIceCandidate(m.c).catch(()=>{});
  else if(m.t==='bye'){padLost();PADL.peer=null;try{pc?.close()}catch{}PADL.pc=PADL.dc=null;padDraw()}}
/* 把電腦目前畫面上能按的東西整理成清單給手機，手機點哪一個就按哪一個，不用上下移動 */
const PUI={els:[],js:'',t:0,done:new Set()};
function padList(){const d=openDlg(),root=d||(state==='menu'?$('nav'):state==='watch'?$('wBar'):null);if(!root)return null;const txt=e=>(e?.textContent||'').replace(/\s+/g,' ').trim(),els=[],b=[];
  for(const e of root.querySelectorAll('button,input[type=range],summary')){if(!e.offsetParent||e.disabled||e.classList.contains('back')||e.hasAttribute('data-close'))continue;const set=e.closest('.set,.lkR,.pick,.row'),sec=e.closest('section,details'),name=set&&(set.querySelector(':scope>span')?.firstChild||set.querySelector('small'))||null,grp=(name&&!name.contains?.(e)?txt(name):'')||(!set&&txt(sec?.querySelector('h3')))||'';
    let l='';if(e.type==='range')l=grp||e.getAttribute('aria-label')||'';else if(e.classList.contains('sw'))l=grp||e.getAttribute('aria-label')||'';else if(e.classList.contains('track')||e.classList.contains('card'))l=txt(e.querySelector('b'));else if(e.id==='go')l=(e.firstChild?.textContent||'').trim()||'開始比賽';else if(e.closest('#nav .now'))l=[...e.children].map(txt).join('：');else l=(e.childElementCount?[...e.children].map(txt).filter(Boolean).join('・')||txt(e):txt(e))||e.getAttribute('aria-label')||'';
    const h=e.closest('#trackList')?txt((x=>{while(x&&x.tagName!=='H3')x=x.previousElementSibling;return x})(e)):grp,c=e.getAttribute('aria-pressed')??e.getAttribute('aria-checked')??e.getAttribute('aria-selected'),it=[l.slice(0,26),h===l?'':h.slice(0,14),e.type==='range'?'r':e.classList.contains('sw')?'w':e.classList.contains('primary')||e.id==='go'?'p':'b',c==='true'?1:0];
    if(e.type==='range')it.push(Math.round((e.value-e.min)/(e.max-e.min)*100));else if(e.style.backgroundColor||e.style.background)it.push(e.style.backgroundColor||e.style.background);els.push(e);b.push(it)}
  PUI.els=els;return{t:'u',h:txt(d?.querySelector('h1,h2,#pTitle'))||(state==='watch'?'觀賞模式':'主選單'),x:d&&d.querySelector('.back,[data-close]')?1:state==='watch'?0:0,p:d&&d.id==='panel'?txt($('pText')).slice(0,120):'',b}}
function padUI(){const m=padList(),n=performance.now();if(!m)return;const j=JSON.stringify(m);if(j===PUI.js&&n-PUI.t<1500)return;PUI.js=j;PUI.t=n;if(PADL.dc?.readyState==='open')try{PADL.dc.send(j)}catch{}else padSend({...m,to:PADL.peer},PADL.bi??null)}
function padTap(m){if(PUI.done.has(m.n))return;PUI.done.add(m.n);if(PUI.done.size>200)PUI.done=new Set([...PUI.done].slice(-50));
  if(m.i===-1){const d=openDlg();if(d?.classList.contains('sheet'))d.close()}
  else{const L=padList(),e=PUI.els[m.i],it=L?.b[m.i];if(!e||it[0]!==m.k)return;if(it[2]==='r'){e.value=+e.min+(e.max-e.min)*Math.max(0,Math.min(100,+m.v||0))/100;e.oninput?.();e.onchange?.()}else{e.focus?.({preventScroll:false});e.click()}}
  PUI.js='';setTimeout(()=>PADL.peer&&padUI(),30)}
function padLost(){const was=PADL.st==='on';PADL.st='wait';padDraw();$('padBadge').hidden=true;
  if(was&&(state==='race'||state==='count')&&opt.mode!=='net'&&!auto){pause();const t=$('pTitle'),x=$('pText');if($('panel').open){t.textContent='手機斷線了';if(x)x.textContent='重新打開手機上的方向盤頁面就會自動連回；也可以直接用鍵盤繼續。'}}}
function padHost(){if(PADL.code||!window.mqtt)return padDraw();
  PADL.code=Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('');PADL.st='wait';
  const T=RBASE+'pad/'+PADL.code+'/p';PADL.cs=PAD_RELAYS().map((u,i)=>{const c=mqtt.connect(u,{clientId:'yp'+PADL.code+Math.random().toString(36).slice(2,6),clean:true,keepalive:30,connectTimeout:9000,reconnectPeriod:2500});
    c.on('connect',()=>{c.subscribe(T,{qos:0});padDraw()});c.on('message',(t,b)=>{try{padRecv(b.toString(),i)}catch{}});c.on('error',()=>{});return c});
  /* 回傳車速與撞擊、甩尾，讓手機顯示並震動 */
  PADL.timer=setInterval(()=>{if(!PADL.peer)return;if(document.hidden){const n=Date.now();if(n-(PADL.bg||0)<900)return;PADL.bg=n}
    /* 斷線保護：手機超過 1 秒沒訊號就暫停比賽（線上對戰不能暫停，只會放開油門），鍵盤隨時可接手 */
    /* 電腦自己在載入賽道而卡住時，不算手機斷線 */const tn=performance.now();if(tn-(PADL.tk||tn)>350)PADL.last=Math.max(PADL.last,tn);PADL.tk=tn;
    if(PADL.st==='on'&&!padLive())padLost();
    const run=state==='race'||state==='count',hit=me.hit>.15&&PADL.hitV<=.15;PADL.hitV=me.hit;const dr=me.slip>.25;
    const st={t:'s',v:run?Math.round(me.v*3.6):0,r:run?Math.round((me.rpm||0)*100):0,g:run?me.gear:0,m:(SIM.gear?1:0)|(SIM.on?2:0),n:run?Math.round((me.nos||0)*100):0,s:run&&!$('panel').open?'race':'menu',q:PADL.seq,h:hit&&run?1:0,d:dr&&run&&!PADL.drift?1:0};PADL.drift=dr;if(st.s==='menu')padUI();else PUI.js='';
    if(PADL.dc?.readyState==='open')try{PADL.dc.send(JSON.stringify(st))}catch{}else padSend({...st,to:PADL.peer},PADL.bi??null);
    $('padBadge').hidden=!(phoneOn&&run)},100);
  padDraw()}
function padStop(){for(const c of PADL.cs)try{c.end(true)}catch{}try{PADL.pc?.close()}catch{}clearInterval(PADL.timer);Object.assign(PADL,{code:null,st:'off',via:'',peer:null,pc:null,dc:null,cs:[]});padDraw()}
function padURL(){return location.origin+location.pathname.replace(/[^/]*$/,'')+'pad.html?c='+PADL.code+'&v=39'}
function padDraw(){const box=$('padQR');padToast();if(!box)return;
  if(!window.mqtt){$('padSt').textContent='這個版本無法配對手機，請從公開網址開啟遊戲。';box.replaceChildren();return}
  if(PADL.code&&box.dataset.c!==PADL.code&&window.qrcode){const q=qrcode(0,'M');q.addData(padURL());q.make();const n=q.getModuleCount(),k=Math.max(4,Math.floor(232/(n+8))),cv=document.createElement('canvas');cv.width=cv.height=(n+8)*k;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.fillStyle='#0a1a1b';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))x.fillRect((c+4)*k,(r+4)*k,k,k);box.replaceChildren(cv);box.dataset.c=PADL.code}
  $('padCode').textContent=PADL.code?PADL.code.toUpperCase():'—';$('padUrl').textContent=PADL.code?padURL():'';
  const up=PADL.cs.some(c=>c.connected),relay=' 中繼站 '+PADL.cs.map(c=>c.connected?'●':'○').join('');$('padSt').textContent=PADL.st==='on'?'已連線（'+(PADL.via||'中繼')+'）。手機上會列出同樣的選單，直接點就可以。':PADL.peer?'手機已掃描，等待操作訊號…':up?'等待手機掃描…'+relay:'正在連線中繼站…'+relay+'（若一直連不上，可能是網路擋住了）';
  $('padSt').className=PADL.st==='on'?'ok':'';$('padOff').hidden=!PADL.code}
