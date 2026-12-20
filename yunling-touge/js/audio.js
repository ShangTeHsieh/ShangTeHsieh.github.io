/* ── 3. 聲音：全部即時合成。匯流排：車聲 out、音樂 musG、環境 amb → 總限幅器 ── */
let ac,out,musG,amb,master,step=0,nextT=0,nBuf,voices=[],tyre,tyreB,wind,jet,ambT=0,sndT=0;
const near={d:99,v:0},CAR_LV=[0,.4,.75,1.1];
const applyVol=()=>{if(!ac)return;const t=ac.currentTime,w=state==='watch';setP(out.gain,opt.sfx/100*1.15*(w?CAR_LV[opt.w.car]:.5),.08);setP(musG.gain,opt.mus/100*1.15,.08);setP(amb.gain,w&&opt.w.car?opt.sfx/100*.5:0,.3)};
const setP=(p,v,tc)=>{if(!Number.isFinite(v)||p._v!==undefined&&Math.abs(v-p._v)<=Math.abs(v)*.003+1e-5)return;p._v=v;p.setTargetAtTime(v,ac.currentTime,tc)};
const SETP=(p,v,t,tc)=>setP(p,v,tc);
const filt=(type,f,q=1)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b},gain=(v=0)=>{const g=ac.createGain();g.gain.value=v;return g};
const chain=(...n)=>{n.reduce((a,b)=>(a.connect(b),b));return n.at(-1)};
function noiseSrc(){const n=ac.createBufferSource();n.buffer=nBuf;n.loop=true;n.start(0,Math.random()*2);return n}
/* 一具引擎：四缸點火波形＋失真＋隨油門開合的濾波＋進氣聲，再依鏡頭位置調整左右與遠近 */
/* 各車種引擎個性：p 音高、lo/hi 轉速範圍、b 亮度、sub 低頻厚度、rb V8 不等間隔的抖動 */
const ENG={fr:{p:1.06,lo:900,hi:7400,b:1,sub:.3},hatch:{p:1.2,lo:950,hi:6900,b:1.12,sub:.18},roadster:{p:1.12,lo:900,hi:7200,b:1.05,sub:.22},
  muscle:{p:.66,lo:700,hi:6000,b:.72,sub:.75,rb:23},super:{p:1.38,lo:1000,hi:8400,b:1.4,sub:.25},gt:{p:.9,lo:900,hi:7600,b:1.18,sub:.5,rb:29},rally:{p:1.14,lo:950,hi:7300,b:1.25,sub:.32}};
function makeVoice(i){const N=33,re=new Float32Array(N),im=new Float32Array(N);let sd=i*7+3;const R=()=>(sd=sd*16807%2147483647)/2147483647;
  for(let k=1;k<N;k++){const a=(k%4===0?1:k%2===0?.42:.2)*Math.pow(k/4+.6,-.95)*(.7+R()*.6),p=R()*6.28;re[k]=a*Math.cos(p);im[k]=a*Math.sin(p)}
  const wave=ac.createPeriodicWave(re,im),o1=ac.createOscillator(),o2=ac.createOscillator(),sub=ac.createOscillator();for(const o of[o1,o2])o.setPeriodicWave(wave);o2.detune.value=9+i*3;sub.type='sine';
  const pre=gain(1.6),sh=ac.createWaveShaper(),c=new Float32Array(1025);for(let k=0;k<1025;k++){const x=k/512-1;c[k]=Math.tanh(x*2.6+.25)-Math.tanh(.25)}sh.curve=c;
  const lp=filt('lowpass',900,.8),res=filt('peaking',240+i*60,1.4),hp=filt('highpass',48),g=gain(),pan=ac.createStereoPanner(),air=filt('bandpass',1500,.8),ag=gain(),sg=gain(.35);res.gain.value=6;
  o1.connect(pre);o2.connect(pre);chain(pre,sh,lp,res,hp,g);chain(sub,sg,g);chain(noiseSrc(),air,ag,g);chain(g,pan,out);for(const o of[o1,o2,sub])o.start();
  return{o:[o1,o2,sub],sg,pre,lp,res,g,pan,air,ag,car:null,dist:20,dop:1,gas:0,rpm:.3}}
function audioOn(){ if(ac){ac.resume();return} const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  ac=new C({latencyHint:'balanced'});nBuf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=nBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  master=ac.createDynamicsCompressor();master.threshold.value=-9;master.knee.value=8;master.ratio.value=10;master.attack.value=.004;master.release.value=.18;master.connect(ac.destination);probe=ac.createAnalyser();probe.fftSize=2048;pBuf=new Float32Array(2048);master.connect(probe);
  out=gain();musG=gain();amb=gain();for(const b of[out,musG,amb])b.connect(master);
  voices=(opt.gfx>1?[0,1,2]:[0,1]).map(makeVoice);
  /* 胎聲：低沉摩擦＋兩道帶抖動的尖嘯 */
  const body=gain(),sq=gain(),tp=ac.createStereoPanner();tp.connect(out);chain(noiseSrc(),filt('bandpass',520,.9),body,tp);const b1=filt('bandpass',980,16),b2=filt('bandpass',1430,20),n=noiseSrc(),o=ac.createOscillator(),og=gain(.1);o.type='sawtooth';o.frequency.value=880;o.start();chain(n,b1,sq);chain(n,b2,sq);chain(o,og,filt('bandpass',1150,3),sq);sq.connect(tp);b1.frequency.automationRate=b2.frequency.automationRate='k-rate';const jit=gain(70);chain(noiseSrc(),filt('lowpass',22),jit);const jb=gain(9);jit.connect(jb);for(const x of[b1.frequency,b2.frequency,o.frequency])jb.connect(x);
  tyre={body,sq,b1,b2,o,pan:tp,v:0};
  const bed=(f,q)=>{const g=gain();chain(noiseSrc(),filt('bandpass',f,q),g,out);return g};wind=bed(420,.6);jet=bed(2100,.6);tyreB=bed(190,.8);applyVol() }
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
async function cook(kind){const K=SONG[kind],OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,R=32000,oc=new OC(1,Math.ceil((K.n*K.d+2)*R),R),bus=oc.createGain();bus.connect(oc.destination);mot=[Math.random()*5|0,Math.random()*5|0];
  for(let k=0;k<K.n;k+=32){const live=[ac,musG,out,step];ac=oc;musG=out=bus;try{for(let i=k;i<k+32&&i<K.n;i++){step=i;K.f(i*K.d)}}finally{[ac,musG,out,step]=live}await new Promise(r=>setTimeout(r,8))}
  return oc.startRendering()}
function queue(kind,buf){const K=SONG[kind],t=Math.max(ac.currentTime+.06,DJ.end),n=ac.createBufferSource(),g=gain(1);n.buffer=buf;chain(n,g,musG);n.start(t);DJ.end=t+K.n*K.d;const x={n,g};DJ.src.push(x);n.onended=()=>{g.disconnect();DJ.src=DJ.src.filter(y=>y!==x)}}
function stopSong(){if(!ac)return;const t=ac.currentTime;DJ.id++;DJ.kind='';DJ.end=0;DJ.busy=false;for(const{n,g}of DJ.src){g.gain.setTargetAtTime(0,t,.12);try{n.stop(t+.7)}catch{}}}
function music(){if(!ac)return;const w=state==='watch',k=!opt.mus?'':w?(opt.w.mus==='off'?'':opt.w.mus):state==='race'||state==='count'&&0?'beat':'';
  if(k!==DJ.kind){stopSong();DJ.kind=k}if(!k||DJ.busy)return;if(DJ.end-ac.currentTime>14)return;
  const id=DJ.id,old=DJ.last[k];DJ.busy=true;if(old&&DJ.end<ac.currentTime+.2)queue(k,old);
  cook(k).then(b=>{DJ.last[k]=b;if(id!==DJ.id)return;DJ.busy=false;if(!(old&&DJ.end-ac.currentTime>14))queue(k,b)},()=>{if(id===DJ.id)DJ.busy=false})}
/* 每秒巡檢：分頁在背景時音樂照播；音訊被系統暫停就叫醒，訊號壞掉就整組重建 */
let probe,pBuf,quiet=0;
setInterval(()=>{if(!ac||state!=='watch'&&state!=='race')return;if(ac.state!=='running'&&ac.state!=='closed')ac.resume?.().catch(()=>{});music();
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
function sound(){ if(!ac)return; const t=ac.currentTime,dt=clamp(t-sndT,.004,.1);if(t-sndT<.028)return;const w=state==='watch',on=opt.sfx&&(state==='race'||state==='count'||w);sndT=t;applyVol();
  if(!on){for(const v of voices){SETP(v.g.gain,0,t,.05);v.car=null}for(const g of[tyre.body,tyre.sq,wind,jet,tyreB])SETP(g.gain,0,t,.05);music();return}
  /* 找出離鏡頭最近的三台車 */
  const cx=cam.position,e=cam.matrixWorld.elements,L=[me,...foes].filter(c=>Math.abs(c.s-me.s)<170).map(c=>{const p=pos(c.s,c.w,.6);rv.set(p[0]-cx.x,p[1]-cx.y,p[2]-cx.z);const d=rv.length();return{c,d:!w&&c===me?5:d,pan:clamp((rv.x*e[0]+rv.y*e[1]+rv.z*e[2])/(d+3),-.85,.85)}}).sort((a,b)=>a.d-b.d).slice(0,3);
  for(const v of voices)if(!L.some(x=>x.c===v.car))v.car=null;
  for(const x of L)if(!voices.some(v=>v.car===x.c)){const v=voices.find(v=>!v.car);if(v){v.car=x.c;v.dist=x.d;v.dop=1;SETP(v.g.gain,0,t,.01);v.gr=0}}
  let slideG=0,slideP=0,slideV=0,close=0;
  voices.forEach((v,i)=>{const x=L.find(x=>x.c===v.car);if(!x){SETP(v.g.gain,0,t,.06);return}const c=x.c,mine=c===me,slow=w&&opt.w.play==='cruise',q=mine&&!slow?{g:c.gear,r:c.rpm}:slow?{g:3,r:.2+c.v/75}:revs(c),sl=Math.abs(c.slip||0),id=mine?0:foes.indexOf(c)+1;
    /* 甩尾時油門會開開合合、轉速飄動 */
    let gas=mine?(slow?.3:inp.gas):c.brk?0:slow?.3:.9;if(sl>.14)gas=clamp(.62+.5*Math.sin(t*8.3+id)*Math.sin(t*3.1+id*2),.1,1);if(mine&&c.shift)gas=0;
    if(v.gr&&q.g!==v.gr&&!slow){if(q.g>v.gr){v.cut=t+.1;if(x.d<30)burst(900+Math.random()*500,t+.05,.09,.4*clamp(9/x.d,.1,1),out,.8)}}v.gr=q.g;if(v.cut>t)gas=0;
    /* 收油時洩壓聲與排氣爆音 */
    if(v.gas>.6&&gas<.15&&q.r>.5&&x.d<26&&!(v.bo>t)){v.bo=t+1.4;burst(3400,t,.28,.2*clamp(8/x.d,.1,1),out,1.2,1500)}if(gas<.1&&q.r>.55&&x.d<22&&Math.random()<dt*7)burst(500+Math.random()*700,t,.06,.5*clamp(8/x.d,.1,1),out,.7);
    v.gas=mix(v.gas,gas,1-Math.exp(-14*dt));v.rpm=mix(v.rpm,clamp(q.r+sl*.45*Math.sin(t*5.7+id)*.5+sl*.3+(c.on?.06:0),.1,1.12),1-Math.exp(-16*dt));
    const jump=Math.abs(x.d-v.dist)>9,vr=jump?0:(x.d-v.dist)/dt;v.dist=x.d;if(!jump)v.dop=mix(v.dop,clamp(1-vr/270,.72,1.35),1-Math.exp(-9*dt));else v.dop=1;
    const K=ENG[mine?opt.car:(c.kind||FOES[id-1]?.[6])]||ENG.fr,f=K.p*(K.lo+v.rpm*K.hi)/60/2*(K.rb?1+Math.sin(t*K.rb+id)*.012*(1-v.rpm):1)*[1,.93,1.08,.88,1.14,.97,1.04,.9,1.1,.95,1.02][id%11]*v.dop*(1+Math.sin(t*31+id)*.004),near1=clamp(1.25/(1+Math.max(0,x.d-4)/7.5),0,1.1);
    SETP(v.o[0].frequency,f,t,.018);SETP(v.o[1].frequency,f,t,.018);SETP(v.o[2].frequency,f*2,t,.018);SETP(v.pre.gain,.7+v.gas*1.7,t,.03);
    SETP(v.sg.gain,K.sub*(.6+v.gas*.6),t,.04);SETP(v.lp.frequency,K.b*(320+v.rpm*1500+v.gas*2300)*clamp(1.2-x.d/130,.35,1),t,.035);SETP(v.air.frequency,900+v.rpm*1900,t,.05);SETP(v.ag.gain,.05+v.gas*v.rpm*.3,t,.04);
    SETP(v.g.gain,(.1+.17*v.gas+.05*v.rpm)*near1*(i||!mine?.9:1)*(slow?.6:1),t,.035);SETP(v.pan.pan,w||!mine?x.pan:0,t,.05);
    const z=clamp((sl-.1)*5,0,1)*near1*(c.v>7?1:0);if(z>slideG){slideG=z;slideP=x.pan;slideV=c.v}close=Math.max(close,near1*c.v/45)});
  /* 胎聲 */
  const wob=.72+.28*Math.sin(t*13)*Math.sin(t*4.7),sp=820+slideV*9;SETP(tyre.sq.gain,slideG*2*wob,t,slideG>tyre.v?.04:.1);SETP(tyre.body.gain,slideG*1,t,.06);tyre.v=slideG;SETP(tyre.b1.frequency,sp,t,.1);SETP(tyre.b2.frequency,sp*1.47,t,.1);SETP(tyre.o.frequency,sp*.98,t,.1);SETP(tyre.pan.pan,w?slideP:0,t,.06);
  SETP(tyreB.gain,close*.22,t,.08);SETP(wind.gain,(w&&W.cam!=='hood'&&W.cam!=='chase'?.4:1)*me.v*.0032,t,.1);SETP(jet.gain,me.on?.3*(w?clamp(8/(L.find(x=>x.c===me)?.d||99),.1,1):1):0,t,.05);
  ambience(t);music() }
