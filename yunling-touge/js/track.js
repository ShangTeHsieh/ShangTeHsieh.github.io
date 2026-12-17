/* ── 1. 路線資料：plan 是 [長度 m, 轉角 度]，正數右彎、負數左彎；g 是 [平均坡度, 起伏] ──
   wall 靠山側擋牆高 land/vale 地形倍率 water 水面高度 trees [種類, 靠山密度, 臨谷密度] lamp 路燈間距
   feats 地標 [種類, 起點, 長度或側向位置]。加新路線只要加一列 */
const COURSES={
 cloud:{plan:[[330,0],[190,38],[90,0],[180,-62],[80,0],[170,48],[160,0],[190,-85],[80,0],[190,95],[230,0],[180,-55],[70,0],[220,-70],[130,0],[210,140],[150,0],[210,-145],[130,0],[215,142],[170,0],[200,-95],[80,0],[180,52],[190,0],[200,-78],[70,0],[180,66],[80,0],[150,-40],[70,0],[180,45],[420,0]],
  g:[.058,.02],wall:2.3,land:1,vale:1,trees:['pine',.8,.8],gates:1,crowd:1,feats:[['balloon',900,60],['house',1330,0],['turbine',1650,-30],['turbine',1760,-34],['balloon',2700,70],['turbine',4250,-32],['turbine',4380,-30],['turbine',4500,-34]]},
 lake:{plan:[[200,0],[260,45],[120,0],[240,-70],[160,0],[280,80],[100,0],[220,-50],[260,0],[240,-60],[140,0],[300,90],[120,0],[240,-40],[200,0],[260,-55],[180,0],[240,50],[300,0]],
  g:[0,.016],wall:.5,land:.45,vale:.5,water:-4.4,trees:['round',.75,.3],lamp:44,feats:[['arch',260,200],['torii',760,120],['house',1250,0],['bridge',1560,200],['arch',2050,260],['pagoda',2560,-26],['torii',3000,110],['arch',3400,240],['balloon',600,80],['balloon',2400,90]]},
 coast:{plan:[[260,0],[320,-50],[120,0],[280,65],[90,0],[240,-80],[160,0],[300,70],[200,0],[260,-60],[100,0],[240,85],[140,0],[320,-90],[180,0],[300,60],[120,0],[260,-45],[360,0]],
  g:[0,.02],wall:3.6,land:1.15,vale:1.1,water:-13,rock:.5,trees:['palm',.25,.22],feats:[['light',330,34],['shed',620,150],['boat',900,120],['bridge',1290,170],['boat',1500,170],['house',1850,0],['shed',2280,190],['light',2700,32],['boat',2900,140],['turbine',3150,-30],['turbine',3260,-32],['turbine',3370,-30]]},
 valley:{plan:[[180,0],[180,60],[70,0],[190,-95],[90,0],[210,110],[120,0],[170,-70],[60,0],[200,-60],[160,0],[210,120],[80,0],[190,-90],[140,0],[180,65],[90,0],[200,-100],[130,0],[220,100],[240,0]],
  g:[.03,.02],wall:1.1,land:.9,vale:.8,trees:['round',.85,.75],feats:[['house',120,0],['fall',480,0],['bridge',1010,120],['arch',1200,150],['pagoda',1580,-24],['fall',1870,0],['torii',2260,90],['bridge',2560,140],['house',2900,0],['balloon',700,70],['balloon',2300,75]]},
 pass:{plan:[[220,0],[215,140],[130,0],[215,-145],[140,0],[215,142],[130,0],[215,-140],[180,0],[180,50],[90,0],[215,-130],[150,0],[215,138],[130,0],[215,-142],[140,0],[210,120],[160,0],[190,-75],[300,0]],
  g:[.062,.02],wall:1.4,land:1.25,vale:1.15,trees:['pine',.6,.6],lamp:60,feats:[['shed',440,120],['house',1480,0],['shed',2240,130],['turbine',1500,-34],['house',3080,0],['balloon',1900,80]]},
 city:{plan:[[350,0],[300,-40],[200,0],[320,75],[160,0],[280,-65],[240,0],[360,-80],[180,0],[320,90],[220,0],[260,-50],[300,0],[300,55],[400,0]],
  g:[0,.012],city:1,wall:1,trees:['round',0,0],lamp:32,feats:[['sign',300,0],['shed',760,180],['sign',1120,0],['bridge',1640,260],['sign',2120,0],['shed',2560,200],['sign',2960,0],['bridge',3320,240]]},
 tea:{plan:[[200,0],[200,-55],[80,0],[190,80],[110,0],[200,-100],[90,0],[180,60],[70,0],[200,90],[140,0],[210,-115],[100,0],[190,70],[80,0],[190,-65],[160,0],[200,85],[90,0],[210,-95],[260,0]],
  g:[.036,.02],wall:.6,land:.75,vale:.8,trees:['round',.14,.12],rows:1,feats:[['house',160,0],['turbine',420,-32],['torii',900,70],['turbine',1250,-34],['turbine',1360,-30],['house',1700,0],['pagoda',2080,-26],['fall',2420,0],['house',2850,0],['balloon',1000,70],['balloon',2000,60]]},
 canyon:{plan:[[260,0],[220,60],[140,0],[230,-80],[90,0],[220,75],[200,0],[230,-95],[120,0],[240,110],[160,0],[220,-65],[260,0],[230,85],[110,0],[230,-105],[180,0],[220,50],[320,0]],
  g:[.02,.026],wall:.3,land:1.7,vale:.9,rock:1,trees:['cactus',.2,.3],feats:[['rockarch',420,0],['bridge',1010,150],['rockarch',1420,0],['rockarch',1960,0],['bridge',2280,190],['rockarch',2880,0],['balloon',700,70],['balloon',820,95],['balloon',1700,80],['balloon',2500,70]]}};
const PRE=40,road=[],bends=[],CPS=[],pace=[],HALF=6.15,START=66,BONUS=[46,42],LATG=20;
let LEN=0,CK='';
function loadCourse(k){if(k===CK)return;CK=k;const c=COURSES[k],[g0,g1]=c.g;road.length=bends.length=CPS.length=pace.length=0;LEN=0;let x=0,y=0,z=0,a=0,s=0;
  const put=k=>{const g=g0+g1*Math.sin(s*.011)+g1*.5*Math.sin(s*.027);road.push({x,y,z,a,k,g});x-=Math.sin(a+k/2);z+=Math.cos(a+k/2);y-=g;a+=k;s++};
  for(let i=0;i<PRE;i++)put(0);
  for(const[l,deg]of c.plan){if(deg)bends.push({s:LEN,l,deg});const e=34,K=deg*Math.PI/180/(l-e);for(let i=0;i<l;i++)put(K*Math.min(1,(i+.5)/e,(l-i-.5)/e));LEN+=l}
  for(let i=0;i<360;i++)put(0);
  for(const i of[1,2,3])CPS.push(Math.round(LEN*i/3));
  /* 各點的建議車速：彎道向心力上限，再由後往前扣掉煞車距離 */
  for(const p of road)pace.push(Math.min(70,Math.sqrt(LATG*.86/Math.max(Math.abs(p.k),1e-4))));
  for(let i=pace.length-2;i>=0;i--)pace[i]=Math.min(pace[i],Math.sqrt(pace[i+1]**2+2*12))}
loadCourse('cloud');
const at=s=>{s=clamp(s+PRE,0,road.length-2);const n=s|0,f=s-n,p=road[n],q=road[n+1];return{x:mix(p.x,q.x,f),y:mix(p.y,q.y,f),z:mix(p.z,q.z,f),a:p.a+p.k*f,k:p.k,g:p.g}};
const pos=(s,w=0,h=0)=>{const p=at(s);return[p.x-Math.cos(p.a)*w,p.y+h,p.z-Math.sin(p.a)*w]};
const paceAt=s=>pace[clamp(Math.round(s)+PRE,0,pace.length-1)];
