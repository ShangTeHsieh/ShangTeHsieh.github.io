/* ── 7c. 新手教學：手把手帶練 ──
   給沒玩過、甚至不太會用手機的人。每課三段：看示範（電腦按給您看）→ 帶著做（該按的時候畫面停住，按對才繼續）→ 自己做。
   一次只教一個動作；要按的地方發亮，其他地方變暗，並唸出來。做錯不扣分，馬上再帶一次。
   課程寫在 TL：set 擺車，steps 是按鍵腳本（示範與帶著做共用），self 判斷自己做有沒有成功。 */
const TB={k:'sea',s:1487,l:102,a:1325};   /* 練習場地：前面 171 公尺直線，接 112 度右彎，出彎再 213 公尺直線。改賽道後要用 tch.py 重跑 */
let lesson=null;
const tTouch=()=>touchOn&&!phoneOn&&!padOn,tAuto=()=>tTouch()&&opt.autoGas;
/* 每個動作：在各種操作方式下怎麼說、按哪裡 */
const TK={
 R:{ok:()=>inp.x>.45,no:()=>inp.x<-.45,t:()=>tTouch()?opt.tsteer?'按住右邊的箭頭':'按住這個圓鈕，往右拖':phoneOn?'把手機往右傾斜':padOn?'左搖桿往右推住':'按住鍵盤的 → 鍵',el:()=>tTouch()?opt.tsteer?$('arrows').children[1]:$('stick'):$('c_x'),d:1},
 L:{ok:()=>inp.x<-.45,no:()=>inp.x>.45,t:()=>tTouch()?opt.tsteer?'按住左邊的箭頭':'按住這個圓鈕，往左拖':phoneOn?'把手機往左傾斜':padOn?'左搖桿往左推住':'按住鍵盤的 ← 鍵',el:()=>tTouch()?opt.tsteer?$('arrows').children[0]:$('stick'):$('c_x'),d:-1},
 G:{ok:()=>inp.gas>.3,t:()=>tTouch()||phoneOn?'按住「油門」':'按住 '+keyName('gas'),el:()=>$(tTouch()?'tGas':'c_gas')},
 B:{ok:()=>inp.brk>.3,t:()=>tTouch()||phoneOn?'按住「煞車」':'按住 '+keyName('brk'),el:()=>$(tTouch()?'tBrk':'c_brk')},
 H:{ok:()=>!!inp.hb,t:()=>tTouch()||phoneOn?'按一下「甩尾」':'按一下 '+keyName('hb'),el:()=>$(tTouch()?'tHb':'c_hb')},
 N:{ok:()=>!!inp.nos,t:()=>tTouch()||phoneOn?'按住「氮氣」':'按住 '+keyName('nos'),el:()=>$(tTouch()?'tNos':'c_nos')},
 0:{ok:()=>Math.abs(inp.x)<.2&&!(inp.brk>.3)&&!inp.hb&&!inp.nos,t:()=>phoneOn?'把手機擺正，手指放開':'手指全部放開',el:()=>null}};
const put=(s,v,w=0,nos=0)=>{me=newCar();me.s=s;me.v=v;me.w=w;me.nos=nos;me.gear=v>25?3:v>14?2:1;me.rpm=.5;prev=null};
/* 彎中提示：拖多少轉多少，靠太近就放鬆 */
const tBend=t=>me.w>1.7?'太靠右了，放鬆一點':me.w<-1.7?'太靠左了，再往右一點':t;
const tPast=()=>me.s>TB.s+TB.l;
/* steps：at 到什麼時候停下來；k 要按住的鍵（最後一個是新的）；tap 點一下就好；h 要按住幾秒；u 什麼時候算完成；t 一句說明 */
const TL=[
 {n:'認識按鍵',still:1,nodemo:1,why:()=>tTouch()?'兩手橫握或直握手機，用兩根大拇指操作。先練習按住和放開，車子不會動。':'先練習按住和放開，車子不會動。',set(){put(TB.a,0)},
  steps:[{k:['B'],h:1,t:'手指貼著不要離開，等圓圈跑滿'},{k:['0'],h:.4,t:'很好，現在放開'},{k:['R'],h:1,t:'往右，車子就往右'},{k:['L'],h:1,t:'不用放開，直接往左'},{k:['0'],h:.4,t:'放開，方向就會回正'}]},
 {n:'左右轉向',cap:14,why:()=>tAuto()?'車子會自己往前開，您只要管左右。':'車子往前開的時候，用左右控制方向。',set(){put(TB.a,9)},
  steps:[{at:()=>me.s>TB.a+18,k:['R'],t:'開到右邊去',u:()=>me.w>2.3},{k:['0'],t:'放開，車子會自己走直',u:()=>TC.t>.9},{k:['L'],t:'開到左邊去',u:()=>me.w<-2.3},{k:['0'],t:'放開，走直',u:()=>TC.t>.9}],
  self:{t:()=>TC.a?'再開到左邊':'先開到右邊',go(){if(!TC.a&&me.w>2)TC.a=1,beep(900,.2);return TC.a&&me.w<-2}}},
 {n:'煞車',cap:29,why:()=>'轉彎前要先慢下來。煞車不是點一下，要按住，速度夠慢了再放。',set(){put(TB.a,27)},
  steps:[{at:()=>me.s>TB.a+30,k:['B'],t:'看著速度往下掉，先別放開',u:()=>me.v<14},{k:['0'],t:'夠慢了，放開',u:()=>TC.t>.8}],
  self:{t:()=>me.s<TB.a+45?'先往前開，等我說要轉彎了':'要轉彎了，快煞車',go(){if(me.v<16)return me.s>TB.a+45||'還沒到彎道就先煞車了，聽到「要轉彎了」再按';if(me.s>TB.s-5)return'煞車太晚了，要按住不放，直到變慢'}}},
 {n:'過彎',why:()=>'順序永遠一樣：先煞車，再轉彎。',set(){put(TB.s-118,26)},
  steps:[{at:()=>me.s>TB.s-85,k:['B'],t:'前面是右彎，先慢下來',u:()=>me.v<15},{k:['0'],t:'放開煞車，等車子到彎道',u:()=>me.s>TB.s-6},{k:['R'],t:'路往右彎，方向就往右，按住不放',u:()=>me.s>TB.s+TB.l-8},{k:['0'],t:'路變直了，放開',u:()=>TC.t>.9}],
  self:{t:()=>me.s<TB.s-85?'前面有右彎':me.s<TB.s-6?me.v>17?'先煞車':'可以了，準備往右':tPast()?'放開，走直':tBend('往右，按住不放'),go(){if(me.hit>.4&&!TC.ph)TC.n++;TC.ph=me.hit>.4;if(TC.n>2)return'一直擦到護欄。拖一點點就會轉，靠太近就放鬆一下';if(me.v<1&&TC.t>4)return'車子停下來了，煞車變慢就要放開';return me.s>TB.s+TB.l+22}}},
 {n:'甩尾過彎',ts:.72,why:()=>'甩尾是讓車尾滑出去，過彎更快也更帥。兩隻手一起用：左手往右拖住，右手點一下「甩尾」。',set(){put(TB.s-58,25,1.2,.25)},
  steps:[{at:()=>me.s>TB.s-14,k:['R'],t:'左手先往右，按住不要放'},{k:['R','H'],tap:1,t:'左手不要放，右手點一下就好',u:()=>me.dm>0&&me.slip>.2},{k:['R'],go:1,t:'車尾滑出去了，左手繼續按住',u:()=>TC.t>1.3},{k:['0'],t:'放開左手，車頭自己會回正',u:()=>!me.dm&&Math.abs(me.slip)<.1}],
  self:{t:()=>me.dm?TC.a>.9?'放開左手，回正':'很好，左手繼續按住':TC.a>.6?'回正了':me.s<TB.s-26?'等一下，還沒到彎道':'往右按住，同時點一下「甩尾」',go(dt){if(me.dm>0)TC.a+=dt;if(me.dm<0)return'方向反了，這個彎要往右';if(TC.a>.6&&!me.dm&&Math.abs(me.slip)<.1)return true;if(me.hit>.2)return'撞到護欄了。甩尾點一下就好，不要一直按';if(me.s>TB.s+TB.l+20)return TC.a?'太早放開方向，左手要按久一點':'車尾沒有滑出去。先往右按住，再點甩尾'}}},
 {n:'氮氣衝刺',why:()=>'氮氣會讓車子突然變快，適合在直線用。甩尾和超車可以補充氮氣。',set(){put(TB.a,17,0,1)},
  steps:[{at:()=>me.s>TB.a+20,k:['N'],t:'按住不放，衝出去',u:()=>TC.t>1.2},{k:['0'],t:'放開，剩下的可以留著下次用',u:()=>TC.t>.7}],
  self:{t:()=>'自己按住「氮氣」一秒鐘',go(dt){if(me.on)TC.a+=dt;if(!me.on&&TC.t>.5)me.nos=1;return TC.a>1}}},
 {n:'自己開一段',nodemo:1,noguide:1,why:()=>'把剛剛學的連起來：直走、煞車、右彎、衝刺。我只在旁邊提醒，畫面不會停。',set(){put(TB.a,12,0,1)},steps:[],
  self:{t:()=>me.s<TB.s-85?'往前開':me.s<TB.s-6?me.v>19?'要轉彎了，先煞車':'可以了，準備往右':!tPast()?tBend('往右，按住不放'):'路直了，按住「氮氣」衝刺',go(){return me.s>TB.s+TB.l+175}}}];
const TS=['看示範','帶著做','自己做'],PRAISE=['做得很好','沒錯，就是這樣','很棒，學會了','太好了'];
/* 語音：唸出每一句提示，不想聽可以關 */
const tSay=t=>{try{const S=window.speechSynthesis;if(!S)return;S.cancel();if(opt.tvoice===false||!t)return;const u=new SpeechSynthesisUtterance(t);u.lang='zh-TW';u.rate=.95;const v=S.getVoices().find(v=>/zh[-_]TW/i.test(v.lang));if(v)u.voice=v;S.speak(u)}catch{}};
const TC={i:0,st:0,k:0,fz:0,ts:1,t:0,h:0,id:0,a:0,n:0,ph:false,bad:0,card:0,w:0,again:'',
 /* 畫面 */
 ui(){if(this.e)return;const e=document.createElement('div');e.id='tc';e.innerHTML='<svg id="tcD" aria-hidden="true"><defs><mask id="tcM"><rect width="100%" height="100%" fill="#fff"/><rect id="tcH" fill="#000"/><rect id="tcH2" fill="#000"/></mask></defs><rect width="100%" height="100%" fill="#04100fc7" mask="url(#tcM)"/></svg><div id="tcR"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg></div><svg id="tcF" viewBox="0 0 60 80" aria-hidden="true"><path d="M22 34V11a7 7 0 0 1 14 0v21l14 4q7 2 6 10l-3 20q-1 9-10 9H29q-6 0-10-6L7 53q-4-7 2-9 5-2 9 3l4 4Z" fill="#fff3e6" stroke="#0a2a2b" stroke-width="3" stroke-linejoin="round"/></svg><div id="tcC" role="status"><small></small><b></b><p></p><button class="btn primary" id="tcGo"></button><div><button id="tcV"></button><button id="tcX">跳過這一課</button></div></div>';$('hud').append(e);this.e=e;const c=$('tcC').children;this.c={s:c[0],b:c[1],p:c[2]};
  $('tcGo').onclick=()=>{const f=this.f;this.f=null;if(f)f()};$('tcX').onclick=()=>this.next();$('tcV').onclick=()=>{opt.tvoice=opt.tvoice===false;save();this.vl();tSay(opt.tvoice?this.c.b.textContent:'')};this.vl()},
 vl(){$('tcV').textContent='語音：'+(opt.tvoice===false?'關':'開')},
 off(){if(!this.e)return;this.e.hidden=true;$('hud').classList.remove('teach');this.lit([]);tSay('');this.f=null},
 say(b,p='',v=b+'。'+p){const s=b+'|'+p;if(s===this.last)return;this.last=s;this.c.b.textContent=b;this.c.p.textContent=p;this.c.p.hidden=!p;tSay(v)},
 /* 發亮：ks 要按的鍵，最後一個放手指動畫；dim 其他地方變暗 */
 lit(ks,dim=0){const K=ks.filter(k=>k!=='0'),key=K.join()+dim+innerWidth+innerHeight;if(key===this.lk)return;this.lk=key;want=K.map(k=>({R:'x',L:'x',G:'gas',B:'brk',H:'hb',N:'nos'}[k]));const nm=['tcH','tcH2'];$('tcD').style.display=dim?'':'none';let r=null;nm.forEach((id,j)=>{const k=K[K.length-1-j],q=k&&TK[k].el()?.getBoundingClientRect(),h=$(id);if(!q||!q.width){h.setAttribute('width',0);return}const m=10,wd=tTouch()&&'RL'.includes(k)&&!opt.tsteer?26:m;h.setAttribute('x',q.x-wd);h.setAttribute('y',q.y-m);h.setAttribute('width',q.width+wd*2);h.setAttribute('height',q.height+m*2);h.setAttribute('rx',Math.min(q.height/2+m,60));if(!j)r=q});
  const R=$('tcR'),F=$('tcF');R.style.display=F.style.display=r&&dim?'':'none';if(!r)return;const D=Math.max(r.height,56)+26,cx=r.x+r.width/2,cy=r.y+r.height/2;Object.assign(R.style,{left:cx-D/2+'px',top:cy-D/2+'px',width:D+'px',height:D+'px'});const up=cy+66>innerHeight;Object.assign(F.style,{left:cx-(up?42:16)+'px',top:cy-(up?72:6)+'px',rotate:up?'180deg':''});const d=TK[K[K.length-1]].d&&!(tTouch()&&opt.tsteer)&&tTouch()?TK[K[K.length-1]].d:0;F.className.baseVal=d>0?'r':d<0?'l':'p'},
 ring(p){$('tcR').style.setProperty('--p',289*(1-clamp(p,0,1)))},
 /* 暫停說明卡：只有一顆大按鈕 */
 show(b,p,btn,f){this.card=1;this.last='';this.f=()=>{this.card=0;$('tcC').classList.remove('tcB');$('tcGo').hidden=true;f()};$('tcC').classList.add('tcB');$('tcGo').hidden=false;$('tcGo').textContent=btn;this.lit([]);$('tcD').style.display='none';this.say(b,p);if(!touchOn)$('tcGo').focus()},
 head(){this.c.s.textContent='第 '+(this.i+1)+' 課，共 '+TL.length+' 課　'+(this.card===1&&!this.k&&this.st<0?'':TS[this.st]||'')},
 begin(i){this.i=i;opt.tch=i;save();const L=TL[i];this.bad=0;this.st=L.noguide?2:L.nodemo?1:0;L.set();this.k=0;this.fz=1;this.ts=0;this.head();this.show(L.n,L.why()+(this.st===0?'先看電腦做一次，您不用按。':this.st===1?'畫面會告訴您按哪裡。':''),'開始',()=>this.run(this.st))},
 run(st){const L=TL[this.i];this.st=st;this.k=0;this.t=this.h=this.id=this.a=this.n=0;this.ph=false;this.fz=0;this.ts=L.still?0:1;this.arm=0;this.need0=0;this.again='';this.last='';L.set();if(this.i||st)flash();this.head();this.lit([]);if(!L.still)this.say(st===2?TL[this.i].self.t():st===1?'車子先往前開，等一下會停下來':'看電腦示範')},
 /* 一段做完 */
 done(){const L=TL[this.i];this.lit([]);beep(1175,.25);if(this.st<2&&L.self){const s=this.st+1;this.st=s;this.fz=1;this.head();return this.show(s===1?'換您試試看':'這次自己做',s===1?'該按的時候，畫面會停下來等您，慢慢來。':'畫面不會停。做錯沒關係，會再帶您一次。','好',()=>this.run(s))}
  this.fz=1;this.show(PRAISE[this.i%PRAISE.length],this.i+1<TL.length?'下一課：'+TL[this.i+1].n:'','下一課',()=>this.next())},
 next(){this.card=0;$('tcC').classList.remove('tcB');$('tcGo').hidden=true;if(this.i+1<TL.length)return this.begin(this.i+1);
  opt.learned=true;opt.tch=0;save();lesson=null;this.off();state='end2';want=[];caps(false);beep(1175,.6);tSay('恭喜您，全部學會了');show({title:'全部學會了',text:'先選「新手」難度跑一場，忘記了隨時可以回來再練。',buttons:[['開始第一場比賽',()=>{opt.mode='race';opt.level=0;save();runTrack=pickTrack();start()}],['再學一次',()=>startLesson(0)],['主選單',home]]})},
 fail(why){this.bad++;beep(240,.2);this.lit([]);this.fz=1;const g=TL[this.i].steps.length;if(this.bad>=3)return this.show('這課有點難，沒關係',why+'。可以先往下學，之後再回來練。','繼續下一課',()=>this.next());this.show('差一點',why+'。'+(g?'我再帶您做一次。':''),'好',()=>this.run(g?1:2))}};
function startLesson(i){auto=false;if(opt.mode!=='learn')backMode=opt.mode;opt.mode='learn';if(i==null&&!lesson&&opt.tch>0&&opt.tch<TL.length&&!TC.asked){TC.asked=1;opt.mode=backMode;return show({title:'新手教學',text:'上次學到第 '+(opt.tch+1)+' 課「'+TL[opt.tch].n+'」。',buttons:[['從這課繼續',()=>startLesson(opt.tch)],['從頭開始',()=>startLesson(0)],['返回',()=>{TC.asked=0;closeAll()}]]})}
 TC.asked=0;const at0=i??(lesson?TC.i:0);lesson=null;runTrack=TB.k;if(opt.view>1)opt.view=0;start();TC.ui();TC.e.hidden=false;$('hud').classList.add('teach');lesson=TC;state='race';lights(-1);layout();TC.begin(at0)}
/* 靠近護欄時自動收一點方向，初學者才不會一直擦牆 */
const tSoft=x=>{const m=HW(me.s)-1.6;return x>0&&me.w>m||x<0&&me.w<-m?x*.15:x};
function lessonTick(dt){const C=TC,L=TL[C.i],s=L.steps[C.k];time+=dt;caps(!touchOn&&!phoneOn);const go=(j,k=1)=>{if(L.still)return;const cap=L.cap||99;if(me.v>cap)j.gas=0;drive(me,j,dt*(L.ts||1)*k,[1,1,1,1],true);if(L.cap&&me.s>TB.s-12&&(C.i===1||C.st===2&&C.i===1)){flash();me.s-=135;prev=null}};
 if(C.card)return;
 C.t+=dt;
 if(C.st===2){const j={...inp};j.x=tSoft(j.x);if(C.i===1)j.x*=.55;/* 過彎課先由電腦幫忙扶一半，最後一課才全靠自己 */if(C.i===3)j.x=mix(j.x,autopilot(me,.8).x,.45);if(C.i<4)j.hb=false;if(C.i<5)j.nos=false;if(C.i===5&&me.s>TB.s-25){me.s-=125;prev=null;flash()}go(j);const r=L.self.go(dt);C.say(L.self.t());if(r===true)return C.done();if(r)return C.fail(r);if(!tAuto()&&!inp.gas&&me.v<4&&C.t>2)C.say(TK.G.t()+'，車子才會前進');return}
 if(!s)return C.done();
 const auto=C.st===0,K=s.k,held=auto||K.every(k=>TK[k].ok()),last=K[K.length-1];
 const J=()=>{const has=k=>K.includes(k),a=autopilot(me,.8);const q=C.i===1?.5:1;let x=has('R')?(C.i===3?Math.max(.12,a.x):q):has('L')?-q:0;return{x:tSoft(x),gas:has('B')||C.i===2&&C.k>0?0:C.i===3&&me.v>16?0:1,brk:has('B')?1:0,hb:has('H')&&!me.dm,nos:has('N')}};
 const press=on=>{if(auto)for(const[k,id]of[['B','tBrk'],['H','tHb'],['N','tNos'],['G','tGas']])$(id).classList.toggle('on',on&&K.includes(k));if(auto&&tTouch()&&!opt.tsteer)$('stick').firstChild.style.transform='translateX('+(on?K.includes('R')?42:K.includes('L')?-42:0:0)+'px)'};
 /* 還沒到時機：車子照常往前開 */
 if(!C.arm){if(s.at&&!s.at()){const a=autopilot(me,.8);go({x:C.i===4?0:a.x*.5,gas:C.i===3||C.i===4?.4:1,brk:0,hb:false,nos:false});return}C.arm=1;C.fz=s.go?0:1;C.h=C.id=0;C.t=0;C.say(TK[last].t(),s.t)}
 if(C.fz){/* 慢慢停下來，不要突然定住 */C.ts=Math.max(0,C.ts-dt*5);if(C.ts>0)go({x:J().x*.3,gas:0,brk:0,hb:false,nos:false},C.ts);C.lit(K,last!=='0');C.id+=dt;
  const nd=auto?Math.max(1.8,(TK[last].t().length+s.t.length)*.17):s.h||.22;if(auto||held)C.h+=dt;else C.h=0;C.ring(C.h/nd);
  if(auto&&C.id>nd-.7)press(true);
  if(C.h>=nd){C.fz=0;C.ts=1;C.t=0;C.rl=0;beep(760,.12);if(!s.u){C.k++;C.arm=0;press(false)}else C.lit(K,0);return}
  if(!auto&&!held){const w=TK[last].no?.()?C.id>1.5?'方向相反了':'':K.length>1&&!TK[K[0]].ok()?'左手也要一起，'+TK[K[0]].t():last!=='0'&&['B','H','N'].some(k=>!K.includes(k)&&TK[k].ok())?'不是這顆，請按發亮的地方':'';if(w)C.say(w,TK[last].t());else if(C.id>7){C.id=0;C.last='';C.say(TK[last].t(),s.t)}}return}
 /* 按對了，車子動起來；提早放開就再停下來提醒 */
 go(J());if(s.u()){press(false);C.k++;C.arm=0;C.t=0;return}
 if(!auto&&!s.tap&&last!=='0'){C.rl=held?0:C.rl+dt;if(C.rl>.3){C.fz=1;C.h=0;C.id=0;C.say('先不要放開',TK[last].t());return}}
 if(C.t>14)C.fail('時間久了一點')}
