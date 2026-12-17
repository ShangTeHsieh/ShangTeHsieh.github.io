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
  const cap=LATG*gr*(1-.2*dr*(inp.brk&&Math.abs(c.st)>.5&&v>18?1:0))*(inp.hb?1-.68*Math.min(dr,1.2):1-.42*dr*sliding*inp.gas)*(1-.12*inp.brk);
  /* 甩尾狀態：按住方向再點手煞車進入。放開方向、反打、踩煞車、收油門，或彎道結束，都會立刻進入回正 */
  if(!inp.hb)c.lock=false;
  if(!c.dm&&!c.lock&&inp.hb&&Math.abs(c.st)>.3&&v>15&&!c.hit){c.dm=Math.sign(c.st);c.rel=c.str=0;c.rec=0;c.lock=true;c.trail=inp.brk>.3}
  if(!(inp.brk>.3))c.trail=false;
  const q=c.st*c.dm;
  if(c.dm){const raw=inp.x*c.dm,bend=Math.max(r.k*c.dm,at(c.s+v*.35).k*c.dm)>.0015;
    c.rel=raw<.12||!inp.gas&&!c.trail?c.rel+dt:0;c.str=bend?0:c.str+dt;
    if(raw<-.2||c.rel>.16||inp.brk>.3&&!c.trail||c.str>.3||v<11||c.hit>.2){c.dm=0;c.rec=.45}}
  let yaw=c.st*sn*v/(4+v*v*.047)*(inp.hb?2.1:1)-sl*(inp.hb?.9:1.35);
  if(assist)yaw+=(.4*r.k*v-c.h*.6)*clamp(v/12,0,1);
  let turn=clamp(sl*7.5,-cap/Math.max(v,3),cap/Math.max(v,3));
  /* 甩尾路線：方向打越多越靠彎道內側，少打就放到外側；超過抓地力時用輪胎磨掉車速，而不是滑出去 */
  let scrub=0;
  if(c.dm){const g=LATG*gr,aim=c.dm*clamp(-4.4+9*q,-4.2,4),want=clamp((aim-c.w)*(assist?1.25:.9),-9,9),need=r.k*v+(Math.atan2(want,Math.max(v,8))-c.d)*(assist?4.5:3.2)*(.85+.15*sn);
    const lim=g*(assist?1.7:1.45)/Math.max(v,3);turn=clamp(need,-lim,lim);scrub=clamp((Math.max(Math.abs(need),Math.abs(at(c.s+v*.4).k*v))*v-g*1.12)*1.5,0,27);
    yaw=turn+(c.dm*(clamp(.2+.26*q,.06,.5)*(.6+.4*dr)+(inp.hb?.1:0))-sl)*5}
  /* 回正：車頭快速收回行進方向，期間減弱轉向，避免反向甩動 */
  else if(c.rec>0){c.rec-=dt;const mx=cap/Math.max(v,3);turn=clamp((assist?r.k*v-c.d*1.6:0)+c.st*.3*sn,-mx,mx);yaw=turn-sl*10}
  const ds=v*Math.cos(c.d)*dt/Math.max(.45,1+(-r.k*c.w));
  c.h+=yaw*dt-r.k*ds; c.d+=turn*dt-r.k*ds;
  c.h=c.d+clamp(c.h-c.d,-.85,.85); c.slip=c.h-c.d;
  c.on=!!inp.nos&&c.nos>0&&v>5; c.nos=clamp(c.nos+(c.on?-.36:Math.abs(c.slip)>.16&&v>12?.26:0)*dt+c.draft*.13*dt,0,1);
  c.shift=Math.max(0,c.shift-dt);c.pop=Math.max(0,c.pop-dt);
  const acc=(c.hit>.25||c.shift?0:inp.gas*pw*(c.dm?.45:1)*[0,14,11,8.4,6.6,5.2][c.gear])+(c.on?9.5:0)+c.draft*3.4*inp.gas-20*inp.brk-6*(inp.hb&&v>1?1:0)-.35-.00118*v*v-Math.abs(c.slip)*5-scrub+r.g*9.8*(v>.5||inp.gas?1:0);
  c.v=clamp(v+acc*dt,0,84); c.s+=ds; c.w+=Math.sin(c.d)*v*dt;
  if(Math.abs(c.slip)>.16&&v>9)c.dist+=ds;
  c.max=Math.max(c.max,c.v); c.hit=Math.max(0,c.hit-dt); c.brk=inp.brk||inp.hb; c.hb=inp.hb;
  if(Math.abs(c.w)>HALF-.12&&c.v>9)c.v-=16*dt;
  if(Math.abs(c.w)>HALF){const m=Math.sign(c.w);c.w=m*HALF;
    if(c.d*m>0){const bump=Math.sin(Math.abs(c.d))*c.v;if(bump>1.5&&!c.hit){c.hit=.45;c.v-=bump*2.6;thud(bump);if(c===me)spark(c.w>0?1:-1)}c.d=-m*.02;c.h=c.d+c.slip*.4}}
}
/* 示範駕駛：主畫面展示，也用來驗證賽道跑得完 */
function autopilot(c,f=.95){const L=8+c.v*.4,r=at(c.s),q=at(c.s+L),line=clamp(at(c.s+L+8).k*70,-3.4,3.4);
  const want=(q.a-r.a)*.62+Math.atan2(line-c.w,L);return{x:clamp((want-c.d)*4.2,-1,1),gas:c.v<paceAt(c.s+2)*f?1:0,brk:c.v>paceAt(c.s+3)*f+1.2?1:0,hb:false}}
/* 對手：沿理想線跑、找空位超車、擋住後車；落後時稍快、領先太多時稍慢 */
const FOES=[['阿嶺',0xf2eee4,0x0f6b6b,.035],['白霧',0x2f7fb8,0xf4efe6,.015],['老鷹',0xf2b632,0x1b2324,0],['小檜',0x3c9a63,0xf4efe6,-.015],['山貓',0x7a4a9c,0xf2b632,-.03]];
const LEVELS=[['新手',.79],['職業',.87],['狂熱',.94]];
function driveRival(o,cars,dt,lv=opt.level){const gap=(o.ref??me.s)-o.s,f=(state==='watch'?.9:LEVELS[lv][1])+o.skill+(state==='watch'?clamp(gap/150,-.1,.12):clamp(gap/400,-.05,.1));
  let goal=paceAt(o.s+4)*f*(o.s>LEN?.5:1),line=clamp(at(o.s+24).k*330,-3.6,3.6)+o.off;
  for(const q of cars){if(q===o)continue;const d=dS(q.s-o.s);
    if(d>0&&d<9+o.v*.35&&Math.abs(q.w-o.w)<2.3&&q.v<o.v+2){line=q.w>0?q.w-3:q.w+3;if(d<6.5&&Math.abs(q.w-o.w)<1.8)goal=Math.min(goal,q.v)}
    else if(Math.abs(d)<5.5&&Math.abs(q.w-o.w)<3)line=q.w+(o.w>q.w?3:-3);
    else if(q===me&&d<-5&&d>-16&&me.v>o.v-2&&o.skill>-.01)line=mix(line,me.w,.65)}
  o.v+=clamp(goal-o.v,-18*dt,clamp(15-.17*o.v,3.6,14)*dt);o.s+=o.v*dt/Math.max(.45,1-at(o.s).k*o.w);
  const dw=clamp((clamp(line,-HALF+.2,HALF-.2)-o.w)*1.7,-5.5,5.5);o.w+=dw*dt;o.h=Math.atan2(dw,Math.max(o.v,12));o.brk=o.v>goal+.6;o.st=o.h*3}
function hitPair(a,b){const ds=dS(a.s-b.s),dx=a.w-b.w,ox=1.8-Math.abs(dx),os=4.15-Math.abs(ds);if(ox<=0||os<=0)return;const mine=a===me||b===me;
  if(ox<os*.6){const m=Math.sign(dx)||1;a.w=clamp(a.w+m*ox/2,-HALF,HALF);b.w=clamp(b.w-m*ox/2,-HALF,HALF);if(mine&&time-lastHit>.5){lastHit=time;thud(3);spark(a===me?-m:m);me.hit=Math.max(me.hit,.12)}}
  else{const m=Math.sign(ds)||1,rel=(b.v-a.v)*m;a.s+=m*os/2;b.s-=m*os/2;if(rel>0){a.v+=m*rel*.62;b.v-=m*rel*.62;if(mine&&rel>2){thud(rel);spark(0);me.hit=Math.max(me.hit,.2)}}}}
