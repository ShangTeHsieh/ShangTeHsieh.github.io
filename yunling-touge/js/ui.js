/* ── 8. 介面：頁面內容都由下面的資料表產生，加功能時加一列資料即可 ── */
const MODES=[['race','六車競速','從第六位起跑，搶下第一名'],['time','計時挑戰','和時間賽跑，刷新個人紀錄'],['net','線上對戰','和朋友同時起跑、同場競速'],['ghost','挑戰朋友','和朋友的影子車同場較量']];
const PINFO={街道:'反應均衡，適合熟悉賽道',甩尾:'車尾容易滑出，氮氣累積快',抓地:'過彎穩、失誤少，適合刷時間'};
const SETTINGS=[['聲音',[['range','mus','音樂'],['range','sfx','音效']]],
 ['畫面',[['pick','view','視角','',['追車','遠景','車內']],['switch','mir','後照鏡','顯示後方對手'],['pick','gfx','畫質','不順時選省電',['省電','標準','精細']]]],
 ...(touchOn?[['手機操作',[['switch','autoGas','自動油門','不用一直按住油門'],['pick','tsteer','轉向方式','',['拖曳','箭頭']]]]]:[]),
 ['駕駛',[['switch','assist','轉向輔助','過彎時協助修正方向'],['switch','hint','駕駛提示','比賽中提示按鍵與時機']]]];
const KEYS=[['油門、煞車','↑ ↓','RT LT'],['轉向','← →','左搖桿'],['甩尾','方向＋空白鍵','A'],['氮氣','Shift','X'],['視角','C','Y'],['後照鏡','V',''],['暫停','P','Menu'],['重新開始','R',''],['觀賞：換風景','N',''],['觀賞：全螢幕','F','']];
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

/* 依設定重畫所有頁面狀態 */
function refresh(){
  const M=MODES.find(m=>m[0]===opt.mode)||MODES[0];$('goSub').textContent=M[1]+(opt.mode==='race'?'・'+LEVELS[opt.level][0]:opt.mode==='ghost'&&ghost?'・'+ghost.name:'');
  [...$('modeList').children].forEach((c,i)=>{const k=MODES[i][0];c.setAttribute('aria-checked',k===opt.mode);const b=k==='race'?opt.best['競速・'+LEVELS[opt.level][0]]:k==='time'?opt.best['計時・'+presetOf()]:null;c.querySelector('i').textContent=b?(b.p?'第 '+b.p+' 名　':'')+fmt(b.t):''});
  $('optRace').hidden=opt.mode!=='race';$('optTime').hidden=opt.mode!=='time';$('optNet').hidden=opt.mode!=='net';$('mGo').textContent=opt.mode==='net'?'進入大廳':'出發';if(document.activeElement!==$('netName'))$('netName').value=opt.name;$('optGhost').hidden=opt.mode!=='ghost';$('ghostNow').textContent=ghost?'目前對手：'+ghost.name+'　'+fmt(ghost.t)+'。貼上新的挑戰碼可以更換。':'選這個模式需要朋友的挑戰碼。請他跑完計時挑戰後複製給您。';
  [...$('levels').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===opt.level));
  const ps=presetOf();[...$('presets').children].forEach(c=>c.setAttribute('aria-checked',c.dataset.k===ps));$('fine').querySelector('summary').textContent='細部調校'+(ps==='自訂'?'（使用自訂數值）':'');
  document.querySelectorAll('[data-w]').forEach(b=>b.setAttribute(b.className==='card'?'aria-checked':'aria-pressed',String(opt.w[b.dataset.w])===b.dataset.v));$('wGo').textContent=state==='watch'?'完成':'開始觀賞';
  KNOBS.forEach((_,i)=>{$('k'+i).value=opt.tune[i];$('o'+i).textContent=Math.round(opt.tune[i]*100)+'%'});
  document.querySelectorAll('[data-set]').forEach(e=>{const v=opt[e.dataset.set];if(e.type==='range')e.value=v;else if(e.className==='sw')e.setAttribute('aria-checked',!!v);else[...e.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===v))}) }
const setOpt=(k,v)=>{opt[k]=v;save();if(k==='gfx')size();if(k==='autoGas'||k==='tsteer')touchMode();if(k==='mir')layout();if(k==='sfx'||k==='mus')applyVol();refresh()};

/* 產生頁面內容 */
const wPick=(id,list,key,card)=>list.forEach(([v,n,d])=>{const b=el('button',card?'card':'');b.dataset.v=v;if(card){b.setAttribute('role','radio');b.append(el('b','',n));if(d)b.append(el('i'),el('span','',d))}else b.textContent=n;b.onclick=()=>setW(key,v);$(id).append(b);b.dataset.w=key});
wPick('wPlay',W_PLAY,'play',1);wPick('wScene',[['random','隨機輪播'],...Object.entries(SCENES).map(([k,s])=>[k,s.n])],'scene');wPick('wCams',W_CAM,'cam');wPick('wMus',W_MUS,'mus');wPick('wCar',W_CAR,'car');
$('wGo').onclick=()=>state==='watch'?$('watchSet').close():startWatch();$('watchSet').addEventListener('close',()=>{if(state==='menu')setScene('dawn')});
for(const[k,n,d]of MODES){const c=el('button','card');c.setAttribute('role','radio');c.append(el('b','',n),el('i'),el('span','',d));c.onclick=()=>{$('codeMsg').textContent='';setOpt('mode',k)};$('modeList').append(c)}
LEVELS.forEach(([n],i)=>{const b=el('button','',n);b.onclick=()=>setOpt('level',i);$('levels').append(b)});
for(const k in PRESETS){const c=el('button','card'),s=el('div','stat');c.dataset.k=k;c.setAttribute('role','radio');['馬力','抓地','轉向','甩尾'].forEach((n,i)=>{const u=el('u');u.style.setProperty('--p',PRESETS[k][i]/1.7*100+'%');s.append(n,u)});c.append(el('b','',k),el('i'),el('span','',PINFO[k]),s);c.onclick=()=>setOpt('tune',[...PRESETS[k]]);$('presets').append(c)}
KNOBS.forEach(([n,d],i)=>{const l=el('label','set'),s=el('span','',n+' '),o=el('output'),r=el('input');o.id='o'+i;r.id='k'+i;r.type='range';r.min=.5;r.max=1.7;r.step=.05;s.append(o,el('small','',d));l.append(s,r);r.oninput=()=>{const t=[...opt.tune];t[i]=+r.value;setOpt('tune',t)};$('sliders').append(l)});
for(const[h,rows]of SETTINGS){const s=el('section');s.append(el('h3','',h));for(const[t,k,n,d,list]of rows){const l=el(t==='range'?'label':'div','set'),a=el('span','',n);if(d)a.append(el('small','',d));let c;
    if(t==='range'){c=el('input');c.type='range';c.min=0;c.max=100;c.step=5;c.oninput=()=>setOpt(k,+c.value)}else if(t==='switch'){c=el('button','sw');c.setAttribute('role','switch');c.onclick=()=>setOpt(k,!opt[k])}else{c=el('div','seg');list.forEach((x,i)=>{const b=el('button','',x);b.onclick=()=>setOpt(k,i);c.append(b)})}
    c.dataset.set=k;c.setAttribute('aria-label',n);l.append(a,c);s.append(l)}$('setBody').append(s)}
{const s=el('section'),g=el('div','keys');g.append(el('span','h','動作'),el('span','h','鍵盤'),el('span','h','手把'));KEYS.forEach(([a,b,c])=>g.append(el('span','',a),el('b','',b),el('b','',c)));s.append(el('h3','','按鍵'),g);$('setBody').append(s);
 const z=el('section'),b=el('button','btn','清除所有紀錄');let sure=false;b.onclick=()=>{if(!sure){sure=true;b.textContent='再按一次確定清除，無法復原';return}sure=false;opt.best={};save();b.textContent='已清除';refresh()};$('settings').addEventListener('close',()=>{sure=false;b.textContent='清除所有紀錄'});z.append(el('h3','','資料'),el('p','','成績與設定存在這台裝置的瀏覽器裡。'),b);b.style.marginTop='10px';$('setBody').append(z)}

/* 出發：第一次玩先問要不要看教學；挑戰朋友先確認挑戰碼 */
function depart(){if(opt.mode==='net')return openNet();const txt=$('codeIn').value.trim();
  if(opt.mode==='ghost'){if(txt){const g=decode(txt);if(!g){if(!$('modes').open)openSheet('modes');$('codeMsg').textContent='讀不到挑戰碼，請把朋友傳來的整段訊息完整貼上。';return}ghost=g;$('codeIn').value=''}
    if(!ghost){if(!$('modes').open)openSheet('modes');$('codeMsg').textContent='請先貼上朋友的挑戰碼。';$('codeIn').focus();return}}
  $('codeMsg').textContent='';
  if(!opt.met&&!opt.learned){opt.met=true;save();closeAll();return show({title:'第一次上路？',text:'教學約一分鐘，會帶您練過油門、煞車、甩尾和氮氣。',buttons:[['先看教學',()=>startLesson()],['直接比賽',start],['返回',closeAll]]})}
  start()}
$('copy').onclick=async()=>{opt.name=$('nick').value.trim().slice(0,8);save();const m=(opt.name||'朋友')+' 在雲嶺疾走跑出 '+fmt(time)+'，在「比賽模式」選「挑戰朋友」，貼上這段來追我：\n'+encode(),o=$('codeOut');o.value=m;o.hidden=false;try{await navigator.clipboard.writeText(m);$('copy').textContent='已複製，可貼到 LINE'}catch{o.focus();o.select();$('copy').textContent='請複製下方文字'}};
$('go').onclick=$('mGo').onclick=depart;$('learn').onclick=()=>startLesson();$('pz').onclick=pause;
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openSheet(b.dataset.open));
document.querySelectorAll('.back,[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('go').disabled=false;$('go').firstChild.textContent='開始比賽';refresh();$('go').focus({focusVisible:false});
