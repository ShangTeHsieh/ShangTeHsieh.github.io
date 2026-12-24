/* ── 4b. 世界賽道：每一種是一列資料 ──
   p 國家 h 地平線 m 中層 z 天頂 g 日光暈 d 日月方向 b 霧色 r 三層遠山 c 低雲 low 地平線下 cov 雲量 mh 遠山高度 sn 雪線 st 星空 city 燈火
   hemi [天光,地光,強度] sun [顏色,強度] land/vale 山側與谷側四段地色 rk 岩石色 tree 樹葉兩色 gr 草兩色(0 為無) drop [顏色,大小,落速,飄動] */
const SCENES={
 dawn:{p:'台灣',course:'cloud',n:'合歡山雲海',cs:1,cov:.5,mh:.8,h:0xffc890,m:0xe88f74,z:0x46749c,g:0xff9a50,d:[-.75,.26,.8],b:0xe8bfa6,r:[0xb99aa0,0x7a7e8c,0x46565e],c:0xffe6d4,low:0xf0c4ac,st:0,city:0,hemi:[0xffe2d0,0x56604a,2],sun:[0xffc08a,4.2],land:[0x50643c,0x5a6d40,0x667846,0x7d8852],vale:[0x84904e,0x64783e,0x526636,0x44562e],rk:0x8a7d70,tree:[0x2f5230,0x44683a],gr:[0x7f8f44,0xa8a055]},
 bosco:{p:'義大利',course:'bosco',n:'塞拉湖密林道',wet:.62,fog:[34,430],cov:.55,mh:.34,h:0xe6e4d4,m:0xa8bccc,z:0x5c86ac,g:0x907040,d:[-.72,.42,.7],b:0xa9b8ae,r:[0x9cb0b0,0x6c8884,0x486258],c:0xffffff,low:0x94a89c,st:0,city:0,hemi:[0xccdce6,0x4a5636,1.7],sun:[0xffd9a0,6],land:[0x34401f,0x3e4c24,0x4a582a,0x5a6632],vale:[0x5a6632,0x46542a,0x384622,0x2e3a1e],rk:0x8a8078,tree:[0x3a5a22,0x6f8c34],bush:[0x34561f,0x7a8c30],gr:[0x4c7028,0x86a03c],drop:[0xc8a040,.08,.5,1.1]},
 sakura:{p:'日本',course:'lake',n:'河口湖環湖路',cov:.36,mh:.3,h:0xe4eef4,m:0x9cc6e6,z:0x3f82c0,g:0x605848,d:[-.5,.6,.8],b:0xd4e2ea,r:[0xa4b8cc,0x7a96a8,0x5c7c74],c:0xffffff,low:0xc4d8e2,water:0x2f6484,st:0,city:0,hemi:[0xf4f8ff,0x7c8a5a,2],sun:[0xfff2de,3.8],land:[0x56743a,0x628240,0x709048,0x88a052],vale:[0x8ea654,0x6e8e46,0x5a7a3c,0x486634],rk:0x857e74,tree:[0xe79ab4,0xf8cbd8],gr:[0x6e9a3c,0x92b04e],drop:[0xffd3df,.1,.9,1.3]},
 sea:{p:'希臘',course:'coast',n:'聖托里尼',cov:.2,mh:.16,h:0xdcecf4,m:0x86bfe8,z:0x2068b4,g:0x605848,d:[-.4,.7,.7],b:0xc8dfec,r:[0x9cb4c4,0x8494a0,0x6e7474],c:0xffffff,low:0x7eb0cc,water:0x0f4e84,st:0,city:0,hemi:[0xf2f8ff,0x9a8a70,2],sun:[0xfff6e6,4.4],land:[0x8d7a5c,0x98845f,0xa58f68,0xb39d74],vale:[0xb39d74,0x9c8560,0x83694e,0x6a5040],rk:0x8a6a54,tree:[0x44663a,0x6a8450],gr:[0xa49a58,0xc4b470]},
 maple:{p:'加拿大',course:'valley',n:'洛磯山楓林',cov:.45,mh:1.15,sn:1,h:0xe6ecee,m:0xa4c4dc,z:0x4a82b4,g:0x806038,d:[-.7,.4,.75],b:0xd0d8dc,r:[0xa4b2c0,0x7c8c9a,0x5a6a66],c:0xffffff,low:0xb8c4c8,st:0,city:0,hemi:[0xf4f4f8,0x7a6844,1.9],sun:[0xffe4b8,4],land:[0x6a6234,0x7a6c38,0x8c7a40,0xa08c4e],vale:[0xa6924e,0x86763e,0x6c6236,0x56522e],rk:0x86817a,tree:[0xc0401e,0xe8962a],gr:[0xa89040,0xc8ac58],drop:[0xd8742e,.12,1.1,1.5]},
 snow:{p:'瑞士',course:'pass',n:'阿爾卑斯山口',cov:.4,mh:1.3,sn:1,h:0xe8eff6,m:0xa4c6e6,z:0x3a74b4,g:0x605040,d:[-.7,.36,.8],b:0xd6e2ec,r:[0xb0c0d2,0x8ca0b6,0x687e92],c:0xffffff,low:0xc8d6e2,st:0,city:0,hemi:[0xe8f2ff,0xa8b4c4,1.9],sun:[0xfff0dc,3.4],land:[0xc4d0da,0xd2dce4,0xe0e7ec,0xeceff2],vale:[0xeceff2,0xdae2e8,0xc8d3dc,0xb4c2cd],rk:0x6e6a68,tree:[0x2c4636,0x4a6452],gr:0,snowy:1,drop:[0xffffff,.09,1.8,.7]},
 night:{p:'台灣',course:'city',n:'台北夜色',cov:.45,mh:.5,h:0x4a4a64,m:0x232c4a,z:0x0a1024,g:0x8090b0,d:[-.45,.46,.8],b:0x2a3048,r:[0x2c3450,0x1e2740,0x141c30],c:0x1a2238,low:0x10182a,st:.5,city:1,hemi:[0xa8b8e0,0x78706c,2.9],sun:[0xa8c0f0,1.1],land:[0x33443e,0x3a4c44,0x42544a,0x4c5e50],vale:[0x4c5e50,0x42544a,0x3a4c44,0x33443e],rk:0x50555c,tree:[0x1d4a3c,0x26594a],gr:0},
 tea:{p:'台灣',course:'tea',n:'阿里山螺旋道',fog:[30,380],cov:.6,mh:.7,h:0xe8eee8,m:0xb8ccd0,z:0x7498b0,g:0x50503c,d:[-.6,.5,.75],b:0xd4ded8,r:[0xa8bcb4,0x7e9a8c,0x587868],c:0xffffff,low:0xc8d6cc,st:0,city:0,hemi:[0xf2f6f4,0x74844c,2.1],sun:[0xfff2d8,2.9],land:[0x4f6c34,0x5c7a3a,0x6a8840,0x809a4c],vale:[0x86a04e,0x688840,0x547438,0x46622e],rk:0x7c7464,tree:[0x2f5a34,0x4a7440],gr:[0x6c9038,0x8ca848]},
 canyon:{p:'美國',course:'canyon',n:'紀念碑谷 8 字道',cov:.22,mh:.28,h:0xf0dcc4,m:0xa8c4dc,z:0x3a74b4,g:0x806040,d:[-.7,.34,.8],b:0xe4c8ac,r:[0xb88c78,0x9c6450,0x7c4a3c],c:0xf4d8bc,low:0xc89070,st:0,city:0,hemi:[0xf4ece4,0x9a5838,1.8],sun:[0xffd4a0,4.4],land:[0x90583e,0x9c6446,0xaa7250,0xb8845e],vale:[0xbc8a64,0xa87452,0x925e42,0x7e4e36],rk:0x92543c,tree:[0x3c5838,0x546c44],gr:[0xa08a4c,0xb89c5c]},
 lava:{p:'美國夏威夷',course:'lava',n:'基拉韋亞火口環道',cov:.7,mh:.45,h:0xe88a58,m:0x7c4848,z:0x2c2a3c,g:0xb04818,d:[-.75,.24,.75],b:0x7c5048,r:[0x74504c,0x50383c,0x34282c],c:0xa06050,low:0x6a342a,water:0xff8a3c,st:0,city:0,hemi:[0xf0c8b4,0xb0583c,3],sun:[0xffa870,3.2],land:[0x4c4440,0x58504a,0x645a54,0x70645a],vale:[0x70645a,0x5a524e,0x4a4442,0x3c3836],rk:0x544c48,tree:[0x5a4e44,0x44403c],gr:0,drop:[0xffa040,.09,-1.3,1.6]},
 dune:{p:'埃及',course:'dune',n:'吉薩金字塔',cov:.12,mh:.1,h:0xf4e6cc,m:0xc4d4dc,z:0x4c8cc4,g:0x705830,d:[-.45,.6,.75],b:0xead8b8,r:[0xd4b890,0xc4a274,0xb08c5c],c:0xf4e2c4,low:0xdcc094,st:0,city:0,hemi:[0xfaf4e8,0xc09858,1.9],sun:[0xffeec8,4.5],land:[0xc09a60,0xcaa468,0xd4b074,0xdcba80],vale:[0xdcba80,0xceaa6c,0xbe985c,0xae884e],rk:0xb89462,tree:[0x3e5a30,0x586e3c],gr:[0xb09a58,0xc8b070],drop:[0xf0d8a8,.05,.25,7]},
 bamboo:{p:'日本',course:'bamboo',n:'京都嵐山竹林',fog:[35,380],cov:.45,mh:.4,h:0xeaf0e0,m:0xb8d0d0,z:0x6494b0,g:0x606038,d:[-.5,.62,.75],b:0xd2decc,r:[0xa0b8a0,0x7c9a80,0x567660],c:0xffffff,low:0xc0d0b8,st:0,city:0,hemi:[0xf4f8ee,0x748444,2],sun:[0xfff2cc,3.4],land:[0x4c6630,0x587438,0x66823e,0x7c964a],vale:[0x80984a,0x64803c,0x506c32,0x42582a],rk:0x7c7666,tree:[0x7c9c3c,0x6c9434],gr:[0x6c8c34,0x8ca446],drop:[0xb4c868,.1,1,1.5]},
 aurora:{p:'冰島',course:'aurora',n:'冰島極光',au:1,cov:.2,mh:.9,sn:1,h:0x2c5c68,m:0x10283e,z:0x050c1e,g:0x405868,d:[-.45,.42,.85],b:0x243f50,r:[0x3c5a6c,0x28445a,0x1a3042],c:0x5a7c8c,low:0x1c3442,water:0x123a50,st:1,city:0,hemi:[0xa8d0dc,0x6c8694,2.3],sun:[0xb4e8e0,1.5],land:[0x90a6b4,0xa0b4c0,0xb0c2cc,0xc4d2da],vale:[0xc4d2da,0xacbeca,0x94aab8,0x7e96a6],rk:0x3c4450,tree:[0x24443c,0x3a5c50],gr:0,snowy:1,drop:[0xffffff,.07,.8,.6]},
 flower:{p:'荷蘭',course:'flower',n:'小孩堤防風車',cov:.5,mh:.04,h:0xe6eff4,m:0xa4c8e4,z:0x3e80c0,g:0x585040,d:[-.5,.6,.7],b:0xd2e0e6,r:[0xa4bcb8,0x86a48c,0x688c5c],c:0xffffff,low:0xb0ccb4,st:0,city:0,hemi:[0xf6faff,0x7c9048,2.1],sun:[0xfff6e2,3.9],land:[0x587c34,0x64883a,0x729642,0x88a64e],vale:[0x88a64e,0x709442,0x608636,0x527830],rk:0x847c6c,tree:[0x3e6a30,0x5c8840],gr:[0x6c9a38,0x90b04c]},
 fair:{p:'英國',course:'fair',n:'倫敦環城',cov:.5,mh:.03,h:0xf0a87c,m:0x8a6c94,z:0x2a3468,g:0xd07848,d:[-.6,.16,.8],b:0x8c7484,r:[0x7c6880,0x5c5070,0x443e5c],c:0x8c6c78,low:0x4c4458,water:0x2a3a58,st:.25,city:.6,hemi:[0xe0ccdc,0x94807c,3.1],sun:[0xffb484,2.6],land:[0x586048,0x626a4e,0x6c7454,0x787e5a],vale:[0x787e5a,0x6c7454,0x626a4e,0x586048],rk:0x7c766e,tree:[0x3a5634,0x54703e],gr:0},
 paris:{p:'法國',course:'paris',n:'巴黎環城',cov:.42,mh:.03,h:0xf4ddc0,m:0xb4c4d8,z:0x5484b8,g:0xa07048,d:[-.6,.36,.75],b:0xdccdbc,r:[0xb4b0ac,0x9c9c94,0x848a7c],c:0xfff0dc,low:0xb8b4a0,water:0x46645c,st:0,city:0,hemi:[0xf6f0ea,0x8a8070,1.9],sun:[0xffdcae,4],land:[0x6c8040,0x748846,0x80924c,0x8c9c54],vale:[0x8c9c54,0x80924c,0x748846,0x6c8040],rk:0x9c9484,tree:[0x4a7034,0x6c8c44],gr:0},
 wall:{p:'中國',course:'wall',n:'萬里長城',cov:.4,mh:.95,h:0xf0dcc0,m:0xb0c0cc,z:0x5c88b0,g:0x906840,d:[-.7,.38,.75],b:0xdccdb8,r:[0xac9c94,0x8a8278,0x666c58],c:0xfff0dc,low:0xc4baa4,st:0,city:0,hemi:[0xf4efe8,0x7a6c44,1.9],sun:[0xffdca8,4],land:[0x5e6832,0x6c7238,0x7c7e40,0x90904e],vale:[0x948f4e,0x7a7a3e,0x646a34,0x525a2c],rk:0x8c8270,tree:[0x5c7030,0xb08434],gr:[0x9a9444,0xb8a858]}};
/* 由現有風景調整出的新地點：[代號, 以誰為底, 改動] */
for(const[k,b,o]of[
 ['ring','bosco',{p:'德國',course:'ring',n:'黑森林環道',wet:.2,mh:.3,cov:.5,fog:[60,620],h:0xe8e4d0,m:0xa4bccc,z:0x5484ac,tree:[0x24421f,0x4a6a2c]}],
 ['beiyi','maple',{p:'台灣',course:'beiyi',n:'北宜九彎十八拐',mh:.5,sn:0,cov:.5,h:0xe4ece8,m:0xa0c0d0,z:0x4c84b0,land:[0x3a5a2a,0x446630,0x527438,0x648644],vale:[0x688c48,0x527438,0x42602e,0x345026],tree:[0x2c5a28,0x5c8c3c],gr:[0x5c8c38,0x8cac50],drop:[0x9cb850,.07,.6,1.1]}],
 ['iroha','maple',{p:'日本',course:'iroha',n:'日光伊呂波坂',mh:.6,sn:0,cov:.5,h:0xf0e0c4,m:0xb0c4d4,z:0x5484b0,d:[-.6,.5,.7],b:0xdcd0bc}],
 ['stelvio','snow',{p:'義大利',course:'stelvio',n:'斯泰爾維奧山口',cov:.3,mh:1.4,snowy:0,drop:null,land:[0x5c6c3c,0x687840,0x788848,0x8c9858],vale:[0x8c9858,0x728244,0x5e6e3a,0x4c5a30],gr:[0x7c9044,0x9cac5c],rk:0x86807a,hemi:[0xf0f6ff,0x7c8458,2]}],
 ['monaco','sea',{p:'摩納哥',course:'monaco',n:'蒙地卡羅街道賽',mh:.7,cov:.22,low:0x8cb0c4,b:0xd0e0e8,r:[0xa4b4bc,0x8c9890,0x707c68],land:[0x6c7448,0x788050,0x888c5c,0x989868],vale:[0x989868,0x848858,0x70784c,0x606a42],tree:[0x3c6034,0x5c7c44],gr:0}],
 ['suzuka','sakura',{p:'日本',course:'suzuka',n:'鈴鹿 8 字賽道',mh:.35,cov:.4,low:0x94ac7c,c:0xc4d4bc,tree:[0x3c6a34,0x5c8844],drop:null}],
 ['spa','maple',{p:'比利時',course:'spa',n:'斯帕森林賽道',mh:.3,sn:0,cov:.62,h:0xdce4e8,m:0xa4b8c8,z:0x5c80a4,b:0xc4d0d4,low:0x7c9474,land:[0x486030,0x547038,0x648044,0x789050],vale:[0x789050,0x608040,0x507034,0x40582a],tree:[0x24462c,0x3c5c38],gr:[0x6c8c3c,0x8ca44c],drop:null}],
 ['monza','dawn',{p:'義大利',course:'monza',n:'蒙札高速賽道',cs:0,mh:.22,cov:.35,h:0xf8dcb0,m:0xb4c0cc,z:0x5084b4,g:0xb08048,d:[-.6,.38,.75],b:0xe0d0b4,r:[0xb4b4ac,0x94a08c,0x748464],low:0x9cae74,hemi:[0xf6f0e4,0x7c8450,2],sun:[0xffe0a8,4.1],land:[0x587834,0x64843a,0x729044,0x84a050],vale:[0x84a050,0x6e8c42,0x5e7e38,0x50702f],tree:[0x3a6a2c,0x6c8c3c],gr:[0x789c3c,0x98b04c]}],
 ['silver','flower',{p:'英國',course:'silver',n:'銀石賽道',cov:.7,h:0xe4e8ec,m:0xb4c4d0,z:0x6c90b4,b:0xd0d8dc,low:0x94ac7c,drop:null,sun:[0xfff6ea,3]}],
 ['inter','canyon',{p:'巴西',course:'inter',n:'英特拉格斯賽道',mh:.16,cov:.55,h:0xe8ecec,m:0x9cc0dc,z:0x3c78b4,b:0xd4dcdc,r:[0xa4b4b0,0x84988c,0x64806c],low:0x90a868,hemi:[0xf6faff,0x80803c,2],sun:[0xfff0d4,4.2],land:[0x5c7430,0x6c8238,0x7c9044,0x949c54],vale:[0x949c54,0x788c40,0x647c36,0x546c2e],rk:0x9c6444,tree:[0x2f6428,0x548434],gr:[0x7c9c3c,0xa0ac4c]}],
 ['imola','monza',{p:'義大利',course:'imola',n:'伊莫拉賽道',mh:.4,cov:.45}],
 ['portimao','sea',{p:'葡萄牙',course:'portimao',n:'波爾蒂芒賽道',mh:.3,cov:.25,land:[0x7c7448,0x887e4e,0x948a58,0xa49862],vale:[0xa49862,0x8c8250,0x7a7246,0x6a643c]}],
 ['losail','night',{p:'卡達',course:'losail',n:'盧賽爾夜賽',city:.35,mh:.02,cov:.15,land:SCENES.dune.land,vale:SCENES.dune.vale,rk:SCENES.dune.rk,gr:0}],
 ['lemans','fair',{p:'法國',course:'lemans',n:'薩爾特賽道（利曼 24 小時）',city:.12,mh:.05,cov:.45}],
 ['sarthe','lemans',{course:'sarthe',n:'薩爾特精華版'}],
 ['khh','fair',{p:'台灣',course:'khh',n:'高雄港都環城',mh:.12,h:0xffb070,m:0xc87c94,z:0x3c4c8c,d:[.55,.2,.8],b:0xa88c98,water:0x2c4c6c,tree:[0x3c6434,0x5c8444]}],
 ['taipei','night',{p:'台灣',course:'taipei',n:'台北環城',city:.7,tree:[0x3a6a34,0x5c8c48],h:0x6c5a78,m:0x303460,z:0x101430,b:0x343c58,hemi:[0xb0bce4,0x807870,3.2]}],
 ['vegas','night',{p:'美國',course:'vegas',n:'拉斯維加斯大道',city:.8,mh:.3,cov:.12,h:0x5c4468,m:0x28244c,z:0x0c0e24,b:0x3c3450,hemi:[0xc8b0d8,0x907868,3.2],tree:[0x3c6434,0x5c8444]}],
 ['marina','night',{p:'新加坡',course:'marina',n:'濱海灣夜賽',city:.9,mh:.02,water:0x18344c,b:0x2c4058,hemi:[0xb0c8e0,0x7c7c78,3.2],tree:[0x2c5a3a,0x4c7a48]}],
 ['finland','spa',{p:'芬蘭',course:'finland',n:'芬蘭千湖拉力',mh:.15,cov:.5,water:0x2f5a74}],
 ['safari','dune',{p:'肯亞',course:'safari',n:'肯亞草原拉力',mh:.35,cov:.35,land:[0x9c7a48,0xa88650,0xb4925a,0xc0a064],vale:[0xc0a064,0xa88a52,0x947846,0x80683c],gr:[0xa49448,0xbcac5c],tree:[0x56702f,0x728c44]}],
 ['turini','snow',{p:'摩納哥',course:'turini',n:'蒙地卡羅拉力',mh:1.1}],
 ['corsica','sea',{p:'法國',course:'corsica',n:'科西嘉拉力',mh:.9,cov:.3,land:[0x5c6a3c,0x687644,0x76824c,0x868e56],vale:[0x868e56,0x727e48,0x62703e,0x546234],tree:[0x3c5a2c,0x587438],gr:[0x6c7c3c,0x8c9448]}]])SCENES[k]={...SCENES[b],...o};
/* 練習場不列入賽道清單、隨機抽選與觀賞模式 */Object.defineProperty(SCENES,'school',{value:{...SCENES.silver,course:'school',p:'駕駛學校',n:'甩尾練習場'},enumerable:false});
const ENDU=['lemans','sarthe','losail','imola','portimao'],RALLY=['turini','finland','corsica','safari'],TECH=['beiyi','ring','corsica','bamboo'],TOUR=['khh','taipei','paris','fair','vegas','marina'],CIRCS=Object.keys(SCENES).filter(k=>COURSES[SCENES[k].course].circuit&&!ENDU.includes(k)&&!TOUR.includes(k)&&k!=='ring'),isCir=k=>!!COURSES[SCENES[k]?.course]&&!!loopOf(COURSES[SCENES[k].course]);
const SK=sky.material;
SK.uniforms=Object.fromEntries(['h','m','z','g','b','c','low','r0','r1','r2'].map(k=>[k,{value:new T.Vector3()}]));Object.assign(SK.uniforms,{sd:{value:new T.Vector3()},nt:{value:cloudT}});for(const k of['st','city','au','tm','cov','mh','sn','cs'])SK.uniforms[k]={value:0};
SK.fragmentShader=`varying vec3 d;uniform vec3 h,m,z,g,b,c,low,r0,r1,r2,sd;uniform float st,city,au,tm,cov,mh,sn,cs;uniform sampler2D nt;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float spark(vec2 p,float n){vec2 i=floor(p),f=fract(p)-.5;vec2 o=vec2(hash(i+3.),hash(i+7.))-.5;return step(n,hash(i))*smoothstep(.12,.02,length(f-o*.6));}
 float cl(vec2 p){return texture2D(nt,p).g*.52+texture2D(nt,p*2.9+.3).g*.26+texture2D(nt,p*.31).r*.4+texture2D(nt,p*9.).g*.1-.14;}
 /* 遠山稜線：取整數倍週期，環繞一圈不會有接縫 */
 float rg(float u,float k,float p){float q=texture2D(nt,vec2(u*k,p)).r,w=texture2D(nt,vec2(u*k*3.,p+.3)).g,e=texture2D(nt,vec2(u*k*9.,p+.6)).g;return smoothstep(.3,.72,q)*.62+abs(w-.5)*.75+e*.12;}
 vec3 hill(vec3 o,vec3 r,float u,float y,float H,float base,float hz,float k,float p){float t=base+H*rg(u,k,p);float a=smoothstep(.0016,-.0016,y-t);float e=texture2D(nt,vec2(u*k*7.,y*9.+p)).g-texture2D(nt,vec2(u*k*7.+.02,y*9.+p+.03)).g;vec3 q=r*(1.+e*2.2);float s=sn*smoothstep(.28,.62,(y-base)/H*1.1+e*1.6);q=mix(q,vec3(.93,.95,1.)*mix(vec3(1.),h,.35)*(.9+e*1.6)*mix(1.,.38,step(.6,st)),s);return mix(o,mix(b,q,smoothstep(base-.06,base+H*.8+hz,y)),a);}
 void main(){vec3 n=normalize(d);float a=atan(n.x,n.z),u=a/6.28318,y=n.y;
 vec3 o=mix(h,m,smoothstep(-.02,.3,y));o=mix(o,z,smoothstep(.12,.85,y));vec3 S=normalize(sd);float q=max(0.,dot(n,S));
 o+=g*(pow(q,6.)*.28+pow(q,48.)*.4)*mix(1.,.3,step(.4,st));
 o+=st*(spark(vec2(a*60.,y*80.),.84)+spark(vec2(a*130.,y*170.),.9)*.6)*smoothstep(.06,.35,y)*vec3(.9,.95,1.);
 vec3 dc=mix(vec3(1.,.97,.9),vec3(.95,.97,1.),step(.4,st));o=mix(o,dc,smoothstep(.99935,.9996,q));
 if(au>0.){for(int i=0;i<3;i++){float j=float(i),w=.16+.1*j+.06*sin(a*(2.+j)+tm*.11+j*2.)+.03*sin(a*(7.+j*3.)-tm*.17),k=y-w;float v=smoothstep(-.02,.03,k)*exp(-max(k,0.)*(4.5+j))*(.45+.55*texture2D(nt,vec2(u*(22.+j*9.)+tm*.004,.2+j*.3)).g*1.5)*smoothstep(-.4,.5,sin(a*(1.5+j*.6)+j*1.9+tm*.05));o+=au*v*mix(vec3(.1,.85,.45),vec3(.5,.2,.7),clamp(k*2.8+j*.14,0.,1.))*.85;}}
 if(y>.015){vec2 p=n.xz/(y+.16)*.16+tm*.0006;float D=cl(p),L=cl(p+S.xz*.035),f=smoothstep(.02,.16,y);float A=smoothstep(.78-cov*.55,1.02-cov*.5,D)*f;float lt=clamp(.62+(D-L)*3.4+(1.-D)*.35,0.,1.25);vec3 W=mix(mix(m,z,.35)*.82,mix(vec3(1.),h,.45)*1.04,lt);W+=g*pow(q,8.)*.35;W=mix(W,mix(z,h,.28)*(.65+lt*.5),step(.4,st));o=mix(o,W,A*.92);}
 o=hill(o,r0,u,y,.2*mh,-.015,.03,3.,.12);o=hill(o,r1,u,y,.14*mh+.006,-.025,.02,4.,.47);o=hill(o,r2,u,y,.085*mh+.008,-.035,.015,6.,.81);
 float k=-.012+.03*(texture2D(nt,vec2(u*8.,.4+tm*.0004)).g-.5);float sea=cs*smoothstep(.02,-.015,y-k);vec2 p2=n.xz/(abs(y)+.05)*.05;float w2=texture2D(nt,p2).g*.6+texture2D(nt,p2*3.).g*.4;o=mix(o,mix(low,c,smoothstep(.35,.62,w2)),sea);
 o=mix(o,low,(1.-cs)*smoothstep(-.015,-.12,y));
 o+=city*(spark(vec2(a*70.,y*150.),.72)+spark(vec2(a*120.,y*260.),.8)*.7)*smoothstep(.004,-.02,y)*smoothstep(-.2,-.05,y)*vec3(1.,.75,.4);
 o=mix(o/12.92,pow((max(o,0.)+.055)/1.055,vec3(2.4)),step(.04045,o));gl_FragColor=vec4(o,1.);
 #include <colorspace_fragment>
 }`;SK.needsUpdate=true;
/* 夜間車燈：只有夜景才加入場景 */
const beam=new T.SpotLight(0xfff0d8,75,120,.5,.75,.8);beam.visible=false;scene.add(beam,beam.target);
/* 花瓣、落葉、雪：在鏡頭周圍循環飄落 */
const FN=420,FB=44,fP=new Float32Array(FN*3).map(()=>Math.random()*FB),fG=new T.BufferGeometry();fG.setAttribute('position',new T.BufferAttribute(new Float32Array(FN*3),3));
const fM=new T.Points(fG,new T.PointsMaterial({map:dotT,size:.16,transparent:true,opacity:.9,depthWrite:false}));fM.frustumCulled=false;fM.visible=false;scene.add(fM);let fT=0;
function weather(dt){const S=SCENES[scn];worldTick(dt);envFrame(dt);SK.uniforms.tm.value=wTime;followSun({x:drawMe.p.x,y:drawMe.p.y,z:drawMe.p.z},at(me.s).a);if(!S.drop)return;fT+=dt;const a=fG.attributes.position.array,c=[cam.position.x,cam.position.y,cam.position.z];
  for(let i=0;i<FN;i++){fP[i*3+1]-=S.drop[2]*dt*(.7+i%5*.15);fP[i*3]+=Math.sin(fT*1.3+i)*S.drop[3]*dt;for(let k=0;k<3;k++){const v=fP[i*3+k]-c[k];a[i*3+k]=c[k]+((v%FB)+FB)%FB-FB/2}}fG.attributes.position.needsUpdate=true}
let scn='';
const vec=(u,c)=>{u.value.set((c>>16)/255,(c>>8&255)/255,(c&255)/255)};
function setScene(k){if(k===scn||!SCENES[k])return;scn=k;const S=SCENES[k],U=SK.uniforms;
  for(const x of['h','m','z','g','b','c','low'])vec(U[x],S[x]);S.r.forEach((c,i)=>vec(U['r'+i],c));U.sd.value.set(...S.d);for(const x of['st','city','au','cov','mh','sn','cs'])U[x].value=S[x]||0;
  scene.fog.color.set(S.b);hemi.color.set(S.hemi[0]);hemi.groundColor.set(S.hemi[1]);hemi.intensity=S.hemi[2];sun.color.set(S.sun[0]);sun.intensity=S.sun[1];sunDir.set(S.d[0],Math.max(.42,S.d[1]),S.d[2]).normalize();
  scene.fog.near=S.fog?.[0]??60;scene.fog.far=S.fog?.[1]??620;loadCourse(S.course);showWorld(k);bakeSky();
  beam.visible=S.st>0;beam.intensity=75;roadM.roughness=.86;roadM.envMapIntensity=.35;roadM.color.setScalar(1);fM.visible=!!S.drop;if(S.drop){fM.material.color.set(S.drop[0]);fM.material.size=S.drop[1]*1.7}}
setScene('dawn');
