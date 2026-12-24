/* ── 2b. 寫實車輛物理 ──
   和遊玩模式的 drive() 用同一組車輛狀態（s、w 路面位置，h 車頭角，d 行進角），所以畫面、聲音、線上資料都能共用。
   前後輪各自計算滑移：油門、離合器、手煞車、重心前後移動都會改變後輪抓地，甩尾是算出來的，不是按鍵觸發的。
   單位：公尺、秒、弳、牛頓米。x、vy、yr、方向盤都以往右為正。 */
/* 每種車：m 重量、tq 最大扭力、red 紅線、rr 後輪驅動比例（1 後驅、0 前驅）、lk 前輪最大轉角、mu 輪胎抓地、fr 前軸配重、gr 終傳比 */
const SIMC={fr:{},drift:{tq:430,lk:.96,mu:1,red:7800},classic:{m:1080,tq:270,red:6800,mu:.93,fr:.54},muscle:{m:1580,tq:560,red:6400,gr:3.5,fr:.55,mu:1},roadster:{m:1010,tq:240,red:7600,gr:4.3},
 hatch:{m:1190,tq:330,rr:0,fr:.62,red:7400},rally:{m:1230,tq:440,rr:.6,red:7400,mu:1.06},super:{m:1420,tq:560,red:8400,fr:.43,mu:1.14,gr:3.7},wedge:{m:1560,tq:660,red:8200,fr:.43,mu:1.12,gr:3.6},hyper:{m:1480,tq:620,red:8400,fr:.42,mu:1.15,gr:3.7},
 speedster:{m:1380,tq:580,red:8200,fr:.43,mu:1.12,gr:3.7},gt:{m:1260,tq:560,red:8300,fr:.46,mu:1.2,gr:3.7},proto:{m:1020,tq:560,red:8800,fr:.46,mu:1.28,gr:3.7},grand:{m:1680,tq:660,red:7400,fr:.5,mu:1.08,gr:3.4},
 volt:{m:1950,tq:720,red:15000,rr:.55,mu:1.1,gr:4.4,ev:1},pickup:{m:1850,tq:620,red:6200,fr:.57,mu:.95,gr:3.9},truck:{m:3400,tq:1900,red:3000,fr:.6,mu:.9,gr:1.75,idle:600}};
const SIMD={m:1250,tq:380,red:7600,idle:900,rr:1,lk:.72,mu:1.02,fr:.52,gr:4.1,L:2.55,hc:.48,R:.32},simCar=k=>SIMK[k]??={...SIMD,...SIMC[k]},SIMK={},GRAT=[-3.4,0,3.4,2.15,1.52,1.16,.92,.76];
const RT=30/Math.PI,simRat=(K,g)=>K.ev?(g<0?-1.75:g?1.75:0)*K.gr:GRAT[g+1]*K.gr;
/* 扭力曲線：低轉弱、中高轉飽滿、過紅線斷油 */
const simTq=(K,w)=>{const r=w*RT/K.red;return K.ev?K.tq*Math.min(1,.42/Math.max(r,.05)):r>1?0:K.tq*(.55+.45*Math.sin(clamp(r*1.35+.12,0,1.45)))*(1-.35*clamp((r-.82)/.18,0,1))};
/* 輪胎：滑移量 s → 可用抓地比例；約 8 度時最大，再滑下去就慢慢變小 */
const simTyre=s=>s<.13?Math.sin(s/.13*1.5708):1-.2*clamp((s-.13)/.55,0,1);
function simInit(c,gear=1,v=c.v){const K=simCar(c===me?opt.car:c.kind||'fr');c.sim={vx:v,vy:0,yr:0,wf:v,wr:v,eng:K.idle/RT,clu:1,tc:0,ax:0,stall:0,shT:0,grind:0,lim:0,kick:0,st:0,Fr:0,Ff:0,sy:0,sr:0};c.gear=gear;c.dm=0;c.rec=0;c.d=c.h;const w=Math.abs(v*simRat(K,gear)/K.R);if(w>c.sim.eng)c.sim.eng=w;c.slip=0;return c.sim}
/* 換檔。手排要先踩離合器；手自排由電腦處理離合器並補油 */
function simShift(c,n,mode){const S=c.sim,K=simCar(opt.car),g=c.gear+n,top=K.ev?1:6;if(g<-1||g>top||S.shT>0)return 0;if(mode===2&&S.pd<.55&&!K.ev){S.grind=.45;return -1}
  if(g===-1&&S.vx>2)return 0;if(g>0&&n<0&&mode<2&&Math.abs(S.vx)*simRat(K,g)/K.R*RT>K.red*1.04)return -2;
  c.gear=g;S.shT=mode===2?.05:.16;S.from=n;c.pop=n>0?.1:0;return 1}
/* mode：0 自動、1 手自排、2 手排＋離合器；help：反打輔助 */
function simDrive(c,inp,dt,tune,help,mode=0){const S=c.sim||simInit(c,Math.max(1,c.gear)),K=simCar(c===me?opt.car:c.kind),r=at(c.s),g=9.81,m=K.m,pw=tune[0],PG=state!=='menu'?onPatch(c.s,c.w):1;c.pg=PG;
  const mu=K.mu*Math.pow(tune[1],.8)*(COURSES[CK].gravel?.62:Math.min(1,SURF+.02))*WETG*PG*(c.tw?1-.24*c.tw**1.6:1),b=K.L*K.fr,a=K.L-b,Iz=m*a*b*1.05,Jw=2.2*m/1250,Je=K.ev?.09:.14*Math.sqrt(m/1250)*(K.red<4000?6:1);
  /* 和別的車碰撞會改到車速，帶回輪胎計算 */if(S.v0>1&&Math.abs(c.v-S.v0)>.02){const q=clamp(c.v/S.v0,0,1.4);S.vx*=q;S.vy*=q;S.wf*=q;S.wr*=q}
  /* 踏板與方向盤有動作時間 */
  const cl=mode&&!K.ev?+inp.clu||0:0;S.pd=clamp((S.pd??0)+(cl>(S.pd??0)?14:-9)*dt,cl>(S.pd??0)?0:cl,cl>(S.pd??0)?cl:1);
  if(S.shT>0)S.shT-=dt;S.grind=Math.max(0,S.grind-dt);
  let gas=clamp(+inp.gas||0,0,1);/* 輔助也包含循跡：直線或小角度時收一點油，不會無故打滑；大打方向、拉手煞車、踢離合器時不介入 */S.tr=inp.hb||S.pd>.2||Math.abs(inp.x)>.6||Math.abs(c.beta||0)>.16?.5:Math.max(0,(S.tr||0)-dt);if(help&&!S.tr&&S.sr>.11)gas*=clamp(1-(S.sr-.11)*7,.12,1);if(S.stall>0){gas=0;S.stall-=dt;if(S.stall<=0){S.eng=K.idle/RT}}
  const sp=Math.hypot(S.vx,S.vy),be=sp>1.5&&S.vx>-1?Math.atan2(S.vy,Math.max(S.vx,.5)):0;
  /* 前輪放鬆時會自己轉向行進方向（主銷後傾），真車甩尾就是這樣讓方向盤自己反打 */
  const bf=sp>2?Math.atan2(S.vy+a*S.yr,Math.max(Math.abs(S.vx),2)):0,cast=help?.88:.55,rng=.125+K.lk*.8/(1+(sp/6.2)**2)+(Math.abs(be)>.12?.1:0);
  const want=clamp(bf*cast*clamp(sp/4,0,1)+(inp.x||0)*rng,-K.lk,K.lk);S.st+=clamp(want-S.st,-6.5*dt,6.5*dt);
  /* 自動變速：甩尾中不亂換檔，頂到紅線才升 */
  if(!mode&&!K.ev&&c.gear>0&&S.shT<=0){const rp=S.eng*RT/K.red,vv=Math.abs(S.vx)*simRat(K,c.gear)/K.R*RT/K.red,sl=Math.abs(be)>.2;S.up=rp>.95&&vv>(sl?.8:.88)?(S.up||0)+dt:0;S.lm=rp>.95&&sl&&c.gear===1&&sp>6?(S.lm||0)+dt:0;if((S.up>.08||S.lm>.35)&&c.gear<6)simShift(c,1,0),S.up=S.lm=0;else if(c.gear>1&&!sl&&(c.gear>2||S.vx<5)&&Math.abs(S.vx)*simRat(K,c.gear-1)/K.R*RT/K.red<(gas>.7?.66:.42))simShift(c,-1,0)}
  if(!mode&&c.gear<1)c.gear=1;
  const G=simRat(K,c.gear),N=6,h=dt/N,down=2.2*(sp/60)**2*(['gt','proto','super','hyper','wedge'].includes(opt.car)?1.6:.6);
  const wet=.985;let Fx=0,Fy=0;
  for(let i=0;i<N;i++){
    /* 重心前後移動：加速壓後輪、煞車壓前輪 */
    S.ax+=((Fx/m)-S.ax)*Math.min(1,h*9);const lt=clamp(S.ax*K.hc/K.L/g,-.24,.24),Nf=m*(g+down)*clamp(b/K.L-lt,.12,.88),Nr=m*(g+down)*clamp(a/K.L+lt,.12,.88);
    const cs=Math.cos(S.st),sn=Math.sin(S.st),vfy=S.vy+a*S.yr,ux=S.vx*cs+vfy*sn,uy=-S.vx*sn+vfy*cs,vry=S.vy-b*S.yr;
    /* 前輪、後輪接地點的滑動速度 → 合力方向，縱向與橫向共用同一份抓地 */
    const ty=(w,x,y,N)=>{const sx=w-x,q=Math.max(Math.abs(x),Math.abs(w),2.2),s=Math.hypot(sx,y)/q,F=mu*N*simTyre(s),l=Math.max(Math.hypot(sx,y),1e-4);return[F*sx/l,-F*y/l,s]};
    const f=ty(S.wf,ux,uy,Nf*.95),q=ty(S.wr,S.vx,vry,Nr);S.sr=q[2];S.sf=f[2];
    /* 引擎、離合器、變速箱 */
    const eng=S.eng,rpm=eng*RT,idl=rpm<K.idle*1.15&&S.stall<=0?clamp((K.idle*1.15-rpm)/300,0,1)*K.tq*.35:0,cut=rpm>K.red?(S.lim=.07):0;S.lim=Math.max(0,S.lim-h);
    const Te=(gas*(S.lim>0||S.shT>0&&mode<2&&S.from>0?0:1)*simTq(K,eng)*pw+idl-(1-gas)*K.tq*.13*clamp(rpm/K.red,0,1)-4)*(S.stall>0?0:1);
    let en=1-S.pd;if(S.shT>0)en=0;const win=((K.rr*S.wr+(1-K.rr)*S.wf)/K.R)*G;
    if(mode<2&&!K.ev)en*=clamp((rpm-K.idle*.95)/(K.idle*1.3),.0,1);/* 自動離合器：起步半聯動，不會熄火 */
    let Tc=0;const Tl=(K.rr*q[0]+(1-K.rr)*f[0])*K.R;if(G&&en>.01){const cap=K.tq*2.3*en*en,D=1/Je+G*G*(K.rr*K.rr+(1-K.rr)*(1-K.rr))/Jw;Tc=clamp(((eng-win)/h*.55+Te/Je+G*Tl/Jw)/D,-cap,cap)}
    if(mode<2&&S.shT>0&&S.from<0&&G){S.eng+=clamp(win-eng,-900*h,900*h)}/* 降檔自動補油 */else S.eng+=(Te-Tc)/Je*h;
    if(S.eng<0)S.eng=0;if(mode===2&&!K.ev&&S.stall<=0&&S.eng*RT<K.idle*.42){S.stall=1.1;S.stn=(S.stn||0)+1;S.eng=0}
    const Td=Tc*G,bk=inp.brk?clamp(+inp.brk,0,1):0,hold=(w,T,Bt,v)=>{let nw=w+T*K.R/Jw*h;if(Bt){const d=Bt*K.R/Jw*h;nw=Math.abs(nw)<=d?0:nw-Math.sign(nw)*d}return nw};
    /* 煞車：前後約 64：36，附防鎖死；手煞車只鎖後輪 */
    const af=f[2]>.16&&S.wf<ux?.25:1,ar=q[2]>.2&&S.wr<S.vx&&!inp.hb?.25:1,B=m*g*mu*1.18*K.R*bk;
    S.wf=hold(S.wf,Td*(1-K.rr)-f[0]*K.R,B*.64*af,ux);S.wr=hold(S.wr,Td*K.rr-q[0]*K.R,B*.36*ar+(inp.hb?m*3.4:0),S.vx);
    Fx=f[0]*cs-f[1]*sn+q[0]-.42*S.vx*Math.abs(S.vx)*(m/1250)-m*.12*Math.sign(S.vx)*Math.min(1,Math.abs(S.vx))+m*g*r.g*Math.cos(c.h);Fy=f[0]*sn+f[1]*cs+q[1]-m*g*r.g*Math.sin(c.h)-.6*S.vy*Math.abs(S.vy);
    let Mz=a*(f[0]*sn+f[1]*cs)-b*q[1]-S.yr*Iz*.12;
    /* 輔助：角度太大、快要打滑掉頭時，幫忙壓住一點 */
    if(help&&sp>5){const o=Math.abs(be)-.72;if(o>0&&Math.sign(be)===-Math.sign(S.yr))Mz-=S.yr*Iz*clamp(o*9,0,3.4)}
    const ax=Fx/m+S.vy*S.yr,ay=Fy/m-S.vx*S.yr;S.vx+=ax*h;S.vy+=ay*h;S.yr+=Mz/Iz*h;
    const H=c.h,vs=S.vx*Math.cos(H)-S.vy*Math.sin(H),vw=S.vx*Math.sin(H)+S.vy*Math.cos(H),ds=vs*h/Math.max(.45,1-r.k*c.w);c.s+=ds;c.w+=vw*h;c.h+=S.yr*h-r.k*ds}
  if(!inp.gas&&!G&&sp<.25||sp<.12&&!gas){S.vx*=.9;S.vy*=.8;S.yr*=.8}
  /* 護欄 */const hw=HW(c.s);if(Math.abs(c.w)>hw){const M=Math.sign(c.w),H=c.h,vs=S.vx*Math.cos(H)-S.vy*Math.sin(H);let vw=S.vx*Math.sin(H)+S.vy*Math.cos(H);c.w=M*hw;if(vw*M>0){if(vw*M>1.6&&!(c.hit>0)){c.hit=.45;thud(Math.min(9,vw*M));spark(c.w>0?1:-1)}vw*=-.22;const v2=vs*(1-.025);S.vx=v2*Math.cos(H)+vw*Math.sin(H);S.vy=-v2*Math.sin(H)+vw*Math.cos(H);S.yr*=.72;S.yr-=M*.05*Math.sign(Math.cos(H))}}
  if(c.h>Math.PI)c.h-=2*Math.PI,c.wrap=(c.wrap||0)-1;if(c.h<-Math.PI)c.h+=2*Math.PI,c.wrap=(c.wrap||0)+1;
  const v=Math.hypot(S.vx,S.vy),bb=v>1.2?Math.atan2(S.vy,S.vx):0;
  /* 回寫共用狀態 */c.v=S.v0=v;c.d=c.h+bb;c.slip=clamp(-bb,-1.35,1.35);c.beta=-bb;c.st=(S.st+clamp(c.slip,-.5,.5)*.7)/.32;c.rpm=clamp((S.eng*RT-K.idle)/(K.red-K.idle),.02,1.08);c.on=false;c.draft=0;c.shift=S.shT>0?.05:0;c.pop=Math.max(0,c.pop-dt);c.hit=Math.max(0,c.hit-dt);c.brk=inp.brk||inp.hb;c.hb=!!inp.hb;c.max=Math.max(c.max,v);c.spin=Math.max(0,Math.abs(S.wr)-Math.abs(S.vx));c.lockR=inp.hb&&v>2?1:0;
  if(Math.abs(c.slip)>.16&&v>5)c.dist+=v*dt}

/* 掉頭或頭朝護欄停住：過一下自動轉正，不必倒車 */
let upT=0;function simUpright(c,i,dt){const bad=c.v<1.6&&(Math.abs(c.h)>1.9||Math.abs(c.h)>.8&&i.gas>.4&&Math.abs(c.w)>HW(c.s)-1.6);upT=bad?upT+dt:0;if(upT<1.1)return;upT=0;flash();c.h=c.d=0;c.w=clamp(c.w,-HW(c.s)+2,HW(c.s)-2);c.v=3;simInit(c,1,3);prev=null;say('已幫您轉正',1)}
