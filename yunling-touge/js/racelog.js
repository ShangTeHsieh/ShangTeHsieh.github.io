/* ── 7b. 比賽紀錄 ──
   每場比賽自動記下：每 10% 路段您與最快對手的時間、甩尾、氮氣、撞牆、每位對手的表現與當時難度。
   只存在這台裝置（yl-log，最近 20 場），按「複製」後貼給 Claude 就能依實際數據調整對手。 */
/* 發布新版時記得改 text() 裡的版號 */
/* 電量：只有 Android 與部分電腦瀏覽器提供 */
const BATT=(()=>{let b=null;navigator.getBattery?.().then(x=>b=x).catch(()=>{});return{v:()=>b?Math.round(b.level*100):null,c:()=>!!b?.charging}})();
const RLOG=(()=>{let L=[],C=null;try{L=JSON.parse(localStorage.getItem('yl-log')||'[]')}catch{}
  const keep=()=>{try{localStorage.setItem('yl-log',JSON.stringify(L))}catch{}},n1=v=>Math.round(v*10)/10,on=()=>foes.length&&!auto&&['race','gp','endu','net'].includes(opt.mode)&&!(opt.mode==='gp'&&GP.q);
  const FEEL=['太簡單','剛好','太難','都擠在一起','對手怪怪的'];
  return{FEEL,get last(){return L[0]},get n(){return L.length},
  begin(){C=null;if(!on())return;const f=()=>({x:[],hit:0,dr:0,no:0,h0:0});C={me:f(),fo:foes.map(f),bal:BAL.f(),fs:0,fn:0,b0:BATT.v(),t0:performance.now()}},
  tick(dt){if(!C||C.fo.length!==foes.length)return;C.fs+=dt;[me,...foes].forEach((c,i)=>{const q=i?C.fo[i-1]:C.me;while(q.x.length<10&&c.s>=LEN*(q.x.length+1)/10)q.x.push(n1(time));if((c.hit||0)>.4&&q.h0<=.4)q.hit++;q.h0=c.hit||0;if(c.dm||SIM.on&&Math.abs(c.slip)>.16)q.dr+=dt;if(c.on)q.no+=dt})},
  /* 每張畫面呼叫一次，統計整場平均與最慢的 1% */frame(dt){if(C&&state==='race'&&dt>0&&dt<.5){C.fn++;C.ft=(C.ft||0)+dt;const h=C.fh||(C.fh=new Uint16Array(100));h[Math.min(99,dt*500|0)]++}},
  end(ok){if(!C)return;const pf=()=>{if(!C.fn)return null;let k=C.fn*.01,i=99;for(;i>0;i--)if((k-=C.fh[i])<=0)break;const c=gl.domElement,b=BATT.v();return{a:Math.round(C.fn/C.ft),l:Math.round(500/(i+.5)),r:c.width+'x'+c.height,g:GPU.n,e:eco(),b:b!=null&&C.b0!=null?[C.b0,b,Math.round((performance.now()-C.t0)/6e3)/10,BATT.c()?1:0]:null}};const eta=etaOf,d=new Date(),p=v=>String(v).padStart(2,'0');
    L.unshift({t:p(d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes()),tr:SCENES[runTrack].n,k:runTrack,m:opt.mode,lv:LEVELS[opt.level][0],lp:LOOP?LAPS:0,ok:ok?1:0,rk:rank,tm:n1(time),car:opt.car,tn:runTune.map(n1),dv:opt.phys?dmode():0,as:opt.assist?1:0,wx:ENV.wx||0,bal:+C.bal.toFixed(3),tc:touchOn?1:0,q:qual(),fps:typeof fpsNow==='number'?fpsNow:0,vm:Math.round(me.max*3.6),pf:pf(),
      me:{x:C.me.x,h:C.me.hit,d:n1(C.me.dr),n:n1(C.me.no)},fo:foes.map((o,i)=>({n:o.name,c:CARS[i+1].kind,e:n1(eta(o)-time),x:C.fo[i].x,h:C.fo[i].hit,d:n1(C.fo[i].dr),no:n1(C.fo[i].no)}))});L=L.slice(0,20);C=null;keep()},
  /* 感受會跟著紀錄一起輸出；太簡單、太難也立刻調整下一場 */
  feel(i){const r=L[0];if(!r)return;const o=r.fl??-1;r.fl=i;const z=v=>v===0?.05:v===2?-.05:0,q=z(i)-z(o);if(q){const G='all'+LEVELS.findIndex(l=>l[0]===r.lv);for(const k of Object.keys(BAL.d))if(k===G||k.startsWith(r.k)&&k.endsWith('|'+G.slice(3)))BAL.d[k]=+clamp(BAL.d[k]+q,.9,1.32).toFixed(3);BAL.d[G]??=+(1+q).toFixed(3);try{localStorage.setItem('yl-bal',JSON.stringify(BAL.d))}catch{}}keep()},
  brief:r=>r.t+'　'+r.tr+'・'+r.lv+'　第 '+r.rk+' 名　'+(r.rk===1&&r.fo.length?'領先 '+Math.min(...r.fo.map(f=>f.e)).toFixed(1)+' 秒':r.fo.length?'落後 '+Math.max(0,-Math.min(...r.fo.map(f=>f.e))).toFixed(1)+' 秒':''),
  list:n=>L.slice(0,n),
  text(n=10){const D=['遊玩','寫實入門','寫實標準','寫實硬派','寫實自訂'];return'【雲嶺疾走 比賽紀錄】v'+'50'+'，共 '+Math.min(n,L.length)+' 場，時間單位為秒\n'+L.slice(0,n).map((r,i)=>`\n#${i+1} ${r.t} ${r.tr}(${r.k}) ${r.m} ${r.lv}${r.lp?' '+r.lp+'圈':''}${r.ok?'':' 未完賽'}\n名次 ${r.rk}/${r.fo.length+1}　時間 ${r.tm}　最高 ${r.vm}km/h　車 ${r.car} 調校 ${r.tn.join('/')}　操控 ${D[r.dv<0?4:r.dv]}${r.as?' 輔助':''}　對手倍率 ${r.bal}　天氣 ${r.wx}　${r.tc?'觸控':'鍵盤或手把'} 畫質${r.q} ${r.fps}fps${r.fl!=null&&r.fl>=0?'　感受：'+FEEL[r.fl]:''}${r.pf?`\n效能 平均${r.pf.a}張 最慢${r.pf.l}張 ${r.pf.r} ${r.pf.g} 耗電設定${r.pf.e}`+(r.pf.b?` 電量${r.pf.b[0]}%→${r.pf.b[1]}%（${r.pf.b[2]}分${r.pf.b[3]?'，充電中':''}）`:''):''}\n您 撞${r.me.h} 甩${r.me.d}s 氮${r.me.n}s 各10%：${r.me.x.join(' ')}\n`+r.fo.slice().sort((a,b)=>a.e-b.e).map(f=>`${f.n} ${f.c} 差${f.e>0?'+':''}${f.e} 撞${f.h} 甩${f.d}s 氮${f.no}s 各10%：${f.x.join(' ')}`).join('\n')).join('\n')},
  clear(){L=[];keep()}}})();
