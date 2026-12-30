/* ── 2. 車輛物理：車頭方向 h 與行進方向 d 分開算，兩者夾角就是甩尾角 ── */
const PRESETS={街道:[1,1,1,1],甩尾:[1.1,.9,1.1,1.6],抓地:[1.1,1.15,.95,.5]};
const KNOBS=[['馬力','加速與極速'],['抓地力','越高越能高速過彎'],['轉向靈敏','方向盤反應幅度'],['甩尾程度','整場甩尾時車尾擺出的角度；要甩出來仍得自己按方向加空白鍵']];
const GEARS=[0,19,31,44,57,82];
/* 遊玩模式的手動換檔：到紅線不會自己升檔，轉速太高時降不下去 */
function manGear(c){const n=c.shq||0;c.shq=0;c.gear=clamp(c.gear,1,5);if(n>0&&c.gear<5){c.gear++;c.shift=.11;c.pop=.12}else if(n<0&&c.gear>1){if(c.v<GEARS[c.gear-1]*1.03)c.gear--;else say('轉速太高，先煞車再降檔',.9)}}
const newCar=()=>({s:0,w:0,v:0,h:0,d:0,st:0,slip:0,gear:1,rpm:.15,hit:0,brk:0,hb:0,max:0,dist:0,nos:.25,on:false,shift:0,draft:0,pop:0,dm:0,rel:0,str:0,rec:0,lock:false,trail:false});
function drive(c,inp,dt,tune,assist){
  const [pw,gr,sn,dr]=tune,r=at(c.s),v=c.v;
  c.st+=(inp.x-c.st)*(1-Math.exp(-(inp.x?7.5:11)*dt));
  if(c.man)manGear(c);else while(c.gear<5&&v>GEARS[c.gear]*.96){c.gear++;c.shift=(c===me?opt.car:c.kind)==='volt'?0:.11;c.pop=c.shift?.12:0} if(!c.man){if(c.gear<1)c.gear=1;while(c.gear>1&&v<GEARS[c.gear-1]*.78)c.gear--}
  const lo=GEARS[c.gear-1]*.45,tgt=clamp((v-lo)/(GEARS[c.gear]-lo),.12,1);
  c.rpm+=(tgt-c.rpm)*(1-Math.exp(-12*dt));
  /* 側向抓地：手煞車或帶油門滑行時下降 */
  const sl=c.h-c.d,sliding=clamp(Math.abs(sl)/.3,0,1);
  if(inp.brk&&Math.abs(c.st)>.5&&v>18)inp={...inp,gas:0};
  const PG=state!=='menu'?onPatch(c.s,c.w):1,TG=WETG*PG*(c.tw?1-.24*c.tw**1.6:1);c.pg=PG;
  const cap=LATG*SURF*TG*gr*(1-.2*dr*(inp.brk&&Math.abs(c.st)>.5&&v>18?1:0))*(inp.hb?1-.68*Math.min(dr,1.2):1-.42*dr*sliding*inp.gas)*(1-.12*inp.brk);
  /* 甩尾狀態：按住方向再點手煞車進入。放開方向、反打、踩煞車、收油門，或彎道結束，都會立刻進入回正 */
  if(!inp.hb)c.lock=false;
  if(!c.dm&&!c.lock&&inp.hb&&Math.abs(c.st)>.3&&v>15&&!c.hit){c.dm=Math.sign(c.st);c.rel=c.str=c.cs=0;c.rec=0;c.lock=true;c.trail=inp.brk>.3}
  if(!(inp.brk>.3))c.trail=false;
  const q=c.st*c.dm;
  if(c.dm){const raw=inp.x*c.dm,bend=Math.max(r.k*c.dm,at(c.s+v*.35).k*c.dm)>.0015;
    c.rel=Math.abs(raw)<.12||!inp.gas&&!(inp.brk>.3)?c.rel+dt:0;c.str=bend?0:c.str+dt;c.cs=raw<-.2?(c.cs||0)+dt*(raw<-.75?2:1):0;
    if(c.cs>.32||c.rel>.22||c.str>.3||v<11||c.hit>.2){c.dm=0;c.rec=.32}}
  let yaw=c.st*sn*v/(4+v*v*.047)*(inp.hb?2.1:1)-sl*(inp.hb?.9:1.35);
  if(assist)yaw+=(.4*r.k*v-c.h*.6)*clamp(v/12,0,1);
  let turn=clamp(sl*7.5,-cap/Math.max(v,3),cap/Math.max(v,3));
  /* 甩尾路線：方向打越多越靠彎道內側，少打就放到外側；超過抓地力時用輪胎磨掉車速，而不是滑出去 */
  let scrub=0;
  if(c.dm){const g=LATG*SURF*TG*gr,aim=c.dm*clamp(-4.4+9*q,-4.2,4),want=clamp((aim-c.w)*(assist?1.25:.9),-9,9),need=r.k*v+(Math.atan2(want,Math.max(v,8))-c.d)*(assist?4.5:3.2)*(.85+.15*sn);
    const lim=g*(assist?1.95:1.75)*(1+.25*Math.max(0,q))/Math.max(v,3);turn=clamp(need,-lim,lim);scrub=clamp((Math.max(Math.abs(need),Math.abs(at(c.s+v*.4).k*v))*v-g*1.05)*2.1,0,36);
    yaw=turn+(c.dm*(clamp(.2+.26*q,.06,.5)*(.6+.4*dr)+(inp.hb?.1:0))-sl)*5}
  /* 回正：車頭快速收回行進方向，期間減弱轉向，避免反向甩動 */
  else if(c.rec>0){c.rec-=dt;const mx=cap*1.1/Math.max(v,3),st=c.st*sn*v/(4+v*v*.047);turn=clamp((assist?(r.k*v-c.d*1.2)*.6:0)+sl*5+st*.8,-mx,mx);yaw=st-sl*5}
  const ds=v*Math.cos(c.d)*dt/Math.max(.45,1+(-r.k*c.w));
  c.h+=yaw*dt-r.k*ds; c.d+=turn*dt-r.k*ds;
  c.h=c.d+clamp(c.h-c.d,-.85,.85); c.slip=c.h-c.d;
  c.on=!!inp.nos&&c.nos>0&&v>5; c.nos=clamp(c.nos+(c.on?-.36:Math.abs(c.slip)>.16&&v>12?.26:0)*dt+c.draft*.13*dt,0,1);
  c.shift=Math.max(0,c.shift-dt);c.pop=Math.max(0,c.pop-dt);
  const acc=(c.hit>.25||c.shift||c.man&&v>GEARS[c.gear]?0:inp.gas*pw*(c.dm?.45:1)*[0,14,11,8.4,6.6,5.2][c.gear])+(c.on?9.5:0)+c.draft*3.4*inp.gas-20*inp.brk-6*(inp.hb&&v>1?1:0)-.35-.00118*v*v-Math.abs(c.slip)*5-scrub+r.g*9.8*(v>.5||inp.gas?1:0);
  c.v=clamp(v+acc*dt,0,84); c.s+=ds; c.w+=Math.sin(c.d)*v*dt;
  if(Math.abs(c.slip)>.16&&v>9)c.dist+=ds;
  c.max=Math.max(c.max,c.v); c.hit=Math.max(0,c.hit-dt); c.brk=inp.brk||inp.hb; c.hb=inp.hb;
  const hw=HW(c.s);if(Math.abs(c.w)>hw-.12&&c.v>9)c.v-=16*dt;
  if(Math.abs(c.w)>hw){const m=Math.sign(c.w);c.w=m*hw;
    if(c.d*m>0){const bump=Math.sin(Math.abs(c.d))*c.v;if(bump>1.5&&!c.hit){c.hit=.45;c.v=Math.max(0,c.v-bump*2.6);if(c===me||Math.abs(dS(c.s-me.s))<45)thud(c===me?bump:bump*.35);if(c===me)spark(c.w>0?1:-1)}c.d=-m*.02;c.h=c.d+c.slip*.4}}
}
/* 示範駕駛：主畫面展示，也用來驗證賽道跑得完 */
function autopilot(c,f=.95){const L=8+c.v*.4,r=at(c.s),q=at(c.s+L),line=clamp(at(c.s+L+8).k*70,-3.4,3.4)*kW(c.s+L);
  const want=(q.a-r.a)*.62+Math.atan2(line-c.w,L);return{x:clamp((want-c.d)*4.2,-1,1),gas:c.v<paceAt(c.s+2)*f?1:0,brk:c.v>paceAt(c.s+3)*f+1.2?1:0,hb:false}}
/* 對手：和玩家開同一套物理，差別只在駕駛技術、個性和車種 */
/* 名字、車色、飾條色、實力（彎道速度差）、攻擊性 */
/* 名字、車色、飾條、實力、侵略性、甩尾風格（1＝見彎就甩，0＝抓地跑法） */
const FOES=[['彎道阿嬤',0xf2eee4,0x0f6b6b,.03,1,.9,'fr'],['熬夜阿凱',0x2f7fb8,0xf4efe6,.014,.8,.25,'gt'],['黑輪老闆',0xf2b632,0x1b2324,-.002,1,.7,'muscle'],['外送小王',0x3c9a63,0xf4efe6,-.02,.5,.15,'hatch'],['半糖去冰',0x7a4a9c,0xf2b632,-.04,.9,.55,'roadster']];
/* 個性：cr 彎道把握、lm 學你跑法的程度、mz 發揮起伏、late 後段（>1 尾盤衝刺）、lane 習慣路線（負＝內側） */
/* 車種：t＝對馬力、抓地、轉向、甩尾的倍率（乘在車庫調校上）；s＝畫面上的四項能力（1～5） */
const CARTYPES={fr:{n:'山道跑車',d:'前置後驅，均衡好甩，山道入門首選',t:[1,1,1,1.08],s:[3,3,3,4]},
  hatch:{n:'掀背鋼砲',d:'前輪驅動，出彎快、轉向利，但不好甩尾',t:[.94,1.07,1.12,.62],s:[2,4,4,2]},
  roadster:{n:'輕量敞篷',d:'車輕靈活、轉向最直覺，極速較低',t:[.92,1.04,1.18,1],s:[2,3,5,3]},
  muscle:{n:'美式肌肉',d:'大馬力直線怪獸，彎道笨重、車尾很容易滑出',t:[1.2,.88,.86,1.35],s:[5,2,2,5]},
  super:{n:'中置超跑',d:'極速與抓地最高，甩出去比較難救',t:[1.18,1.12,1,.8],s:[5,5,3,2]},
  gt:{n:'GT 賽車',d:'寬體加大尾翼的賽道廠車，高速彎最穩，煞車晚、出彎猛',t:[1.15,1.2,1.05,.7],s:[5,5,4,2]},
  rally:{n:'拉力賽車',d:'四輪驅動，碎石和雪地抓得住，甩尾好控制',t:[1.04,1.02,1.1,1.12],s:[3,3,4,4]},
  hyper:{n:'V10 旗艦',d:'中置 V10、外露引擎，出彎推力最猛；車寬、轉向稍重',t:[1.22,1.1,.96,.9],s:[5,5,3,3]},
  volt:{n:'電動極光',d:'四馬達純電，起步與出彎瞬間給力，沒有換檔頓挫；車重，轉向不算靈巧',t:[1.24,1.12,.94,.86],s:[5,5,3,2]},
  wedge:{n:'尖楔 V12',d:'楔形車身與高轉 V12，直線最兇；入彎要早點煞車',t:[1.26,1.04,.95,1],s:[5,4,3,4]},
  proto:{n:'耐力原型車',d:'封閉座艙原型車，下壓力最大，高速彎幾乎貼地；不適合甩尾',t:[1.16,1.24,1.08,.6],s:[4,5,4,1]},
  speedster:{n:'無頂旗艦',d:'沒有擋風玻璃的雙座旗艦，車輕、反應直接',t:[1.18,1.08,1.08,1],s:[4,4,4,3]},
  grand:{n:'豪華 GT',d:'長車頭前中置 V12，沉穩好開，長途耐久很舒服',t:[1.14,1.06,.98,1],s:[4,4,3,3]},
  drift:{n:'甩尾改裝車',d:'鉚釘寬體、大角度轉向，專門拿來甩；抓地較低',t:[1.08,.94,1.12,1.42],s:[4,2,4,5]},
  classic:{n:'經典老車',d:'六〇年代長車頭雙門，圓燈配鋼絲輪圈；輪胎窄、車尾活潑，考驗腳下功夫',t:[.98,.9,1.02,1.3],s:[3,2,3,5]},
  pickup:{n:'沙漠皮卡',d:'長行程懸吊加備胎的越野皮卡，碎石路特別穩；車高、過彎側傾大',t:[1.12,.95,.94,1.2],s:[4,3,2,4]},
  truck:{n:'競技卡車',d:'千匹馬力的平頭車頭，推力驚人、又高又重；提早煞車、慢慢轉',t:[1.2,.92,.78,1.12],s:[5,2,1,4]}};
/* 對手學你的跑法：存你在每條路最快的一趟（每 4 公尺記車速與左右位置），對手照這條速度曲線跑，再依強度增減 */
const LRN={B:4,cur:null,key:null,data:(()=>{try{return JSON.parse(localStorage.getItem('yl-learn')||'{}')}catch{return{}}})(),
  begin(k){this.key=k;const n=Math.ceil((LOOP||LEN)/this.B)+2;this.cur={v:new Array(n).fill(0),w:new Array(n).fill(0)}},
  bin(s){return Math.max(0,Math.floor((LOOP?wr(s):s)/this.B))},
  rec(c){if(!this.cur)return;const i=this.bin(c.s);if(i<this.cur.v.length){this.cur.v[i]=c.v;this.cur.w[i]=c.w}},
  end(ok,perLap){const c=this.cur;this.cur=null;if(!ok||!c||!this.key)return false;const n=c.v.filter(x=>x>0).length;if(n<c.v.length*.9)return false;
    const old=this.data[this.key];if(old&&old.t<=perLap)return false;
    for(let i=1;i<c.v.length;i++)if(!c.v[i]){c.v[i]=c.v[i-1];c.w[i]=c.w[i-1]}
    this.data[this.key]={t:+perLap.toFixed(2),v:c.v.map(x=>Math.round(x*10)/10),w:c.w.map(x=>Math.round(x*10)/10)};try{localStorage.setItem('yl-learn',JSON.stringify(this.data))}catch{}return true},
  get(){return opt.learn&&this.key&&opt.mode!=='net'&&state!=='watch'?this.data[this.key]:null},
  clear(){this.data={};try{localStorage.removeItem('yl-learn')}catch{}}};
const LFAC=[.86,.9,.94,.97];
/* 自動平衡：同一條路、同一難度，連續輸就讓對手慢一點，贏了再慢慢調回來，不會越學越打不贏 */
const BAL={d:(()=>{try{const d=JSON.parse(localStorage.getItem('yl-bal')||'{}');/* 舊版上限只到 1.02，已經頂到的人直接從較強的對手開始 */if(!d.v2){for(const k in d){if(d[k]>=1.01&&/(\||all)3$/.test(k))d[k]=1.12;else if(d[k]>=1.01&&/(\||all)2$/.test(k))d[k]=1.05}d.v2=1}return d}catch{return{}}})(),k(){return LRN.key?LRN.key+'|'+opt.level:null},
  hi(){return[1.02,1.08,1.2,1.32][opt.level]},
  f(){const k=this.k();return state==='watch'||opt.mode==='net'||!k?1:clamp(this.d[k]??this.d['all'+opt.level]??1,.9,this.hi())},
  /* 依「差多少」調整：甩開第二名 8%，下一場就補回大約那麼多；落後太多就退回來。m＝領先（正）或落後（負）佔總時間的比例 */
  up(rank,m=0){const k=this.k();if(!k)return 0;const G='all'+opt.level,o=clamp(this.d[k]??this.d[G]??1,.9,this.hi()),g=[.35,.7,1.1,1.4][opt.level],n=clamp(rank===1?o+.004+clamp((m-.006)*g,0,.12):rank<=3?(m<-.025?o-clamp(-m*.5,.01,.035):mix(o,Math.min(o,1),.08)):/* 名次在前三但差很多，也要放慢 */o-clamp(.012-m*.9,.012,.07),.9,this.hi());this.d[k]=+n.toFixed(3);/* 換一條路時，從整體手感的平均開始 */this.d[G]=+mix(this.d[G]??1,n,.5).toFixed(3);try{localStorage.setItem('yl-bal',JSON.stringify(this.d))}catch{}return n-o},
  clear(){this.d={};try{localStorage.removeItem('yl-bal')}catch{}}};
/* 車輛數值：玩家和對手共用同一條算式。底子是車庫的調校，再乘上車種特性 */
function carTune(kind,base){const t=(base||[1,1,1,1]).map((v,i)=>v*(CARTYPES[kind]||CARTYPES.fr).t[i]);if((kind==='rally'||kind==='pickup')&&SURF<1)t[1]*=Math.pow(1/SURF,.65);/* 拉力車在碎石路少掉一大半的打滑 */return t}
/* 寫實模式：對手用同一套遊玩物理，但馬力與抓地降到寫實車的水準 */
const foeTune=o=>SIM.on?carTune(o.kind,opt.tune).map((v,i)=>v*[[.4,.43,.46,.5][opt.level],[.42,.47,.51,.57][opt.level],1,1][i]):opt.mode==='net'?[1,1,1,1]:state==='watch'?[1.05,1.1,1,1.25]:carTune(o.kind,opt.mode==='ghost'?null:opt.tune);
/* 難度只改「駕駛技術」，不改車：名稱、敢用幾成的彎道極限、反應間隔（秒）、會不會用氮氣、落後時多拚一點 */
const LEVELS=[['新手',.79,.13,0,.02],['職業',.83,.115,1,.025],['狂熱',.885,.08,1,.03],['傳奇',.96,.06,1,.03]];
/* 對手的「手腳」：看路況決定方向、油門、煞車、甩尾鍵、氮氣，和玩家能按的東西完全一樣，不直接改速度或位置 */
function rivalInput(o,cars,lv){const gap=(o.ref??me.s)-o.s,W=state==='watch',[,fc,,nz2,push]=LEVELS[lv],r=at(o.s),T=o.tune,v=o.v,cn=o.s/90|0,top=o.skill>.008;
  o.ds??=.5;const K=STY.cls(at(o.s+10+v*.5).k),tq=o.tech,near=me.s-o.s;
  /* 每個彎的發揮略有起伏；偶爾煞車太晚，會照物理衝大彎 */
  const mood=(hsh(cn,o.skill*1000|0,o.form|0)-.5)*(o.mz??.05)*(W?.6:1)*(o.tmp==='crack'?1+.35*(o.prs||0):1)+(o.tmp==='fight'?.004*(o.prs||0):0),lt=o.late&&o.s>LEN*.62?o.late:1,wr0=opt.w?.play==='race';
  const f=(W?.88+o.skill*1.2+mood+clamp(gap/(wr0?320:150),wr0?-.05:-.1,wr0?.05:.08):fc+o.skill+mood+(top&&gap>12?push*clamp((gap-12)/70,0,1):0))*lt*Math.min(BAL.f(),1.14);/* 技術等級 0～1：您贏得越多，他們就把煞車點延後、氮氣用得更勤、失誤更少；全是玩家也做得到的操作 */const ace=W?.3:clamp([0,.04,.2,.5][lv]+(BAL.f()-1)*2.6+(lv>1?clamp((gap-10)/250,0,.25):0),0,1);
  const oops=!W&&hsh(cn,o.form|0,7)<(.02+.03*(o.agg??1))*(1-.85*ace)*(o.op??1)*(o.tmp==='crack'&&o.prs>2?1.6:1)*(tq==='dive'?1.3:1)&&Math.abs(at(o.s+20).k)>.006,cg=Math.sqrt(clamp(T[1],.6,1.6)),L=W?null:LRN.get();
  let lim=f*(o.cr??1);if(lim>.94)lim=.94+(lim-.94)*(.4+.5*ace);/* 超過極限只會推頭變慢，高手也得留一點 *//* 沒跑過的路：觀察力好的對手把您擅長的彎型用上 */if(!L&&!W&&opt.learn&&opt.mode!=='net'&&STY.d.n>8)lim*=1+clamp(STY.d[K]-.9,-.03,.05)*(o.lrn??0)*.8;if(Math.abs(at(o.s+v*.5).k)>.028)lim=Math.min(lim,.99);let goal=mix(paceAt(o.s+3-(o.bl||0)*v),paceLate(o.s+4),ace)*lim*(1+(cg-1)*.8)*(oops?1.13:1),line=clamp(at(o.s+16+v*.4).k*70,-3.2,3.2)+(o.off||0)*.8;
  /* 參考玩家最快一趟的速度與走線，但仍要靠自己開出來 */
  if(L){const i=LRN.bin(o.s+3),j=LRN.bin(o.s+8+v*.4),q=L.v[i]??L.v.at(-1);if(q>4)goal=mix(goal,Math.min(q*WS*(fc+.03+o.skill+mood)*lt*BAL.f(),goal*1.12),(o.lm??.5)*.7);line=mix(line,(L.w[j]??0)+(o.off||0)*.6,(o.lm??.5)*.8)}
  for(const q of cars){if(q===o)continue;const d=dS(q.s-o.s),dw=Math.abs(q.w-o.w);
    if(d>0&&d<9+v*.4&&dw<2.4&&q.v<v+2){/* 尾流彈弓：先躲後面存速度，靠近才拉出來 */if(tq==='slip'&&d>9&&v>26&&Math.abs(r.k)<.004)line=q.w;else{const g=tq==='weave'?2.35:3;line=q.w>0?q.w-g:q.w+g}if(d<7&&dw<(tq==='weave'?1.6:1.8))goal=Math.min(goal,q.v)}
    else if(Math.abs(d)<5.5&&dw<3)line=q.w+(o.w>q.w?3:-3);
    else if(q===me&&(lv>0||tq==='wall')&&d<-5&&d>-18&&me.v>v-2&&((o.agg??1)>.75||tq==='wall'))line=mix(line,me.w,tq==='wall'?.85:.5);
    /* 封內線：後面有車時提早靠內側 */else if(tq==='inside'&&d<-3&&d>-14)line=clamp(line+Math.sign(at(o.s+20+v*.4).k)*1.6,-4,4)}
  if(tq==='dive'&&!W&&foes.some(q=>q!==o&&dS(q.s-o.s)>4&&dS(q.s-o.s)<16)&&v>goal)goal*=1.035;
  if(PATCH.length&&!W){const rs=wr(o.s);for(const h of PATCH)if(rs>h[0]-55&&rs<h[0]+h[1]&&Math.abs(line-h[2])<h[3]+.9){line=h[2]>=0?h[2]-h[3]-1.3:h[2]+h[3]+1.3;break}if(onPatch(o.s,o.w)<1)goal*=.93}
  if(o.tw)goal*=1-.09*o.tw**1.6;let pit=false;if(ENV.pit){const[g,l,d]=pitRival(o,goal,line);goal=g;line=l;pit=d<200}
  const hw=HW(o.s+8)-.9;line=clamp(line*kW(o.s+8),-hw,hw);o.tl=line;
  /* 方向：看前方一段距離的路，和示範駕駛同一套看法 */
  const i={x:rivalSteer(o),gas:v<goal?1:0,brk:v>goal+1.2?1:0,hb:false,nos:false};
  if(o.s>LEN&&opt.mode!=='endu'){i.gas=v<18?1:0;i.brk=v>22?.5:0;return i}
  /* 甩尾：入彎壓方向點甩尾鍵，彎中用方向量控制路線，出彎放開；甩尾才會大量存氮氣 */
  const b=bends.find(b=>wr(o.s)<b.s+b.l);
  if(o.dm){const e=b?b.s+b.l-wr(o.s):0,m=o.dm;if(!b||e<22||Math.sign(b.deg)!==m)i.x=0;else{i.x=m*clamp((m*line+4.4)/9,.2,1);i.gas=1;i.brk=v>goal*1.12?1:0}}
  else if(!pit&&b&&!oops&&Math.abs(b.deg)>(tq==='show'?32:tq==='smooth'?95:42)&&wr(o.s)>b.s-4&&wr(o.s)<b.s+b.l*.4&&v>17&&v<goal*1.1&&o.db!==b.s){o.go=hsh(b.s|0,o.form|0,3+(o.s/(LOOP||1e9)|0))<(tq==='show'?.25:.06)+(W?.35:0)+o.ds*.72+ace*.5;o.db=b.s;if(o.go)o.tap=.3}
  if(o.tap>0&&!o.dm&&b){i.x=Math.sign(b.deg);i.hb=true;i.gas=1;i.brk=0}
  /* 氮氣：和玩家同一瓶，挑出彎後的直線用 */
  const free=mix(paceAt(o.s+Math.max(40,v*1.3))*f-5,paceLate(o.s+v*.55+6)*f-3,ace)>v&&paceLate(o.s+v*.3)*f>v+2&&Math.abs(r.k)<mix(.004,.014,ace),duel=Math.abs(gap)<45;
  o.nt??=.4+hsh(o.form|0,11,5)*.35;i.nos=!!(nz2||W)&&!pit&&free&&!o.dm&&v>22&&(o.on?o.nos>.02:o.nos>(tq==='closer'&&!W&&o.s<LEN*.62?.95:duel?.25+o.nt*.2:o.nt)*(1-.75*ace));if(i.nos)i.gas=1;
  return i}
/* 握著方向盤的手是連續修正的；反應時間只影響「決定要做什麼」 */
function rivalSteer(o){const A=8+o.v*.4,q=at(o.s+A),want=(q.a-at(o.s).a)*.62+Math.atan2((o.tl||0)-o.w,A);return clamp((want-o.d)*4.2,-1,1)}
/* 對手的車：油門、煞車、換檔、抓地、打滑、尾流、氮氣、撞牆，全部交給和玩家同一個 drive() */
function driveRival(o,cars,dt,lv=opt.level){
  if(!o.tune||o.tk0!==state+opt.mode+(o.kind||'')){o.tk0=state+opt.mode+(o.kind||'');o.tune=foeTune(o)}
  if(!o.up){o.up=1;if(state==='race'&&o.v<1&&hsh(o.form|0,5,9)<[.1,.3,.5,.75][lv]*(o.ln??1)){o.v=11;o.nos=Math.min(1,o.nos+.25)}}/* 完美起步，獎勵與玩家相同 */
  if(o.pitT>0){o.pitT-=dt;o.v=0;o.w+=(4.4-o.w)*Math.min(1,dt*4);o.h=o.d=o.slip=0;o.on=false;o.brk=1;if(o.pitT<=0){o.tw=0;o.nos=1}return}
  if(ENV.pit&&(o.tw||0)>.5&&inPit(o.s)&&o.w>2.2&&o.v<9){o.pitT=3.2;return}
  o.draft=0;if(o.v>25)for(const q of cars)if(q!==o){const d=dS(q.s-o.s);if(d>4&&d<34&&Math.abs(q.w-o.w)<1.9){o.draft=1;break}}
  o.tap=Math.max(0,(o.tap||0)-dt);o.tk=(o.tk??hsh(o.form|0,2,2)*.1)-dt;if(!o.inp||o.tk<=0){o.inp=rivalInput(o,cars,lv);o.tk=LEVELS[lv][2]*(o.rtm??1)*(.8+Math.random()*.4)}
  else if(!o.dm&&!(o.tap>0)&&o.s<LEN+(opt.mode==='endu'?1e9:0))o.inp.x=rivalSteer(o);
  drive(o,o.inp,dt,o.tune,true)}
/* 單獨跑一趟要多久：排位賽用 */
function soloTime(f,lv){const o={...f,s:40,ref:40,up:1};o.tune=foeTune(o);o.tk0=state+opt.mode+(o.kind||'');let t=0;while(o.s<LEN&&t<900){o.ref=o.s;driveRival(o,[],1/60,lv);t+=1/60}return t}
function hitPair(a,b){const ds=dS(a.s-b.s),dx=a.w-b.w,ox=1.8-Math.abs(dx),os=4.15-Math.abs(ds);if(ox<=0||os<=0)return;const mine=a===me||b===me;
  if(ox<os*.6){const m=Math.sign(dx)||1;a.w=clamp(a.w+m*ox/2,-HW(a.s),HW(a.s));b.w=clamp(b.w-m*ox/2,-HW(b.s),HW(b.s));if(mine&&time-lastHit>.5){lastHit=time;thud(3);spark(a===me?-m:m)}if(!(time-(a.rb??-9)<.5)){a.rb=b.rb=time;a.hit=Math.max(a.hit||0,.12);b.hit=Math.max(b.hit||0,.12)}}
  else{const m=Math.sign(ds)||1,rel=(b.v-a.v)*m;a.s+=m*os/2;b.s-=m*os/2;if(rel>0){a.v+=m*rel*.62;b.v-=m*rel*.62;if(rel>2){a.hit=Math.max(a.hit||0,.2);b.hit=Math.max(b.hit||0,.2);if(mine){thud(rel);spark(0)}}}}}
