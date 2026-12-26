/* ── 8b. 駕駛學校：寫實甩尾課程 ──
   每一課分四段：看示範 → 逐鍵帶練（按對了才往下走）→ 慢速 → 全速，每段要成功幾次才過關。
   示範只用「全按、全放」的按鍵操作，跟玩家的按法完全一樣，畫面會亮出每個按鍵。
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
  $('spS').style.left=50+clamp((S?S.st:0)/simCar(opt.car).lk,-1,1)*50+'%';for(const[i,v]of[['spC',S?S.pd||0:0],['spB',+inp.brk||0],['spT',+inp.gas||0],['spH',inp.hb?1:0]])$(i).style.setProperty('--p',v*100+'%');$('spC').parentNode.hidden=SIM.gear!==2;simPanel(dt)}

/* 示範駕駛：甩尾維持。dir 方向、B 角度、V 車速 */
function botHold(X,dir,B,V,kx=.45,kb=1.5,kd=.32){const b=me.beta*dir,db=(b-(X.b??b))*120;X.b=b;X.db=(X.db||0)*.9+db*.1;return{x:dir*clamp(kx+(B-b)*kb-X.db*kd,-1,1),gas:clamp(.72+(V-me.v)*.12+(B-b)*.25,0,1),brk:0,hb:false,clu:0}}
/* 示範駕駛：平常開車跟著路走 */
let brB=0,brD=0;function botRoad(V,w0=0){const L=6+me.v*.55,r=at(me.s),q=at(me.s+L),want=(q.a-r.a)*.8+Math.atan2(w0-me.w,L);brD=brD*.9+(me.beta-brB)*12;brB=me.beta;if(Math.abs(me.beta)>.13)return{x:clamp((want-me.d)*2.82-brD*.38,-.6,.6),gas:.05,brk:0,hb:false,clu:0};/* 出彎先讓車身回正 */
 return{x:clamp((want-me.d)*3.2,-.55,.55),gas:me.v<V?clamp((V-me.v)*.5,.15,.8):.1,brk:me.v>V+1?.6:0,hb:false,clu:0}}
/* 自動換檔的示範：手排時連離合器一起示範 */
function botShift(X,i,t,hi=.9,lo=.2){if(!SIM.gear)return i;if(X.sh){X.sht+=1/120;i.clu=SIM.gear===2?1:0;i.gas=X.sh>0?.15:.5;if(X.sht>.14&&!X.done2){reqShift(X.sh);X.done2=1}if(X.sht>.24)X.sh=0}else{const up=me.rpm>hi&&me.gear<t,dn=me.rpm<lo&&me.gear>1&&me.v>3&&me.gear>t;if(up||dn){X.sh=up?1:-1;X.sht=0;X.done2=0}}return i}


/* ── 按鍵：k 物件 {x:-1/0/1 方向, g 油門, b 煞車, h 手煞車, c 離合器, s:±1 換檔}；沒寫的代表不限 ── */
const KEYN={l:['←','左搖桿往左','方向往左拖','手機往左傾','轉左'],r:['→','左搖桿往右','方向往右拖','手機往右傾','轉右'],g:['↑','RT','油門','油門','油門'],b:['↓','LT','煞車','煞車','煞車'],h:['空白鍵','A','手煞車','手煞車','手煞車'],c:['Shift','LB','離合器','離合器','離合器'],up:['E','B','升檔','升檔','升檔'],dn:['Q','X','降檔','降檔','降檔']};
const devI=()=>phoneOn?3:padOn?1:touchOn?2:0,kN=k=>KEYN[k][devI()],xK=x=>x>0?'r':'l';
/* 動作說法：按住／點一下／放開 */
const dirK=k=>(k==='l'||k==='r')&&devI()>0,kH=k=>dirK(k)?kN(k):'按住 '+kN(k),kT=k=>dirK(k)?kN(k)+'一下':'點一下 '+kN(k),kR=k=>dirK(k)?'方向回正':'放開 '+kN(k);
const kIn=k=>({x:k.x||0,gas:k.g||0,brk:k.b||0,hb:!!k.h,clu:SIM.gear?k.c||0:0,nos:false});
const kSet=k=>{const o=[];if(k.x)o.push(xK(k.x));for(const q of['g','b','h'])if(k[q])o.push(q);if(k.c&&SIM.gear)o.push('c');if(k.s)o.push(k.s>0?'up':'dn');return o};
const rawK=i=>({x:Math.abs(i.x)>.3?Math.sign(i.x):0,g:i.gas>.3?1:0,b:i.brk>.3?1:0,h:i.hb?1:0,c:i.clu>.5?1:0});
/* 還差哪些：[要按的, 要放的] */
function kMiss(k,u){const p=[],r=[];if(k.x!==undefined&&k.x!==u.x){if(k.x)p.push(xK(k.x));else r.push(xK(u.x))}for(const q of['g','b','h','c']){if(k[q]===undefined||q==='c'&&!SIM.gear)continue;if(k[q]&&!u[q])p.push(q);if(!k[q]&&u[q])r.push(q)}return[p,r]}
/* 維持甩尾的按法。輔助開：角度小按住、角度夠放開；輔助關：左右點放反打。每次動作至少隔 0.16 秒，人手做得到 */
function keyHold(X,D,tg=opt.chelp?.68:.8){const h=opt.chelp,b=me.beta*D,db=X.kb==null?0:(b-X.kb)*120;X.kb=b;X.kt=(X.kt||0)-1/120;if(X.kt<=0){let n;if(h){const e=b+db*.12;n=e<tg-.06?1:e>tg+.28?-1:e>tg+.06?0:X.kx===-1?0:X.kx??1}else{const e=b+db*.45;n=e>tg-.1?-1:e<tg-.2?1:0}if(n!==X.kx){X.kx=n;X.kt=.16}}return{x:(X.kx||0)*D,g:!h&&b>1?0:1,h:0,c:0,b:0}}
/* 類比控制換成按鍵：累積誤差決定按或放 */
function keyPulse(X,i){X.pt=(X.pt||0)-1/120;X.pe=clamp((X.pe||0)+(i.x-(X.px||0))/120,-.12,.12);X.ge=clamp((X.ge||0)+(i.gas-(X.pg||0))/120,-.12,.12);if(X.pt<=0){const x=X.pe>.035?1:X.pe<-.035?-1:Math.abs(i.x)>.75?Math.sign(i.x):0,g=X.ge>.03?1:X.ge<-.03?0:X.pg||0;if(x!==X.px||g!==X.pg)X.pt=.1;X.px=x;X.pg=g}return{x:X.px||0,g:X.pg||0,b:i.brk>.3?1:0,h:i.hb?1:0,c:i.clu>.5?1:0}}

const SIMG=()=>opt.sgear,NEEDC='自動變速沒有離合器，請改用手自排或手排';
const LR=D=>D>0?'右':'左',OP=D=>D>0?'左':'右';
/* 共同的起漂段落 */
const S_IN=(D,d=.2)=>({n:'打方向',k:{x:D,g:0,h:0},d,tip:'車頭開始轉，重量壓到外側輪胎'});
const S_HB=D=>({n:'拉手煞',k:{x:D,h:1,g:0,...(SIMG()===2?{c:1}:{})},d:.4,tip:'後輪鎖死，車尾往'+OP(D)+'邊滑出去。大約 0.4 秒就好'});
const S_KEEP=(D,d=1.5,tg)=>({n:'維持',hold:1,k:{g:1,h:0,c:0,b:0},d,D,tg,tip:()=>opt.chelp?'油門踩住。角度變小就'+kH(xK(D))+'，夠大就放開':'油門踩住。車尾出去太多就'+kT(xK(-D))+'反打，角度變小再'+kT(xK(D))});
/* 每課：steps 是照順序的按鍵腳本（示範、帶練、評語共用）；bot＋tick 是要一直反應的課 */
const SCHOOL=[
 {id:'gear',grp:'基本功',n:'起步與換檔',goal:'起步、升到三檔，再煞車退回二檔',need3:[1,1,1],
  why:'離合器是引擎和輪子之間的開關：踩下去動力斷開，這時才能換檔；放開動力就接上。',
  real:'左腳踩離合器到底，入一檔。右腳輕踩油門到約 2000 轉，左腳慢慢抬到車身微微一沉、開始往前，停住半秒再全放。升檔時機看轉速，不看車速。',
  how:()=>SIMG()===2?['按住 '+kN('c')+'，點一下 '+kN('up')+' 入一檔','按住 '+kN('g')+'，再放開 '+kN('c')+' 起步','轉速快到紅線：放油門、按住 '+kN('c')+'、點 '+kN('up')+'、放開 '+kN('c')+'、再給油，升到三檔','按 '+kN('b')+' 減到 60 km/h 以下，按住 '+kN('c')+'、點 '+kN('dn')]:SIMG()===1?['按住 '+kN('g')+' 起步，離合器由電腦處理','轉速快到紅線時點 '+kN('up')+'，升到三檔','按住 '+kN('b')+' 減到 60 km/h 以下，點 '+kN('dn')+' 回二檔']:['按住 '+kN('g')+' 起步，電腦自動升檔','到 90 km/h 後按住 '+kN('b')+'，電腦自動降檔'],
  bad:['離合器放太快又沒給油，引擎會熄火','升檔太早，轉速掉到底，車子沒力'],
  set(){place(60,0,0,SIMG()===2?0:1)},
  bot(X,t){const P=SCH.p,m2=SIMG()===2;if(P===0&&m2){if(me.gear<1){X.q=(X.q||0)+1/120;return{x:0,g:0,b:0,h:0,c:1,...(X.q>.5?{s:1}:{})}}X.q2=(X.q2||0)+1/120;return{x:0,g:1,b:0,h:0,c:X.q2<.35?1:0}}
   const up=P<2&&me.gear<3&&me.rpm>.88,dn=P===2&&me.gear>2&&me.v<17.5;if(SIMG()&&(up||dn||X.sq>0)){if(!(X.sq>0)){X.sq=.34;X.sd=up?1:-1;X.sg=me.gear}X.sq-=1/120;const sh=me.gear===X.sg&&X.sq<.24;return{x:0,g:0,b:P===2?1:0,h:0,c:m2&&X.sq>.06?1:0,...(sh?{s:X.sd}:{})}}return P<2?{x:0,g:1,b:0,h:0,c:0}:{x:0,g:0,b:me.v>13?1:0,h:0,c:0}},
  tick(dt){const G=SIMG(),A=SCH;if(A.p===0){A.c('起步',G===2?(me.gear<1?'先踩離合器，再入一檔':'給油，再放開離合器'):'踩油門起步');if(me.v>6)A.step()}
   else if(A.p===1){A.c('升到三檔　現在 '+gearTx(me)+' 檔',G?(me.rpm>.8?'轉速到了，升檔':'等轉速升高'):'加速到 90 km/h');if(G?me.gear>=3&&me.v>19:me.v>25)A.step()}
   else{A.c('退回二檔　現在 '+gearTx(me)+' 檔',me.v>18?'先煞車減到 60 km/h 以下':G?'降檔':'繼續煞車');if(me.gear<=2&&me.v<18)A.win('起步、升檔、降檔都完成')}if(me.s>1000)A.lose('場地跑完了')}},
 {id:'heel',grp:'基本功',n:'補油降檔（跟趾）',goal:'煞車中降一檔，補油讓轉速接上，車身不頓',need:2,needT:'只有手排需要自己補油，請把變速方式改成「手排＋離合器」',v:24,g:3,D0:1,
  why:'降一檔後，同樣車速引擎要轉得更快。先把轉速補上去再放離合器，後輪才不會被引擎突然拖住。彎前沒補油，後輪可能一頓就滑掉。',
  real:'右腳前掌踩著煞車不放，腳跟（或腳掌外側）順勢點一下油門。離合器踩下時補油，轉速衝到約高出 1000 轉，再放離合器。先在停車狀態練「煞車力道不變、只點油門」。',
  steps:D=>[{n:'煞車',k:{b:1,g:0,c:0},d:.5,tip:'先把車速降下來，煞車從頭到尾都不放'},{n:'離合器',k:{b:1,c:1,g:0},d:.12,tip:'斷開動力，準備換檔'},{n:'降檔',k:{b:1,c:1,s:-1},d:.06,tip:'點一下就好'},{n:'補油',k:{b:1,c:1,g:1},d:.16,tip:'煞車不放，油門點一下，轉速往上衝'},{n:'放離合器',k:{b:1,c:0,g:0},d:.5,tip:'轉速已經接上，車身不會頓'}],
  bad:['補油時煞車跟著鬆掉','補油太晚，離合器已經放開'],
  judge(){const A=SCH;if(A.hg==null&&me.gear===2){A.hg=1;A.pk=0}if(A.hg===1){if(rawK(inp).c||me.sim.pd>.4){A.pk=me.rpm}else{A.hg=2;const K=simCar(opt.car),w=clamp((me.sim.vx*simRat(K,2)/K.R*RT-K.idle)/(K.red-K.idle),0,1);A.dv=A.pk-w}}if(A.hg===2){A.hw=(A.hw||0)+A.dt;if(A.hw>.35)return A.dv>-.13?A.win('轉速接得很順，相差約 '+Math.round(Math.abs(A.dv)*simCar(opt.car).red/100)*100+' 轉'):A.lose('放離合器時轉速低了約 '+Math.round(-A.dv*simCar(opt.car).red/100)*100+' 轉，油門要點重一點、早一點')}if(me.v<5)A.lose('車速掉太低了，煞車後馬上降檔')}},
 {id:'donut',grp:'基本功',n:'原地畫圈',goal:'方向打死、油門踩到底，左右各轉一圈半',need3:[1,1,2],
  why:'甩尾的本質是後輪失去側向抓地。最簡單的方法是低速檔重給油：後輪忙著空轉，就沒力氣抓住側向，車尾便往外繞。',
  real:'空曠濕地最容易練。一檔，方向盤打到底，離合器踩下、轉速拉到約 4000 轉再快放。車尾轉起來後把方向盤往回帶一些，用油門控制轉速快慢：油門多，圈子大；油門少，圈子小。',
  how:()=>['一檔，'+kH('r'),...(SIMG()===2?['按住 '+kN('c')+'、按住 '+kN('g')+'，半秒後放開 '+kN('c')]:['按住 '+kN('g')+' 不放']),'轉滿一圈半後，換 '+kN('l')+' 再做一次'],
  bad:['油門只踩一半，後輪抓得住，變成普通轉彎','轉到一半鬆油門，車子就停下來'],
  set(){place(300,0,0,1);SCH.D=1},bot(X,t){const D=SCH.D,m2=SIMG()===2;if(X.D!==D){X.D=D;X.t=t}const u=t-X.t;return{x:D,g:1,b:0,h:0,c:m2&&u<.5&&me.v<4?1:0}},
  tick(dt){const A=SCH;if((me.spin>1.8||DRF.on)&&me.sim.yr*A.D>0)A.a+=Math.abs(me.sim.yr)*dt;const q=A.a/9.42;A.c('往'+LR(A.D)+'畫圈　'+Math.min(1.5,q*1.5).toFixed(1)+' / 1.5 圈',me.spin<1.8&&!DRF.on?'後輪還沒空轉，油門踩到底':'很好，油門別放');if(q>=1){if(A.D>0){A.D=-1;A.a=0;place(300,0,0,1);flash();say('換左邊',1)}else A.win('左右都轉得起來，後輪空轉就是甩尾的起點')}if(A.t>25)A.lose('時間到，油門要一直踩到底')}},
 {id:'catch',grp:'基本功',n:'反打救車',goal:'車尾突然滑出時，馬上反打把車救正',need3:[2,3,4],nohelp:1,
  why:'甩尾要敢甩，先要會救。口訣是「車尾往哪邊滑，方向就往哪邊打」。車頭一開始回正就要放開，放慢了會反方向再滑一次。',
  real:'眼睛看想去的方向，手會自己打對。車尾滑出時收油、不要踩煞車，方向盤快速往滑的方向打；感覺車尾停住的瞬間就開始回正，不是等車正了才回。',
  how:()=>['電腦直線開車，隨時會讓車尾滑出去','車尾往左滑：馬上'+kH('l')+'；往右滑：'+kH('r'),'油門放開，不要踩煞車','車頭一開始回正就放開方向，最後再輕點一下修正'],
  bad:['看到滑就踩煞車，後輪更抓不住','方向按太久，車子往另一邊甩出去'],
  set(){place(150,0,17,2);SCH.X.w=1.1+Math.random()*1.6;SCH.X.D=Math.random()<.5?-1:1},
  bot(X,t){if(!X.k)return null;const b=me.beta,db=X.pb==null?0:(b-X.pb)*120;X.pb=b;X.kt=(X.kt||0)-1/120;if(X.kt<=0){const e=b+db*.3,n=e>.15?-1:e<-.15?1:0;if(n!==X.kx){X.kx=n;X.kt=.1}}return{x:X.kx||0,g:0,b:0,h:0,c:0}},
  tick(dt){const A=SCH,X=A.X;if(!X.k){A.c('準備救車','等一下車尾會突然滑出去');if(A.t>X.w){X.k=1;X.t=A.t;me.sim.yr+=X.D*2.05;me.sim.vy-=X.D*2.6;thud(2)}return}const u=A.t-X.t,B=Math.abs(me.beta)*SDEG;X.m=Math.max(X.m||0,B);A.c('車尾往'+OP(X.D)+'滑',u<1.2?'方向往'+OP(X.D)+'打，油門放開':'車頭回正就放開方向');if(B<6&&Math.abs(me.sim.yr)<.35){X.ok=(X.ok||0)+dt;if(X.ok>.35)return A.win('救回來了，最大滑到 '+Math.round(X.m)+' 度')}else X.ok=0;if(B>100||u>4.5||me.v<3)A.lose(X.rx==null?'太慢了，車尾一動就要打方向':X.rx!==-X.D?'方向打反了，車尾往'+OP(X.D)+'滑就往'+OP(X.D)+'打':'反打有做到，但放太晚，車子往另一邊甩');const x=rawK(inp).x;if(X.rx==null&&x&&u>.05)X.rx=x}},
 {id:'hb',grp:'五種起漂',n:'手煞車起漂',goal:'拉手煞車甩出車尾，再用油門維持 1.5 秒',v:17,g:2,m:'hb',
  why:'手煞車只鎖後輪，後輪鎖死就沒有側向抓地，車尾會滑出去。最容易學，適合低速彎和髮夾彎。',
  real:'先轉方向再拉手煞車，順序不能反。左腳同時踩離合器，引擎才不會被鎖死的後輪拖熄火。手煞車的按鈕要按住，不要讓它卡在拉起的位置。一放手煞車，馬上放離合器、給油。',
  steps:D=>[S_IN(D),S_HB(D),S_KEEP(D)],bad:['手煞車拉超過 0.7 秒，車速掉光就轉不起來','放開手煞車後太慢補油，後輪重新抓地']},
 {id:'power',grp:'五種起漂',n:'重給油起漂',goal:'彎中重踩油門讓後輪打滑，維持 1.5 秒',v:14,g:2,m:'gas',
  why:'後輪的抓地力是固定的，拿去往前推，就沒剩多少抓側向。彎中突然給滿油，後輪空轉，車尾就出去。馬力大的後驅車最好用。',
  real:'二檔、轉速先維持在 4000 轉以上，馬力才出得來。方向打進彎、車身側傾穩定後，油門果斷踩下，不要慢慢加。',
  steps:D=>[S_IN(D,.35),{n:'油門到底',k:{x:D,g:1},d:.9,end:()=>me.beta*D>.36,tip:'後輪空轉，車尾慢慢往'+OP(D)+'滑'},S_KEEP(D)],bad:['油門慢慢加，後輪只會推頭','轉速太低，沒有力氣讓輪胎打滑']},
 {id:'kick',grp:'五種起漂',n:'踢離合器',goal:'三檔、時速 70，踢一下離合器讓後輪瞬間打滑',v:20,g:3,m:'clu',need:1,
  why:'踩下離合器，引擎沒有負擔，轉速瞬間衝高；快速放開，飛輪的力量一次灌到後輪。比單純給油更快、更突然，高檔位或馬力不夠時特別有用。甩到一半轉速掉了，也用這招補力。',
  real:'右腳油門全程不放，左腳快踩快放，像踢一下，大約 0.2 秒。離合器會磨損，練習時別連續踢。',
  steps:D=>[{n:'打方向＋給油',k:{x:D,g:1,c:0},d:.35,tip:'先讓車子吃到側向力'},{n:'踢離合器',k:{x:D,g:1,c:1},d:.2,tip:'油門不放，轉速衝高'},{...S_KEEP(D),n:'放開並維持'}],bad:['踩離合器時油門跟著鬆，轉速沒衝高就沒力','離合器踩超過 0.4 秒，車子只是滑行']},
 {id:'feint',grp:'五種起漂',n:'反向轉移（鐘擺）',goal:'先往外打再往內打，用重量把車尾甩出去',v:20,g:2,m:'feint',
  why:'先往反方向打，重量壓到一側；快速打回來，重量像鐘擺甩過去，加上原本的力道，後輪就撐不住。高速彎和拉力賽常用。',
  real:'反向的動作要短，目的是讓車身側傾，不是真的轉過去。打回來的同時收油，重量往前移，後輪更輕。車尾出去後再給油。',
  steps:D=>[{n:'往外打',k:{x:-D,g:1},d:.4,tip:'車身往'+LR(D)+'邊傾，像鐘擺拉高'},{n:'往內打、收油',k:{x:D,g:0},d:.5,tip:'重量甩過去，車尾跟著滑出'},S_KEEP(D)],bad:['兩個方向中間停太久，車身已經回正','打回來時沒收油，後輪還壓著重量']},
 {id:'brake',grp:'五種起漂',n:'煞車起漂',goal:'煞車帶進彎，靠重量前移讓車尾滑出',v:23,g:2,m:'brk',
  why:'煞車時重量往前壓，後輪變輕。這時轉方向，後輪抓不住就滑出去。不用手煞車，速度快的彎最自然。',
  real:'直線先踩七八成煞車，開始轉方向時煞車慢慢放（循跡煞車），不是一次放掉。感覺車尾變輕、開始動了，就完全放掉煞車改給油。',
  steps:D=>[{n:'直線煞車',k:{b:1,g:0},d:.4,tip:'車頭下沉，重量往前'},{n:'煞車中打方向',k:{b:1,x:D},d:.35,tip:'後輪變輕，車尾開始滑'},{...S_KEEP(D),n:'放煞車、給油維持'}],bad:['先放掉煞車才打方向，重量已經回到後輪','煞車踩太久，速度不夠甩']},
 {id:'angle',grp:'維持與連接',n:'控制角度',goal:'甩尾中先守大角度，再收成小角度，各守 1.5 秒左右',need3:[1,1,2],
  why:'會起漂之後，要能決定甩多大。角度小跑得快，角度大好看也容易失控。',
  real:'方向盤決定車頭指哪裡，油門決定車尾出去多少。想加角度：多給油，反打少一點。想收角度：先鬆一點油，再加反打。一次只動一樣。',
  how:()=>['用手煞車起漂',opt.chelp?'大角度 42 到 64 度：油門踩住，'+kH('r'):'大角度 36 到 68 度：油門踩住，反打少點一些','收小：'+kT('l')+'，看到角度變小就放開','小角度 18 到 40 度：油門踩住，方向左右輕點'],
  bad:['一下子改變太多，角度忽大忽小'],set(){place(150,-31,16,2)},
  bot(X,t){const u=t-(X.t??=t);if(u<.2)return{x:1,g:0,b:0,h:0,c:0};if(u<.6)return{x:1,g:0,b:0,h:1,c:SIMG()===2?1:0};return keyHold(X,1,SCH.p?(opt.chelp?.5:.58):(opt.chelp?.92:.86))},
  tick(dt){const A=SCH,B=Math.abs(me.beta)*SDEG,Z=A.p?[18,40]:opt.chelp?[42,64]:[36,68],i=B>=Z[0]&&B<=Z[1]&&DRF.on;if(i)A.a+=dt;A.c((A.p?'小角度 ':'大角度 ')+Z[0]+' 到 '+Z[1]+' 度　'+Math.min(1.5,A.a).toFixed(1)+' / 1.5 秒',!DRF.on?'先用手煞車起漂':B<Z[0]?'角度太小，'+kH('r'):B>Z[1]?'角度太大，放開方向'+(opt.chelp?'':'並'+kT('l')):'就是這個角度，守住');A.g=DRF.on?0:A.g+dt;if(A.a>=1.5){if(A.p)return A.win('兩種角度都守得住');A.p=1;A.a=0;beep(900,.2);say('收成小角度',1)}if(A.t>3&&A.g>1.2)A.lose(DRF.last?.spin||B>100?'轉過頭了，角度大的時候早點放開方向':'甩尾斷了，油門不能放')}},
 {id:'circle',grp:'維持與連接',n:'定圓甩尾',goal:'繞著三角錐連續甩一整圈',need3:[1,1,2],
  why:'甩尾最重要的基本功。油門和方向盤要一直互相配合，會了這個，任何彎都能維持。',
  real:'眼睛看圈子前方四分之一圈的位置，不要看車頭。圈子變大就收一點油，圈子變小就多給油。先求一圈不斷，再求圓。',
  how:()=>['用手煞車起漂，油門踩住','離三角錐太遠：'+kH('r'),'離三角錐太近：放開方向'],bad:['一直盯著角度，忘了看路線'],
  set(){place(282,opt.chelp?-21:-27,opt.chelp?15:13,2);cones(Array.from({length:18},(_,i)=>[300+Math.cos(i*.349)*7,Math.sin(i*.349)*7]))},
  bot(X,t){if(t<.2)return{x:1,g:0,b:0,h:0,c:0};if(t<.6)return{x:1,g:0,b:0,h:1,c:SIMG()===2?1:0};const R=Math.hypot(me.s-300,me.w);return keyHold(X,1,clamp((opt.chelp?.74:.92)+(R-17)*(opt.chelp?.05:.02),.5,opt.chelp?.98:1.05))},
  tick(dt){const A=SCH,x=me.s-300,y=me.w,ph=Math.atan2(y,x),R=Math.hypot(x,y);if(A.ph==null)A.ph=ph;let d=ph-A.ph;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;A.ph=ph;if(DRF.on){A.a+=Math.abs(d);A.g=0}else A.g+=dt;const q=A.a/6.2832*(opt.chelp?1:2);A.c('定圓甩尾　'+Math.round(Math.min(1,q)*100)+'%',!DRF.on?'手煞車起漂，繞著三角錐轉':R>30?'圈子太大，'+kH('r'):R<10?'太靠近，放開方向':'距離剛好，油門踩住');if(q>=1)return A.win(opt.chelp?'一整圈沒有中斷':'關掉輔助也撐過半圈');if(A.t>2&&A.g>(opt.chelp?1:1.7))A.lose(DRF.last?.spin?'轉過頭了，角度太大時放開方向':'甩尾斷了，油門要一直踩')}},
 {id:'link',grp:'維持與連接',n:'左右換邊',goal:'右甩接左甩，再接回右甩，中間不斷',need3:[1,1,2],
  why:'換邊靠的是收油：後輪重新抓地，車頭彈回來，再順勢甩向另一邊。連續 S 彎就是這樣串起來。',
  real:'收油的同時把方向盤往新方向帶，讓它自己轉過中間，不要硬扳。車身經過正中央時就要補油，等車尾甩過去才補就太晚。',
  how:()=>['手煞車往右起漂，維持約 1.3 秒','放開 '+kN('g')+'，同時'+kH('l')+' 約半秒','車頭擺過去後踩住 '+kN('g')+'，變成左甩','同樣方法換回右邊'],bad:['換邊時油門沒收，車子繼續往原方向滑','補油太晚，車子直接回正'],
  set(){place(130,-14,17,2);cones(Array.from({length:10},(_,i)=>[180+i*55,0]))},
  bot(X,t){if(t<.2)return{x:1,g:0,b:0,h:0,c:0};if(t<.6)return{x:1,g:0,b:0,h:1,c:SIMG()===2?1:0};if(X.D==null){X.D=1;X.t=t}const u=t-X.t;if(u>(X.n?1.9:1.3)){X.D*=-1;X.t=t;X.n=1;X.kb=null;X.kx=null}if(X.n&&t-X.t<.5)return{x:X.D,g:0,b:0,h:0,c:0};return keyHold(X,X.D)},
  tick(dt){const A=SCH,L=DRF;if(L.on&&L.t>.5&&A.b!==L.dir){A.b=L.dir;A.a++}A.g=L.on?0:A.g+dt;A.c('左右換邊　'+Math.min(3,A.a)+' / 3',L.on?(L.t>1.1?'放油門，方向往'+(L.dir>0?'左':'右')+'帶':'油門踩住'):A.a?'車頭擺過去就補油':'先用手煞車往右甩出去');if(A.a>=3)return A.win('三次換邊沒有中斷');if(A.g>1.7&&A.t>2.5)A.lose(A.a?'中間停太久，車頭擺過去就要補油':'沒有甩出去，先練好手煞車起漂');if(me.s>1050)A.lose('場地跑完了')}},
 {id:'exit',grp:'實戰',n:'出彎拉直',goal:'甩尾 1.2 秒後收回來，車身回正、不往另一邊甩',v:17,g:2,
  why:'會甩還要會收。收太急，車尾會像彈簧往另一邊甩，這是新手最常撞車的時候。',
  real:'先鬆油，車尾開始回來的瞬間就把方向盤回正，讓前輪永遠指著要去的方向。車身正了再慢慢加油。',
  steps:D=>[S_IN(D),S_HB(D),S_KEEP(D,1.2),{n:'放油、反打',k:{x:-D,g:0},d:.2,end:()=>me.beta*D<.95,tip:'車尾開始回來'},{n:'全部放開',k:{x:0,g:0},d:1.3,end:()=>Math.abs(me.beta)<.09,tip:'車頭一回正，方向就放開'},{n:'加油出彎',k:{x:0,g:1},d:.7,tip:'車身正了才給油'}],
  bad:['反打按太久，車子往另一邊甩','還沒回正就給滿油，車尾又滑出去'],
  judge(){const A=SCH,L=DRF,b=me.beta*A.D*SDEG;if(!A.x1){if(L.on&&L.t>1)A.x1=1;else if(L.last&&!A.x1)return A.lose(L.last.spin?'轉過頭了，角度太大時放開方向':'甩尾太短，先維持 1 秒再收')}else{if(b<-24)return A.lose('往另一邊甩了，反打要早一點放開');if(Math.abs(b)<8){A.xk=(A.xk||0)+A.dt;if(A.xk>.7)return A.win('收得很乾淨')}else A.xk=0;if(b>105)A.lose('轉過頭了，先放油門再反打')}if(me.v<3)A.lose('車速掉光了')}},
 {id:'corner',grp:'實戰',n:'實戰彎道',goal:'五個彎，至少三個用甩尾通過',need3:[1,1,1],
  why:'把前面學的用在真的彎：直線加速、煞車、起漂、維持、拉直。',
  real:'外內外：從外側進彎，車頭指向彎內側，出彎用滿路寬。入彎寧可慢，太快會先推到外側護欄。眼睛在起漂時就要看出彎點。',
  how:()=>['彎前按 '+kN('b')+' 減到約 65 km/h，用二檔','彎口打方向＋點 '+kN('h')+'，或用反向轉移','油門踩住，用方向修正路線','看到出彎，放開方向、油門繼續'],bad:['入彎太快，推到外側','彎還沒過完就想拉直'],
  set(){place(1100,0,17,2);SCH.r=[]},
  bot(X,t){const s=me.s,b=bends.find(b=>s<b.s+b.l-19.7);if(!b)return keyPulse(X,botRoad(18));const D=Math.sign(b.deg),d=b.s-s;if(X.k!==b.s){X.k=b.s;X.go=0;X.b=null;let m=0;for(let q=b.s;q<b.s+b.l;q+=4)m=Math.max(m,Math.abs(at(q).k));X.V=Math.sqrt(7.02/m)}
   if(d>4.15&&!X.go)return keyPulse(X,botRoad(clamp(X.V*1.2+Math.max(0,d-14)*.16,10,24),-D*1.94));if(!X.go){X.go=1;X.t=t;X.kb=null;X.kx=null;X.pe=0}const u=t-X.t;if(u<.18)return{x:D,g:0,b:0,h:0,c:0};if(u<.6)return{x:D,g:0,b:0,h:1,c:SIMG()===2?1:0};
   const L=5+me.v*.576,r=at(s),q=at(s+L),e=((q.a-r.a)*.72+Math.atan2(D*-1.4-me.w,L)-me.d)*D;return keyHold(X,D,clamp(.6+e*(opt.chelp?.9:1.4),.38,opt.chelp?.98:.85))},
  tick(dt){const A=SCH,b=bends.find(b=>me.s<b.s+b.l),i=b?bends.indexOf(b):bends.length;if(A.a!==i){if(A.b>0){const r=A.g/A.b;A.r.push(r);say(r>.38?'第 '+A.r.length+' 彎　甩尾通過':'第 '+A.r.length+' 彎　沒有甩起來',1.1)}A.a=i;A.g=A.b=0}if(b&&me.s>b.s){A.b+=dt;if(DRF.on)A.g+=dt}
   const n=A.r.filter(r=>r>.38).length,d=b?b.s-me.s:999;A.c('實戰彎道　甩過 '+n+' 個',driftHint()||(d>0&&d<70&&me.v>19?'前面'+(b.deg>0?'右':'左')+'彎，煞車、二檔':d>0&&d<25?'起漂：打方向＋手煞車':DRF.on?'看出彎點，油門踩住':''));if(!b){n>=3?A.win('五個彎甩過 '+n+' 個'):A.lose('只甩過 '+n+' 個，差 '+(3-n)+' 個')}}},
 {id:'free',n:'自由練習',goal:'',set(){place(80,0,0,SIMG()===2?0:1);cones([[230,14],[230,-14],[330,0],[430,14],[430,-14],[530,0],[640,0],[700,0],[760,0]])},
  tick(dt){const A=SCH,L=DRF.last;if(L&&L.t>.7)say((L.dir>0?'右甩　':'左甩　')+DWHY[L.why]+'　'+L.t.toFixed(1)+' 秒　最大 '+Math.round(L.max)+'°',2);A.c('',driftHint());if(me.s>LEN-40){place(60,0,me.v,me.gear);flash()}}}];
const NL=SCHOOL.length-1;
function place(s,w,v,gear){const o=me;me=newCar();me.s=s;me.w=w;me.v=v;me.max=o.max;me.dist=o.dist;simInit(me,gear,v);me.gear=gear;if(!v)me.sim.eng=simCar(opt.car).idle/RT;prev=null;DRF.reset();SIM.rq=0}
/* 三角錐：碰到會倒 */
const CNS=(()=>{const g=new T.CylinderGeometry(.03,.17,.62,14),p=g.attributes.position,C=[];for(let i=0;i<p.count;i++)C.push(...(p.getY(i)>0?[1,.98,.92]:[1,.24,.03]));g.setAttribute('color',new T.Float32BufferAttribute(C,3));const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),48),b=new T.InstancedMesh(new T.BoxGeometry(.42,.04,.42),new T.MeshStandardMaterial({color:0x1a1a1c,roughness:.8}),48);m.castShadow=true;for(const o of[m,b]){o.count=0;o.frustumCulled=false;scene.add(o)}return{m,b,L:[]}})();
const cnM=new T.Matrix4(),cnQ=new T.Quaternion(),cnV=new T.Vector3(),cnS=new T.Vector3(1,1,1),cnE=new T.Euler();
function cones(L){CNS.L=L.map(([s,w])=>({s,w,k:0,a:0}));CNS.m.count=CNS.b.count=L.length;coneDraw()}
function coneDraw(){CNS.L.forEach((c,i)=>{const P=pos(c.s,c.w,c.k?.17:.33);cnE.set(c.k?1.45:0,c.a,0,'YXZ');cnQ.setFromEuler(cnE);cnM.compose(cnV.set(...P),cnQ,cnS);CNS.m.setMatrixAt(i,cnM);cnV.set(0,-.31,0).applyQuaternion(cnQ);P[0]+=cnV.x;P[1]+=cnV.y;P[2]+=cnV.z;cnM.compose(cnV.set(...P),cnQ,cnS);CNS.b.setMatrixAt(i,cnM)});CNS.m.instanceMatrix.needsUpdate=CNS.b.instanceMatrix.needsUpdate=true}
function coneTick(){let ch=false;for(const c of CNS.L){if(c.k)continue;const ds=c.s-me.s,dw=c.w-me.w,A=me.h,x=ds*Math.cos(A)+dw*Math.sin(A),y=-ds*Math.sin(A)+dw*Math.cos(A);if(Math.abs(x)<2.25&&Math.abs(y)<1){c.k=1;c.a=-(at(me.s).a+me.d);c.s+=Math.cos(me.d)*Math.min(4,me.v*.25);c.w+=Math.sin(me.d)*Math.min(4,me.v*.25);ch=true;thud(1.2)}}if(ch)coneDraw()}


/* 階段：0 看示範、1 逐鍵帶練、2 慢速、3 全速 */
const STG=['看示範','逐鍵帶練','慢速練習','全速練習'];
const lockOf=l=>l.need===2&&opt.sgear!==2?l.needT:l.need===1&&!opt.sgear?NEEDC:'';
const SCH={on:false,i:0,st:1,p:0,t:0,a:0,b:0,g:0,ph:null,r:[],X:{},car0:null,help0:null,boot:false,D:1,ts:1,auto:false,ok:0,fail:0,di:null,W:null,si:0,u:0,H:0,tape:[],T0:null,pass2:false,L:null,
 get demo(){return this.st===0},need(){const l=this.L;return l.id==='free'?0:this.st?(l.need3||[1,2,3])[this.st-1]:l.steps?2:1},
 c(t,d){this.ti=t;this.tx=d},step(){this.p++;beep(900,.2)},
 begin(){Object.assign(this,{p:0,t:0,a:0,b:0,g:0,ph:null,r:[],X:{},si:0,u:0,H:0,tape:[],T0:null,auto:false,W:null,di:null,hg:null,hw:0,x1:0,xk:0,dn:false,ti:'',tx:'',fz:false,late:0});cones([]);const L=this.L;
  if(L.steps){/* 全速時左右輪流 */this.D=L.D0||(this.st===3&&(this.ok+this.fail)%2||this.st===2&&this.ok%2?-1:1);this.S=L.steps(this.D);place(this.rev&&this.st>1?70:120,-13*this.D,L.v,L.g);this.auto=true;this.gate=205;cones([[205,-13*this.D-4],[205,-13*this.D+4]])}else L.set();
  $('tape').hidden=!this.rev;drillPills()},
 go(i,st=1){if(opt.mode!=='school'){backMode=opt.mode;this.car0=opt.car}if(this.help0==null)this.help0=opt.chelp;this.i=i;this.L=SCHOOL[i];this.st=i===NL?3:st;this.on=true;$('hud').classList.add('school');this.ok=this.fail=this.row=0;this.rev=null;opt.mode='school';opt.car=opt.schCar===1?this.car0:'drift';opt.chelp=this.L.nohelp?false:this.help0;runTrack='school';this.boot=true;start();this.boot=false;state='race';lights(-1);layout();this.begin()},
 again(){this.go(this.i,this.st)},
 off(){this.on=false;$('hud').classList.remove('school');$('stick').dataset.d='';this.di=null;this.ts=1;cones([]);kpDraw(null);$('drill').hidden=$('kp').hidden=$('tape').hidden=true;if(this.help0!=null){opt.chelp=this.help0;this.help0=null}if(this.car0){opt.car=this.car0;this.car0=null;setKind(CARS[0],opt.car)}},
 open(){schList();openSheet('school')},
 /* 一次嘗試結束 */
 win(m){if(this.dn)return;this.dn=true;this.ok++;this.row=0;beep(1175,.35);const n=this.need();this.rev={ok:1,m,l:this.st>1&&this.L.steps?tapeSay(this,true):[],t:this.tape,S:this.S,D:this.D};if(this.ok>=n)return this.stage();if(!this.demo)say('成功 '+this.ok+' / '+n,1.2);this.begin()},
 lose(m){if(this.dn)return;this.dn=true;if(this.demo){this.fail++;if(this.fail>4)return this.stage();return this.begin()}this.fail++;this.row++;beep(240,.2);flash();this.rev={ok:0,m,l:this.st>1&&this.L.steps?tapeSay(this,false):[],t:this.tape,S:this.S,D:this.D};
  if(this.row>=4&&this.st>1){this.st--;this.ok=this.row=0;say('先回到'+STG[this.st]+'找感覺',2)}this.begin()},
 stage(){const L=this.L,s=this.st;state='end2';coach();if(s)opt.sk={...opt.sk,[L.id]:Math.max(opt.sk?.[L.id]||0,s)};if(s===3)opt.sch[L.id]=1;save();const last=this.i>=NL-1;let nx=this.i+1;while(nx<NL&&lockOf(SCHOOL[nx]))nx++;$('tape').hidden=true;
  show({title:s===3?L.n+'　過關':STG[s]+'　完成',text:s===0?'接下來逐鍵帶您做：車子會停下來等您，按對了才繼續。':s===1?'按鍵順序您已經走過一遍。接著用一半的速度自己做，會亮出該按的鍵。':s===2?'節奏抓到了。最後用正常速度，左右兩邊都要做，不再提示按鍵。':this.rev?.m||'',
   buttons:[...(s<3?[['下一步：'+STG[s+1],()=>this.go(this.i,s+1)],['再做一次',()=>this.go(this.i,s)]]:[[last?'自由練習':'下一課：'+SCHOOL[nx].n,()=>{if(last)return this.go(NL,3);home();SCH.open();schShow(nx)}],['再練一次',()=>this.go(this.i,3)]]),['課程列表',()=>{home();SCH.open()}]]})},
 /* 每一格畫面：決定時間快慢，並比對玩家按的鍵。帶練時按錯就停住等 */
 frame(){const u=this.uk=rawK(inp),L=this.L,g=this.st;this.fz=false;this.ms=null;if(state!=='race'){this.ts=1;return}
  if(this.auto)this.ts=1;else if(g===0)this.ts=L.steps?(this.ok?1:.32):L.id==='corner'?.8:.6;else if(g===1){this.ts=L.steps?.35:.5;if(L.steps){const s=this.S[this.si];if(s&&!s.hold){this.W=s.k;if(s.k.s&&me.gear!==this.g0){this.ts=.35}else{const m=kMiss(s.k,u);if(s.k.s&&me.gear===this.g0)m[0].push(s.k.s>0?'up':'dn');if(m[0].length||m[1].length){this.ts=s.k.s&&!m[0].filter(q=>q!=='up'&&q!=='dn').length&&SIM.rq?.35:0;this.fz=true;this.ms=m}}}}}else this.ts=g===2&&L.id!=='corner'?.5:g===2?.65:1;
  if(this.demo||this.auto){inp=this.di||{x:0,gas:0,brk:0,hb:false,clu:0,nos:false}}},
 tick(dt){this.dt=dt;time+=dt;this.t+=dt;const L=this.L;want=[];let k=null;
  if(this.auto){this.W=null;const i=botRoad(L.v,-13*this.D);this.di={...i,nos:false};inp=this.di;if(SIM.gear===0&&me.gear!==L.g)me.gear=L.g;if(me.s>=this.gate){this.auto=false;this.di=null;this.g0=me.gear;this.rev=null;$('tape').hidden=true;beep(700,.12);inp={x:0,gas:0,brk:0,hb:false,clu:0,nos:false}}DRF.tick(dt,inp);meDrive(inp,dt);coneTick();this.c(L.n,'電腦先開到三角錐，準備：'+kSet(this.S[0].k).map(kN).join(' ＋ '));return}
  if(L.steps){const s=this.S[this.si];if(s){k=s.hold?{...s.k,...keyHold(this.X,this.D,s.tg)}:s.k}}else if(L.bot)k=L.bot(this.X,this.t);
  this.W=k;if(this.demo&&k){inp=this.di=kIn(k);if(k.s)reqShift(k.s)}
  const u=rawK(inp);DRF.tick(dt,inp);meDrive(inp,dt);coneTick();
  if(L.steps){/* 錄下按鍵，給事後評語 */if(this.T0==null&&(u.x||u.g||u.b||u.h||u.c))this.T0=this.t;if(this.T0!=null&&this.t-this.T0<6)this.tape.push([this.t-this.T0,u.x*this.D,u.g,u.b,u.h,u.c]);this.steps(dt,u);if(this.dn)return}else L.tick(dt);
  if(this.dn||state!=='race'||!this.on)return;
  if((L.id==='free'&&Math.abs(me.h)>2||L.id==='corner'&&this.t>3)&&me.v<2){this.sp=(this.sp||0)+dt;if(this.sp>1.6){this.sp=0;place(me.s,clamp(me.w,-3,3),L.id==='corner'?8:0,L.id==='corner'?2:1);flash();say('已幫您轉正',1)}}else this.sp=0;
  if(L.id!=='free'&&L.id!=='corner'&&Math.abs(me.w)>HW(me.s)-1.3)this.lose('碰到護欄了')},
 /* 看按鍵紀錄有沒有做到這一課的動作（偵測器只看滑出的瞬間，慢一點就會誤判） */
 did(m){const n=f=>this.tape.filter(f).length/120;return m==='feint'?n(q=>q[1]<0)>.15&&n(q=>q[1]>0)>.05:m==='clu'?n(q=>q[5]&&q[2])>.05:m==='hb'?n(q=>q[4])>.1:m==='brk'?n(q=>q[3]&&q[1]>0)>.1:n(q=>q[4]||q[5]||q[3])<.05},
 /* 腳本課：推進步驟並判定 */
 steps(dt,u){const L=this.L,s=this.S[this.si],L2=DRF,g=this.st;
  if(s){const m=kMiss(s.k,u),ok=!m[0].length&&!m[1].length&&(!s.k.s||me.gear!==this.g0);if(ok||s.hold){this.u+=dt;if(s.end&&this.u>.05?s.end()||this.u>=s.d*1.6:this.u>=s.d){if(g>1&&s.hold&&this.si===this.S.length-1)this.u=s.d;else{this.si++;this.u=0;this.X.kb=null;const q=this.S[this.si];/* 提示立刻換成下一步 */this.W=q?(q.hold?{...q.k,x:this.D}:q.k):null;if(g<2)beep(620,.08)}}}else if(g>1&&!s.hold){const h=this.S.findIndex(q=>q.hold);if(h>this.si&&L2.on&&!u.h&&L2.t>.25){this.si=h;this.u=0}}
   this.c(L.n,typeof s.tip==='function'?s.tip():s.tip)}
  if(g<2){/* 示範、帶練：走完步驟就算完成 */if(!this.S[this.si]){this.e2=(this.e2||0)+dt;return this.win(g?'按鍵順序正確':'')}if(s?.hold&&this.u>.5&&(!L2.on||Math.abs(me.beta)>1.9))return this.lose('甩尾斷了，油門要一直踩住，方向跟著亮的鍵點');if(me.v<1.5)this.lose('車速掉光了');return}
  if(L.judge){L.judge();if(!this.dn&&this.t>14)this.lose('時間到，三角錐之後就可以開始做');return}
  if(L2.on){if(L2.t>.12&&!this.b){this.b=1;if(L2.why!==L.m&&!this.did(L.m))return this.lose('這次是靠'+DWHY[L2.why]+'甩出去的，這一課要用'+DWHY[L.m])}if(!u.h&&u.g)this.H+=dt}else if(L2.last)return this.lose(L2.last.spin||L2.last.max>95?'轉過頭了，角度太大':'後輪太早抓回去，只維持 '+this.H.toFixed(1)+' 秒');
  if(this.H>=(opt.chelp?1.5:1))return this.win('最大角度 '+Math.round(L2.max)+' 度，維持 '+L2.t.toFixed(1)+' 秒');if(me.v<2)return this.lose('車速掉光了');if(!L2.on&&this.t>14||me.s>1040)this.lose('沒有甩出去')}};
/* 事後評語：比對實際按鍵的時間 */
function tapeSay(A,ok){const T=A.tape,o=[],id=A.L.id,dur=f=>T.filter(f).length/120,first=f=>{const q=T.find(f);return q?q[0]:null},last=f=>{for(let i=T.length;i--;)if(f(T[i]))return T[i][0];return null},s1=v=>v.toFixed(1)+' 秒';
 if(id==='hb'||id==='exit'){const d=dur(q=>q[4]),e=last(q=>q[4]);if(!d)o.push('沒有拉手煞車');else{o.push('手煞車拉了 '+s1(d)+(d>.65?'，太久，建議 0.3 到 0.5 秒':d<.22?'，太短，建議 0.3 到 0.5 秒':'，剛好'));const g=first(q=>q[2]&&q[0]>e);if(g!=null)o.push('放開後 '+s1(g-e)+'補油'+(g-e>.3?'，太慢，要馬上補':'，很好'));else o.push('放開後沒有補油')}const x=first(q=>q[1]>0),h=first(q=>q[4]);if(h!=null&&(x==null||x>h))o.push('要先打方向，再拉手煞車')}
 if(id==='kick'){const d=dur(q=>q[5]),g=T.filter(q=>q[5]);o.push(!d?'沒有踢離合器':'離合器踩了 '+s1(d)+(d>.4?'，太久，建議 0.2 秒':'，節奏對'));if(d&&g.filter(q=>q[2]).length<g.length*.7)o.push('踩離合器時油門鬆了，油門要全程踩住')}
 if(id==='feint'){const b=first(q=>q[1]>0),e=b??9,a=dur(q=>q[1]<0&&q[0]<e),l=last(q=>q[1]<0&&q[0]<e);if(!a)o.push('少了先往外打的動作');else{o.push('往外打 '+s1(a)+(a>.65?'，太久，建議 0.4 秒':a<.25?'，太短，建議 0.4 秒':'，剛好'));if(b!=null&&b-l>.2)o.push('換方向中間停了 '+s1(b-l)+'，要立刻打回來')}}
 if(id==='brake'){const c=dur(q=>q[3]&&q[1]>0);o.push(c<.12?'煞車和打方向沒有重疊，方向打下去時煞車還要踩著':'煞車帶進彎 '+s1(c)+(c>.7?'，太久，建議 0.35 秒':'，剛好'))}
 if(id==='power'){const x=first(q=>q[1]>0),g=first(q=>q[2]);if(x!=null&&g!=null&&g<x)o.push('要先打方向，再給油')}
 if(!ok&&DRF.last&&!DRF.last.spin&&DRF.last.max<95&&A.H>.3&&!T.slice(-40).some(q=>q[2]))o.push('最後鬆了油門，所以後輪抓回去');return o.slice(0,3)}

/* ── 畫面：按鍵鍵盤、步驟、評語 ── */
const KPL=[['dn','up','','g',''],['c','h','l','b','r']];
{const p=$('kp');for(const r of KPL){const d=el('div');for(const k of r){const e=el('span',k?'':'gap');if(k){e.id='k_'+k;e.append(el('kbd'),el('i'))}d.append(e)}p.append(d)}}
const KT={g:'tGas',b:'tBrk',h:'tHb',c:'tNos',up:'tUp',dn:'tDn'};
function kpDraw(on,wt=[]){const w=wt||[],o=on||[];for(const k in KEYN){const e=$('k_'+k);e.className=(o.includes(k)?'on ':'')+(w.includes(k)&&!o.includes(k)?'want':'');const n=kN(k);if(e.firstChild.textContent!==n){e.firstChild.textContent=n;e.lastChild.textContent=KEYN[k][4]===n?'':KEYN[k][4]}e.hidden=(k==='c'||k==='up'||k==='dn')&&!SIM.gear}
 if(touchOn&&!padOn){for(const k in KT){if(k==='_')continue;const b=$(KT[k]);b.classList.toggle('want',w.includes(k)&&!o.includes(k));if(SCH.on&&(SCH.demo||SCH.auto)){b.classList.toggle('on',o.includes(k));KT._=1}else if(KT._)b.classList.remove('on')}if(!SCH.demo&&!SCH.auto)KT._=0;$('stick').dataset.d=SCH.demo&&(o.includes('l')?'l':o.includes('r')?'r':'')||(w.includes('l')?'wl':w.includes('r')?'wr':'')}}
function drillPills(){const S=SCH.L?.steps&&SCH.S;$('drP').replaceChildren(...(S?S.map((s,i)=>el('span','',(i+1)+' '+s.n)):[]))}
function schHud(){const A=SCH,e=$('drill');if(!A.on||state!=='race'&&state!=='pause'&&state!=='end2'){return}const L=A.L,free=L.id==='free';e.hidden=free&&!A.tx;$('kp').hidden=touchOn&&!padOn;const n=A.need(),s=L.steps&&!A.auto?A.S[A.si]:null;
 const tl=free?'':(A.demo?(L.steps?(A.ok?'示範　正常速度':'示範　慢動作'):'示範'):STG[A.st]);if($('drT').textContent!==tl)$('drT').textContent=tl;const dots=A.demo||free?'':'●'.repeat(Math.min(A.ok,n))+'○'.repeat(Math.max(0,n-A.ok));if($('drN').textContent!==dots)$('drN').textContent=dots;
 const h=free?'':A.auto?L.n:s?s.n:A.ti||L.n;if($('drH').textContent!==h)$('drH').textContent=h;
 /* 該按什麼 */const u=A.demo||A.auto?rawK(inp):A.uk||rawK(inp),W=A.W&&A.st<3&&!A.auto?A.W:null,wt=W?kSet(A.st===1&&s&&!s.hold?s.k:W):[],on=kSet(u);kpDraw(on,A.demo?[]:wt);
 const ch=[];if(W){if(A.fz&&A.ms){for(const q of A.ms[0])ch.push([q==='up'||q==='dn'?kT(q):kH(q),'go']);for(const q of A.ms[1])ch.push([kR(q),'off'])}else for(const q of A.demo?on:wt)ch.push([q==='up'||q==='dn'?kT(q):kH(q),on.includes(q)?'ok':'go'])}if(W&&!ch.length)ch.push(['全部放開','ok']);
 const sg=ch.join('|');if(e.dataset.c!==sg){e.dataset.c=sg;$('drK').replaceChildren(...ch.map(([t,c])=>el('b',c,t)));$('drK').hidden=!ch.length}
 const bar=s&&A.st<3;$('drB').hidden=!bar;if(bar){$('drB').firstChild.style.width=clamp(A.u/s.d,0,1)*100+'%';const q='按 '+s.d.toFixed(1)+' 秒';if($('drB').lastChild.textContent!==q)$('drB').lastChild.textContent=q}
 const tx=A.fz?'車子停住等您，按對了就繼續':A.tx||'';if($('drX').textContent!==tx)$('drX').textContent=tx;[...$('drP').children].forEach((p,i)=>p.className=A.auto?'':i<A.si?'done':i===A.si?'now':'');
 const R=A.rev,t=$('tape'),vis=!!R&&A.st>1&&(A.auto||!L.steps&&A.t<3);if(t.hidden===vis)t.hidden=!vis;if(vis&&t._r!==R){t._r=R;t.className=R.ok?'ok':'no';$('tpT').textContent=(R.ok?'成功　':'再試一次　')+R.m;$('tpL').replaceChildren(...R.l.map(x=>el('li','',x)));tapeDraw(R)}}
/* 按鍵時間軸：上排是建議按法，下排是您剛才的按法 */
function tapeDraw(R){const c=$('tpC');c.hidden=!R.S||!R.t.length;if(c.hidden)return;const x=c.getContext('2d'),W=c.width=660,rows=[['方向',1],['油門',2],['煞車',3],['手煞車',4],['離合器',5]].filter(([,k])=>R.t.some(q=>q[k])||R.S.some(s=>k===1?s.k.x:s.k[' xgbhc'[k]])),H=c.height=rows.length*56+46,SP=3.2,X=t=>126+t/SP*(W-138);x.font='700 30px "Microsoft JhengHei",sans-serif';x.fillStyle='#fff3e6';
 rows.forEach(([n,k],r)=>{const y=r*56+6;x.fillStyle='#fff3e6';x.fillText(n,2,y+31);x.fillStyle='#fff3e61c';x.fillRect(126,y,W-138,18);x.fillRect(126,y+22,W-138,18);let t=0;for(const s of R.S){const v=k===1?(s.k.x??(s.hold?1:0))*R.D:s.k[' xgbhc'[k]]||0,d=s.hold?SP:s.d;if(v){x.fillStyle=v<0?'#f2b63288':'#f2b632';x.fillRect(X(t),y,X(Math.min(SP,t+d))-X(t),18)}t+=d;if(t>=SP)break}
  for(const q of R.t){if(q[0]>SP)break;if(q[k]){x.fillStyle=q[k]<0?'#7ee0a888':'#7ee0a8';x.fillRect(X(q[0]),y+22,W/SP/120+1,18)}}});x.fillStyle='#b9c8c4';x.font='700 27px "Microsoft JhengHei",sans-serif';x.fillText('0',X(0),H-8);x.fillText('3 秒',X(3)-40,H-8);x.fillStyle='#f2b632';x.fillText('■ 建議',X(.65),H-8);x.fillStyle='#7ee0a8';x.fillText('■ 您的按法',X(1.4),H-8)}

/* 課程頁 */
let schI=-1;
function schList(){schI=-1;$('schL').hidden=false;$('schD').hidden=true;$('schGo').textContent='自由練習';$('schDemo').hidden=true;$('school').querySelector('h2').textContent='駕駛學校';const L=SCHOOL.slice(0,NL),n=L.filter(l=>(opt.sk?.[l.id]||0)>=3).length;$('schN').textContent='寫實甩尾課程　'+n+' / '+NL;
  const out=[];let g='';L.forEach((l,i)=>{if(l.grp!==g){g=l.grp;out.push(el('h4','',g))}const b=el('button','card'),no=lockOf(l),k=opt.sk?.[l.id]||0;b.append(el('b','',(i+1)+'　'+l.n),el('i','',k>=3?'過關':k?'完成'+STG[k].slice(0,2):''),el('span','',no||l.goal));b.disabled=!!no;b.onclick=()=>schShow(i);out.push(b)});$('schCards').replaceChildren(...out);
  for(const[id,k]of[['schGear','sgear'],['schCar','schCar']])[...$(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',i===(opt[k]||0)));$('schHelp').setAttribute('aria-checked',!!opt.chelp);$('schCarN').textContent=opt.schCar===1&&simCar(opt.car).rr<.3?'您的車是前輪驅動，甩得出去但維持不住，建議用甩尾改裝車':'甩尾改裝車是後輪驅動、轉向角大，最好學'}
const howOf=l=>l.how?l.how():l.steps(l.D0||1).map(s=>{const t=kSet(s.k).map(q=>q==='up'||q==='dn'?kT(q):kH(q)).join('、')||'全部放開';return s.n+'：'+t+(s.hold?'，'+(typeof s.tip==='function'?s.tip():s.tip):'，約 '+s.d.toFixed(1)+' 秒')});
function schShow(i){const l=SCHOOL[i];schI=i;$('schL').hidden=true;$('schD').hidden=false;$('school').querySelector('h2').textContent=(i+1)+'　'+l.n;$('schWhy').textContent=l.why;$('schReal').textContent=l.real;$('schHow').replaceChildren(...howOf(l).map(x=>el('li','',x)));$('schBad').replaceChildren(...l.bad.map(x=>el('li','',x)));$('schGoal').textContent=(opt.chelp?l.goal:l.goal.replace('維持 1.5 秒','維持 1 秒').replace('一整圈','半圈'))+(l.v?'。進場時速約 '+Math.round(l.v*3.6)+' 公里、'+l.g+' 檔，由電腦先開到定點':'');
  const k=opt.sk?.[l.id]||0,N=l.need3||[1,2,3];$('schStg').replaceChildren(...STG.slice(1).map((n,j)=>{const b=el('button','card');b.append(el('b','',n),el('i','',k>j?'完成':'成功 '+N[j]+' 次'),el('span','',['車子停下來等您，按對才繼續','一半速度，亮出該按的鍵','正常速度，不提示按鍵'][j]));b.onclick=()=>SCH.go(i,j+1);return b}));
  $('schGo').textContent=k>=3?'再練全速':k?'繼續：'+STG[k+1]:'開始逐鍵帶練';$('schDemo').hidden=false;$('school').querySelector('.body').scrollTop=0}
$('schBack').onclick=schList;$('schGo').onclick=()=>schI<0?SCH.go(NL,3):SCH.go(schI,Math.min(3,(opt.sk?.[SCHOOL[schI].id]||0)+1));$('schDemo').onclick=()=>SCH.go(schI,0);$('schBasic').onclick=()=>{closeAll();startLesson()};
for(const[id,k,L]of[['schGear','sgear',['自動','手自排','手排＋離合器']],['schCar','schCar',['甩尾改裝車','我的車']]])L.forEach((n,i)=>{const b=el('button','',n);b.onclick=()=>{opt[k]=i;save();schList()};$(id).append(b)});
$('schHelp').onclick=()=>{opt.chelp=!opt.chelp;save();schList()};
