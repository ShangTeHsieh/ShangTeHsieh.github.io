/* ── 8b. 駕駛學校：寫實甩尾課程 ──
   每一課有原理、操作步驟、常見錯誤，可以先看示範再自己練。
   判定看的是車子真的怎麼動（角度、持續時間、用什麼方法起漂），不是看按了哪些鍵。 */
const SDEG=57.2958;
/* 觀察這次甩尾怎麼開始、持續多久 */
const DRF={on:false,dir:0,t:0,why:'',max:0,gap:0,h:{hb:-9,clu:-9,brk:-9,sl:-9,sr:-9},t0:0,last:null,
 reset(){Object.assign(this,{on:false,dir:0,t:0,why:'',max:0,gap:0,t0:0,last:null,h:{hb:-9,clu:-9,brk:-9,sl:-9,sr:-9}})},
 tick(dt,i){this.t0+=dt;const n=this.t0,h=this.h,b=me.beta||0,A=Math.abs(b)*SDEG;if(i.hb)h.hb=n;if(i.clu>.5)h.clu=n;if(i.brk>.3)h.brk=n;if(i.x<-.35)h.sl=n;if(i.x>.35)h.sr=n;this.last=null;
  if(!this.on){if(A>18&&A<110&&me.v>3.5){this.on=true;this.t=0;this.max=0;this.gap=0;this.dir=Math.sign(b);const op=this.dir>0?h.sl:h.sr;this.why=n-h.hb<1.1?'hb':n-h.clu<.9?'clu':n-op<1.7&&n-op>.12?'feint':n-h.brk<.8?'brk':'gas'}}
  else{this.t+=dt;this.max=Math.max(this.max,A);if(A<13||A>118||me.v<2.5||Math.sign(b)!==this.dir)this.gap+=dt;else this.gap=0;if(this.gap>.16){this.on=false;this.last={dir:this.dir,t:this.t,why:this.why,max:this.max,spin:A>118||Math.abs(me.h)>2.4&&me.v<4}}}}};
const DWHY={hb:'手煞車',clu:'踢離合器',feint:'反向轉移',brk:'煞車入彎',gas:'重給油'};
/* 即時建議：一次只講最要緊的一件 */
function driftHint(){const S=me.sim;if(!S||me.v<4)return'';const A=Math.abs(me.beta)*SDEG,d=Math.sign(me.beta);if(A<15)return'';
  if(A>62)return inp.x*d>.2?'角度太大，方向盤往反方向打':'角度太大，油門收一半，等車頭轉回來';
  if(me.rpm<.24&&inp.gas>.4&&me.gear>1)return SIM.gear?'轉速掉了，降一檔或踢一下離合器':'轉速掉了，油門踩到底';
  if(me.spin<.8&&inp.gas<.35)return'後輪快抓回去了，補油門';if(me.spin>14&&me.gear===1&&me.v>7)return'輪胎空轉太多，升到二檔';if(inp.hb&&DRF.on&&DRF.t>.8)return'手煞車該放了，改用油門維持';return''}
/* 一般比賽用寫實操控時的提示 */
let simTipT=0;function simTips(dt){caps(opt.hint&&time<14);want=[];if(state==='count')return coach('',opt.hint?'綠燈前先把轉速拉到一半左右，太高會原地空轉':'');if(state!=='race'||!opt.hint||msgT>0)return coach();
  let s=driftHint();if(!s&&SIM.gear&&me.rpm>.97)s='轉速到頂了，升檔（'+keyName('up')+'）';else if(!s&&SIM.gear&&me.gear>1&&me.rpm<.12&&inp.gas>.6)s='轉速太低，降檔（'+keyName('dn')+'）';if(s){simTipT=.9}else if((simTipT-=dt)>0)return;coach('',s)}
/* 儀表：離合器、煞車、油門、手煞車、方向盤與甩尾角度 */
function simHud(dt){const e=$('simp'),on=SIM.on&&(state==='race'||state==='pause'||state==='count');if(e.hidden===on)e.hidden=!on;if(!on)return;const S=me.sim,A=Math.round(Math.abs(me.beta||0)*SDEG);
  $('spA').textContent=(me.v>2?A:0)+'°';$('spA').className=A>15&&me.v>3?A>62?'bad':'ok':'';$('spG').textContent=gearTx(me);$('spG').className=me.rpm>.94?'hot':'';$('spR').style.setProperty('--p',clamp(me.rpm,0,1)*100+'%');
  $('spS').style.left=50+clamp((S?S.st:0)/simCar(opt.car).lk,-1,1)*50+'%';for(const[i,v]of[['spC',S?S.pd||0:0],['spB',+inp.brk||0],['spT',+inp.gas||0],['spH',inp.hb?1:0]])$(i).style.setProperty('--p',v*100+'%');$('spC').parentNode.hidden=!SIM.gear}

/* 示範駕駛：甩尾維持。dir 方向、B 角度、V 車速 */
function botHold(X,dir,B,V,kx=.45,kb=1.5,kd=.32){const b=me.beta*dir,db=(b-(X.b??b))*120;X.b=b;X.db=(X.db||0)*.9+db*.1;return{x:dir*clamp(kx+(B-b)*kb-X.db*kd,-1,1),gas:clamp(.72+(V-me.v)*.12+(B-b)*.25,0,1),brk:0,hb:false,clu:0}}
/* 示範駕駛：平常開車跟著路走 */
let brB=0,brD=0;function botRoad(V,w0=0){const L=6+me.v*.55,r=at(me.s),q=at(me.s+L),want=(q.a-r.a)*.8+Math.atan2(w0-me.w,L);brD=brD*.9+(me.beta-brB)*12;brB=me.beta;if(Math.abs(me.beta)>.13)return{x:clamp((want-me.d)*2.82-brD*.38,-.6,.6),gas:.05,brk:0,hb:false,clu:0};/* 出彎先讓車身回正 */
 return{x:clamp((want-me.d)*3.2,-.55,.55),gas:me.v<V?clamp((V-me.v)*.5,.15,.8):.1,brk:me.v>V+1?.6:0,hb:false,clu:0}}
/* 自動換檔的示範：手排時連離合器一起示範 */
function botShift(X,i,t,hi=.9,lo=.2){if(!SIM.gear)return i;if(X.sh){X.sht+=1/120;i.clu=SIM.gear===2?1:0;i.gas=X.sh>0?.15:.5;if(X.sht>.14&&!X.done2){reqShift(X.sh);X.done2=1}if(X.sht>.24)X.sh=0}else{const up=me.rpm>hi&&me.gear<t,dn=me.rpm<lo&&me.gear>1&&me.v>3&&me.gear>t;if(up||dn){X.sh=up?1:-1;X.sht=0;X.done2=0}}return i}

const KN=k=>keyName(k);
const SCHOOL=[
 {id:'gear',n:'起步與換檔',goal:'起步、升到三檔，再煞車退回二檔',why:'離合器是引擎和輪子之間的開關。踩下去動力就斷開，這時才能換檔；放開動力就接上。甩尾時靠它讓後輪瞬間空轉。',
  how:()=>SIMG()===2?['踩住離合器（'+KN('clu')+'），按升檔（'+KN('up')+'）入一檔','油門踩到大約一半，慢慢放開離合器起步','轉速進紅區前：踩離合器、升檔、放離合器','煞車減速，踩離合器降回二檔']:SIMG()===1?['踩油門起步，離合器由電腦處理','轉速進紅區前按升檔（'+KN('up')+'），升到三檔','煞車減速後按降檔（'+KN('dn')+'）回二檔']:['踩油門起步，電腦會自動升檔','到時速 90 公里後煞車，電腦會自動降檔'],bad:'離合器放太快又沒給油，引擎會熄火。',
  set(){place(30,0,0,SIMG()===2?0:1)},bot(X,t){const P=SCH.p;if(P===0&&SIMG()===2){if(me.gear<1){if(t>.6&&!X.a){reqShift(1);X.a=1}return{x:0,gas:.5,brk:0,clu:1}}return{x:0,gas:.75,brk:0,clu:clamp(1.9-t,0,1)>.4?1:0}}if(P<2)return botShift(X,{...botRoad(60),gas:me.gear<2&&me.v<9?.6:1,brk:0},3,.9);return botShift(X,{x:0,gas:0,brk:me.v>12?.8:0,hb:false,clu:0},2,2,.5)},
  tick(dt){const G=SIMG(),A=SCH;if(A.p===0){A.c('起步',G===2?(me.gear<1?'按住離合器 '+KN('clu')+'，再按 '+KN('up')+' 入一檔':'油門踩一半，再慢慢放開離合器'):'踩油門起步');if(me.v>6)A.step()}
   else if(A.p===1){A.c('升到三檔',G?(me.rpm>.8?'就是現在，'+(G===2?'踩離合器再':'')+'按 '+KN('up'):'油門踩到底，等轉速升高'):'油門踩到底，加速到 90 km/h');if(G?me.gear>=3&&me.v>19:me.v>25)A.step()}
   else{A.c('煞車退回二檔',me.v>19?'先煞車減速':G?(G===2?'踩離合器，':'')+'按 '+KN('dn')+' 降檔':'繼續煞車到 60 km/h 以下');if(me.gear<=2&&me.v<19)A.pass('起步、升檔、降檔都完成了。')}if(me.s>400&&A.p<2){me.s-=330;prev=null;flash()}}},
 {id:'donut',n:'原地畫圈',goal:'方向打死、大腳油門，繞兩圈',why:'甩尾的本質是讓後輪失去側向抓地。最簡單的方法是低速檔大腳油門，讓後輪空轉，車尾就會往外繞。',
  how:()=>['一檔，方向盤往一邊打到底',SIMG()===2?'踩離合器，油門踩到底，再快速放開離合器':'油門直接踩到底','後輪空轉後維持油門，車子會繞著車頭轉'],bad:'油門太小，後輪抓得住，車子只會普通轉彎。',
  set(){place(215,0,0,1);if(SIMG()===2)me.gear=1},bot(X,t){return{x:t<.3?0:1,gas:1,brk:0,hb:false,clu:SIMG()===2&&t<.55?1:0}},
  tick(dt){const A=SCH;if(me.spin>1.8||DRF.on)A.a+=Math.abs(me.sim.yr)*dt;else A.a=Math.max(0,A.a-dt*.6);const q=A.a/12.57;A.c('原地畫圈　'+(q*2).toFixed(1)+' / 2 圈',me.v<.8&&me.spin<1?(SIMG()===2?'踩住 '+KN('clu')+'，油門到底，再放開':'方向打到底，油門踩到底'):me.spin<1.8&&!DRF.on?'後輪沒有空轉，油門再重一點':'很好，維持油門');if(q>=1)A.pass('後輪空轉、車尾往外，這就是甩尾的起點。');if(Math.abs(me.w)>HW(me.s)-1.2)A.retry('靠到護欄了，重來一次')}},
 {id:'hb',n:'手煞車起漂',goal:'用手煞車甩出車尾，放開後用油門維持 1.5 秒',why:'手煞車只鎖後輪。後輪鎖死就沒有側向抓地，車尾會滑出去。這是最容易學、也最適合低速彎的方法。',
  how:()=>['二檔，時速約 60 公里','方向先往彎內打','拉一下手煞車（'+KN('hb')+'），車尾滑出就放開','馬上補油門讓後輪空轉，方向盤放鬆讓它自己反打'],bad:'手煞車拉太久，車速掉光就轉不起來。',
  set(){place(60,-9,17,2)},gate:150,bot(X,t){if(me.s<148)return botShift(X,botRoad(17,-9),2);X.t??=t;const u=t-X.t;return u<.22?{x:1,gas:.2,brk:0,clu:0}:u<.62?{x:1,gas:0,brk:0,hb:true,clu:SIMG()===2?1:0}:botHold(X,1,.55,13)},
  tick(dt){techTick('hb','手煞車',me.s<this.gate-12?'保持二檔、時速 60 左右，開到三角錐':DRF.on?(inp.hb?'車尾出去了，放開手煞車、補油門':'油門維持，方向盤跟著車尾反打'):'方向往一邊打，同時拉一下 '+KN('hb'))}},
 {id:'kick',n:'踢離合器',goal:'不用手煞車，靠離合器讓後輪打滑，維持 1.5 秒',why:'踩下離合器時引擎轉速衝高，快速放開，飛輪的力量一次灌到後輪，輪胎就會打滑。馬力不夠或甩尾途中轉速掉下來時，都用這招。',need:1,
  how:()=>['二檔，時速約 50 公里，方向往彎內打','油門踩住不放，快速踩一下離合器（'+KN('clu')+'）','放開的瞬間後輪空轉，車尾滑出','油門維持，方向盤跟著反打'],bad:'踩離合器時鬆了油門，轉速沒衝高就沒有力道。',
  set(){place(70,-9,14,2)},gate:140,bot(X,t){if(me.s<138)return botShift(X,botRoad(14.5,-9),2);X.t??=t;const u=t-X.t;return u<.4?{x:.8,gas:.7,brk:0,clu:0}:u<.6?{x:1,gas:1,brk:0,clu:1}:botHold(X,1,.55,13)},
  tick(dt){techTick('clu','踢離合器',me.s<this.gate-10?'保持二檔、時速 50 左右':DRF.on?'油門踩住，方向盤跟著反打':'方向打著、油門不放，快速點一下 '+KN('clu'))}},
 {id:'feint',n:'反向重心轉移',goal:'先往外打再往內打，不用手煞車甩出去',why:'先往反方向打，重量會壓到一側；再快速打回來，重量像鐘擺一樣甩過去，後輪就跟著滑出。高速彎和拉力賽常用，也叫鐘擺甩尾。',
  how:()=>['二檔，時速約 70 公里','先往左快速打一下','車身側傾後，立刻往右打到底並鬆油門','車尾甩出後補油門維持'],bad:'兩個動作隔太久，重心已經回正，甩不出去。',
  set(){place(50,4,20,2)},gate:140,bot(X,t){if(me.s<138)return botShift(X,botRoad(20,4),2);X.t??=t;const u=t-X.t;return u<.5?{x:-1,gas:.3,brk:0,clu:0}:u<.95?{x:1,gas:0,brk:0,clu:0}:botHold(X,1,.55,14)},
  tick(dt){techTick('feint','反向轉移',me.s<this.gate-14?'保持二檔、時速 70 左右':DRF.on?'補油門維持':'先往左打一下，立刻往右打到底並鬆油門')}},
 {id:'circle',n:'定圓甩尾',goal:'繞著三角錐甩一整圈，不中斷',why:'維持甩尾靠兩隻手腳配合：油門控制角度，方向盤控制路線。油門多，車尾更出去；油門少，角度變小、圈子變大。',
  how:()=>['用前面學過的方法把車尾甩出去','角度維持在 25 到 50 度','圈子太大就收一點油、方向多往內','角度太大就多反打'],bad:'只顧看角度，忘了看要去的方向。眼睛要看圈子前方。',
  set(){place(196,-20,13,2);cones(Array.from({length:16},(_,i)=>[222+Math.cos(i*.3927)*7,Math.sin(i*.3927)*7]))},bot(X,t){if(t<.25)return{x:1,gas:.2,brk:0,clu:0};if(t<.6)return{x:1,gas:0,hb:true,brk:0,clu:SIMG()===2?1:0};const R=Math.hypot(me.s-222,me.w);return botHold(X,1,clamp(.6+(R-17)*.03,.45,.8),clamp(12.6-(R-17)*.12,11,13.5),clamp(.45+(R-17)*.05,.2,.9))},
  tick(dt){const A=SCH,x=me.s-222,y=me.w,ph=Math.atan2(y,x),R=Math.hypot(x,y);if(A.ph==null)A.ph=ph;let d=ph-A.ph;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;A.ph=ph;if(DRF.on){A.a+=Math.abs(d);A.b=0}else{A.b+=dt;if(A.b>1&&A.a>0){A.a=0;A.warn('中斷了，圈數重新算')}}const q=A.a/6.2832;A.c('定圓甩尾　'+Math.round(Math.min(1,q)*100)+'%',driftHint()||(DRF.on?(R>26?'圈子太大，方向多往內':R<9?'太靠近三角錐，放鬆方向':'維持油門，眼睛看圈子前方'):'把車尾甩出去，繞著三角錐轉'));if(q>=1)A.pass('能繞完一圈，代表油門和方向盤已經配合起來了。')}},
 {id:'link',n:'左右連接',goal:'右甩接左甩，再接回右甩，中間不中斷',why:'換邊的瞬間靠收油讓車頭彈回來，再順勢甩向另一邊。連續 S 彎就是這樣串起來的。',
  how:()=>['先往右甩出去','鬆油門，方向盤往左帶','車頭擺過去後立刻補油門，變成左甩','同樣方法再換回右邊'],bad:'換邊時油門沒收，車子會繼續往原方向滑。',
  set(){place(30,-8,17,2);cones([0,1,2,3,4,5].map(i=>[80+i*55,0]))},bot(X,t){if(t<.25)return{x:1,gas:.2,brk:0,clu:0};if(X.dir==null){X.dir=1;X.t=t}const u=t-X.t;if(u<.4&&!X.n)return{x:1,hb:true,gas:0,brk:0,clu:SIMG()===2?1:0};if(u>1.9){X.dir*=-1;X.t=t;X.n=1;X.b=null}if(X.n&&t-X.t<.42)return{x:X.dir,gas:.05,brk:0,clu:0};return botHold(X,X.dir,.5,14)},
  tick(dt){const A=SCH,L=DRF;if(L.on&&L.t>.55&&A.b!==L.dir){if(A.b&&A.g>1.5)A.a=0;A.b=L.dir;A.a++}A.g=L.on?0:(A.g||0)+dt;if(A.g>1.5&&A.a){A.a=0;A.b=0;A.warn('中間停太久，重新開始串')}A.c('左右連接　'+Math.min(3,A.a)+' / 3',L.on?(L.t>.9?'鬆油門，方向盤往'+(L.dir>0?'左':'右')+'帶':'維持油門'):A.a?'順勢往另一邊甩':'先往右甩出去');if(A.a>=3)A.pass('換邊很順，可以去跑連續 S 彎了。')}},
 {id:'corner',n:'實戰彎道',goal:'跑完五個彎，甩尾通過至少三個',why:'把前面的技巧用在真的彎道：直線加速、煞車、起漂、維持、出彎拉直。入彎慢一點，出彎才有路。',
  how:()=>['彎前先煞車，用二檔進彎','彎口用手煞車或反向轉移起漂','眼睛看出彎點，用油門維持','出彎放鬆方向盤，油門繼續踩'],bad:'入彎太快，還沒甩就先推到外側護欄。',
  set(){place(440,0,17,2);SCH.r=[]},bot(X,t){/* 參數由程式搜尋出來：五個彎都甩過且不碰護欄 */const s=me.s,b=bends.find(b=>s<b.s+b.l-19.7);if(!b)return botRoad(18);const D=Math.sign(b.deg),d=b.s-s;if(X.k!==b.s){X.k=b.s;X.go=0;X.b=null;let m=0;for(let q=b.s;q<b.s+b.l;q+=4)m=Math.max(m,Math.abs(at(q).k));X.V=Math.sqrt(7.02/m)}
   if(d>4.15&&!X.go)return botRoad(clamp(X.V*1.2+Math.max(0,d-14)*.16,10,24),-D*1.94);if(!X.go){X.go=1;X.t=t}const u=t-X.t;if(u<.18)return{x:D,gas:.1,brk:0,clu:0};if(u<.66)return{x:D,hb:true,gas:0,brk:0,clu:0};
   const L=5+me.v*.576,r=at(s),q=at(s+L),e=((q.a-r.a)*.641+Math.atan2(D*-1.37-me.w,L)-me.d)*D;return botHold(X,D,clamp(.647+e*.645,.25,.85),X.V+clamp(-e*.55,-4,2),clamp(.22+e*.064,-.6,1),2.2,.446)},
  tick(dt){const A=SCH,b=bends.find(b=>me.s<b.s+b.l),i=b?bends.indexOf(b):bends.length;if(A.a!==i){if(A.g!=null&&A.b>0){const r=A.g/A.b;A.r.push(r);say(r>.38?'第 '+A.r.length+' 彎　甩尾通過':'第 '+A.r.length+' 彎　沒有甩起來',1.1)}A.a=i;A.g=A.b=0}if(b&&me.s>b.s){A.b+=dt;if(DRF.on)A.g+=dt}
   const n=A.r.filter(r=>r>.38).length,d=b?b.s-me.s:999;A.c('實戰彎道　甩過 '+n+' 個',driftHint()||(d>0&&d<70&&me.v>18?'前面'+(b.deg>0?'右':'左')+'彎，煞車、二檔進彎':d>0&&d<25?'起漂：手煞車或反向轉移':DRF.on?'看出彎點，油門維持':''));if(!b){n>=3?A.pass('五個彎甩過 '+n+' 個。'):A.retry('只甩過 '+n+' 個，再來一次')}}},
 {id:'free',n:'自由練習',goal:'不限時間，場地全開，每次甩尾都會告訴您方法、角度和時間',why:'',how:()=>[],bad:'',
  set(){place(60,0,0,SIMG()===2?0:1);cones([[130,8],[130,-8],[190,0],[250,8],[250,-8],[310,0]])},bot(X,t){return SCHOOL[7].bot(X,t)},
  tick(dt){const A=SCH,L=DRF.last;if(L&&L.t>.7)say((L.dir>0?'右甩　':'左甩　')+DWHY[L.why]+'　'+L.t.toFixed(1)+' 秒　最大 '+Math.round(L.max)+'°',2);A.c('',driftHint());if(me.s>LEN-40){place(30,0,me.v,me.gear);flash()}}}];
const SIMG=()=>opt.sgear;
const TECHQ={gas:'重給油',brk:'煞車'};
/* 單一起漂技巧的共同判定 */
function techTick(id,nm,tip){const A=SCH,L=DRF,dt=A.dt;if(L.on&&L.t>.12&&!A.b){A.b=1;const ok=L.why===id;if(!ok&&A.g!==1){A.g=1;return A.retry('這次是靠'+DWHY[L.why]+'甩出去的，這一課要用'+nm)}}
  if(L.on){if(!inp.hb&&inp.gas>.2)A.a+=dt}else{if(A.a>0)A.warn(L.last?.spin||Math.abs(me.beta)>1.9?'轉過頭了，下次早一點反打':'太早抓回去了，油門再重一點，多撐一下');A.a=0;A.b=0}
  A.c(SCHOOL[A.i].n+'　'+Math.min(1.5,A.a).toFixed(1)+' / 1.5 秒',L.on&&driftHint()||tip);if(A.a>=1.5)return A.pass('用'+nm+'起漂，最大角度 '+Math.round(L.max)+' 度。');if(me.s>415||me.v<2&&A.t>4)A.retry(me.s>415?'場地跑完了，再來一次':'車速掉光了，再來一次')}
function place(s,w,v,gear){const o=me;me=newCar();me.s=s;me.w=w;me.v=v;me.max=o.max;me.dist=o.dist;simInit(me,gear,v);me.gear=gear;if(!v)me.sim.eng=simCar(opt.car).idle/RT;prev=null;DRF.reset();SIM.rq=0}
/* 三角錐：碰到會倒 */
const CNS=(()=>{const g=new T.CylinderGeometry(.03,.17,.62,14),p=g.attributes.position,C=[];for(let i=0;i<p.count;i++)C.push(...(p.getY(i)>0?[1,.98,.92]:[1,.24,.03]));g.setAttribute('color',new T.Float32BufferAttribute(C,3));const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),48),b=new T.InstancedMesh(new T.BoxGeometry(.42,.04,.42),new T.MeshStandardMaterial({color:0x1a1a1c,roughness:.8}),48);m.castShadow=true;for(const o of[m,b]){o.count=0;o.frustumCulled=false;scene.add(o)}return{m,b,L:[]}})();
const cnM=new T.Matrix4(),cnQ=new T.Quaternion(),cnV=new T.Vector3(),cnS=new T.Vector3(1,1,1),cnE=new T.Euler();
function cones(L){CNS.L=L.map(([s,w])=>({s,w,k:0,a:0}));CNS.m.count=CNS.b.count=L.length;coneDraw()}
function coneDraw(){CNS.L.forEach((c,i)=>{const P=pos(c.s,c.w,c.k?.17:.33);cnE.set(c.k?1.45:0,c.a,0,'YXZ');cnQ.setFromEuler(cnE);cnM.compose(cnV.set(...P),cnQ,cnS);CNS.m.setMatrixAt(i,cnM);cnV.set(0,-.31,0).applyQuaternion(cnQ);P[0]+=cnV.x;P[1]+=cnV.y;P[2]+=cnV.z;cnM.compose(cnV.set(...P),cnQ,cnS);CNS.b.setMatrixAt(i,cnM)});CNS.m.instanceMatrix.needsUpdate=CNS.b.instanceMatrix.needsUpdate=true}
function coneTick(){let ch=false;for(const c of CNS.L){if(c.k)continue;const ds=c.s-me.s,dw=c.w-me.w,A=me.h,x=ds*Math.cos(A)+dw*Math.sin(A),y=-ds*Math.sin(A)+dw*Math.cos(A);if(Math.abs(x)<2.25&&Math.abs(y)<1){c.k=1;c.a=-(at(me.s).a+me.d);c.s+=Math.cos(me.d)*Math.min(4,me.v*.25);c.w+=Math.sin(me.d)*Math.min(4,me.v*.25);ch=true;thud(1.2)}}if(ch)coneDraw()}

const SCH={on:false,i:0,p:0,t:0,a:0,b:0,g:0,ph:null,r:[],demo:false,X:{},car0:null,boot:false,msg:'',mt:0,n:0,
 c(t,d){if(this.mt>0)d=this.msg;coach((this.demo?'示範　':'')+t,d)},warn(m){this.msg=m;this.mt=2.2;this.n++},
 step(){this.p++;beep(900,.2)},
 begin(){Object.assign(this,{p:0,t:0,a:0,b:0,g:0,ph:null,r:[],X:{}});cones([]);SCHOOL[this.i].set();if(SCHOOL[this.i].gate)cones([[SCHOOL[this.i].gate,-4],[SCHOOL[this.i].gate,-14]])},
 retry(m){beep(240,.2);flash();const n=this.n+1;this.begin();this.n=n;this.msg=m;this.mt=3},
 go(i,demo=false){if(opt.mode!=='school'){backMode=opt.mode;this.car0=opt.car}this.i=i;this.demo=demo;this.on=true;this.n=0;this.mt=0;opt.mode='school';opt.car=opt.schCar===1?this.car0:'drift';runTrack='school';this.boot=true;start();this.boot=false;state='race';lights(-1);layout();this.begin()},
 again(){this.go(this.i,this.demo)},
 off(){this.on=false;this.demo=false;cones([]);if(this.car0){opt.car=this.car0;this.car0=null;setKind(CARS[0],opt.car)}},
 open(){schList();openSheet('school')},
 pass(m){const S=SCHOOL[this.i],last=this.i>=7;if(state!=='race')return;state='end2';coach();caps(false);beep(1175,.6);if(!this.demo){opt.sch[S.id]=1;save()}
  show({title:this.demo?'示範結束':S.n+'　完成',text:this.demo?'換您試試看，步驟和示範一樣。':m,buttons:[...(this.demo?[['換我練習',()=>this.go(this.i)],['再看一次',()=>this.go(this.i,true)]]:[[last?'自由練習':'下一課：'+SCHOOL[this.i+1].n,()=>{closeAll();const n=this.i+1;SCHOOL[n].need&&!opt.sgear?this.go(n+1):this.go(n)}],['再練一次',()=>this.go(this.i)]]),['課程列表',()=>{home();SCH.open()}]]})},
 tick(dt){this.dt=dt;time+=dt;this.t+=dt;this.mt=Math.max(0,this.mt-dt);const S=SCHOOL[this.i];if(this.demo){const i={x:0,gas:0,brk:0,hb:false,clu:0,nos:false,...S.bot(this.X,this.t)};inp=i;if(this.t>(this.i===7?130:45))return this.pass('')}
  want=[];DRF.tick(dt,inp);meDrive(inp,dt);coneTick();S.tick(dt);
  /* 掉頭停住：幫忙轉正 */if(this.on&&state==='race'&&this.i!==1&&Math.abs(me.h)>2&&me.v<1.5){this.sp=(this.sp||0)+dt;if(this.sp>1.6){this.sp=0;if(this.i===8||this.i===7){place(me.s,clamp(me.w,-3,3),0,1);flash();this.msg='車子掉頭了，已經幫您轉正';this.mt=2}else this.retry('轉過頭了，下次早一點反打')}}else this.sp=0}};

/* 課程頁 */
let schI=-1;
function schList(){schI=-1;$('schL').hidden=false;$('schD').hidden=true;$('schGo').textContent='自由練習';$('schDemo').hidden=true;$('school').querySelector('h2').textContent='駕駛學校';const n=SCHOOL.slice(0,8).filter(l=>opt.sch[l.id]).length;$('schN').textContent='寫實甩尾課程　'+n+' / 8';
  $('schCards').replaceChildren(...SCHOOL.slice(0,8).map((l,i)=>{const b=el('button','card'),no=l.need&&!opt.sgear;b.append(el('b','',(i+1)+'　'+l.n),el('i','',opt.sch[l.id]?'完成':''),el('span','',no?'自動變速沒有離合器，請改用手自排或手排':l.goal));b.disabled=!!no;b.onclick=()=>schShow(i);return b}));
  for(const[id,k]of[['schGear','sgear'],['schCar','schCar']])[...$(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',i===(opt[k]||0)));$('schHelp').setAttribute('aria-checked',!!opt.chelp);$('schCarN').textContent=opt.schCar===1&&simCar(opt.car).rr<.3?'您的車是前輪驅動，甩得出去但維持不住，建議用甩尾改裝車':'甩尾改裝車是後輪驅動、轉向角大，最好學'}
function schShow(i){const l=SCHOOL[i];schI=i;$('schL').hidden=true;$('schD').hidden=false;$('school').querySelector('h2').textContent=(i+1)+'　'+l.n;$('schWhy').textContent=l.why;$('schHow').replaceChildren(...l.how().map(x=>el('li','',x)));$('schBad').textContent=l.bad;$('schGoal').textContent=l.goal;$('schGo').textContent='開始練習';$('schDemo').hidden=false;$('school').querySelector('.body').scrollTop=0}
$('schBack').onclick=schList;$('schGo').onclick=()=>SCH.go(schI<0?8:schI);$('schDemo').onclick=()=>SCH.go(schI,true);$('schBasic').onclick=()=>{closeAll();startLesson()};
for(const[id,k,L]of[['schGear','sgear',['自動','手自排','手排＋離合器']],['schCar','schCar',['甩尾改裝車','我的車']]])L.forEach((n,i)=>{const b=el('button','',n);b.onclick=()=>{opt[k]=i;save();schList()};$(id).append(b)});
$('schHelp').onclick=()=>{opt.chelp=!opt.chelp;save();schList()};
