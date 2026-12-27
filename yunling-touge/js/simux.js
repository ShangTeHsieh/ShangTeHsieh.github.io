/* ── 5b. 寫實操控的手感與輔助 ──
   一個選項決定整套：DMODE 0 遊玩、1 寫實入門、2 寫實標準、3 寫實硬派。細項改過就顯示「自訂」。
   鍵盤與觸控是全有全無的輸入，這裡改成漸進：方向與踏板會花一點時間到底，車子才不會一按就甩掉。駕駛學校維持原始輸入 */
const DMODE=[{phys:0},{phys:1,gear:0,chelp:true,sbrk:true,ssoft:2,sline:2},{phys:1,gear:1,chelp:true,sbrk:false,ssoft:1,sline:1},{phys:1,gear:2,chelp:false,sbrk:false,ssoft:0,sline:0}];
const dmode=()=>{if(!opt.phys)return 0;const i=DMODE.findIndex((d,i)=>i&&Object.keys(d).every(k=>opt[k]===d[k]));return i};
const setDmode=i=>{/* 從寫實切回遊玩要改回自動換檔，否則會卡在一檔 */if(!i&&(opt.phys||opt.gear===2))opt.gear=0;Object.assign(opt,DMODE[i]);save();if(state==='pause'&&SIM.on&&i){SIM.gear=opt.gear;touchMode()}refresh()};
const SOFT={x:0,g:0,b:0,cut:0};
const simPace=s=>paceAt(s)*.76*Math.sqrt(simCar(opt.car).mu/1.02);
function simSoft(i,dt){const S=SOFT,k=opt.ssoft||0,sp=me.v,mv=(a,b,u,d)=>a+clamp(b-a,-(Math.sign(b-a)===Math.sign(a)||!a?u:d)*dt,(Math.sign(b-a)===Math.sign(a)||!a?u:d)*dt);S.cut=0;let x=i.x,g=i.gas,b=i.brk;
 if(k){const q=k===2?1:1.7,dig=Math.abs(i.x)>.98||i.x===0;if(dig){S.x=mv(S.x,i.x,(3.2+22/(6+sp))*q,9*q);x=S.x}else S.x=x;
  S.g=mv(S.g,i.gas,3.4*q,9);S.b=mv(S.b,i.brk,4.6*q,10);g=S.g;b=S.b;
  /* 車尾已經滑出去時，方向要跟得上，直接放行 */if(Math.abs(me.beta||0)>.25){x=i.x;S.x=x}}
 else{S.x=x;S.g=g;S.b=b}
 /* 入彎輔助：照目前車速一定過不去時，先收油再輕煞 */if(opt.sbrk&&state==='race'&&!i.hb&&Math.abs(me.beta||0)<.2&&sp>9){let ov=0;for(const d of[4,8+sp*.35,sp*.7])ov=Math.max(ov,sp/simPace(me.s+d));if(ov>1.1){g=0;b=Math.max(b,clamp((ov-1.1)*4,.15,.85));S.cut=1}else if(ov>1.02)g=Math.min(g,.35)}
 /* 入門的車身穩定輔助：車尾開始滑就收油、把旋轉和側滑壓下來；拉手煞車想甩尾時不介入 */if(k===2&&!i.hb&&me.sim){const Q=me.sim,be=Math.abs(me.beta||0);if(be>.07&&sp>4){const e=clamp((be-.07)*7,0,1);g*=1-e*.9;const d=1-Math.min(.5,e*7*dt);Q.vy*=d;if(Math.sign(Q.yr)===-Math.sign(Q.vy))Q.yr*=1-Math.min(.5,e*6*dt)}}
 return{...i,x,gas:g,brk:b}}
/* 建議路線：路面上的箭頭，綠＝可以給油、黃＝該收油、紅＝要煞車 */
const RLINE=(()=>{const n=22,s=new T.Shape();s.moveTo(0,1.7);s.lineTo(.85,-.4);s.lineTo(.85,-1.5);s.lineTo(0,.6);s.lineTo(-.85,-1.5);s.lineTo(-.85,-.4);const g=new T.ShapeGeometry(s).rotateX(Math.PI/2),m=new T.InstancedMesh(g,new T.MeshBasicMaterial({transparent:true,opacity:.72,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-40}),n),M=new T.Matrix4(),Q=new T.Quaternion(),U=new T.Vector3(0,1,0),C=new T.Color(),z=new T.Vector3(),P=new T.Vector3();m.frustumCulled=false;m.visible=false;for(let i=0;i<n;i++)m.setColorAt(i,C.set(0xffffff));scene.add(m);
 return()=>{const on=opt.sline&&(state==='race'||state==='count')&&!auto&&opt.mode!=='school'&&opt.mode!=='learn';m.visible=!!on;if(!on)return;const s0=Math.ceil(me.s/5)*5+10;let any=0;for(let i=0;i<n;i++){const s=s0+i*5,p=(SIM.on?simPace(s):paceAt(s)*.97),d=s-me.s,r=me.v/Math.max(4,p),w=clamp(at(s+8).k*70,-3.2,3.2)*kW(s),q=at(s),hot=r>1.1,mid=r>1,show=opt.sline===2||mid;any|=hot;M.compose(P.set(...pos(s,w,.09)),Q.setFromAxisAngle(U,-q.a),z.setScalar(show?clamp((d-6)/8,0,1)*(1-.35*i/n):0));m.setMatrixAt(i,M);m.setColorAt(i,C.set(hot?0xff4a30:mid?0xf2b632:0x5ee08c))}m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}})();
/* 該用幾檔：讓轉速落在好出力的區間 */
const bestGear=v=>{const K=simCar(opt.car);if(K.ev)return 1;for(let g=1;g<6;g++)if(v*simRat(K,g)/K.R*RT<K.red*.86)return g;return 6};
/* 寫實儀表：中間的小車看四輪抓地與車身角度，右邊是踏板，下面一句話講現在該做什麼 */
let cueT=0,cueS='',slipT=0;const tyreC=s=>s<.1?'#7ee0a8':s<.17?'#f2b632':'#ff5a3c';
function simPanel(dt){const S=me.sim;if(!S)return;const f=S.sf||0,r=S.sr||0,mv=me.v>2;for(const[i,v]of[['tyF1',f],['tyF2',f],['tyR1',r],['tyR2',r]]){const c=mv?tyreC(v):'#7ee0a8',e=$(i);if(e._c!==c){e._c=c;e.setAttribute('fill',c)}}
 $('tyCar').setAttribute('transform','rotate('+(clamp(me.beta||0,-1.4,1.4)*SDEG*(me.v>2?1:0)).toFixed(0)+' 40 44)');for(const i of['tyF1','tyF2'])$(i).setAttribute('transform','rotate('+(S.st*SDEG).toFixed(0)+' '+(i==='tyF1'?26:54)+' 24)');$('tyLoad').setAttribute('cy',(44+clamp(S.ax*1.6,-13,13)).toFixed(1));
 /* 提示：同一句至少停留一下，不閃爍 */if((cueT-=dt)<=0){let t='',c='';const bg=bestGear(me.v),b=Math.abs(me.beta||0);if(state==='race'&&opt.hint){if(S.stall>0)t='熄火，按油門重新發動',c='bad';else if(SOFT.cut)t='電腦幫您減速入彎',c='mid';else if(b>.95)t='放油門、反打，救車',c='bad';else if(SIM.gear&&me.rpm>.93)t='升檔',c='bad';else if(f>.2&&r<.13&&me.v>8)t='推頭：放掉一點方向',c='mid';else if(r>.19&&b<.18&&inp.gas>.5&&me.v>4)t='空轉：油門收一點',c='mid';else if(SIM.gear&&bg<me.gear&&me.rpm<.34&&me.v>4)t='降到 '+bg+' 檔',c='mid'}
  if(t!==cueS){cueS=t;$('spQ').textContent=t;$('spQ').className=c;cueT=t?.7:.12}}
 /* 後輪開始滑：手機震一下，手把也震 */slipT-=dt;if(r>.17&&me.v>6&&slipT<=0&&state==='race'){slipT=.4;if(touchOn)buzz(14);const p=[...(navigator.getGamepads?.()||[])].find(p=>p?.vibrationActuator);p?.vibrationActuator.playEffect?.('dual-rumble',{duration:140,weakMagnitude:.5,strongMagnitude:clamp(r*1.4,0,.8)}).catch?.(()=>{})}}
