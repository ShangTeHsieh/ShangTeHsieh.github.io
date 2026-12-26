/* ── 2a. 對手車手：十二位車手各有強項、招式、脾氣，跑越多場越熟練 ──
   ROSTER 是名冊；每場由 pickCast 挑人，castFoes 放進 FOES（其他檔案照舊用 FOES 的位置）。
   六項能力 0～100：c 彎道 b 煞車 d 甩尾 s 衝刺 o 纏鬥 k 穩定。能力只改變「什麼時候按什麼」，車子的物理和玩家相同。
   RV 記錄每位車手的成長、戰績、和您的對戰紀錄（localStorage：yl-rv）；STY 記錄您在各種彎的習慣，擅長觀察的對手換一條路也用得上 */
const ATT=[['c','彎道'],['b','煞車'],['d','甩尾'],['s','衝刺'],['o','纏鬥'],['k','穩定']];
const TECHN={inside:'封死內線',slip:'尾流彈弓',wall:'貼身擋車',weave:'鑽縫超車',show:'見彎就甩',smooth:'行雲流水',rain:'雨中漫步',copy:'偷學走線',closer:'最後衝刺',dive:'晚煞突襲',launch:'起步飛彈',night:'夜路直覺'};
const CONDN={wet:'雨天',gravel:'碎石',night:'夜間',hair:'髮夾彎',fast:'高速賽道',town:'市區'};
/* id、名字、車色、飾條、塗裝、車號、愛車、六項能力、強項場地、弱項場地、招式、壓力反應(fight 越戰越勇 crack 會慌 calm 不受影響)、走線偏好、觀察力、安全帽造型、簡介、台詞[超過您, 被您超過, 開場] */
const ROSTER=[
 {id:'ama',n:'彎道阿嬤',p:0xf2eee4,t:0x0f6b6b,st:'swoosh',no:11,cars:['fr','classic','grand'],a:[82,66,72,55,68,78],up:'hair',dn:'fast',tech:'inside',tmp:'calm',lane:-.8,lrn:.45,hat:'bun',d:'買菜路線就是髮夾彎，開了四十年沒擦撞過。內線永遠是她的。',q:['借過，菜要涼了','少年仔有練過喔','慢慢來，比較快']},
 {id:'kai',n:'熬夜阿凱',p:0x2f7fb8,t:0xf4efe6,st:'endurance',no:3,cars:['gt','volt','proto'],a:[70,74,40,80,62,84],up:'night',dn:'wet',tech:'slip',tmp:'calm',lane:1.3,lrn:.75,hat:'phones',d:'白天寫程式、晚上跑山。躲在尾流裡省力，直線再用氮氣彈出去。',q:['尾流謝了','我先存檔','咖啡喝完了，走']},
 {id:'olen',n:'黑輪老闆',p:0xf2b632,t:0x1b2324,st:'stripes',no:66,cars:['muscle','wedge','truck'],a:[58,60,66,84,88,56],up:'fast',dn:'hair',tech:'wall',tmp:'fight',lane:.3,lrn:.3,hat:'cap',d:'攤車開久了，很會佔位置。想超他，先過他的車屁股。',q:['老闆不找零','別急，還有下一攤','今天賣完就收']},
 {id:'wang',n:'外送小王',p:0x3c9a63,t:0xf4efe6,st:'split',no:22,cars:['hatch','drift','pickup'],a:[66,62,48,66,86,40],up:'town',dn:'gravel',tech:'weave',tmp:'crack',lane:-1.4,lrn:.35,hat:'bag',d:'只要有縫就鑽，速度快但容易出包。逾時會扣錢，所以他很急。',q:['餐點即將送達','欸等等，給負評喔','剩三分鐘！']},
 {id:'ice',n:'半糖去冰',p:0x7a4a9c,t:0xf2b632,st:'checker',no:9,cars:['roadster','speedster','hyper'],a:[64,56,90,60,54,46],up:'hair',dn:'fast',tech:'show',tmp:'fight',lane:.9,lrn:.3,hat:'straw',d:'贏不贏其次，甩得漂亮最重要。狀態好的時候誰都追不上。',q:['這個角度要拍照','甜度剛剛好','今天想喝全糖']},
 {id:'cap',n:'退休機長',p:0xdfe6ea,t:0x10305c,st:'plain',no:747,cars:['grand','super','gt'],a:[80,78,30,62,48,95],up:'fast',dn:'gravel',tech:'smooth',tmp:'calm',lane:.2,lrn:.4,hat:'wings',d:'飛了三萬小時，從不急轉。整場幾乎零失誤，等別人自己犯錯。',q:['請繫好安全帶','預計稍後抵達','各位旅客，準備起飛']},
 {id:'rain',n:'雨神阿姨',p:0x2a6f97,t:0x9fe0f0,st:'retro',no:88,cars:['rally','hatch','roadster'],a:[72,70,62,54,60,72],up:'wet',dn:'night',tech:'rain',tmp:'calm',lane:-.4,lrn:.5,hat:'umbrella',d:'一下雨就變了一個人。別人收油的地方，她正要加速。',q:['沒帶傘吧','地還是乾的，不算','烏雲來了']},
 {id:'boar',n:'山豬教練',p:0x6c4426,t:0xe07a1c,st:'split',no:41,cars:['pickup','rally','muscle'],a:[62,86,76,70,80,38],up:'gravel',dn:'town',tech:'dive',tmp:'fight',lane:-1.1,lrn:.35,hat:'tusks',d:'煞車點比誰都晚，衝進去再說。衝對了超三台，衝錯了撞護欄。',q:['讓路！煞不住了','哼，算你跑得快','直直衝就對了']},
 {id:'geek',n:'眼鏡工程師',p:0xf4f1ea,t:0xd8202a,st:'tech',no:404,cars:['volt','hatch','proto'],a:[60,64,44,58,50,76],up:'town',dn:'gravel',tech:'copy',tmp:'crack',lane:.5,lrn:1,hat:'antenna',d:'用行車資料研究您。您在哪裡快，他下一場就在哪裡快。',q:['參數已更新','這段要重寫','正在讀取您的走線']},
 {id:'bao',n:'失控小籠包',p:0xeadfca,t:0xc8402c,st:'checker',no:18,cars:['drift','classic','speedster'],a:[56,48,95,72,66,30],up:'night',dn:'wet',tech:'show',tmp:'crack',lane:1.1,lrn:.25,hat:'dumpling',d:'皮薄餡多脾氣燙。甩尾角度全場最大，也最常轉過頭。',q:['小心燙口','湯汁噴出來了','十八摺，開始']},
 {id:'gong',n:'慢慢來阿公',p:0x4c6b3a,t:0xe8d8b8,st:'retro',no:60,cars:['classic','grand','truck'],a:[74,70,58,50,56,86],up:'gravel',dn:'fast',tech:'closer',tmp:'calm',lane:.6,lrn:.5,hat:'straw2',d:'前半場在後面看風景，最後三分之一才開始認真。',q:['熱身結束','不急不急','先讓你們跑']},
 {id:'bento',n:'便當八十',p:0xe85d10,t:0xf4f1ea,st:'stripes',no:80,cars:['super','volt','hyper'],a:[60,54,50,95,70,58],up:'fast',dn:'hair',tech:'launch',tmp:'fight',lane:-.6,lrn:.3,hat:'box',d:'綠燈一亮就不見人影。起步和直線最兇，彎裡再慢慢還給大家。',q:['排骨便當，八十','彎道好貴','準時開飯']}];
const RVBY=Object.fromEntries(ROSTER.map(r=>[r.id,r])),BASE5=['ama','kai','olen','wang','ice'];
/* 每項能力能練到的上限：原本越弱，進步空間越大 */
const capOf=v=>Math.min(98,v+8+(100-v)*.28);
const RV={d:(()=>{try{const o=JSON.parse(localStorage.getItem('yl-rv')||'{}');return o&&typeof o==='object'?o:{}}catch{return{}}})(),
 get(id){const e=this.d.r??={};return e[id]??={g:{},n:0,w:0,p:0,h:[0,0],fam:{},log:[],e:1000}},
 att(id){const r=RVBY[id],g=opt.grow===false?{}:this.get(id).g;return Object.fromEntries(ATT.map(([k],i)=>[k,Math.min(capOf(r.a[i]),r.a[i]+(+g[k]||0))]))},
 add(id,k,x){const r=RVBY[id],e=this.get(id),i=ATT.findIndex(a=>a[0]===k),now=r.a[i]+(+e.g[k]||0),cap=capOf(r.a[i]),d=x*clamp((cap-now)/16,.04,1);e.g[k]=+((+e.g[k]||0)+d).toFixed(2);return[now,now+d]},
 save(){try{localStorage.setItem('yl-rv',JSON.stringify(this.d))}catch{}},clear(){this.d={};try{localStorage.removeItem('yl-rv')}catch{}}};
/* 您的習慣：髮夾、中速、高速彎各開到極限的幾成（取彎中最慢點），以及多常甩尾 */
const STY={d:(()=>{try{const o=JSON.parse(localStorage.getItem('yl-sty')||'{}');return o.h?o:{h:.86,m:.86,f:.86,dr:.4,n:0}}catch{return{h:.86,m:.86,f:.86,dr:.4,n:0}}})(),b:null,
 cls:k=>{k=Math.abs(k);return k>.026?'h':k>.011?'m':'f'},
 tick(){const b=bends.find(b=>me.s>b.s&&me.s<b.s+b.l);if(b!==this.b){const q=this.b;if(q&&this.v>5&&Math.abs(q.deg)>30){const c=this.cls(this.k),x=clamp(this.v/Math.max(5,this.p),.6,1.2);this.d[c]=+mix(this.d[c],x,x>this.d[c]?.12:.05).toFixed(3);this.d.dr=+mix(this.d.dr,this.g?1:0,.05).toFixed(3);this.d.n++}this.b=b;this.v=99;this.p=99;this.k=0;this.g=0}
  if(b){if(me.v<this.v){this.v=me.v}const p=paceAt(me.s),k=at(me.s).k;if(p<this.p)this.p=p;if(Math.abs(k)>Math.abs(this.k))this.k=k;if(me.dm||Math.abs(me.slip)>.25)this.g=1}},
 save(){try{localStorage.setItem('yl-sty',JSON.stringify(this.d))}catch{}}};
/* 這條路的條件：決定誰的強項派得上用場 */
function condNow(){const S=SCENES[scn]||{},c=COURSES[CK]||{},L=[];if(ENV?.wet>.3||opt.wx===1||S.wet>.4||c.haz==='ice')L.push('wet');if(c.gravel)L.push('gravel');if((S.st||0)>.3)L.push('night');const E=LOOP||LEN,hn=bends.filter(b=>b.s<E&&Math.abs(b.deg)>130).length;if(hn/E*1000>1.1)L.push('hair');if(c.town||c.city)L.push('town');let fs=0;for(let s=0;s<E;s+=50)fs+=Math.abs(at(s).k)<.004?1:0;if(fs/(E/50)>.52)L.push('fast');return L}
/* 排人：指定上場的優先，再來是宿敵、適合這條路的車手，其餘隨機 */
const isStar=id=>(opt.cast||[]).includes(id);
function rivalOf(){let b=null,x=0;for(const r of ROSTER){const h=RV.d.r?.[r.id]?.h;if(!h||h[0]+h[1]<3)continue;const q=(h[0]+h[1])*(1-Math.abs(h[0]-h[1])/(h[0]+h[1]));if(q>x){x=q;b=r.id}}return b}
function pickCast(n,free){const C=condNow(),nem=rivalOf(),w=r=>(free?0:isStar(r.id)?100:0)+(r.id===nem?1.2:0)+(C.includes(r.up)?.7:0)-(C.includes(r.dn)?.3:0)+Math.random()*1.6;return ROSTER.map(r=>[w(r),r.id]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1])}
/* 對手數量：0 自動。手機與低畫質少一點 */
const foeCount=()=>opt.foeN||(touchOn?(qual()>1?7:5):[5,7,9,9][qual()]??7);
const gridAt=(i,n)=>({s:n>5?(n-i)*4.4:(5-i)*8,w:i%2?2.2:-2.2});
/* 把車手放進位置：名牌、進度條、車色、車種、安全帽一起換 */
function castFoes(ids,kinds){needCars(ids.length);FOES.length=0;ids.forEach((id,i)=>{const r=RVBY[id],a=RV.att(id),avg=ATT.reduce((x,[k])=>x+a[k],0)/6,kd=kinds?.[i]||(Math.random()<.6?r.cars[0]:r.cars[1+(Math.random()*(r.cars.length-1)|0)]);
  FOES.push([r.n,r.p,r.t,(avg-64)*.0016,.35+.85*a.o/100,.06+.88*a.d/100,kd,r]);foeSlot(i);const c=CARS[1+i],key=id+kd;if(c._rv!==key){c._rv=key;c._rl=0;c.paint=r.p;c.trim=r.t;c.rider=id;c.liv={...c.liv,st:r.st,n:r.no};setKind(c,kd)}})}
/* 做出一台對手車：把六項能力換成駕駛習慣 */
function mkFoe(i){const f=FOES[i],r=f[7],a=RV.att(r.id),C=condNow(),e=RV.get(r.id),form=Math.random()*1e4|0,fam=Math.min(1,(e.fam[CK]||0)/6),day=(Math.random()-.5)*(.03-.02*a.k/100);
 return{...newCar(),rid:r.id,name:f[0],kind:f[6],skill:f[3]+day+fam*.007+(C.includes(r.up)?.014:0)-(C.includes(r.dn)?.012:0),agg:f[4],ds:f[5],form,
  cr:1+(a.c-64)*.0011,bl:(a.b-62)*.0017,nt:.78-.55*a.s/100,ln:.4+.9*a.s/100,mz:.135-.12*a.k/100,op:1.55-a.k/85,rtm:1.22-.4*a.k/100,lm:.15+.6*r.lrn,lrn:r.lrn,late:r.tech==='closer'?1.055:1,lane:r.lane,off:r.lane,tech:r.tech,tmp:r.tmp,ev:{hit:0,lost:0,gain:0,by:0,on:0}}}

/* ── 比賽中：台詞、壓力、事件記錄 ── */
let rvT=0,rvQ=0,rvO=null;
const quip=(o,k)=>{if(!o.rid||opt.tag===false||time-rvQ<4.5)return;rvQ=time;o.say=RVBY[o.rid].q[k];o.sayT=2.6};
function rvBegin(){rvT=0;rvQ=-9;rvO=null;STY.b=null}
function rvTick(dt){for(const o of foes){if(o.sayT>0)o.sayT-=dt;if(!o.ev)continue;if(o.hit>.3&&!o._eh)o.ev.hit++;o._eh=o.hit>.3;const g=me.s-o.s;o.prs=g<0&&g>-15&&time>8?Math.min(4,(o.prs||0)+dt):Math.max(0,(o.prs||0)-dt*2)}
 if((rvT-=dt)>0)return;rvT=.4;if(!auto&&!SIM.on)STY.tick();const L=[me,...foes].sort((a,b)=>b.s-a.s),R=new Map(L.map((c,i)=>[c,i]));
 if(rvO&&time>5)for(const o of foes){if(!o.ev)continue;const d=R.get(o)-rvO.get(o);if(d>0)o.ev.lost+=d;if(d<0)o.ev.gain-=d;const was=rvO.get(o)<rvO.get(me),is=R.get(o)<R.get(me);if(was!==is&&Math.abs(o.s-me.s)<40){if(is){o.ev.by++;quip(o,0)}else{o.ev.on++;quip(o,1)}}}
 else if(!rvO&&time>1.2){const o=foes.filter(o=>o.s>me.s)[Math.random()*3|0];if(o)quip(o,2)}
 rvO=R}

/* ── 賽後成長：上場的從這一場學，沒上場的去跑別的比賽 ── */
const TRAINT={c:'重練彎道',b:'把煞車點往後挪',d:'去空地練甩尾',s:'練起步和出彎給油',o:'研究怎麼超車',k:'練習不要出錯'};
function rvGrow(ord){if(opt.grow===false||!foes[0]?.rid)return[];const n=ord.length,mine=ord.indexOf(me),out=[],C=condNow();RV.d.n=(RV.d.n||0)+1;RV.d.e=RV.d.e||1000;const E=c=>c===me?RV.d.e:RV.get(c.rid).e,e0=new Map(ord.map(c=>[c,E(c)]));
 const elo=c=>{let d=0;ord.forEach(q=>{if(q!==c){const w=ord.indexOf(c)<ord.indexOf(q)?1:0;d+=w-1/(1+10**((e0.get(q)-e0.get(c))/400))}});return d*24/(n-1)};
 for(const o of foes){const r=RVBY[o.rid],e=RV.get(o.rid),p=ord.indexOf(o),v=o.ev;e.n++;if(p===0)e.w++;if(p<3)e.p++;e.h[p<mine?1:0]++;e.fam[CK]=Math.min(9,(e.fam[CK]||0)+1);e.e=Math.round(e0.get(o)+elo(o));
  /* 從這場的弱點挑訓練項目 */const W={c:.6+(v.on>0?.5:0),b:.5+(C.includes('hair')?.6:0),d:.3+(C.includes('hair')||C.includes('gravel')?.6:0)+(r.tech==='show'?.6:0),s:.4+(C.includes('fast')?.7:0)+(r.tech==='launch'?.5:0),o:.4+v.lost*.35+(C.includes('town')?.4:0),k:.3+v.hit*.7},k=ATT.map(([k])=>[W[k]*(.6+Math.random()*.8),k]).sort((a,b)=>b[0]-a[0])[0][1];
  const g=(1.1+1.5*p/(n-1))*(.7+.6*r.lrn),[a,b]=RV.add(o.rid,k,g);/* 擅長觀察的人輸給您時，會學您最強的那種彎 */let learn='';if(p>mine&&r.lrn>.7&&STY.d.n>8){RV.add(o.rid,STY.d.dr>.55?'d':'c',.8);learn='＋學您的跑法'}
  const t=v.hit>2?'撞了 '+v.hit+' 次，':v.on>1?'被您超過 '+v.on+' 次，':p===0?'贏了還是':p===n-1?'墊底之後':'';e.log=[t+TRAINT[k]+learn,...e.log].slice(0,4);out.push({o,k,a,b,t:e.log[0],p})}
 RV.d.e=Math.round(e0.get(me)+elo(me));
 /* 沒上場的車手：抽一條路自己跑 */const off=ROSTER.filter(r=>!foes.some(o=>o.rid===r.id));for(const r of off){const e=RV.get(r.id),K=Object.keys(SCENES),t=K[Math.random()*K.length|0],p=1+(Math.random()*6|0),k=ATT[Math.random()*6|0][0];e.n++;if(p===1)e.w++;if(p<4)e.p++;RV.add(r.id,k,.55+.1*p);e.log=['在'+SCENES[t].n+'跑了第 '+p+' 名，'+TRAINT[k],...e.log].slice(0,4)}
 RV.save();STY.save();return out.sort((x,y)=>(y.b-y.a)-(x.b-x.a))}
/* 線上的虛擬對手：不帶成長，每台裝置算出來才會一樣 */
function mkNetFoe(i){const f=FOES[i],r=f[7],a=r.a;return{name:f[0],kind:f[6],skill:(a.reduce((x,y)=>x+y)/6-64)*.0016,agg:.35+.85*a[4]/100,ds:.06+.88*a[2]/100,mz:.05,cr:1+(a[0]-64)*.0011,tech:r.tech}}
