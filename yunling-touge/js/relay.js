/* ── 免帳號連線 ──
   切到別的 App 時手機會暫停網頁，所以離開前先留一份「暫時離開」的現況在中繼站（最多 10 分鐘），房間不會因此消失。
   透過兩家公開的 MQTT 中繼站同時收發，先到的採用、重複的略過；任何一家斷線都不影響比賽。
   只傳暱稱與車輛位置。想換成自己的伺服器，改 RELAYS 即可。 */
const RELAYS=window.RELAY_URLS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],RBASE='yunling-touge-k7q3/v3/';
const RELAY=(()=>{let made=null;
  return()=>made??=new Promise(done=>{
    if(!window.mqtt)return done(null);
    const me=Array.from(crypto.getRandomValues(new Uint8Array(10)),x=>'abcdefghijklmnopqrstuvwxyz234567'[x&31]).join('');
    const chans=new Map(),conL=new Set(),cs=RELAYS.map(u=>mqtt.connect(u,{clientId:'yl'+me,clean:true,keepalive:30,connectTimeout:9000,reconnectPeriod:2500,resubscribe:false}));let up=false;
    const isUp=()=>cs.some(c=>c.connected),status=()=>{const n=isUp();if(n!==up){up=n;for(const f of conL)f(n)}};
    const AWAY=6e5;let shut=false;const send=(t,m,retain=false)=>{for(const c of cs)if(c.connected)c.publish(RBASE+t,m,{qos:0,retain})};
    function chan(name,gap){const P=new Map(),L=new Set();let mine={},seq=Date.now(),dirty=true,last=0,alive=true,queued=false;
      const put=(id,d,q,aw)=>{const isMe=id===me;P.set(id,{q,aw,at:Date.now(),v:Object.freeze({peer:id,by:null,isMe,sameTab:isMe,away:!!aw,kind:'viewer',guest:false,presence:Object.freeze(d),updatedAt:Date.now()})})};
      const fire=()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;const c={peers:peers(),joined:[],left:[],updated:[]};for(const f of L)f(c)})},peers=()=>[...P.values()].map(x=>x.v);
      let kept=false;const push=()=>{dirty=false;last=Date.now();send(name+'/'+me,JSON.stringify({q:++seq,d:mine,...(document.hidden?{aw:Date.now()}:{})}))};put(me,{},0);
      const C={name,hide(){if(!mine.j&&!mine.r)return;kept=true;const d={...mine};delete d.p;delete d.a;send(name+'/'+me,JSON.stringify({q:++seq,d,aw:Date.now()}),true)},show(){if(kept){kept=false;send(name+'/'+me,'',true)}dirty=true;last=0},
        recv(id,txt,old){if(!alive||id===me||!/^[a-z2-7]{10}$/.test(id)||txt.length>4200)return;let m;try{m=JSON.parse(txt)}catch{return}if(!m||typeof m!=='object')return;
          if(m.hi){dirty=true;return}if(m.bye){if(P.delete(id))fire();return}if(m.aw!=null&&!(Math.abs(Date.now()-m.aw)<AWAY)){if(old)send(name+'/'+id,'',true);return}const o=P.get(id);if(!Number.isFinite(m.q)||!m.d||typeof m.d!=='object'||Array.isArray(m.d)||o&&m.q<=o.q||!o&&P.size>60)return;put(id,m.d,m.q,m.aw);fire()},
        tick(){const t=Date.now();if(dirty&&t-last>=gap||t-last>1500)push();for(const[id,x]of P)if(id!==me&&(x.aw?t-x.aw>AWAY:t-x.at>7000)){P.delete(id);fire()}},
        sub(c){c.subscribe(RBASE+name+'/+',{qos:0},()=>{c.publish(RBASE+name+'/'+me,'{"hi":1}',{qos:0});dirty=true})},
        presence:async p=>{const n={...mine,...p};for(const k in n)if(n[k]===null)delete n[k];if(JSON.stringify(n)===JSON.stringify(mine))return;mine=n;put(me,{...n},0);dirty=true;if(Date.now()-last>=gap)push();fire()},
        peers,onPeers:f=>{L.add(f);queueMicrotask(()=>f({peers:peers(),joined:[],left:[],updated:[]}));return()=>L.delete(f)},connected:isUp,onConnection:f=>{conL.add(f);queueMicrotask(()=>f(isUp()));return()=>conL.delete(f)},
        leave:async()=>{alive=false;send(name+'/'+me,'{"bye":1}');if(kept)send(name+'/'+me,'',true);chans.delete(name);L.clear();for(const c of cs)if(c.connected)c.unsubscribe(RBASE+name+'/+')}};
      chans.set(name,C);for(const c of cs)if(c.connected)C.sub(c);return C}
    const lobby=chan('lobby',400);lobby.join=async n=>chans.get(n)||chan(n,60);
    for(const c of cs){c.on('connect',()=>{for(const C of chans.values())C.sub(c);status()});c.on('close',status);c.on('error',()=>{});c.on('message',(t,b,k)=>{const[n,id]=t.slice(RBASE.length).split('/');chans.get(n)?.recv(id||'',b.toString(),k.retain)})}
    let bgT=0;setInterval(()=>{/* 分頁在背景時每秒只處理一次，保住房間位子就好 */if(document.hidden){const n=Date.now();if(n-bgT<900)return;bgT=n}for(const C of chans.values())C.tick()},30);
    addEventListener('pagehide',e=>{if(e.persisted)return;shut=true;for(const C of chans.values()){C.show();send(C.name+'/'+me,'{"bye":1}')}});
    document.addEventListener('visibilitychange',()=>{if(shut)return;for(const C of chans.values())document.hidden?C.hide():C.show()});done(lobby)})})();
