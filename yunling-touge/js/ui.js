/* ── 8. 介面：頁面內容都由下面的資料表產生，加功能時加一列資料即可 ── */
const MODES=[['race','對手競速','從最後一位起跑，搶下第一名'],['gp','世界大獎賽','六座賽車場，排位賽加正賽，累積積分爭總冠軍'],['endu','耐久賽','限時比賽，時間到時跑最遠的人贏'],['time','計時挑戰','和時間賽跑，刷新個人紀錄'],['net','線上對戰','和朋友同時起跑、同場競速'],['ghost','挑戰朋友','和朋友的影子車同場較量']];
const PINFO={街道:'反應均衡，適合熟悉賽道',甩尾:'車尾容易滑出，氮氣累積快',抓地:'過彎穩、失誤少，適合刷時間'};
/* 設定分頁：[分頁, [[標題, 列…]…]]；加項目時加一列即可 */
const SETTINGS=[['聲音',[['音量',[['range','mus','音樂'],['range','sfx','音效']]],['比賽音樂',[['pick','song','曲風','',MSTY.map(x=>x[1])]]]]],
 ['畫面',[['顯示',[['pick','view','視角','',['追車','遠景','車內','車頭']],['switch','mir','後照鏡','顯示後方對手'],['switch','tag','對手名牌','在前方對手車頂顯示名次、名字和距離']]],['效能',[['pick','gfx','畫質','精細有濕路倒影和光束，選了就會維持，不順時只降解析度；其他畫質不順會自動降一級',['極速','省電','標準','精細']],...(touchOn?[['pick','eco','耗電','省電會降低解析度和陰影，手機比較不燙；最省再改成每秒 30 格',['一般','省電','最省']]]:[])]]]],
 ['駕駛',[['操控方式',[['drv'],['pick','sline','路面建議路線','綠色可以給油，黃色該收油，紅色要煞車',['關閉','該減速時','全程']]]],
  ['細部調整',[['pick','gear','變速','',['自動','手自排','手排＋離合器']],['note','gear',['電腦換檔','自己升降檔，離合器由電腦處理','換檔前要先踩離合器。遊玩操控沒有離合器，會比照手自排']],['pick','ssoft','寫實：鍵盤與觸控的反應','柔和會讓方向和踏板慢慢到底，比較不會突然打滑',['直接','適中','柔和']],['switch','sbrk','寫實：入彎自動減速','車速過不了前面的彎時，幫忙收油和煞車'],['switch','chelp','寫實：反打輔助','方向放鬆時跟著車尾反打，快打滑掉頭時幫忙壓住'],['switch','assist','遊玩：轉向輔助','過彎時協助修正方向']]],
  ['提示',[['switch','hint','駕駛提示','比賽中提示按鍵與時機'],['switch','nav','領航員報路','拉力賽段用語音和文字提前報彎']]],
  ['對手',[['switch','learn','對手學我的跑法','用您在這條路最快的一趟訓練對手；觀察力好的對手，換一條路也會用上您擅長的彎型'],['switch','grow','對手會成長','每場比賽後練習弱點，能力有上限。關閉後回到原本的能力']]]]],
 ['操作',[...(touchOn?[['觸控',[['switch','autoGas','自動油門','不用一直按住油門。寫實操控時固定自己踩'],['pick','tsteer','轉向方式','',['拖曳','箭頭']],['pick','bsz','按鈕大小','',['小','中','大']],['switch','lefty','左右對調','轉向放右邊，油門和甩尾放左邊']]]]:[])]]];
const KEYS=[['油門、煞車','↑ ↓','RT LT'],['轉向','← →','左搖桿'],['甩尾（手煞車）','方向＋空白鍵','A'],['氮氣','Shift','X'],['升檔、降檔','E　Q','RB LB'],['寫實：離合器','Shift','LB'],['寫實：升檔、降檔','E　Q','B　X'],['視角','C','Y'],['後照鏡','V',''],['暫停','P','Menu'],['重新開始','R',''],['觀賞：換風景','N',''],['觀賞：全螢幕','F','']];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const openDlg=()=>[...document.querySelectorAll('dialog[open]')].pop();
const uiActive=()=>state==='menu'||!!openDlg();
const closeAll=()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close());
function moveFocus(n){const b=[...(openDlg()||$('nav')).querySelectorAll('button,input,summary,textarea')].filter(e=>e.offsetParent&&!e.disabled);if(b.length)b[(b.indexOf(document.activeElement)+n+b.length)%b.length].focus()}
function openSheet(id){refresh();$(id).showModal();if(touchOn)document.activeElement?.blur();$(id).querySelector('.body').scrollTop=0}

const setRows=rows=>$('pData').replaceChildren(...rows.flatMap(([a,b,hit])=>[el('dt',hit?'hit':'',a),el('dd',hit?'hit':'',b)]));
/* 共用面板：標題、說明、資料列、按鈕（第一顆為主要動作） */
function show({title,text='',rows=[],share=false,buttons}){$('pTitle').textContent=title;$('pText').textContent=text;$('pText').hidden=!text;
  setRows(rows);$('send').hidden=!share;$('codeOut').hidden=true;$('copy').textContent='複製挑戰碼';$('nick').value=opt.name;
  $('pBtns').replaceChildren(...buttons.map(([t,f],i)=>{const b=el('button','btn'+(i?'':' primary'),t);b.onclick=f;return b}));if(!$('panel').open)$('panel').showModal();$('pBtns').firstChild.focus()}
$('panel').oncancel=e=>{e.preventDefault();if(state==='pause')resume();else if(state==='menu')closeAll()};

/* 比賽紀錄：選感受、一鍵複製 */
function logOpen(){const D=$('logs'),r=RLOG.last;$('lgNone').hidden=!!r;$('lgBody').hidden=!r;$('lgOut').hidden=true;$('lgCopy').textContent='複製紀錄';if(r){$('lgLast').textContent=RLOG.brief(r);$('lgFeel').replaceChildren(...RLOG.FEEL.map((t,i)=>{const b=el('button','',t);b.setAttribute('aria-pressed',r.fl===i);b.onclick=()=>{RLOG.feel(i);[...$('lgFeel').children].forEach((x,k)=>x.setAttribute('aria-pressed',k===i));$('lgFx').textContent=i===0?'下一場對手會更強。':i===2?'下一場對手會放慢一點。':'已記下，複製時會一起帶上。'};return b}));$('lgFx').textContent='';$('lgList').replaceChildren(...RLOG.list(20).map(q=>el('li','',RLOG.brief(q))))}if(!D.open)D.showModal()}
$('lgCopy').onclick=async()=>{const m=RLOG.text(10),o=$('lgOut');o.value=m;o.hidden=false;try{await navigator.clipboard.writeText(m);$('lgCopy').textContent='已複製'}catch{o.focus();o.select();$('lgCopy').textContent='請長按下方文字複製'}};
$('lgX').onclick=()=>$('logs').close();

/* 依設定重畫所有頁面狀態 */
function refresh(){
  const M=MODES.find(m=>m[0]===opt.mode)||MODES[0];const tn=opt.track==='random'?'隨機賽道':SCENES[opt.track].n;$('trSub').textContent=$('trNow').textContent=tn;$('trackList').querySelectorAll('.track').forEach(c=>c.setAttribute('aria-checked',c.dataset.k===(N.room?N.cfg.t:opt.track)));$('optTrack').hidden=opt.mode==='ghost'||opt.mode==='net'||opt.mode==='gp';$('optLaps').hidden=!(opt.mode==='gp'||opt.mode==='race'&&(isCir(opt.track)||opt.track==='random'));[...$('lapSeg').children].forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===opt.laps));$('optGp').hidden=opt.mode!=='gp';$('gpNow').textContent=opt.gp&&opt.gp.r?'進行中：第 '+(opt.gp.r+1)+' 站，目前 '+opt.gp.pts['您']+' 分。':'每站先跑一圈排位賽，決定正賽的起跑位置。前六名得 10、8、6、4、2、1 分。';
  $('goSub').textContent=(opt.phys&&['race','time','endu','gp'].includes(opt.mode)?'寫實'+(['','入門','標準','硬派'][dmode()]||'')+'・':'')+M[1]+(opt.mode==='endu'?'・'+opt.endT+' 分鐘・'+LEVELS[opt.level][0]:opt.mode==='race'||opt.mode==='gp'?'・'+LEVELS[opt.level][0]:opt.mode==='ghost'&&ghost?'・'+ghost.name:'');
  [...$('modeList').children].forEach((c,i)=>{const k=MODES[i][0];c.setAttribute('aria-checked',k===opt.mode);const rt=opt.track==='random'?'dawn':opt.track,b=opt.track==='random'?null:k==='race'||k==='time'?opt.best[recKey(rt,k)]:null;c.querySelector('i').textContent=b?(b.p?'第 '+b.p+' 名　':'')+fmt(b.t):''});
  $('optRace').hidden=opt.mode!=='race'&&opt.mode!=='gp'&&opt.mode!=='endu';$('optEndu').hidden=$('optDn').hidden=opt.mode!=='endu';$('optWx').hidden=opt.mode!=='race'&&opt.mode!=='endu';$('mdSub').textContent=M[1]+(opt.mode==='race'||opt.mode==='endu'||opt.mode==='gp'?'・'+LEVELS[opt.level][0]:'');{const d=dmode();[...$('drvSeg')?.children||[]].forEach((b,i)=>b.setAttribute('aria-checked',i===d));if(typeof rvRefresh==='function')rvRefresh()}$('carSub').textContent=(CARTYPES[opt.car]||CARTYPES.fr).n;[...$('enduSeg').children].forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===opt.endT));$('optTime').hidden=opt.mode!=='time';$('optNet').hidden=opt.mode!=='net';$('mGo').textContent=opt.mode==='net'?'進入大廳':'出發';if(document.activeElement!==$('netName'))$('netName').value=opt.name;$('optGhost').hidden=opt.mode!=='ghost';$('ghostNow').textContent=ghost?'目前對手：'+ghost.name+'　'+SCENES[ghost.track].n+'　'+fmt(ghost.t)+'。貼上新的挑戰碼可以更換。':'選這個模式需要朋友的挑戰碼。請他跑完計時挑戰後複製給您。';
  [...$('levels').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===opt.level));
  $('carList').querySelectorAll('button').forEach(c=>c.setAttribute('aria-checked',c.dataset.k===opt.car));{const C=CARTYPES[opt.car]||CARTYPES.fr,s=el('div','stat');['馬力','抓地','轉向','甩尾'].forEach((n,i)=>{const u=el('u');u.style.setProperty('--p',C.s[i]*20+'%');s.append(n,u)});$('carInfo').replaceChildren(el('b','',C.n),el('span','',C.d),s)}const ps=presetOf();[...$('presets').children].forEach(c=>c.setAttribute('aria-checked',c.dataset.k===ps));$('fine').querySelector('summary').textContent='細部調校'+(ps==='自訂'?'（使用自訂數值）':'');
  document.querySelectorAll('[data-w]').forEach(b=>b.setAttribute(b.className==='card'?'aria-checked':'aria-pressed',String(opt.w[b.dataset.w])===b.dataset.v));$('wGo').textContent=state==='watch'?'完成':'開始觀賞';
  KNOBS.forEach((_,i)=>{$('k'+i).value=opt.tune[i];$('o'+i).textContent=Math.round(opt.tune[i]*100)+'%'});
  document.querySelectorAll('[data-note]').forEach(e=>e.textContent=e._t[opt[e.dataset.note]]);document.querySelectorAll('[data-val]').forEach(e=>e.textContent=opt[e.dataset.val]?opt[e.dataset.val]+'%':'靜音');document.querySelectorAll('[data-set]').forEach(e=>{const v=opt[e.dataset.set];if(e.type==='range')e.value=v;else if(e.className==='sw')e.setAttribute('aria-checked',!!v);else[...e.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===v))}) }
/* 畫質底下的即時狀態：看得到現在實際跑哪一級、多少解析度、哪張顯示卡 */
function gfxNote(){const e=$('gfxNote');if(!e||!e.offsetParent)return;const c=gl.domElement,t=[];t.push('目前：'+['極速','省電','標準','精細'][qual()]+(qual()<opt.gfx?'（自動降低）':'')+'，'+c.width+'×'+c.height+(fpsNow?'，每秒約 '+fpsNow+' 格':''));t.push('顯示卡：'+GPU.n);
  if(GPU.soft)t.push('請到瀏覽器設定的「系統」開啟「使用圖形加速」，再重新開啟瀏覽器，畫面會順很多。');else if(GPU.igpu&&!touchOn)t.push('現在用的是內建顯示晶片。如果電腦有獨立顯示卡，請到 Windows「設定 → 系統 → 顯示器 → 圖形」把瀏覽器設為「高效能」，再重新開啟瀏覽器。');
  if(lowBat&&touchOn)t.push('手機電量低於 20%，已自動使用「最省」，充電後會恢復。');if(POST.bad)t.push('這台裝置不支援精細特效，已改用標準畫面。');e.replaceChildren(...t.map(x=>el('p','',x)))}setInterval(()=>document.hidden||!$('settings').open||gfxNote(),700);
const setOpt=(k,v)=>{opt[k]=v;save();if(k==='gfx'){slow=0;fxi=0;fLock=false;fW=0;fBad=0;fL=[];size()}if(/^(autoGas|tsteer|bsz|lefty)$/.test(k))touchMode();if(k==='mir')layout();if(k==='sfx'||k==='mus')applyVol();if(k==='song')music();if(k==='eco'){fW=0;size()}if(k==='car')netLook();if(k==='gear'&&state==='pause'&&opt.mode!=='school'&&opt.mode!=='learn'){SIM.gear=v;touchMode()}refresh()};

/* 產生頁面內容 */
const wPick=(id,list,key,card)=>list.forEach(([v,n,d])=>{const b=el('button',card?'card':'');b.dataset.v=v;if(card){b.setAttribute('role','radio');b.append(el('b','',n));if(d)b.append(el('i'),el('span','',d))}else b.textContent=n;b.onclick=()=>setW(key,v);$(id).append(b);b.dataset.w=key});
wPick('wPlay',W_PLAY,'play',1);wPick('wScene',[['random','隨機輪播'],...Object.entries(SCENES).map(([k,s])=>[k,s.n])],'scene');wPick('wCams',W_CAM,'cam');wPick('wMus',W_MUS,'mus');wPick('wCar',W_CAR,'car');
$('wGo').onclick=()=>state==='watch'?$('watchSet').close():startWatch();$('watchSet').addEventListener('close',()=>{if(state==='menu')setScene(opt.track==='random'?'dawn':opt.track)});
for(const[k,n,d]of MODES){const c=el('button','card');c.setAttribute('role','radio');c.append(el('b','',n),el('i'),el('span','',d));c.onclick=()=>{$('codeMsg').textContent='';setOpt('mode',k)};$('modeList').append(c)}
LEVELS.forEach(([n],i)=>{const b=el('button','',n);b.onclick=()=>setOpt('level',i);$('levels').append(b)});
for(const n of[5,10,20,30]){const b=el('button','',n+' 分鐘');b.dataset.v=n;b.onclick=()=>setOpt('endT',n);$('enduSeg').append(b)}
for(const n of[1,2,3]){const b=el('button','',n+' 圈');b.dataset.v=n;b.onclick=()=>setOpt('laps',n);$('lapSeg').append(b)}
let carLook=()=>{};
{const box=$('carList');for(const[h,ks]of[['超級跑車',['super','wedge','hyper','volt','speedster']],['賽道廠車',['gt','proto','rally','drift']],['街道跑車',['fr','grand','muscle','hatch','roadster']],['經典與大傢伙',['classic','pickup','truck']]]){box.append(el('h3','',h));for(const k of ks){const T0=CARTYPES[k],c=el('button','',T0.n);c.dataset.k=k;c.setAttribute('role','radio');c.onclick=()=>{setOpt('car',k);setKind(CARS[0],k);carLook(k)};box.append(c)}}}
setKind(CARS[0],opt.car);
/* 原廠配色：每台三種 [名稱, 車色, 配色, 樣式, 車號]；第一次選這台車就用第一種 */
const FACT={classic:[['銀河銀','#b8bec4','#a01418','plain',66],['英倫綠','#0e3a24','#f2c23c','stripes',19],['海岸藍','#7cb4d4','#f08020','retro',68]],pickup:[['沙漠橘','#e0691a','#f4efe6','split',414],['荒原黑','#15171b','#e8b820','checker',77],['岩石白','#e8e4d8','#1c6aa8','retro',5]],truck:[['重砲紅','#b01018','#f4f1ea','split',900],['午夜藍','#10244c','#f29a1c','tech',12],['檸檬卡','#e8c81a','#14161a','stripes',33]],
 super:[['烈日黃','#f2b632','#111214','plain',10],['競速紅','#a00c06','#f4f1ea','stripes',61],['海灣藍','#1a5cb0','#e85d10','split',23]],
 wedge:[['熔岩橘','#e85d10','#111214','plain',12],['毒液綠','#5cae1c','#111214','swoosh',71],['午夜紫','#34145c','#f2b632','tech',12]],
 hyper:[['皇家藍','#123a94','#e8e6e0','stripes',10],['消光黑','#111214','#d8202a','plain',10],['冠軍白','#f4f1ea','#1a5cb0','endurance',1]],
 volt:[['極光黑','#15181d','#20d0f0','tech',1],['冰川白','#dfe6ea','#10b0d8','plain',1],['霓虹紫','#4a1c9c','#40ffc0','tech',88]],
 speedster:[['液態銀','#a9aeb4','#e07010','plain',55],['賽車綠','#0c3c2c','#f2b632','stripes',5],['酒紅','#5c0c18','#e8d8b8','swoosh',55]],
 gt:[['森林綠','#1c7a48','#f2d020','endurance',9],['耐久白','#f4f1ea','#c81c1c','retro',38],['曜石黑','#111214','#e8402a','checker',9]],
 proto:[['烈焰紅','#b01420','#f4f1ea','endurance',24],['海藍橘','#6cb8dc','#e86a10','retro',24],['銀箭','#b8bcc2','#c81c1c','swoosh',7]],
 rally:[['山海藍','#1a3c9c','#f2c020','swoosh',33],['雪地白','#f4f1ea','#1c7a48','retro',4],['沙漠黃','#d89a20','#111214','checker',12]],
 drift:[['霓紫粉','#6a24b0','#ff3c9c','tech',86],['珍珠白','#eceae6','#e01c5c','split',86],['夜行黑','#111214','#3ddc84','swoosh',13]],
 fr:[['山道紅','#a00c06','#f2b632','swoosh',7],['豆腐白','#f4f1ea','#111214','split',86],['深海藍','#0d2f6b','#d8b468','stripes',22]],
 grand:[['鑑賞綠','#0c3c2c','#c8a860','plain',12],['午夜藍','#0c1c3c','#b8bcc2','plain',12],['古銅','#6c4020','#e8d8b8','stripes',8]],
 muscle:[['日落橘','#d8400c','#111214','stripes',44],['午夜黑','#111214','#e8402a','stripes',70],['復古藍','#2c78b8','#f4f1ea','retro',69]],
 hatch:[['冠軍白','#eceae6','#c01818','split',21],['草原綠','#3c9a63','#f4f1ea','checker',16],['檸檬黃','#e8d020','#111214','swoosh',5]],
 roadster:[['天空藍','#1c5cb8','#f4efe6','swoosh',5],['經典紅','#a81410','#e8d8b8','plain',5],['奶油白','#ece0c4','#7a3c1a','stripes',11]]};
{const PC=['#a00c06','#0d2f6b','#f4f1ea','#111214','#f2b632','#1c6b3a','#e85d10','#6c6f75','#3aa0e8','#7a1f8c'],TC=['#f2b632','#f4f1ea','#111214','#e8402a','#3aa0e8','#3ddc84'],ST={swoosh:'弧線',endurance:'耐久賽',stripes:'雙條紋',split:'雙色',checker:'方格',retro:'復古',tech:'科技線路',plain:'素面'};
  const lk=()=>({...{pc:'#a00c06',tc:'#f2b632',st:'swoosh',n:7},...opt.look}),put=p=>{setOpt('look',{...lk(),...p});opt.looks={...opt.looks,[opt.car]:lk()};save();setLook(CARS[0],lk());mark()};
  /* 每台車各自記住塗裝；第一次選用原廠配色 */
  const facOf=k=>{const[,pc,tc,st,n]=FACT[k][0];return{pc,tc,st,n}};if(!opt.looks)opt.looks={[opt.car]:lk()};carLook=k=>put(opt.looks[k]||facOf(k));
  const facs=()=>{const L=lk();$('lkFac').replaceChildren(...(FACT[opt.car]||FACT.fr).map(([nm,pc,tc,st,n])=>{const b=el('button','',nm),i=el('i');i.style.background='linear-gradient(120deg,'+pc+' 62%,'+tc+' 62%)';b.prepend(i);b.setAttribute('role','radio');b.setAttribute('aria-checked',L.pc===pc&&L.tc===tc&&L.st===st);b.onclick=()=>put({pc,tc,st,n});return b}))};
  const mark=()=>{const L=lk();facs();[...$('lkPaint').children].forEach(b=>b.setAttribute('aria-checked',b.dataset.v===L.pc));[...$('lkTrim').children].forEach(b=>b.setAttribute('aria-checked',b.dataset.v===L.tc));[...$('lkSt').children].forEach(b=>b.setAttribute('aria-checked',b.dataset.v===L.st));$('lkN').value=L.n};
  for(const[id,list,key]of[['lkPaint',PC,'pc'],['lkTrim',TC,'tc']])for(const v of list){const b=el('button');b.dataset.v=v;b.style.background=v;b.setAttribute('role','radio');b.setAttribute('aria-label',v);b.onclick=()=>put({[key]:v});$(id).append(b)}
  for(const k in ST){const b=el('button','',ST[k]);b.dataset.v=k;b.setAttribute('role','radio');b.onclick=()=>put({st:k});$('lkSt').append(b)}
  $('lkN').onchange=()=>{const n=Math.max(0,Math.min(99,Math.round(+$('lkN').value||0)));put({n})};setLook(CARS[0],lk());mark()}
for(const k in PRESETS){const c=el('button','card'),s=el('div','stat');c.dataset.k=k;c.setAttribute('role','radio');['馬力','抓地','轉向','甩尾'].forEach((n,i)=>{const u=el('u');u.style.setProperty('--p',PRESETS[k][i]/1.7*100+'%');s.append(n,u)});c.append(el('b','',k),el('i'),el('span','',PINFO[k]),s);c.onclick=()=>setOpt('tune',[...PRESETS[k]]);$('presets').append(c)}
KNOBS.forEach(([n,d],i)=>{const l=el('label','set'),s=el('span','',n+' '),o=el('output'),r=el('input');o.id='o'+i;r.id='k'+i;r.type='range';r.min=.5;r.max=1.7;r.step=.05;s.append(o,el('small','',d));l.append(s,r);r.oninput=()=>{const t=[...opt.tune];t[i]=+r.value;setOpt('tune',t)};$('sliders').append(l)});
{const tabs=$('setTabs'),pages=[];const page=n=>{const p=el('div','setPage');$('setBody').append(p);const b=el('button','',n);b.onclick=()=>pick(pages.findIndex(x=>x[0]===b));b.setAttribute('role','tab');tabs.append(b);pages.push([b,p]);return p},pick=i=>{pages.forEach(([b,p],k)=>{b.setAttribute('aria-pressed',k===i);b.setAttribute('aria-selected',k===i);p.hidden=k!==i});$('setBody').scrollTop=0;gfxNote()};
 for(const[tab,secs]of SETTINGS){const P=page(tab);for(const[h,rows]of secs){const s=el('section');s.append(el('h3','',h));for(const[t,k,n,d,list]of rows){
   if(t==='drv'){const g=el('div','cards');g.id='drvSeg';g.setAttribute('role','radiogroup');[['遊玩','方向加甩尾鍵就能甩尾，有氮氣。輕鬆好玩，預設用這個'],['寫實・入門','照真車計算抓地。自動換檔，過彎太快時電腦幫忙減速，路上畫出建議路線'],['寫實・標準','自己升降檔，保留反打輔助。適合已經抓到感覺的人'],['寫實・硬派','手排加離合器，沒有任何輔助。甩尾全靠油門、離合器和方向']].forEach(([n,d],i)=>{const b=el('button','card');b.setAttribute('role','radio');b.append(el('b','',n),el('i'),el('span','',d));b.onclick=()=>setDmode(i);g.append(b)});s.append(g,el('p','hintLine','寫實時沒有氮氣，對手會跟著調慢。線上對戰與挑戰朋友固定用遊玩。比賽途中更換，下一場生效。'));continue}
   if(t==='note'){const q=el('p','hintLine');q.dataset.note=k;q._t=n;s.append(q);continue}
   const wide=t==='pick'&&list.length>2,l=el(t==='range'?'label':'div','set'+(wide?' col':'')),a=el('span','',n);if(d)a.append(el('small','',d));let c;
    if(t==='range'){c=el('input');c.type='range';c.min=0;c.max=100;c.step=5;c.oninput=()=>setOpt(k,+c.value);const o=el('output');o.dataset.val=k;a.append(' ',o)}else if(t==='switch'){c=el('button','sw');c.setAttribute('role','switch');c.onclick=()=>setOpt(k,!opt[k])}else{c=el('div','seg'+(list.length>4?' grid':''));list.forEach((x,i)=>{const b=el('button','',x);b.onclick=()=>setOpt(k,i);c.append(b)})}
    c.dataset.set=k;c.setAttribute('aria-label',n);l.append(a,c);s.append(l);if(k==='gfx'){const q=el('div');q.id='gfxNote';s.append(q)}}P.append(s)}}
 const s=el('section'),g=el('div','keys');g.append(el('span','h','動作'),el('span','h','鍵盤'),el('span','h','手把'));KEYS.forEach(([a,b,c])=>g.append(el('span','',a),el('b','',b),el('b','',c)));s.append(el('h3','','按鍵'),g);pages[3][1].append(s);
 const z=el('section'),b=el('button','btn','清除所有紀錄');let sure=false;b.onclick=()=>{if(!sure){sure=true;b.textContent='再按一次確定清除，無法復原';return}sure=false;opt.best={};save();b.textContent='已清除';refresh()};$('settings').addEventListener('close',()=>{sure=false;b.textContent='清除所有紀錄'});const lb=el('button','btn','清除對手的成長與戰績');lb.onclick=()=>{LRN.clear();BAL.clear();RV.clear();lb.textContent='已清除，對手回到原本的能力'};z.append(el('h3','','成績與學習資料'),el('p','','成績與設定存在這台裝置的瀏覽器裡。'),b,lb);lb.style.marginTop='10px';b.style.marginTop='10px';const lg=el('section'),lo=el('button','btn','開啟比賽紀錄');lo.onclick=()=>logOpen();lo.style.marginTop='10px';lg.append(el('h3','','比賽紀錄'),el('p','','最近 20 場的詳細數據，包含每秒張數與電量變化，可以複製出來。'),lo);page('資料').append(lg,z);pick(0)}

/* 賽道頁：每張卡附路線縮圖，顏色取自該賽道的天空 */
const ROADTAG={beiyi:'18 個髮夾彎夾連續 S 彎，一路下到宜蘭平原',ring:'一圈 7.6 km，彎接著彎，幾乎沒有直線',sarthe:'直線縮短、彎道全留，一圈 4.5 km',khh:'高雄港、愛河、85 大樓、龍虎塔',taipei:'北門圓環、圓山、101、中正紀念堂',vegas:'球幕、水舞、蜿蜒的賭城大道',marina:'三塔空中花園與擎天樹，直角彎多',bosco:'濃蔭濕路，光影最漂亮',dawn:'高低落差大，急彎連續',sakura:'環湖一圈，兩座橋，遠望富士山',sea:'白屋藍頂的沿海長彎',maple:'雪山下的溪谷彎道',snow:'9 個髮夾彎，遠望尖峰',night:'高架快速道路，高速',tea:'兩個立體交叉的螺旋下坡',canyon:'立體交叉的 8 字，穿越岩拱',lava:'繞著熔岩湖的凹凸環道',dune:'沙丘間的高速連續 S 彎',bamboo:'短彎密集，技巧賽道',aurora:'極光下的連續 180 度大圓弧',flower:'運河棋盤路，直角彎連發',fair:'環城 3.4 km，過塔橋、大笨鐘、倫敦眼',paris:'繞凱旋門圓環，過鐵塔、羅浮宮、聖母院',wall:'長城下一路上坡的登山賽',iroha:'21 個髮夾彎，一路下坡',stelvio:'18 個髮夾彎的高山公路',monaco:'狹窄街道與隧道',suzuka:'立體交叉的技術賽道',spa:'森林中的長距離高低起伏',monza:'長直線，比極速',silver:'高速連續彎',inter:'逆時針，起伏多變',lemans:'一圈 13.6 km，含 6 km 公路直道，耐久賽用',losail:'沙漠中的燈光夜賽',imola:'逆時針，老派高低起伏',portimao:'雲霄飛車般的大起伏',turini:'雪山髮夾彎，柏油路',finland:'高速碎石路，林間湖畔',corsica:'海岸邊的窄路急彎',safari:'紅土碎石，草原長彎'};
function routeSvg(k){const p=[],cq=COURSES[SCENES[k].course],cc=loopOf(cq)&&CIRCUITS[loopOf(cq)];let x=0,z=0,a=0;if(cc){for(let i=0;i<=cc.z.length;i+=2){const j=i%cc.z.length;p.push([cc.p[j*2],-cc.p[j*2+1]])}}else for(const[l,deg]of cq.plan)for(let i=0;i<l;i+=15){a+=deg*Math.PI/180*15/l;x-=Math.sin(a)*15;z+=Math.cos(a)*15;p.push([z,x])}
  if(!cc){const e=p.at(-1),t=-Math.atan2(e[1],e[0]),c=Math.cos(t),n=Math.sin(t);for(const q of p){const[u,v]=q;q[0]=u*c-v*n;q[1]=u*n+v*c}}
  const X=p.map(q=>q[0]),Z=p.map(q=>q[1]),x0=Math.min(...X),z0=Math.min(...Z),w=Math.max(...X)-x0,h=Math.max(...Z)-z0,q=Math.min(132/w,66/h),hx=c=>'#'+c.toString(16).padStart(6,'0'),S=SCENES[k],d=p.map(([x,z])=>[(80+(x-x0-w/2)*q).toFixed(1),(45+(z-z0-h/2)*q).toFixed(1)]);
  return`<svg viewBox="0 0 160 90" aria-hidden="true"><defs><linearGradient id="sk-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hx(S.z)}"/><stop offset=".6" stop-color="${hx(S.m)}"/><stop offset="1" stop-color="${hx(S.h)}"/></linearGradient></defs><rect width="160" height="90" fill="url(#sk-${k})"/><path d="M${d.join('L')}" fill="none" stroke="#0a2a2b" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M${d.join('L')}" fill="none" stroke="#fff3e6" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${d[0][0]}" cy="${d[0][1]}" r="4.5" fill="#e8402a" stroke="#fff3e6" stroke-width="1.5"/></svg>`}
function chooseTrack(k){if(N.room){netCfg({t:k});refresh();return}setOpt('track',k);if(k!=='random')setScene(k)}
const HAIR=['iroha','stelvio','snow','wall','tea'],TG=[['',['random']],['世界名城環遊',TOUR],['世界賽車場',CIRCS],['耐久賽場',ENDU],['技術賽道',TECH],['拉力賽段',RALLY.filter(k=>!TECH.includes(k))],['髮夾彎山路',HAIR],['世界風景',Object.keys(SCENES).filter(k=>!HAIR.includes(k)&&!CIRCS.includes(k)&&!ENDU.includes(k)&&!TOUR.includes(k)&&!RALLY.includes(k)&&!TECH.includes(k))]];
for(const[h,ks]of TG){if(h)$('trackList').append(el('h3','',h));for(const k of ks){const c=el('button','track');c.dataset.k=k;c.setAttribute('role','radio');if(k!=='random')c.innerHTML=routeSvg(k);c.append(el('b','',k==='random'?'隨機賽道':SCENES[k].n));c.append(el('span','',k==='random'?'每場自動抽一條':SCENES[k].p+'・'+((lapOf(SCENES[k].course)||lenOf(SCENES[k].course))/1000).toFixed(1)+' km・'+ROADTAG[k]));c.onclick=()=>chooseTrack(k);$('trackList').append(c)}}

/* 出發：第一次玩先問要不要看教學；挑戰朋友先確認挑戰碼 */
function depart(){if(opt.mode==='net')return openNet();if(opt.mode==='gp'){closeAll();return gpOpen()}const txt=$('codeIn').value.trim();
  if(opt.mode==='ghost'){if(txt){const g=decode(txt);if(!g){if(!$('modes').open)openSheet('modes');$('codeMsg').textContent='讀不到挑戰碼，請把朋友傳來的整段訊息完整貼上。';return}ghost=g;$('codeIn').value=''}
    if(!ghost){if(!$('modes').open)openSheet('modes');$('codeMsg').textContent='請先貼上朋友的挑戰碼。';$('codeIn').focus();return}}
  $('codeMsg').textContent='';
  if(!opt.met&&!opt.learned){opt.met=true;save();closeAll();return show({title:'第一次玩嗎？',text:'從怎麼按開始教，畫面會停下來等您，約五分鐘。',buttons:[['教我怎麼玩',()=>startLesson(0)],['直接比賽',()=>{runTrack=pickTrack();start()}],['返回',closeAll]]})}
  runTrack=pickTrack();start()}
$('copy').onclick=async()=>{opt.name=$('nick').value.trim().slice(0,8);save();const m=(opt.name||'朋友')+' 在雲嶺疾走的「'+SCENES[scn].n+'」跑出 '+fmt(time)+'，在「比賽模式」選「挑戰朋友」，貼上這段來追我：\n'+encode(),o=$('codeOut');o.value=m;o.hidden=false;try{await navigator.clipboard.writeText(m);$('copy').textContent='已複製，可貼到 LINE'}catch{o.focus();o.select();$('copy').textContent='請複製下方文字'}};
$('go').onclick=$('mGo').onclick=depart;$('learn').onclick=()=>SCH.open();$('pz').onclick=pause;
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openSheet(b.dataset.open));
document.querySelectorAll('.back,[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('go').disabled=false;$('go').firstChild.textContent='開始比賽';if(opt.track!=='random')setScene(opt.track);$('goNet').onclick=()=>{setOpt('mode','net');openNet()};

/* 手機方向盤：只在電腦上顯示 */
$('goPad').hidden=touchOn;$('goPad').onclick=()=>{padHost();openSheet('padSheet')};$('padOff').onclick=()=>padStop();
$('padSheet').addEventListener('close',()=>{if(state==='menu')setTimeout(()=>$('go').focus({preventScroll:true}),0)});

/* 車庫頁籤、耐久賽與天氣選項 */
{const T0=[...$('gTabs').children],show=i=>{T0.forEach((b,k)=>{b.setAttribute('aria-pressed',k===i);b.setAttribute('aria-selected',k===i)});document.querySelectorAll('#garage [data-g]').forEach(s=>s.hidden=+s.dataset.g!==i)};T0.forEach((b,i)=>b.onclick=()=>show(i));show(0);
 for(const b of document.querySelectorAll('#optDn .sw'))b.onclick=()=>setOpt(b.dataset.set,!opt[b.dataset.set]);[...document.querySelector('#optWx .seg').children].forEach((b,i)=>b.onclick=()=>setOpt('wx',i))}
