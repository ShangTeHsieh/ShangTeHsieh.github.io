/* ── 3. 聲音：全部即時合成。匯流排：車聲 out、音樂 musG、環境 amb → 總限幅器 ── */
let cabLP,cabLS;let grit,rainB,passB,passP;let ac,out,musG,amb,master,step=0,nextT=0,nBuf,voices=[],tyre,tyreB,wind,jet,ambT=0,sndT=0;
const near={d:99,v:0},CAR_LV=[0,.4,.75,1.1];
const applyVol=()=>{if(!ac)return;const t=ac.currentTime,w=state==='watch';setP(out.gain,opt.sfx/100*1.15*(w?CAR_LV[opt.w.car]:.5),.08);setP(musG.gain,opt.mus/100*1.15,.08);setP(amb.gain,w&&opt.w.car?opt.sfx/100*.5:0,.3)};
const setP=(p,v,tc)=>{if(!Number.isFinite(v)||p._v!==undefined&&Math.abs(v-p._v)<=Math.abs(v)*.003+1e-5)return;p._v=v;p.setTargetAtTime(v,ac.currentTime,tc)};
const SETP=(p,v,t,tc)=>setP(p,v,tc);
const filt=(type,f,q=1)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b},gain=(v=0)=>{const g=ac.createGain();g.gain.value=v;return g};
const chain=(...n)=>{n.reduce((a,b)=>(a.connect(b),b));return n.at(-1)};
function noiseSrc(){const n=ac.createBufferSource();n.buffer=nBuf;n.loop=true;n.start(0,Math.random()*2);return n}
/* ── 引擎聲：照真實的點火順序合成 ──
   每種引擎依汽缸數、點火間隔、左右排氣歧管的差異，算出一段循環錄音（低、中、高轉各一段），再依轉速交叉淡化、變速播放。
   n 汽缸數；bank 各缸音量（八缸十字曲軸左右不等，才有「噗嚕」感）；form 排氣管共鳴 [頻率, 衰減秒, 量]；rough 每缸力道的隨機起伏；
   lo/hi 怠速與紅線範圍；b 亮度；tb 渦輪哨音；wh 直齒變速箱的尖鳴；pop 收油爆音機率 */
const ENG={
  fr:{n:6,bank:[1,.92,.97,.94,.98,.9],form:[[135,.028,1],[310,.016,.8],[690,.009,.5],[1500,.004,.28]],rough:.1,lo:900,hi:6900,b:1.02,tb:0,wh:.03,pop:.8},
  hatch:{n:4,bank:[1,.86,.94,.88],form:[[118,.03,1],[260,.02,.85],[560,.01,.5],[1250,.005,.22]],rough:.14,lo:950,hi:6100,b:.92,tb:.5,wh:0,pop:1.6},
  roadster:{n:4,bank:[1,.9,.96,.9],form:[[165,.022,1],[380,.014,.9],[880,.008,.55],[1900,.004,.3]],rough:.12,lo:900,hi:6900,b:1.08,tb:0,wh:0,pop:.7},
  muscle:{n:8,bank:[1,.45,.95,.9,.4,.98,.42,.5],form:[[78,.05,1.2],[155,.035,1],[330,.018,.6],[720,.009,.25]],rough:.2,lo:700,hi:5400,b:.78,tb:0,wh:0,pop:1},
  super:{n:10,bank:[1,.93,.98,.92,.99,.94,.97,.93,1,.95],form:[[190,.02,.9],[470,.012,1],[1100,.007,.8],[2400,.004,.42]],rough:.07,lo:1000,hi:7700,b:1.35,tb:0,wh:.02,pop:.9},
  gt:{n:8,bank:[1,.72,1,.72,1,.72,1,.72],form:[[110,.034,1.1],[245,.022,1],[620,.011,.75],[1450,.005,.4]],rough:.13,lo:900,hi:7000,b:1.15,tb:0,wh:.17,pop:1.8},
  rally:{n:5,bank:[1,.8,.95,.84,.9],form:[[125,.03,1],[285,.019,.95],[640,.01,.6],[1380,.005,.32]],rough:.15,lo:950,hi:6500,b:1.05,tb:.6,wh:.12,pop:2.6}};
ENG.volt={n:12,bank:Array(12).fill(1),form:[[620,.012,.5],[1450,.006,.9],[3100,.003,.8]],rough:.01,lo:2600,hi:11500,b:1.7,tb:0,wh:.34,pop:0,ev:1};
ENG.wedge={...ENG.super,n:12,bank:[1,.95,.98,.93,1,.96,.97,.94,.99,.95,.98,.96],form:[[170,.022,1],[430,.013,1],[1020,.0075,.85],[2300,.004,.5]],lo:1000,hi:8000,b:1.42,pop:1.7};
ENG.proto={...ENG.gt,n:8,form:[[140,.028,1],[330,.018,1],[840,.009,.8],[1900,.0045,.45]],lo:1100,hi:7600,b:1.28,tb:.3,wh:.2,pop:1.2};
ENG.grand={...ENG.super,n:12,bank:Array(12).fill(1).map((v,i)=>1-i%3*.03),form:[[130,.03,1.1],[300,.018,.9],[720,.009,.5],[1600,.004,.25]],rough:.05,lo:750,hi:6600,b:1.05,pop:.6};
ENG.drift={...ENG.fr,bank:[1,.9,.95,.88,.97,.92],form:[[120,.032,1.1],[280,.019,1],[640,.01,.65],[1500,.005,.35]],rough:.14,b:1.06,tb:.75,wh:.05,pop:2.4};
ENG.speedster={...ENG.super,n:8,bank:[1,.8,.98,.84,.97,.82,1,.86],lo:900,hi:7600,b:1.3,pop:1.3};
ENG.classic={...ENG.fr,bank:[1,.84,.95,.88,.98,.82],form:[[108,.036,1.1],[235,.022,1],[560,.011,.6],[1300,.005,.25]],rough:.17,lo:800,hi:6400,b:.95,wh:.02,pop:1.4};
ENG.pickup={...ENG.muscle,form:[[70,.055,1.2],[150,.036,1.05],[360,.018,.7],[820,.008,.3]],lo:750,hi:6000,b:.9,pop:1.5};
ENG.truck={...ENG.muscle,n:6,bank:[1,.88,.96,.9,.98,.86],form:[[52,.075,1.35],[110,.045,1.1],[240,.022,.7],[620,.009,.25]],rough:.16,lo:520,hi:2500,b:.62,tb:1.1,wh:.06,pop:.4};
ENG.hyper={...ENG.super,bank:[1,.86,.97,.9,1,.88,.95,.92,.99,.87],form:[[150,.026,1.05],[390,.015,1],[930,.008,.85],[2100,.0045,.45]],lo:950,hi:7900,b:1.4,pop:1.5};
/* 做法（v45 重做）：
   1. 每次點火產生一個排氣脈衝：起得快、退得慢，後面跟著氣流聲；每一次的力道和時間都略有不同，聽起來才不像機器在重播
   2. 左右兩側歧管各自通過一根「排氣管」：聲波到尾端反射回來，越高頻衰減越多，低沉渾厚的感覺從這裡來
   3. 車身和消音器的共鳴放在播放端（makeVoice 的固定濾波器）：轉速變高時共鳴不跟著變調 */
/* sc 尖嘯度：V10、V12 點火平均，高轉是高亢的單音；十字曲軸 V8 與六缸保留低沉的半階聲 */
for(const[k,v]of Object.entries({super:1,wedge:1,hyper:.95,speedster:.75,proto:.7,gt:.55,grand:.7,fr:.6,drift:.5,roadster:.45,rally:.3,classic:.2}))ENG[k]={...ENG[k],sc:v};
/* ro 氣流聲的量：大排量粗、電動沒有 */for(const[k,v]of Object.entries({muscle:.95,pickup:.95,truck:.85,classic:.9,rally:1.2,gt:1.2,drift:1.15,hatch:1.1,super:1,wedge:.95,hyper:1.05,grand:.75}))ENG[k]={...ENG[k],ro:v};
const ROAR=[1,2,4],ANC=[.1,.27,.47,.68,.92],BUFS=new Map(),rpmOf=(K,r)=>K.lo+r*K.hi;
function engBuf(kind,a){const id=kind+a;if(BUFS.has(id))return BUFS.get(id);const K=ENG[kind],sr=ac.sampleRate,Tc=120/rpmOf(K,ANC[a]),cyc=Math.max(16,Math.round(1.7/Tc)),N=Math.round(cyc*Tc*sr),X=[new Float32Array(N),new Float32Array(N)],ro=ROAR.includes(a)&&!K.ev?new Float32Array(N):null;let q=kind.length*977+a*131+7;const R=()=>(q=q*16807%2147483647)/2147483647,G=()=>(R()+R()+R())/1.5-1;
  const iv=Tc*sr/K.n,ev=K.ev,rise=Math.max(sr*.00025,iv*.04),fall=Math.max(sr*.00042,Math.min(sr*.0036,iv*.24)),L=Math.min(N,Math.round(fall*6+rise));let drift=0;
  for(let c=0;c<cyc;c++)for(let n=0;n<K.n;n++){drift=drift*.93+G()*.07;/* 兩側歧管長短不一：一邊晚一點、弱一點，低沉的「咕嚕」就是這樣來的 */const B=n&1,sc=K.sc||0,sk=ev?0:(K.n>5?.16:.1)*(1-.75*sc),t=((c+n/K.n)*Tc*sr+(G()*.045+drift*.09+B*sk)*iv*(ev?.1:1)+N)%N|0,g=K.bank[n]*(B&&!ev?mix(K.n>5?.62:.78,.93,sc):1)*(1+(.05+K.rough*1.5)*G()+drift*.55),x=X[B],nz=(.16+.22*K.rough)*(ev?.1:1);let lp=0;
    /* 氣流聲：每次爆發噴出一股亂流，跟著點火一陣一陣，不是持續的沙沙聲 */if(ro){const D=iv*.5,M=Math.min(N,Math.round(D*4)),k=g*(.75+.5*R());for(let i=0,p=t;i<M;i++){ro[p]+=k*(R()*2-1)*(i<rise*2?i/(rise*2):Math.exp(-(i-rise*2)/D));if(++p===N)p=0}}
    for(let i=0,p=t;i<L;i++){const u=i<rise?.5-.5*Math.cos(Math.PI*i/rise):Math.exp(-(i-rise)/fall);lp+=(R()*2-1-lp)*.34;x[p]+=g*u*(1+lp*nz*5);if(++p===N)p=0}}
  const d=new Float32Array(N),f0=K.form[0][0];
  /* 排氣管：四分之一波長共鳴；跑兩圈，第二圈的結果首尾剛好接得起來 */
  X.forEach((x,b)=>{let m=0;for(const v of x)m+=v;m/=N;const D=Math.round(sr/(4*f0*(b?1.17:1))),D2=Math.round(D*.43),y=new Float32Array(D),z=new Float32Array(D2);let l=0,l2=0,h=0,hp=0,i1=0,i2=0;const br=.3+.16*Math.min(1.5,K.b)+.14*(K.sc||0);
    for(let pass=0;pass<2;pass++)for(let i=0;i<N;i++){const v=x[i]-m;l+=(y[i1]-l)*br;const o=v-l*.62;y[i1]=o;if(++i1===D)i1=0;l2+=(z[i2]-l2)*br;const o2=o*.7-l2*.45;z[i2]=o2;if(++i2===D2)i2=0;const w=o*.55+o2*.6+v*.45;hp+=(w-hp)*.004;if(pass)d[i]+=w-hp}});
  let e=0;for(const v of d)e+=v*v;e=.3/Math.sqrt(e/N);for(let i=0;i<N;i++)d[i]=Math.tanh(d[i]*e*1.7)*.8;
  if(ro){/* 去掉低頻和最尖的部分，只留 0.6～6 kHz 的吼聲 */let h=0,l=0,e2=0;const z=new Float32Array(N),kh=1-Math.exp(-2*Math.PI*620/sr),kl=1-Math.exp(-2*Math.PI*5200/sr);for(let p=0;p<2;p++)for(let i=0;i<N;i++){h+=(ro[i]-h)*kh;l+=(ro[i]-h-l)*kl;if(p){z[i]=l;e2+=l*l}}e2=.2/Math.sqrt(e2/N);for(let i=0;i<N;i++)z[i]=Math.tanh(z[i]*e2);const b2=ac.createBuffer(1,N,sr);b2.copyToChannel(z,0);BUFS.set(id+'r',b2)}
  const b=ac.createBuffer(1,N,sr);b.copyToChannel(d,0);BUFS.set(id,b);return b}
/* 記憶體：只留這場用得到的引擎，其他車種的錄音丟掉（每種約 3 MB） */
function engTrim(){const use=new Set([opt.car,...foes.map((o,i)=>CARS[i+1]?.kind),...voices.map(v=>v.kind)]);for(const k of[...BUFS.keys()])if(!use.has(k.replace(/\dr?$/,'')))BUFS.delete(k)}
/* 起跑前先把場上每種引擎算好，比賽中換車才不會頓一下；一次算一段，中間讓出時間 */
const engReady=k=>ANC.every((_,a)=>BUFS.has(k+a)),engHot=(k,mine)=>{if(mine||engReady(k)||!engReady(opt.car))return k;if(!ENGQ.some(q=>q[0]===k)){ANC.forEach((_,a)=>BUFS.has(k+a)||ENGQ.push([k,a]));clearTimeout(engT);engT=setTimeout(engGo,60)}return opt.car};
let ENGQ=[],engT=0;function engGo(){const q=ENGQ.shift();if(!q||!ac)return;engBuf(...q);engT=setTimeout(engGo,30)}function engWarm(){if(!ac)return;engTrim();ENGQ=[];for(const k of new Set([opt.car,...foes.map((o,i)=>CARS[i+1]?.kind)]))if(ENG[k])ANC.forEach((_,a)=>{if(!BUFS.has(k+a))ENGQ.push([k,a])});clearTimeout(engT);engGo()}
function setEngine(v,kind){if(v.kind===kind)return;v.kind=kind;const t=ac.currentTime;for(const s of v.src){s.g.gain.cancelScheduledValues(t);s.g.gain.setTargetAtTime(0,t,.015);try{s.n.stop(t+.12)}catch{}}
  /* 車身與消音器的共鳴：頻率固定，依引擎調 */{const K=ENG[kind],F=K.form;[[F[0][0]*.95,.9,5.5],[F[1][0],1,4],[Math.min(1700,F[2][0]*1.15),.8,2.2]].forEach(([f,q,g],i)=>{const b=v.body[i];b.frequency.value=f;b.Q.value=q;b.gain.value=K.ev?1:g})/* 高亢的車多保留高頻，並在 1.3 kHz 附近加一道嘹亮感 */;v.top.gain.value=-5+6*(K.sc||0);if(K.sc>.5){v.body[2].frequency.value=1350;v.body[2].Q.value=.7;v.body[2].gain.value=2+5.5*K.sc}}v.src=ANC.map((_,a)=>{const n=ac.createBufferSource(),g=gain(0);n.buffer=engBuf(kind,a);n.loop=true;chain(n,g,v.pre);n.start(0,Math.random()*n.buffer.duration);return{n,g}});for(const s of v.rs||[]){s.g.gain.setTargetAtTime(0,t,.015);try{s.n.stop(t+.12)}catch{}}
  v.rs=ENG[kind].ev?[]:ROAR.map(a=>{const n=ac.createBufferSource(),g=gain(0);n.buffer=BUFS.get(kind+a+'r');n.loop=true;chain(n,g,v.rg);n.start(0,Math.random()*n.buffer.duration);return{n,g,a:ANC[a]}})}
/* 殘響：隧道和街道的回聲 */
let echo=null;function makeEcho(){const n=ac.sampleRate*1.3|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){lp+=((Math.random()*2-1)-lp)*.35;d[i]=lp*Math.exp(-i/(ac.sampleRate*.28))*(i<900?i/900:1)}}const cv=ac.createConvolver();cv.buffer=b;const snd=gain(0);chain(snd,cv,gain(1.5),master);out.connect(snd);echo=snd}
function makeVoice(i){const pre=gain(1),sh=ac.createWaveShaper(),c=new Float32Array(1025);for(let k=0;k<1025;k++){const x=k/512-1;c[k]=(Math.tanh(x*1.7+.14)-Math.tanh(.14))*.85}sh.curve=c;
  const lp=filt('lowpass',900,.7),body=[0,1,2].map(()=>filt('peaking',200,1)),top=filt('highshelf',3600),hp=filt('highpass',34),g=gain(),pan=ac.createStereoPanner(),air=filt('bandpass',1500,.8),ag=gain(),wo=ac.createOscillator(),wg=gain(),to=ac.createOscillator(),tg=gain();top.gain.value=-7;
  wo.type='sine';to.type='sine';chain(pre,sh,lp,...body,top,hp,g);chain(noiseSrc(),air,ag,g);chain(wo,wg,g);chain(to,tg,g);const rg=gain(),rf=filt('peaking',1900,.7,1);rf.gain.value=4;chain(rg,rf,g);chain(g,pan,out);wo.start();to.start();
  return{src:[],rs:[],rg,rf,kind:'',pre,lp,body,top,g,pan,air,ag,wo,wg,to,tg,sp:0,car:null,dist:20,dop:1,gas:0,rpm:.3}}
function audioOn(){ if(ac){ac.resume();return} const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  ac=new C({latencyHint:'balanced'});nBuf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=nBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  master=ac.createDynamicsCompressor();master.threshold.value=-9;master.knee.value=8;master.ratio.value=10;master.attack.value=.004;master.release.value=.18;master.connect(ac.destination);probe=ac.createAnalyser();probe.fftSize=2048;pBuf=new Float32Array(2048);master.connect(probe);
  out=gain();musG=gain();amb=gain();for(const b of[musG,amb])b.connect(master);
  /* 車內視角：引擎聲被車體悶住、低頻共鳴變重 */cabLP=filt('lowpass',20000,.6);cabLS=filt('peaking',130,.9);cabLS.gain.value=0;chain(out,cabLP,cabLS,master);/* 左右各一道極短的反射，聲音不會擠在正中間 */for(const[d,p]of[[.011,-.85],[.0163,.85]]){const D=ac.createDelay(.05),P=ac.createStereoPanner();D.delayTime.value=d;P.pan.value=p;chain(cabLS,D,filt('highpass',260),gain(.24),P,master)}musHP=filt('highpass',18);musF=filt('lowpass',18000,.9);chain(musHP,musF,musG);
  voices=(opt.gfx>1?[0,1,2]:[0,1]).map(makeVoice);
  /* 胎聲：低沉摩擦＋兩道帶抖動的尖嘯 */
  const body=gain(),sq=gain(),tp=ac.createStereoPanner();tp.connect(out);chain(noiseSrc(),filt('bandpass',520,.9),body,tp);const b1=filt('bandpass',980,16),b2=filt('bandpass',1430,20),n=noiseSrc(),o=ac.createOscillator(),og=gain(.1);o.type='sawtooth';o.frequency.value=880;o.start();chain(n,b1,sq);chain(n,b2,sq);chain(o,og,filt('bandpass',1150,3),sq);sq.connect(tp);b1.frequency.automationRate=b2.frequency.automationRate='k-rate';const jit=gain(70);chain(noiseSrc(),filt('lowpass',22),jit);const jb=gain(9);jit.connect(jb);for(const x of[b1.frequency,b2.frequency,o.frequency])jb.connect(x);
  tyre={body,sq,b1,b2,o,pan:tp,v:0};
  const bed=(f,q)=>{const g=gain();chain(noiseSrc(),filt('bandpass',f,q),g,out);return g};wind=bed(420,.6);jet=bed(2100,.6);tyreB=bed(190,.8);grit=bed(1300,.5);rainB=bed(5200,.4);passB=gain();passP=ac.createStereoPanner();chain(noiseSrc(),filt('bandpass',620,.5),passB,passP,out);BUFS.clear();makeEcho();applyVol() }
function tone(f,t,len,type='square',g=.3,to=out,f2){const o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+len);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(v).connect(to);o.start(t);o.stop(t+len)}
function burst(f,t,len,g,to=out,q=1,f2){const n=ac.createBufferSource(),b=filt('bandpass',f,q),v=gain();n.buffer=nBuf;if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+len);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+len);chain(n,b,v,to);n.start(t,Math.random()*2);n.stop(t+len)}
const beep=(f,l=.15)=>{if(ac&&opt.sfx)tone(f,ac.currentTime,l,'square',.22)};
const thud=p=>{if(ac&&opt.sfx&&(state==='race'||state==='watch')){const g=clamp(p/10,.2,.8);tone(140,ac.currentTime,.2,'triangle',g,out,38);burst(1700,ac.currentTime,.13,g*.6)}};

/* ── 音樂 ── */
const hz=n=>440*2**((n-69)/12);
/* 動感：四段式編曲（主歌、主歌、副歌、間奏），每輪旋律動機重新挑選 */
const CB=[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]],CC2=[[41,57,60,65],[43,55,59,62],[45,57,60,64],[45,57,60,64]];
const MOT=[[0,0,2,0,3,0,2,1],[3,0,3,2,0,2,1,0],[1,2,3,0,4,0,3,2],[4,0,3,0,2,3,0,1],[0,1,2,3,4,0,3,0]];let mot=[0,1];
function lead(n,t,len,g){const o1=ac.createOscillator(),o2=ac.createOscillator(),v=gain(),l=filt('lowpass',3200,1);o1.type=o2.type='sawtooth';o1.frequency.value=hz(n);o2.frequency.value=hz(n);o2.detune.value=12;v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(g,t+.012);v.gain.exponentialRampToValueAtTime(.001,t+len);o1.connect(l);o2.connect(l);chain(l,v,musG);for(const o of[o1,o2]){o.start(t);o.stop(t+len)}}
function beatStep(t){const d=60/156/4,bar=step>>4,n=step%16,sec=(bar>>3)%4,c=(sec===2?CC2:CB)[bar%4],fill=bar%8===7&&n>11;
    if(sec!==3||bar%8>3){if(n%4===0)tone(150,t,.17,'sine',.85,musG,42);if(n===4||n===12||fill)burst(1900,t,.12,.5,musG,.8)}
    if(n%2===0)burst(n%4===2?8200:9800,t,n%4===2?.07:.025,n%4===2?.3:.12,musG,1.2);
    tone(hz(c[0]-12+(n%4===2?12:n%4===3?7:0)),t,d*1.25,'sawtooth',n%4===0?.16:.26,musG);
    if(n%8===0||n%8===3||n%8===6)for(const x of c.slice(1))lead(x+(sec===2?12:0),t,d*(sec===3?5:2.2),.06);
    const m=MOT[mot[bar>>1&1]][(n>>1)+(0)];if(n%2===0&&m&&sec!==0)lead(c[1+(m-1)%3]+(m>3?24:12),t,d*(m>2?3.2:1.8),sec===2?.17:.12);
    if(sec===0&&n%2===0)tone(hz(c[1+(n>>1)%3]+12),t,d*1.6,'square',.07,musG)}
/* 輕鬆：慢速和弦、柔和鼓點，旋律由五聲音階隨機生成 */
const CC=[[41,57,60,64,67],[40,55,59,62,67],[38,53,57,60,64],[43,53,57,59,64]],PEN=[72,74,76,79,81,84];
function soft(f,t,len,type,g,cut=1400){const o=ac.createOscillator(),v=gain(),l=filt('lowpass',cut);o.type=type;o.frequency.value=f;v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+Math.min(.09,len*.2));v.gain.exponentialRampToValueAtTime(.001,t+len);chain(o,l,v,musG);o.start(t);o.stop(t+len+.02)}
function chillStep(t0){const d=60/76/4,n=step%16,c=CC[(step>>4)%4],t=t0+(n%2?d*.18:0);
    if(n===0){soft(hz(c[0]),t,d*9,'triangle',.5,420);c.slice(1).forEach((x,i)=>soft(hz(x),t+i*.02,d*15,'triangle',.17,1100))}if(n===10)soft(hz(c[0]),t,d*5,'triangle',.4,420);
    if(n===0||n===7||n===10)tone(95,t,.2,'sine',.5,musG,40);if(n===4||n===12)burst(1500,t,.1,.22,musG,.7);if(n%4===2)burst(8000,t,.035,.08,musG);
    if(n%2===0&&Math.random()<.36)soft(hz(PEN[Math.random()*6|0]),t,d*5,'sine',.17,2400)}
/* 音樂先在背景合成成一段 50 秒的錄音再播放，播放時幾乎不耗效能；每段旋律重新編寫，首尾無縫接上 */
const SONG={beat:{n:512,d:60/156/4,f:beatStep},chill:{n:256,d:60/76/4,f:chillStep}};
const DJ={kind:'',busy:false,end:0,src:[],last:{},id:0};
/* 五首比賽歌曲已事先合成並母帶處理好，放在 music/；讀不到檔案才在本機即時合成 */
const TAKE={};async function cook(kind){if(SONG[kind].st&&!window.cookR)try{const v='ab'[(TAKE[kind]=(TAKE[kind]??(Math.random()*2|0))+1)%2],u='music/'+kind+'_'+v+'.mp3',r=await fetch(window.MUSJSON?u+'.json':u);if(!r.ok)throw 0;const b=window.MUSJSON?Uint8Array.from(atob((await r.json()).b64),c=>c.charCodeAt(0)).buffer:await r.arrayBuffer();return await new Promise((k,j)=>{const p=ac.decodeAudioData(b,k,j);p?.then?.(k,j)})}catch(e){console.warn('音樂檔讀取失敗，改用即時合成')}return cookLive(kind)}
async function cookLive(kind){const K=SONG[kind],OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,R=window.cookR||32000,oc=new OC(K.st?2:1,Math.ceil((K.n*K.d+2)*R),R),bus=oc.createGain();bus.connect(oc.destination);if(K.st)MB=MZ.bus(oc,K.d,K.g);mR=Array.from({length:7},()=>Math.random()*4|0);const mb=MB;mot=[Math.random()*5|0,Math.random()*5|0];
  for(let k=0;k<K.n;k+=32){const live=[ac,musG,out,step];MB=mb;ac=oc;musG=out=bus;try{for(let i=k;i<k+32&&i<K.n;i++){step=i;K.f(i*K.d)}}finally{[ac,musG,out,step]=live}await new Promise(r=>setTimeout(r,8))}
  return oc.startRendering()}
function queue(kind,buf){const K=SONG[kind],t=Math.max(ac.currentTime+.06,DJ.end),n=ac.createBufferSource(),g=gain(1);n.buffer=buf;chain(n,g,musHP);n.start(t);DJ.end=t+K.n*K.d;const x={n,g};DJ.src.push(x);n.onended=()=>{g.disconnect();DJ.src=DJ.src.filter(y=>y!==x)}}
function stopSong(){if(!ac)return;const t=ac.currentTime;DJ.id++;DJ.kind='';DJ.end=0;DJ.busy=false;for(const{n,g}of DJ.src){g.gain.setTargetAtTime(0,t,.12);try{n.stop(t+.7)}catch{}}}
function music(){if(!ac)return;const w=state==='watch',k=!opt.mus?'':w?(opt.w.mus==='off'?'':opt.w.mus):state==='race'||state==='pause'&&DJ.kind?raceSong():'';
  /* 倒數時先把歌做好，起跑瞬間就能放 */if(state==='count'&&opt.mus&&!DJ.busy){const q=raceSong();if(!DJ.last[q]){DJ.busy=true;const id=DJ.id;cook(q).then(b=>{DJ.last[q]=b;if(id===DJ.id)DJ.busy=false},()=>{DJ.busy=false})}}
  if(k!==DJ.kind){stopSong();DJ.kind=k}if(!k||DJ.busy)return;if(DJ.end-ac.currentTime>14)return;
  const id=DJ.id,old=DJ.last[k];DJ.busy=true;if(old&&DJ.end<ac.currentTime+.2)queue(k,old);
  cook(k).then(b=>{DJ.last[k]=b;if(id!==DJ.id)return;DJ.busy=false;if(!(old&&DJ.end-ac.currentTime>14))queue(k,b)},()=>{if(id===DJ.id)DJ.busy=false})}
/* 每秒巡檢：分頁在背景時音樂照播；音訊被系統暫停就叫醒，訊號壞掉就整組重建 */
let probe,pBuf,quiet=0;
setInterval(()=>{if(document.hidden||!ac||state!=='watch'&&state!=='race')return;if(ac.state!=='running'&&ac.state!=='closed')ac.resume?.().catch(()=>{});music();
  probe.getFloatTimeDomainData(pBuf);let bad=false,p=0;for(const x of pBuf){if(!Number.isFinite(x)){bad=true;break}p=Math.max(p,Math.abs(x))}
  quiet=ac.state==='running'&&p<1e-5&&DJ.src.length&&opt.mus&&DJ.end>ac.currentTime+2?quiet+1:0;if(bad||quiet>6){quiet=0;rebuild()}},1000);
function rebuild(){const o=ac;stopSong();ac=null;voices=[];DJ.src=[];try{o.close()}catch{}audioOn()}
document.addEventListener('visibilitychange',()=>{if(ac&&state==='watch'&&document.hidden){out.gain.cancelScheduledValues(0);out.gain.setTargetAtTime(0,ac.currentTime,.1);out.gain._v=0}});

/* 環境聲：白天鳥鳴、夜晚蟲鳴、海邊浪聲 */
function ambience(t){if(state!=='watch'||t<ambT)return;const S=scn;if(S==='night'){const f=4100+Math.random()*500;for(let i=0;i<5;i++)tone(f,t+i*.055,.04,'sine',.05,amb);ambT=t+.5+Math.random()*.9}
  else if(S==='sea'&&Math.random()<.5){burst(500,t,2.6,.22,amb,.5,240);ambT=t+2.4+Math.random()*2}
  else if(S==='snow'){burst(700,t,2.2,.12,amb,1.5,380);ambT=t+2+Math.random()*3}
  else{const f=2300+Math.random()*1500,n=2+(Math.random()*4|0);for(let i=0;i<n;i++)tone(f*(1+Math.random()*.2),t+i*.13,.09,'sine',.09,amb,f*(.8+Math.random()*.6));ambT=t+1.2+Math.random()*3.5}}

/* 由車速推算轉速（對手用）*/
function revs(c){let g=1;while(g<5&&c.v>GEARS[g]*.96)g++;const lo=GEARS[g-1]*.45;return{g,r:clamp((c.v-lo)/(GEARS[g]-lo),.12,1)}}
const rv=new T.Vector3();
function sound(){ if(!ac)return; const t=ac.currentTime,dt=clamp(t-sndT,.004,.1);if(t-sndT<.028)return;const w=state==='watch',on=opt.sfx&&(state==='race'||state==='count'||w);sndT=t;applyVol();musLive(t);{const c=(CBN.on&&state!=='end')?1:0;SETP(cabLP.frequency,c?3000:20000,t,.12);SETP(cabLS.gain,c?7:0,t,.12)}
  if(!on){for(const v of voices){SETP(v.g.gain,0,t,.05);v.car=null}for(const g of[tyre.body,tyre.sq,wind,jet,tyreB,grit,rainB,passB])SETP(g.gain,0,t,.05);music();return}
  /* 找出離鏡頭最近的三台車 */
  const cx=cam.position,e=cam.matrixWorld.elements,L=[me,...foes].filter(c=>Math.abs(c.s-me.s)<170).map(c=>{const p=pos(c.s,c.w,.6);rv.set(p[0]-cx.x,p[1]-cx.y,p[2]-cx.z);const d=rv.length();return{c,d:!w&&c===me?5:d,pan:clamp((rv.x*e[0]+rv.y*e[1]+rv.z*e[2])/(d+3),-.85,.85)}}).sort((a,b)=>a.d-b.d).slice(0,3);
  for(const v of voices)if(!L.some(x=>x.c===v.car))v.car=null;
  for(const x of L)if(!voices.some(v=>v.car===x.c)){const v=voices.find(v=>!v.car);if(v){v.car=x.c;v.dist=x.d;v.dop=1;SETP(v.g.gain,0,t,.01);v.gr=0}}
  let slideG=0,slideP=0,slideV=0,close=0;
  voices.forEach((v,i)=>{const x=L.find(x=>x.c===v.car);if(!x){SETP(v.g.gain,0,t,.06);return}const c=x.c,mine=c===me,slow=w&&opt.w.play==='cruise',q=mine&&!slow?{g:c.gear,r:c.rpm}:slow?{g:3,r:.2+c.v/75}:c.inp?{g:c.gear,r:c.rpm}:revs(c),sl=Math.abs(c.slip||0),id=mine?0:foes.indexOf(c)+1;
    /* 甩尾時油門會開開合合、轉速飄動 */
    let gas=mine?(slow?.3:inp.gas):c.brk?0:slow?.3:.9;if(sl>.14)gas=clamp(.74+.24*Math.sin(t*4.1+id)*Math.sin(t*1.9+id*2),.3,1);if(mine&&c.shift)gas=0;
    if(v.gr&&q.g!==v.gr&&!slow){if(q.g>v.gr){v.cut=t+.1;if(x.d<30)burst(900+Math.random()*500,t+.05,.09,.4*clamp(9/x.d,.1,1),out,.8)}}v.gr=q.g;if(v.cut>t)gas=0;
    /* 收油時洩壓聲與排氣爆音 */
    if(v.gas>.6&&gas<.15&&q.r>.5&&x.d<26&&!(v.bo>t)){v.bo=t+1.4;if(ENG[mine?opt.car:c.kind]?.tb){burst(4200,t,.26,.3*clamp(8/x.d,.1,1),out,1.1,1500);for(let i=0;i<4;i++)burst(2400-i*260,t+.05+i*.045,.035,.16*clamp(8/x.d,.1,1),out,2)}}if(gas<.1&&q.r>.5&&x.d<30&&Math.random()<dt*6*(ENG[mine?opt.car:c.kind]?.pop??1)){const g=clamp(9/x.d,.1,1)*(.3+Math.random()*.4);tone(110+Math.random()*50,t,.07,'sine',g*.6,out,52);burst(260+Math.random()*420,t,.06,g*.8,out,.7);if(c.pop!==undefined)c.pop=Math.max(c.pop,.07)}
    v.gas=mix(v.gas,gas,1-Math.exp(-14*dt));v.rpm=mix(v.rpm,clamp(q.r+sl*.1*Math.sin(t*3.1+id)+sl*.3+(c.on?.06:0),.1,1.12),1-Math.exp(-16*dt));
    const jump=Math.abs(x.d-v.dist)>9,vr=jump?0:(x.d-v.dist)/dt;v.dist=x.d;if(!jump)v.dop=mix(v.dop,clamp(1-vr/270,.72,1.35),1-Math.exp(-9*dt));else v.dop=1;
    const kd=ENG[c.kind]&&!mine?c.kind:mine?(ENG[opt.car]?opt.car:'fr'):ENG[FOES[id-1]?.[6]]?FOES[id-1][6]:'fr',K=ENG[engHot(kd,mine)];setEngine(v,engHot(kd,mine));
    /* 轉速：怠速時輕微浮動；兩段錄音依轉速交叉淡化 */
    const rr=clamp(v.rpm+(v.rpm<.2?Math.sin(t*9+id)*.012+Math.sin(t*23.7+id)*.006:0),0,1.15),R0=rpmOf(K,rr),tune=[1,.975,1.02,.96,1.035,.985,1.015,.95,1.045,.97,1.01][id%11],near1=clamp(1.25/(1+Math.max(0,x.d-4)/7.5),0,1.1);
    ANC.forEach((a,q)=>{const lo=ANC[q-1],hi=ANC[q+1],w=rr<=a?(lo===undefined?1:clamp((rr-lo)/(a-lo),0,1)):hi===undefined?1:clamp((hi-rr)/(hi-a),0,1);SETP(v.src[q].g.gain,Math.sin(w*Math.PI/2),t,.025);if(w>0||v.src[q].on){v.src[q].on=w>0;SETP(v.src[q].n.playbackRate,R0/rpmOf(K,a)*tune*v.dop,t,.02)}});
    /* 油門開：明亮、負載重；收油：悶、只剩排氣聲 */
    v.rs.forEach((s,q)=>{const lo=v.rs[q-1]?.a,hi=v.rs[q+1]?.a,w=rr<=s.a?(lo===undefined?1:clamp((rr-lo)/(s.a-lo),0,1)):hi===undefined?1:clamp((hi-rr)/(hi-s.a),0,1);SETP(s.g.gain,Math.sin(w*Math.PI/2),t,.03);if(w>0)SETP(s.n.playbackRate,Math.pow(R0/rpmOf(K,s.a),.8)*v.dop,t,.03)});
    /* 吼聲跟油門和轉速走；進氣聲讓中頻在重踩時鼓起來 */SETP(v.rg.gain,(K.ro??1)*(.08+.07*rr+v.gas*(.34+.95*rr)),t,.05);SETP(v.rf.frequency,(1150+rr*1500)*(K.sc>.5?1.15:1),t,.08);if(!K.ev)SETP(v.body[1].gain,2+4.5*v.gas*(1-.35*rr),t,.07);
    SETP(v.pre.gain,.42+v.gas*(.75+.35*rr),t,.05);SETP(v.lp.frequency,Math.min(12000,K.b*(1+.55*(K.sc||0)*rr)*(480+rr*900+v.gas*(1300+rr*3900))*clamp(1.15-x.d/140,.3,1)),t,.035);SETP(v.air.frequency,700+rr*2300,t,.05);SETP(v.ag.gain,.008+v.gas*rr*.085,t,.06);
    /* 渦輪：轉速有遲滯，收油時洩壓；直齒變速箱：音高跟著車速走 */
    v.sp=mix(v.sp,K.tb?v.gas*(.25+rr*.75):0,1-Math.exp(-(v.gas>v.sp?1.8:5)*dt));SETP(v.to.frequency,(2600+v.sp*6200)*v.dop,t,.04);SETP(v.tg.gain,K.tb*v.sp*v.sp*.016,t,.06);
    SETP(v.wo.frequency,(180+c.v*(17+q.g*2.2))*v.dop,t,.03);SETP(v.wg.gain,K.wh*(.25+.75*v.gas)*clamp(c.v/25,0,1)*(K.ev?.24:.1),t,.05);
    SETP(v.g.gain,(.17+.19*v.gas+.055*rr)*near1*(i||!mine?.95:1)*(slow?.6:1),t,.035);SETP(v.pan.pan,w||!mine?x.pan:0,t,.05);
    const z=clamp((sl-.1)*5,0,1)*near1*(c.v>7?1:0);if(z>slideG){slideG=z;slideP=x.pan;slideV=c.v}close=Math.max(close,near1*c.v/45)});
  /* 胎聲 */
  const wob=.72+.28*Math.sin(t*13)*Math.sin(t*4.7),sp=820+slideV*9;SETP(tyre.sq.gain,slideG*2*wob,t,slideG>tyre.v?.04:.1);SETP(tyre.body.gain,slideG*1,t,.06);tyre.v=slideG;SETP(tyre.b1.frequency,sp,t,.1);SETP(tyre.b2.frequency,sp*1.47,t,.1);SETP(tyre.o.frequency,sp*.98,t,.1);SETP(tyre.pan.pan,w?slideP:0,t,.06);
  /* 路面：碎石打底盤、雨聲與水花；別的車貼身超過時的風切；隧道與街道回聲 */
  const gv=COURSES[CK].gravel?1:0,wet=typeof ENV!=='undefined'?ENV.wet:0;SETP(grit.gain,gv*clamp(me.v/40,0,1)*(.16+.1*Math.random())+(me.pg<1?.22:0)*clamp(me.v/25,0,1),t,.04);SETP(rainB.gain,(typeof ENV!=='undefined'?ENV.rain:0)*.13+wet*clamp(me.v/50,0,1)*.12,t,.2);
  {let b=0,bp=0;for(const x of L){if(x.c===me&&!w)continue;const rv2=Math.abs(x.c.v-(w?0:me.v)),g=clamp(rv2/26,0,1)*clamp(1-(x.d-2)/11,0,1);if(g>b){b=g;bp=x.pan}}SETP(passB.gain,b*.8,t,.05);SETP(passP.pan,bp,t,.05)}
  SETP(echo.gain,tun(me.s,4)?.62:COURSES[CK].town||COURSES[CK].city?.16:COURSES[CK].gwall||at(me.s).k&&COURSES[CK].wall>1.3?.07:.03,t,.18);
  SETP(tyreB.gain,close*.22*(gv?.6:1),t,.08);SETP(wind.gain,(w&&W.cam!=='hood'&&W.cam!=='chase'?.4:CBN.on||hoodOn?1.7:1)*me.v*(.0018+me.v*.00007),t,.1);SETP(jet.gain,me.on?.3*(w?clamp(8/(L.find(x=>x.c===me)?.d||99),.1,1):1):0,t,.05);
  ambience(t);music();if(!w)sfxTick(t)}
