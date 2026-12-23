/* ── 1. 路線資料：plan 是 [長度 m, 轉角 度]，正數右彎、負數左彎；g 是 [平均坡度, 起伏] ──
   wall 靠山側擋牆高 land/vale 地形倍率 water 水面高度 trees [種類, 靠山密度, 臨谷密度] lamp 路燈間距
   far 天邊地標 [種類, 距離…] rows 田畦顏色 bc 橋色
   feats 地標 [種類, 起點, 長度或側向位置]。加新路線只要加一列 */
const COURSES={
 cloud:{wd:[0.78,0.12],plan:[[330,0],[190,38],[90,0],[180,-62],[80,0],[170,48],[160,0],[190,-85],[80,0],[190,95],[230,0],[180,-55],[70,0],[220,-70],[130,0],[210,140],[150,0],[210,-145],[130,0],[215,142],[170,0],[200,-95],[80,0],[180,52],[190,0],[200,-78],[70,0],[180,66],[80,0],[150,-40],[70,0],[180,45],[420,0]],
  g:[.058,.02],wall:2.3,land:1,vale:1,trees:['pine',.8,.8],gates:1,crowd:1,feats:[['chalet',1330,0],['turbine',1650,-30],['turbine',1760,-34],['chalet',2900,0],['turbine',4250,-32],['turbine',4380,-30],['turbine',4500,-34]]},
 bosco:{forest:1,haz:'leaf',wd:[0.82,0.1],plan:[[210,0],[190,62],[70,0],[180,-88],[110,0],[230,70],[60,0],[190,-50],[180,0],[150,125],[90,0],[170,-140],[120,0],[210,60],[80,0],[200,-75],[170,0],[130,150],[100,0],[180,-95],[90,0],[220,55],[130,0],[140,-155],[110,0],[200,80],[70,0],[190,-65],[200,0],[210,75],[90,0],[180,-100],[260,0]],
  g:[.034,.02],wall:.35,land:.62,vale:.75,trees:['round',2.6,2.2],crowd:1,feats:[['arch',150,420],['chalet',980,0],['arch',1240,380],['bridge',1880,120],['arch',2200,460],['arch',3050,420],['arch',3900,500]]},
 lake:{wd:[0.85,0.1],plan:[[200,0],[260,45],[120,0],[240,-70],[160,0],[280,80],[100,0],[220,-50],[260,0],[240,-60],[140,0],[300,90],[120,0],[240,-40],[200,0],[260,-55],[180,0],[240,50],[300,0]],
  g:[0,.016],wall:.5,land:.45,vale:.5,water:-4.4,trees:['round',.75,.3],lamp:44,far:['fuji',780],feats:[['arch',260,200],['torii',760,40],['house',1250,0],['bridge',1560,200],['arch',2050,260],['pagoda',2560,-26],['torii',3000,40],['arch',3400,240]]},
 coast:{wd:[0.74,0.1],plan:[[260,0],[320,-50],[120,0],[280,65],[90,0],[240,-80],[160,0],[300,70],[200,0],[260,-60],[100,0],[240,85],[140,0],[320,-90],[180,0],[300,60],[120,0],[260,-45],[360,0]],
  g:[0,.02],wall:1.6,land:1.15,vale:1.1,water:-13,rock:.5,trees:['round',.08,.1],feats:[['santo',150,1],['light',330,34],['santo',620,0],['boat',900,120],['bridge',1290,170],['boat',1500,170],['santo',1750,1],['windm',2100,-24],['santo',2280,0],['light',2700,32],['boat',2900,140],['santo',3150,1],['windm',3500,-24],['santo',3700,0]]},
 valley:{haz:'leaf',wd:[0.82,0.12],plan:[[180,0],[180,60],[70,0],[190,-95],[90,0],[210,110],[120,0],[170,-70],[60,0],[200,-60],[160,0],[210,120],[80,0],[190,-90],[140,0],[180,65],[90,0],[200,-100],[130,0],[220,100],[240,0]],
  g:[.03,.02],wall:1.1,land:.9,vale:.8,trees:['round',.85,.75],feats:[['chalet',120,0],['fall',480,0],['bridge',1010,120],['arch',1200,150],['fall',1870,0],['arch',2200,200],['bridge',2560,140],['chalet',2900,0]]},
 pass:{haz:'ice',wd:[0.72,0.08],plan:[[200,0],[130,55],[155,0],[72,-90],[135,0],[76,95],[155,0],[140,-40],[105,0],[80,-85],[95,0],[120,170],[95,0],[112,-160],[120,0],[76,85],[95,0],[82,-95],[95,0],[124,165],[90,0],[102,-165],[95,0],[108,155],[95,0],[104,-160],[90,0],[116,165],[95,0],[130,-175],[165,0],[106,155],[120,0],[145,-45],[115,0],[84,-100],[260,0]],
  g:[.068,.014],wall:1.4,land:1.25,vale:1.15,trees:['pine',.6,.6],lamp:60,far:['horn',820],feats:[['shed',330,90],['chalet',60,0],['shed',2420,80],['cable',700,0],['chalet',4040,0]]},
 city:{wd:[0.92,0.1],plan:[[350,0],[300,-40],[200,0],[320,75],[160,0],[280,-65],[240,0],[360,-80],[180,0],[320,90],[220,0],[260,-50],[300,0],[300,55],[400,0]],
  g:[0,.012],city:1,wall:1,trees:['round',0,0],lamp:32,feats:[['sign',300,0],['t101',980,-92],['sign',1120,0],['bridge',1640,260],['sign',2120,0],['shed',2560,200],['t101',2900,100],['sign',2960,0],['bridge',3320,240]]},
 tea:{wd:[0.66,0.06],plan:[[200,0],[145,-60],[105,0],[82,90],[80,0],[170,-50],[95,0],[84,90],[100,0],[120,-155],[130,0],[135,45],[90,0],[80,95],[80,0],[155,-65],[95,0],[80,90],[110,0],[130,-180],[140,0],[122,175],[85,0],[122,-150],[90,0],[124,160],[110,0],[122,-175],[85,0],[116,160],[100,0],[118,-165],[260,0]],
  g:[.056,.014],wall:.6,land:.75,vale:.8,trees:['round',.14,.12],rows:1,feats:[['house',70,0],['torii',330,20],['fall',980,0],['pagoda',1330,-24],['torii',1560,20],['house',3640,0]]},
 canyon:{haz:'sand',wd:[0.9,0.1],plan:[[260,0],[220,60],[140,0],[230,-80],[90,0],[220,75],[200,0],[230,-95],[120,0],[240,110],[160,0],[220,-65],[260,0],[230,85],[110,0],[230,-105],[180,0],[220,50],[320,0]],
  g:[.02,.026],wall:.3,land:1.7,vale:.9,rock:1,far:['mesa',700,860,780],trees:['cactus',.2,.3],feats:[['butte',300,130],['rockarch',420,0],['butte',760,-120],['bridge',1010,150],['rockarch',1420,0],['butte',1650,140],['rockarch',1960,0],['bridge',2280,190],['butte',2500,-130],['rockarch',2880,0],['butte',3300,130]]},
 lava:{haz:'ash',wd:[0.8,0.1],plan:[[200,0],[135,70],[100,0],[140,-60],[190,0],[175,85],[115,0],[138,-160],[175,0],[124,170],[130,0],[122,-170],[115,0],[132,170],[95,0],[124,-175],[90,0],[122,165],[100,0],[160,-70],[110,0],[92,-100],[95,0],[120,165],[105,0],[134,-170],[125,0],[144,175],[190,0],[144,-175],[100,0],[128,150],[120,0],[130,-160],[170,0],[128,155],[110,0],[122,-175],[110,0],[136,165],[260,0]],
  g:[0,.024],wall:1.6,land:1.35,vale:1,rock:1,water:-10,bc:0x4a4448,trees:['dead',.3,.3],far:['volcano',620,820],feats:[['vent',350,30],['vent',560,32],['bridge',810,80],['vent',3950,34],['vent',5330,30]]},
 dune:{haz:'sand',wd:[0.9,0.1],plan:[[200,0],[310,-45],[250,0],[240,35],[260,0],[300,-70],[220,0],[330,50],[520,0],[320,60],[240,0],[230,30],[230,0],[360,-60],[240,0],[320,45],[300,0],[330,-65],[300,0]],
  g:[0,.026],wall:.25,land:.8,vale:.5,bc:0xc9a877,trees:['palm',.08,.1],far:['pyramid',640,820,720],feats:[['columns',330,180],['sphinx',900,30],['obelisk',1380,0],['columns',1600,200],['sphinx',2100,30],['columns',2400,120],['mud',2780,0],['columns',3150,180],['obelisk',3600,0],['sphinx',3950,30],['columns',4500,200],['obelisk',5100,0]]},
 bamboo:{haz:'leaf',wd:[0.64,0.06],plan:[[230,0],[150,60],[70,0],[160,-40],[100,0],[160,80],[80,0],[160,-50],[80,0],[160,70],[60,0],[150,-50],[100,0],[150,-35],[100,0],[210,120],[110,0],[200,-125],[100,0],[150,40],[90,0],[170,85],[50,0],[160,-45],[240,0],[150,40],[100,0],[200,-115],[60,0],[130,60],[50,0],[140,-50],[100,0],[150,55],[70,0],[140,-50],[70,0],[140,55],[50,0],[130,-55],[300,0]],
  g:[.024,.02],wall:.8,land:.8,vale:.7,trees:['bamboo',2.2,1.9],feats:[['lantern',90,140],['torii',330,180],['arch',620,260],['pagoda',1020,-24],['fall',1300,0],['bridge',1560,100],['lantern',1880,120],['arch',2150,240],['house',2540,0],['torii',2900,200],['pagoda',3300,-26],['arch',3700,260],['fall',4100,0],['bridge',4330,90],['lantern',4700,160]]},
 aurora:{haz:'ice',wd:[0.8,0.1],plan:[[200,0],[390,-95],[190,0],[300,-55],[130,0],[350,85],[200,0],[380,-95],[340,0],[290,70],[90,0],[310,-60],[90,0],[320,80],[140,0],[380,100],[180,0],[330,-85],[200,0],[340,105],[300,0]],
  g:[0,.016],wall:.7,land:.8,vale:.6,water:-4.6,bc:0x7fb4cc,trees:['pine',.12,.1],lamp:72,far:['peak',760,860,800],feats:[['berg',420,46],['berg',560,70],['nordic',760,0],['bridge',1260,190],['berg',1500,52],['church',1800,-15],['berg',2080,44],['shed',2350,140],['berg',3000,50],['berg',3140,78],['nordic',3300,0],['bridge',3700,170],['berg',4100,48],['church',4420,-15],['berg',4800,50]]},
 flower:{wd:[0.7,0.08],plan:[[190,0],[250,65],[80,0],[200,-35],[70,0],[220,90],[90,0],[240,-45],[60,0],[210,40],[120,0],[210,40],[60,0],[240,-45],[100,0],[240,90],[50,0],[230,-70],[90,0],[240,45],[60,0],[180,-35],[110,0],[240,55],[70,0],[240,-40],[60,0],[230,75],[300,0],[180,-35],[60,0],[230,55],[300,0]],
  g:[0,.012],wall:.25,land:.42,vale:.16,bc:0xf4efe6,trees:['round',.07,.06],rows:['c8302c','e8b828','d8608c','e8e2d4','7a4c9c','d8702c'],feats:[['mill',260,-26],['mill',520,28],['house',760,0],['mill',1150,-28],['bridge',1420,120],['mill',1700,27],['mill',1820,30],['arch',2200,240],['mill',2560,-27],['house',2850,0],['mill',3200,28],['bridge',3600,120],['mill',4000,-27],['mill',4120,-30],['mill',4700,28],['arch',4900,220]]},
 fair:{wd:[0.88,0.1],plan:[[210,0],[190,130],[160,0],[220,55],[110,0],[200,-140],[190,0],[210,145],[90,0],[230,-35],[110,0],[240,-40],[130,0],[190,-120],[380,0],[190,85],[130,0],[180,-90],[160,0],[190,145],[190,0],[180,75],[100,0],[220,-45],[100,0],[210,-130],[300,0]],
  g:[0,.014],town:'brick',river:1,wall:1,water:-4,bc:0x6c8ca4,trees:['round',0,0],lamp:40,feats:[['bigben',260,-27],['ferris',620,70],['tbridge',1050,170],['firework',1250,120],['bigben',1900,-27],['ferris',2300,72],['tbridge',2560,180],['bigben',3250,-27],['firework',3500,120],['tbridge',3760,170],['ferris',4350,70],['bigben',4680,-27]]},
 paris:{wd:[0.95,0.06],plan:[[180,0],[230,90],[210,0],[220,65],[420,0],[230,-75],[230,0],[220,65],[170,0],[250,40],[160,0],[270,35],[220,0],[220,-65],[520,0],[270,55],[190,0],[240,-50],[210,0],[220,75],[210,0],[270,55],[300,0]],
  g:[0,.005],town:'paris',wall:1,water:-5,bc:0xb4a88c,trees:['round',0,0],lamp:36,far:['eiffel',520,600],feats:[['eiffel',420,-95],['triumph',1180,0],['bridge',1750,190],['eiffel',2350,100],['triumph',3560,0],['eiffel',3900,-95],['bridge',4450,200],['triumph',5200,0]]},
 wall:{wd:[0.66,0.06],plan:[[200,0],[160,80],[100,0],[122,-175],[95,0],[118,150],[100,0],[145,-85],[90,0],[130,50],[90,0],[92,-100],[180,0],[108,160],[95,0],[108,-155],[170,0],[110,175],[135,0],[130,-175],[125,0],[128,160],[120,0],[124,-175],[115,0],[116,175],[140,0],[134,-175],[115,0],[116,150],[100,0],[145,-85],[170,0],[76,90],[160,0],[112,-160],[165,0],[114,170],[140,0],[110,-170],[95,0],[112,175],[260,0]],
  g:[.056,.016],wall:.9,land:1,vale:1,trees:['round',.5,.5],gwall:1,feats:[['fort',120,0],['fort',950,0],['fort',1560,0],['pagoda',2000,-22],['fort',3560,0],['fort',4130,0],['fort',5330,0]]},
 iroha:{haz:'leaf',wd:[0.72,0.07],plan:[[200,0],[135,-80],[145,0],[102,150],[75,0],[108,-175],[115,0],[96,175],[85,0],[102,-160],[80,0],[110,175],[170,0],[108,-170],[135,0],[96,155],[85,0],[102,-160],[75,0],[92,160],[80,0],[92,-150],[130,0],[98,160],[80,0],[104,-165],[120,0],[100,170],[80,0],[96,-160],[130,0],[102,150],[85,0],[96,-175],[160,0],[102,175],[125,0],[90,-150],[85,0],[100,170],[110,0],[96,-160],[100,0],[100,180],[260,0]],
  g:[.07,.012],wall:1.6,land:1,vale:1,trees:['round',.8,.7],crowd:1,feats:[['torii',60,20],['fall',400,0],['house',4720,0]]},
 stelvio:{wd:[0.66,0.06],plan:[[200,0],[165,30],[170,0],[72,-95],[185,0],[98,165],[120,0],[94,-170],[115,0],[104,170],[170,0],[104,-170],[125,0],[96,165],[175,0],[102,-170],[215,0],[98,175],[125,0],[94,-165],[195,0],[88,155],[120,0],[106,-175],[110,0],[98,180],[155,0],[104,-175],[155,0],[96,165],[205,0],[100,-165],[160,0],[100,160],[160,0],[100,-180],[135,0],[94,175],[130,0],[102,-165],[260,0]],
  g:[.07,.01],wall:1.4,land:1.1,vale:1,trees:['pine',.16,.12],crowd:1,far:['horn',820,900],feats:[['chalet',60,0],['cable',250,0],['chalet',5180,0]]},
 /* 拉力賽段：碎石路面抓地較低（grip），路面顏色 road，gravel 揚起塵土、不畫車道線 */
 finland:{haz:'mud',roll:.03,wd:[0.7,0.08],plan:[[220,0],[158,23],[51,0],[122,-32],[137,0],[148,36],[62,0],[153,26],[122,0],[252,57],[140,0],[113,65],[64,0],[105,71],[75,0],[150,-58],[157,0],[102,-86],[68,0],[149,29],[50,0],[179,-40],[122,0],[239,-61],[68,0],[175,80],[105,0],[245,-77],[101,0],[127,42],[118,0],[135,-30],[43,0],[165,-42],[76,0],[133,-80],[49,0],[116,64],[68,0],[167,-56],[102,0],[300,0]],g:[0,.03],gravel:1,grip:.8,road:0xccae84,wall:.4,land:.6,vale:.5,water:-9,bc:0x8c7a5c,trees:['pine',1.6,1.5],crowd:1,feats:[['nordic',600,0],['church',3000,-15],['nordic',4200,0],]},
 safari:{haz:'mud',roll:.02,wd:[0.8,0.1],plan:[[220,0],[159,85],[148,0],[273,28],[122,0],[193,64],[87,0],[107,-94],[63,0],[137,105],[95,0],[254,-51],[178,0],[143,91],[72,0],[152,-95],[159,0],[307,59],[249,0],[186,-79],[111,0],[256,58],[214,0],[217,-64],[123,0],[305,51],[295,0],[136,-100],[91,0],[129,-84],[90,0],[142,84],[101,0],[300,0]],g:[0,.012],gravel:1,grip:.78,road:0xa8704a,wall:.15,land:.3,vale:.2,bc:0xb07a50,trees:['round',.07,.06],feats:[['mud',2200,0],['mud',4600,0]]},
 turini:{haz:'ice',wd:[0.62,0.05],plan:[[220,0],[94,152],[121,0],[194,-79],[64,0],[183,-70],[125,0],[154,-68],[105,0],[103,164],[97,0],[150,-95],[82,0],[131,48],[82,0],[175,71],[113,0],[173,108],[106,0],[130,-65],[83,0],[107,-158],[123,0],[162,69],[86,0],[198,95],[88,0],[172,50],[99,0],[139,-59],[82,0],[173,92],[99,0],[153,-91],[139,0],[300,0]],g:[.05,.012],grip:.9,wall:1.2,land:1,vale:1,trees:['pine',.6,.5],crowd:1,feats:[['chalet',60,0],['chalet',2300,0],['chalet',4600,0]]},
 corsica:{roll:.012,wd:[0.6,0.05],plan:[[220,0],[163,55],[46,0],[160,-57],[66,0],[71,81],[28,0],[120,-130],[26,0],[130,128],[22,0],[153,55],[43,0],[135,31],[46,0],[168,-39],[69,0],[71,72],[34,0],[135,31],[49,0],[98,-114],[34,0],[110,72],[30,0],[135,-125],[44,0],[147,41],[33,0],[132,43],[35,0],[88,55],[45,0],[123,-118],[41,0],[77,84],[56,0],[126,-32],[72,0],[132,72],[36,0],[164,-30],[77,0],[177,34],[56,0],[96,-94],[47,0],[76,74],[28,0],[125,-44],[82,0],[139,-42],[83,0],[300,0]],g:[.02,.02],wall:.9,land:.9,vale:1,water:-5,bc:0xb8a888,trees:['round',.35,.3],crowd:1,feats:[['house',300,0],['church',1500,-15],['house',2700,0],['bridge',3500,100],['house',4400,0]]},
 /* 世界賽車場：路線在 circuits.js */
 monaco:{wd:[0.8,0.05],circuit:'monaco',town:'riviera',wall:1,bc:0xb4a88c,trees:['palm',0,0],feats:[['stand',20,-15],['shed',1500,330],['stand',2300,-15]]},
 suzuka:{circuit:'suzuka',wall:.2,land:.16,vale:.14,trees:['round',.5,.5],feats:[['pit',20,18],['stand',30,-15],['ferris',420,70],['stand',640,-15],['bridge',4690,90]]},
 spa:{circuit:'spa',wall:.4,land:.6,vale:.5,trees:['pine',1.5,1.4],feats:[['pit',20,18],['stand',30,-15],['stand',700,-15],['stand',6300,-15]]},
 monza:{circuit:'monza',wall:.2,land:.1,vale:.1,trees:['round',1.3,1.2],feats:[['pit',20,18],['stand',20,-15],['stand',120,-15],['stand',900,-15],['stand',5100,-15]]},
 silver:{circuit:'silver',wall:.2,land:.12,vale:.1,trees:['round',.1,.12],feats:[['pit',5780,18],['stand',5760,-15],['stand',600,-15],['stand',2500,-15],['stand',4300,-15],['stand',5350,-15]]},
 imola:{circuit:'imola',wall:.3,land:.5,vale:.4,trees:['round',1.1,1],feats:[['pit',20,18],['stand',30,-15],['stand',1300,-15],['stand',3700,-15]]},
 portimao:{circuit:'portimao',wall:.3,land:.8,vale:.6,trees:['round',.2,.16],feats:[['pit',20,18],['stand',30,-15],['stand',1100,-15],['stand',3300,-15]]},
 losail:{circuit:'losail',wall:.2,land:.04,vale:.04,bc:0xc9a877,trees:['palm',.03,.03],lamp:34,feats:[['pit',20,18],['stand',30,-15],['stand',2200,-15],['stand',4400,-15]]},
 lemans:{circuit:'lemans',wall:.25,land:.2,vale:.2,trees:['pine',1.4,1.3],lamp:60,crowd:1,feats:[['pit',20,18],['stand',30,-15],['stand',110,-15],['stand',190,-15],['tower',120,44],['ferris',560,80],['tyrebridge',700,0],['stand',860,-15],['camp',980,-30],['stand',1150,-15],['camp',1500,30],['camp',2300,-30],['camp',3300,30],['camp',4600,-30],['camp',6100,30],['house',6950,0],['church',7180,-55],['stand',7040,-15],['house',7260,0],['camp',7700,-30],['stand',8960,-15],['house',9300,0],['stand',9380,-15],['house',9480,0],['camp',10100,30],['stand',10700,-15],['stand',11250,-15],['camp',11900,-30],['stand',13300,-15],['stand',13450,-15]]},
 inter:{circuit:'inter',wall:.4,land:.35,vale:.4,trees:['round',.35,.3],feats:[['pit',4180,18],['stand',20,-15],['stand',4160,-15],['stand',1500,-15],['stand',3300,-15]]}};
const lapOf=k=>COURSES[k].circuit?CIRCUITS[COURSES[k].circuit].L:0,LINE=46;   /* LINE 起終點線位置 */
const lenOf=(k,n=2)=>lapOf(k)?lapOf(k)*n+LINE:COURSES[k].plan.reduce((a,p)=>a+p[0],0);
/* WETG 天氣造成的抓地倍率（1 乾地）、WS 對應的建議車速倍率；PATCH 特殊路面（結冰、積沙、落葉…） */
let SURF=1,WB=null,WETG=1,WS=1,KW=[],PATCH=[];const PRE=40,road=[],bends=[],CPS=[],pace=[],HALF=6.15,LATG=20;let START=66,BONUS=[46,42],PAR0=0,PAR=0;   /* 計時時間依各賽道的理想時間換算 */
let LEN=0,CK='',LOOP=0,TURN=0,LAPS=1,limA=[],lap0=[];
const wr=s=>LOOP?s-Math.floor(s/LOOP)*LOOP:s,dS=d=>LOOP?d-LOOP*Math.round(d/LOOP):d;   /* 換成單圈位置、繞圈後的最短距離 */
function loadCourse(k){if(k===CK)return;CK=k;const c=COURSES[k];SURF=c.grip||1;WB=c.wd||null;road.length=bends.length=pace.length=0;LEN=LOOP=TURN=0;lap0=[];
  if(c.circuit)loadLoop(CIRCUITS[c.circuit]);else{const[g0,g1]=c.g;let x=0,y=0,z=0,a=0,s=0;
  const put=k=>{const g=g0+g1*Math.sin(s*.011)+g1*.5*Math.sin(s*.027)+(s>120?(c.roll??.006)*(Math.sin(s*.043+1)*.7+Math.sin(s*.071)*.5):0);road.push({x,y,z,a,k,g});x-=Math.sin(a+k/2);z+=Math.cos(a+k/2);y-=g;a+=k;s++};
  for(let i=0;i<PRE;i++)put(0);
  for(const[l,deg]of c.plan){if(deg)bends.push({s:LEN,l,deg});const e=34,K=deg?deg*Math.PI/180/(l-e):0;for(let i=0;i<l;i++)put(K*Math.min(1,(i+.5)/e,(l-i-.5)/e));LEN+=l}
  for(let i=0;i<360;i++)put(0)}
  /* 各點的建議車速：彎道向心力上限，再由後往前扣掉煞車距離；封閉賽道多繞一次讓首尾一致 */
  for(const p of road)pace.push(Math.min(70,Math.sqrt(LATG*SURF*.86/Math.max(Math.abs(p.k),1e-4))));
  for(let r=LOOP?2:1;r--;){if(LOOP)pace[LOOP]=pace[0];for(let i=pace.length-2;i>=0;i--)pace[i]=Math.min(pace[i],Math.sqrt(pace[i+1]**2+2*12))}
  for(const b of bends)b.v=bendV(b);
  widths();sideRoom();patches();setLaps(3)}
const bendV=b=>{let m=99;for(let s=b.s+Math.min(30,b.l*.3);s<b.s+b.l*.75;s+=3)m=Math.min(m,paceAt(s));return m};
/* 封閉賽道：控制點以圓滑曲線連起來，每公尺一格 */
function loadLoop(C){const n=C.z.length,L=C.L,P=i=>{i=((i%n)+n)%n;return[-C.p[i*2]*.5,C.z[i]*.2,C.p[i*2+1]*.5]},cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),Q=[];
  for(let i=0;i<n;i++){const[a,b,c,d]=[P(i-1),P(i),P(i+1),P(i+2)];for(let j=0;j<20;j++)Q.push([0,1,2].map(q=>cr(a[q],b[q],c[q],d[q],j/20)))}
  Q.push(Q[0]);const D=[0];for(let i=1;i<Q.length;i++)D.push(D[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][2]-Q[i-1][2]));const T0=D.at(-1),R=[];let q=0;
  for(let i=0;i<L;i++){const d=i*T0/L;while(D[q+1]<d)q++;const t=(d-D[q])/(D[q+1]-D[q]);R.push(Q[q].map((v,e)=>mix(v,Q[q+1][e],t)))}
  let pa=null;const H=[];for(let i=0;i<=L;i++){const u=R[i%L],v=R[(i+1)%L];let a=Math.atan2(-(v[0]-u[0]),v[2]-u[2]);if(pa!==null)while(a-pa>Math.PI)a-=2*Math.PI;if(pa!==null)while(a-pa<-Math.PI)a+=2*Math.PI;H.push(a);pa=a}
  TURN=H[L]-H[0];LOOP=L;const hh=i=>H[((i%L)+L)%L]+Math.floor(i/L)*TURN;
  const sm=i=>{let a=0;for(let j=-6;j<=5;j++)a+=hh(i+j);return a/12};
  for(let i=0;i<=L;i++){const u=R[i%L],v=R[(i+1)%L];road.push({x:u[0],y:u[1],z:u[2],a:sm(i),k:sm(i+1)-sm(i),g:(u[1]-v[1])})}
  /* 找出每一個彎 */
  for(let i=0,b=null;i<=L;i++){const k=i<L?road[i].k:0,on=Math.abs(k)>.0032;if(b&&(!on||Math.sign(k)!==b.q)){b.l=i-b.s;b.deg=b.t*57.3;if(Math.abs(b.deg)>16&&b.l>14)lap0.push({s:b.s,l:b.l,deg:Math.round(b.deg)});b=null}if(on&&!b)b={s:i,t:0,q:Math.sign(k)};if(b)b.t+=k}
  for(let n=0;n<7;n++)for(const b of lap0)bends.push({...b,s:b.s+n*L})}
/* 圈數只影響總長與檢查點，不必重建場景 */
function setLaps(n){CPS.length=0;if(LOOP){LAPS=n;LEN=LOOP*n+LINE;for(let i=1;i<=n;i++)CPS.push(LOOP*i+LINE)}else{LAPS=1;for(const i of[1,2,3])CPS.push(Math.round(LEN*i/3))}
  let par=0;const E=LOOP||LEN;for(let s=0;s<E;s++)par+=1/paceAt(s);if(LOOP)par*=n;PAR=par;PAR0||=par;if(LOOP){const t=(par*1.42+14)/(n+.35);START=Math.round(t*1.35);BONUS=Array(n-1).fill(Math.round(t));return}const q=par/PAR0;START=Math.round(12+54*q);BONUS=[Math.round(46*q),Math.round(42*q)]}
/* 兩側可用寬度：到另一段路的中線為止，兩邊在那裡取相同高度，髮夾彎上下層才會接成自然的坡 */
function sideRoom(){const n=LOOP||road.length,st=4,m=Math.ceil(n/st),o=LOOP?0:PRE;const raw=[[],[]];
  for(let i=0;i<m;i++){const p=road[Math.min(i*st,n-1)],nx=-Math.cos(p.a),nz=-Math.sin(p.a);let B=[[90,0],[90,0]];
    for(let j=0;j<n;j+=6){const q=road[j],dx=q.x-p.x,dz=q.z-p.z,d2=dx*dx+dz*dz;if(d2>32400||d2<90)continue;const dy=q.y-p.y,c=dx*nx+dz*nz;if(LOOP&&Math.abs(dy)>5&&d2<3600&&Math.abs(q.k)<.01)continue;const w=d2/(2*Math.abs(c)+1e-6),e=c<0?0:1;if(w<B[e][0])B[e]=[w,dy/2]}
    raw[0].push(B[0]);raw[1].push(B[1])}
  limA=raw.map(R=>R.map((_,i)=>{let w=0,y=0,c=0;for(let d=-3;d<=3;d++){let i2=LOOP?(i+d+m)%m:clamp(i+d,0,m-1),mn=90;for(let e=-2;e<=2;e++){const i3=LOOP?(i2+e+m)%m:clamp(i2+e,0,m-1);mn=Math.min(mn,R[i3][0])}w+=mn;y+=R[i2][1];c++}return[Math.max(w/c,9.2),y/c]}));limA.o=o}
/* 路寬照真實道路的做法：直線段較窄，急彎加寬（髮夾彎最寬），橋上收窄，每隔一段有避車彎；最後平滑，不會突然變寬變窄 */
function widths(){KW=[];if(!WB)return;const c=COURSES[CK],n=LOOP?Math.ceil(LOOP/4):Math.ceil((LEN+360+PRE)/4),A=[],br=c.feats.filter(f=>f[0]==='bridge'||f[0]==='tbridge');
  for(let i=0;i<n;i++){const s=i*4-(LOOP?0:PRE),r=road[clamp(i*4,0,road.length-1)],h=Math.abs(Math.sin((s/520|0)*12.9898)*43758.5453)%1;let k=WB[0]-.03+WB[1]*(h-.5);
    k+=.26*clamp((Math.abs(r.k)-.008)/.026,0,1);if(br.some(f=>s>f[1]-12&&s<f[1]+f[2]+12))k=Math.min(k,WB[0]-.02);else if(s%520>250&&s%520<296&&Math.abs(r.k)<.004&&!c.town&&!c.city)k+=.17;
    if(!LOOP&&s<230)k=Math.max(k,mix(.86,k,clamp((s-110)/120,0,1)));A.push(clamp(k,.56,1.05))}
  for(let i=0;i<n;i++){let t=0;for(let d=-6;d<=6;d++)t+=A[LOOP?(i+d+n)%n:clamp(i+d,0,n-1)];KW.push(t/13)}}
/* 特殊路面：依風景類型，固定出現在彎道前後。[起點, 長, 橫向中心, 半寬, 抓地倍率] */
const HZ={ice:[.5,'結冰'],sand:[.68,'積沙'],leaf:[.74,'濕落葉'],ash:[.7,'火山灰'],mud:[.62,'泥坑'],water:[.66,'積水']};
function patches(){PATCH=[];const t=COURSES[CK].haz;if(!t)return;const E=LOOP||LEN,gap=t==='ice'?430:380;for(let s=360,i=1;s<E-160;s+=gap+((i*137)%150),i++){const side=i%3===0?0:i%2?1:-1,l=11+(i*7)%9;PATCH.push([s,l,side*2.5*kW(s),(side?1.7:1.45)*(.8+.2*kW(s)),HZ[t][0]])}}
const onPatch=(s,w)=>{if(!PATCH.length)return 1;const r=wr(s);for(const p of PATCH)if(r>p[0]&&r<p[0]+p[1]&&Math.abs(w-p[2])<p[3])return p[4];return 1};
const room=(s,left)=>{const R=limA[left?0:1],m=R.length,u=(wr(s)+limA.o)/4,i=Math.floor(u),f=u-i,a=LOOP?R[((i%m)+m)%m]:R[clamp(i,0,m-1)],b=LOOP?R[(((i+1)%m)+m)%m]:R[clamp(i+1,0,m-1)];return[mix(a[0],b[0],f),mix(a[1],b[1],f)]};
const at=s=>{if(LOOP){const n=Math.floor(s/LOOP),r=s-n*LOOP,i=Math.min(r|0,LOOP-1),f=r-i,p=road[i],q=road[i+1];return{x:mix(p.x,q.x,f),y:mix(p.y,q.y,f),z:mix(p.z,q.z,f),a:p.a+p.k*f+n*TURN,k:p.k,g:p.g}}
  s=clamp(s+PRE,0,road.length-2);const n=s|0,f=s-n,p=road[n],q=road[n+1];return{x:mix(p.x,q.x,f),y:mix(p.y,q.y,f),z:mix(p.z,q.z,f),a:p.a+p.k*f,k:p.k,g:p.g}};
/* 路寬變化：kW(s) 是路寬倍率（1＝原本寬度）。建景用 posB 把路面往內收，物理用 HW(s) 限制可開的範圍 */
const kW=s=>{if(!WB)return 1;const n=KW.length,u=(LOOP?wr(s):clamp(s+PRE,0,(n-1)*4))/4,i=Math.floor(u),f=u-i;return mix(KW[i%n],KW[LOOP?(i+1)%n:Math.min(i+1,n-1)],f)},
  HW=s=>HALF*kW(s),wW=(s,w)=>{if(!WB)return w;const k=kW(s),a=Math.abs(w);return a<=8.3?w*k:Math.sign(w)*(a-8.3*(1-k))},
  posB=(s,w=0,h=0)=>pos(s,wW(s,w),h);
const pos=(s,w=0,h=0)=>{const p=at(s);return[p.x-Math.cos(p.a)*w,p.y+h,p.z-Math.sin(p.a)*w]};
const paceAt=s=>(LOOP?pace[Math.round(wr(s))%LOOP]:pace[clamp(Math.round(s)+PRE,0,pace.length-1)])*WS;
loadCourse('cloud');
