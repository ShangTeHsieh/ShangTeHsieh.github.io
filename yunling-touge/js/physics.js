/* ── 2. 車輛物理：車頭方向 h 與行進方向 d 分開算，兩者夾角就是甩尾角 ── */
const PRESETS={街道:[1,1,1,1],甩尾:[1.1,.9,1.1,1.6],抓地:[1.1,1.15,.95,.5]};
const KNOBS=[['馬力','加速與極速'],['抓地力','越高越能高速過彎'],['轉向靈敏','方向盤反應幅度'],['甩尾程度','整場甩尾時車尾擺出的角度；要甩出來仍得自己按方向加空白鍵']];
const GEARS=[0,19,31,44,57,82];
const newCar=()=>({s:0,w:0,v:0,h:0,d:0,st:0,slip:0,gear:1,rpm:.15,hit:0,brk:0,hb:0,max:0,dist:0,nos:.25,on:false,shift:0,draft:0,pop:0,dm:0,rel:0,str:0,rec:0,lock:false,trail:false});
function drive(c,inp,dt,tune,assist){
  const [pw,gr,sn,dr]=tune,r=at(c.s),v=c.v;
  c.st+=(inp.x-c.st)*(1-Math.exp(-(inp.x?7.5:11)*dt));
  while(c.gear<5&&v>GEARS[c.gear]*.96){c.gear++;c.shift=.11;c.pop=.12} while(c.gear>1&&v<GEARS[c.gear-1]*.78)c.gear--;
  const lo=GEARS[c.gear-1]*.45,tgt=clamp((v-lo)/(GEARS[c.gear]-lo),.12,1);
  c.rpm+=(tgt-c.rpm)*(1-Math.exp(-12*dt));
  /* 側向抓地：手煞車或帶油門滑行時下降 */
  const sl=c.h-c.d,sliding=clamp(Math.abs(sl)/.3,0,1);
  if(inp.brk&&Math.abs(c.st)>.5&&v>18)inp={...inp,gas:0};
  const PG=c===me&&state!=='menu'?onPatch(c.s,c.w):1,TG=WETG*PG*(c.tw?1-.24*c.tw**1.6:1);c.pg=PG;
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
  const acc=(c.hit>.25||c.shift?0:inp.gas*pw*(c.dm?.45:1)*[0,14,11,8.4,6.6,5.2][c.gear])+(c.on?9.5:0)+c.draft*3.4*inp.gas-20*inp.brk-6*(inp.hb&&v>1?1:0)-.35-.00118*v*v-Math.abs(c.slip)*5-scrub+r.g*9.8*(v>.5||inp.gas?1:0);
  c.v=clamp(v+acc*dt,0,84); c.s+=ds; c.w+=Math.sin(c.d)*v*dt;
  if(Math.abs(c.slip)>.16&&v>9)c.dist+=ds;
  c.max=Math.max(c.max,c.v); c.hit=Math.max(0,c.hit-dt); c.brk=inp.brk||inp.hb; c.hb=inp.hb;
  const hw=HW(c.s);if(Math.abs(c.w)>hw-.12&&c.v>9)c.v-=16*dt;
  if(Math.abs(c.w)>hw){const m=Math.sign(c.w);c.w=m*hw;
    if(c.d*m>0){const bump=Math.sin(Math.abs(c.d))*c.v;if(bump>1.5&&!c.hit){c.hit=.45;c.v-=bump*2.6;thud(bump);if(c===me)spark(c.w>0?1:-1)}c.d=-m*.02;c.h=c.d+c.slip*.4}}
}
/* 示範駕駛：主畫面展示，也用來驗證賽道跑得完 */
function autopilot(c,f=.95){const L=8+c.v*.4,r=at(c.s),q=at(c.s+L),line=clamp(at(c.s+L+8).k*70,-3.4,3.4)*kW(c.s+L);
  const want=(q.a-r.a)*.62+Math.atan2(line-c.w,L);return{x:clamp((want-c.d)*4.2,-1,1),gas:c.v<paceAt(c.s+2)*f?1:0,brk:c.v>paceAt(c.s+3)*f+1.2?1:0,hb:false}}
/* 對手：加速、極速與玩家同一套數值，差別在過彎把握、出彎加速、氮氣使用和個人實力。
   不再把全部對手拉到玩家身邊；只有前兩名的車手會在玩家領先時加把勁追上來 */
/* 名字、車色、飾條色、實力（彎道速度差）、攻擊性 */
/* 名字、車色、飾條、實力、侵略性、甩尾風格（1＝見彎就甩，0＝抓地跑法） */
const FOES=[['彎道阿嬤',0xf2eee4,0x0f6b6b,.03,1,.9,'fr'],['熬夜阿凱',0x2f7fb8,0xf4efe6,.014,.8,.25,'gt'],['黑輪老闆',0xf2b632,0x1b2324,-.002,1,.7,'muscle'],['外送小王',0x3c9a63,0xf4efe6,-.02,.5,.15,'hatch'],['半糖去冰',0x7a4a9c,0xf2b632,-.04,.9,.55,'roadster']];
/* 個性：cs 彎道、ss 直線與加速、lm 學你跑法的程度、mz 發揮起伏、late 後段（>1 尾盤衝刺）、lane 習慣路線（負＝內側） */
const PERS=[{cs:1.04,ss:.975,lm:.45,mz:.04,late:1,lane:-.8},{cs:1,ss:1.03,lm:.75,mz:.015,late:1,lane:1.3},{cs:.955,ss:1.07,lm:.35,mz:.05,late:.98,lane:.3},{cs:1,ss:1,lm:.25,mz:.12,late:1,lane:-1.4},{cs:1.02,ss:.96,lm:.2,mz:.03,late:1.06,lane:.9}];
/* 車種：t＝對馬力、抓地、轉向、甩尾的倍率（乘在車庫調校上）；s＝畫面上的四項能力（1～5） */
const CARTYPES={fr:{n:'山道跑車',d:'前置後驅，均衡好甩，山道入門首選',t:[1,1,1,1.08],s:[3,3,3,4]},
  hatch:{n:'掀背鋼砲',d:'前輪驅動，出彎快、轉向利，但不好甩尾',t:[.94,1.07,1.12,.62],s:[2,4,4,2]},
  roadster:{n:'輕量敞篷',d:'車輕靈活、轉向最直覺，極速較低',t:[.92,1.04,1.18,1],s:[2,3,5,3]},
  muscle:{n:'美式肌肉',d:'大馬力直線怪獸，彎道笨重、車尾很容易滑出',t:[1.2,.88,.86,1.35],s:[5,2,2,5]},
  super:{n:'中置超跑',d:'極速與抓地最高，甩出去比較難救',t:[1.18,1.12,1,.8],s:[5,5,3,2]},
  gt:{n:'GT 賽車',d:'寬體加大尾翼的賽道廠車，高速彎最穩，煞車晚、出彎猛',t:[1.15,1.2,1.05,.7],s:[5,5,4,2]},
  rally:{n:'拉力賽車',d:'四輪驅動，碎石和雪地抓得住，甩尾好控制',t:[1.04,1.02,1.1,1.12],s:[3,3,4,4]}};
/* 對手開同等級的車：玩家把馬力、抓地調高，對手也跟著調，難度才不會被調校抵消 */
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
const BAL={d:(()=>{try{return JSON.parse(localStorage.getItem('yl-bal')||'{}')}catch{return{}}})(),k(){return LRN.key?LRN.key+'|'+opt.level:null},
  f(){const k=this.k();return state==='watch'||opt.mode==='net'||!k?1:this.d[k]??1},
  up(rank){const k=this.k();if(!k)return 0;const o=this.d[k]??1,n=rank===1?Math.min(1.02,o+.008):rank<=3?mix(o,1,.15):Math.max(.9,o-.022);this.d[k]=+n.toFixed(3);try{localStorage.setItem('yl-bal',JSON.stringify(this.d))}catch{}return n-o},
  clear(){this.d={};try{localStorage.removeItem('yl-bal')}catch{}}};
function foeTune(){const t=opt.mode==='net'||state==='watch'||typeof runTune==='undefined'?[1,1,1,1]:runTune;return[clamp(t[0],.5,1.7),1+(Math.sqrt(clamp(t[1],.5,1.7))-1)*.85]}
/* 名稱、過彎係數、馬力、氮氣力道、玩家領先時的追擊力道 */
const LEVELS=[['新手',.875,.955,0,.025],['職業',.92,.98,3,.03],['狂熱',.975,1.01,5.5,.035],['傳奇',1.015,1.04,8,.04]];
const ACCEL=v=>v<19?14:v<31?11:v<44?8.4:v<57?6.6:5.2;
function driveRival(o,cars,dt,lv=opt.level){const gap=(o.ref??me.s)-o.s,W=state==='watch',[,fc,pw,nz2,push]=LEVELS[lv],r=at(o.s),top=o.skill>.008,[tp,tg]=foeTune();
  o.ds??=FOES.find(f=>f[0]===o.name)?.[5]??.5;o.slip??=0;
  /* 每個彎的發揮略有起伏，不會每圈一模一樣 */
  const mood=(hsh(o.s/90|0,o.skill*1000|0,o.form|0)-.5)*(o.mz??.05)*(W?.6:1),lt=o.late&&o.s>LEN*.62?o.late:1,L=LRN.get(),f=W?(.9+o.skill*1.5+mood+clamp(gap/(opt.w?.play==='race'?320:150),opt.w?.play==='race'?-.05:-.1,opt.w?.play==='race'?.06:.12))*lt:fc*lt+o.skill+mood+(top&&gap>12?push*clamp((gap-12)/70,0,1):0);
  const cn=o.s/90|0,oops=!W&&hsh(cn,o.form|0,7)<.03+.03*(o.agg??1)&&Math.abs(r.k)>.006;
  let goal=paceAt(o.s+4)*f*tg*(oops?.9:1)*(Math.abs(r.k)>.004?o.cs??1:1)*(o.s>LEN?.5:1),line=clamp(at(o.s+24).k*330,-3.6,3.6)*(oops?-.6:1)+o.off,draft=0;
  if(L&&!W){const i=LRN.bin(o.s+4),j=LRN.bin(o.s+24),lv2=L.v[i]??L.v.at(-1);if(lv2>4){goal=mix(goal,lv2*WS*LFAC[lv]*lt*(1+o.skill*1.2+mood*.7)*(Math.abs(r.k)>.004?o.cs??1:1)*(oops?.9:1)*(o.s>LEN?.5:1),o.lm??.55)}line=mix(line,(L.w[j]??0)+o.off*.7,(o.lm??.55)*.8)}
  for(const q of cars){if(q===o)continue;const d=dS(q.s-o.s),dw=Math.abs(q.w-o.w);
    if(d>4&&d<22&&dw<1.6)draft=1;
    if(d>0&&d<9+o.v*.35&&dw<2.3&&q.v<o.v+2){line=q.w>0?q.w-3:q.w+3;if(d<6.5&&dw<1.8)goal=Math.min(goal,q.v)}
    else if(Math.abs(d)<5.5&&dw<3)line=q.w+(o.w>q.w?3:-3);
    else if(q===me&&lv>0&&d<-5&&d>-18&&me.v>o.v-2&&(o.agg??1)>.6)line=mix(line,me.w,.6)}
  if(PATCH.length&&!W){const rs=wr(o.s);for(const h of PATCH)if(rs>h[0]-45&&rs<h[0]+h[1]&&Math.abs(line-h[2])<h[3]+.9){line=h[2]>=0?h[2]-h[3]-1.3:h[2]+h[3]+1.3;break}if(onPatch(o.s,o.w)<1)goal*=.93}
  /* 甩尾：甩尾型對手遇到夠急的彎，會把車尾甩出去（每個彎看心情決定甩不甩）；甩尾會存氮氣 */
  const kk=Math.max(Math.abs(r.k),Math.abs(at(o.s+o.v*.3).k)),sk=Math.sign(r.k||at(o.s+o.v*.3).k),wantD=!W||o.ds>.4?o.ds:0;
  const dz=kk>.0055&&o.v>17&&hsh(cn,o.form|0,3)<.25+wantD*.75&&wantD>.1&&!oops?sk*(.16+.3*wantD)*clamp((kk-.0055)/.009,.35,1):0;
  o.slip+=(dz-o.slip)*(1-Math.exp(-(dz?3.2:4.5)*dt));
  /* 氮氣：直線上使用；用完要時間回充，甩尾回充得快。會挑時機：出彎、要超車或被追的時候 */
  o.nos??=.4;o.nt??=.4+hsh(o.form|0,11,5)*.35;const free=paceAt(o.s+Math.max(40,o.v*1.3))*f>o.v+5,duel=lv>0&&Math.abs(gap)<45&&(gap>0?gap<40:me.v>o.v-1);
  o.on=!W&&nz2>0&&free&&o.v>22&&(o.on?o.nos>0:o.nos>(duel?.25:o.nt));o.nos=clamp(o.nos+(o.on?-.34:.03+.03*(1-o.ds)+(Math.abs(o.slip)>.14?.26:0))*dt,0,1);
  const p=W?1:(pw+o.skill*.6)*tp*(o.ss??1),sh=(()=>{const g=revs(o).g;if(o.gr&&g>o.gr)o.sh=.12;o.gr=g;o.sh=Math.max(0,(o.sh||0)-dt);return o.sh>0?.15:1})(),acc=W?clamp(15-.17*o.v,3.6,14)*(o.ss??1)*sh:Math.max(1,ACCEL(o.v)*p*sh*1.03+(o.on?nz2:0)+draft*2.4-.35-.00118*o.v*o.v+r.g*9.8);
  if(o.tw)goal*=1-.09*o.tw**1.6;if(ENV.pit){const[g,l,d]=pitRival(o,goal,line);goal=g;line=l;if(o.pitT>0){o.pitT-=dt;goal=0;if(o.pitT<=0)o.tw=0}else if(d<6&&o.v<4)o.pitT=3+hsh(o.form|0,o.s|0,4)*1.6}
  goal*=BAL.f();o.v+=clamp(goal-o.v,-18*dt,acc*dt);o.s+=o.v*dt/Math.max(.45,1-r.k*o.w);
  /* 轉向有慣性：先打方向、車身才慢慢橫移，再收方向；路面滑時橫移更慢，還會輕微修正 */
  const tw=clamp((clamp(line*kW(o.s),-HW(o.s)+.2,HW(o.s)-.2)-o.w)*1.5,-4.8,4.8)*(W?1:clamp(.75+o.v/90,.75,1.15)),lat=(9.5-5*Math.abs(o.slip))*WETG*SURF;o.vw=(o.vw||0)+clamp((tw-(o.vw||0))*5,-lat,lat)*dt;o.w+=o.vw*dt;
  if(Math.abs(o.w)>HW(o.s)-.1){o.w=Math.sign(o.w)*(HW(o.s)-.1);o.vw*=-.2}
  const dw=o.vw,fix=Math.abs(o.slip)>.12?Math.sin(o.s*.21+(o.form|0))*.05:Math.sin(o.s*.09+(o.form|0))*.006;o.h=Math.atan2(dw,Math.max(o.v,12))+o.slip+fix;o.brk=o.v>goal+.6;o.st=clamp(Math.atan2(tw-dw*.4,Math.max(o.v,12))*3+r.k*9-o.slip*1.6+fix*3,-1,1)}
/* 單獨跑一趟要多久：排位賽用 */
function soloTime(skill,off,form,lv){const o={...newCar(),s:40,skill,off,form,ref:40};let t=0;while(o.s<LEN&&t<900){o.ref=o.s;driveRival(o,[],1/60,lv);t+=1/60}return t}
function hitPair(a,b){const ds=dS(a.s-b.s),dx=a.w-b.w,ox=1.8-Math.abs(dx),os=4.15-Math.abs(ds);if(ox<=0||os<=0)return;const mine=a===me||b===me;
  if(ox<os*.6){const m=Math.sign(dx)||1;a.w=clamp(a.w+m*ox/2,-HW(a.s),HW(a.s));b.w=clamp(b.w-m*ox/2,-HW(b.s),HW(b.s));if(mine&&time-lastHit>.5){lastHit=time;thud(3);spark(a===me?-m:m);me.hit=Math.max(me.hit,.12)}}
  else{const m=Math.sign(ds)||1,rel=(b.v-a.v)*m;a.s+=m*os/2;b.s-=m*os/2;if(rel>0){a.v+=m*rel*.62;b.v-=m*rel*.62;if(mine&&rel>2){thud(rel);spark(0);me.hit=Math.max(me.hit,.2)}}}}
