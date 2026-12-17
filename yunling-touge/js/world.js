/* ── 4b. 風景：每一種是一列資料，加新風景只要加一列 ──
   h 地平線 m 中層 z 天頂 g 日光暈 d 日月方向 b 霧色 r 三層遠山 c 雲海 low 雲海下方 st 星空 city 城市燈火
   hemi [天光,地光,強度] sun [顏色,強度] land/vale 山側與谷側四段地色 tree 樹冠兩層 round 闊葉樹 drop [顏色,大小,落速,飄動] */
const SCENES={
 dawn:{course:'cloud',n:'雲海日出',h:0xffc28f,m:0xf5785c,z:0x3b788c,g:0xff8c40,d:[-.75,.17,.8],b:0xf8c4a6,r:[0xb88080,0x666e75,0x2b575c],c:0xffdec4,low:0xf5bd9e,st:0,city:0,hemi:[0xffe6d2,0x3c6a5e,2.1],sun:[0xffc79a,2.7],land:[0x2c6550,0x34745a,0x3e8260,0x5b9560],vale:[0x6d9a5c,0x3f8260,0x33705a,0x2b6152],tree:[0x1f5646,0x2a6a52]},
 sakura:{course:'lake',n:'櫻湖小徑',h:0xfde6e4,m:0xa9d3ea,z:0x4f9fd0,g:0x6a6050,d:[-.5,.5,.8],b:0xf6dfe2,r:[0xb9c4d8,0x93a9bd,0x6f9a86],c:0xf3e4ea,low:0xd8e4ec,water:0x8cc3dc,st:0,city:0,hemi:[0xffffff,0x9fb88a,2.5],sun:[0xfff1dc,2.6],land:[0x5f9a5a,0x6dab5f,0x7fbb66,0x9acb74],vale:[0xa4cf7a,0x7fbb66,0x68a55e,0x569254],tree:[0xee9fb8,0xf9c3d2],round:1,drop:[0xffd3df,.16,.9,1.3]},
 sea:{course:'coast',n:'碧海岸線',h:0xd8f1f5,m:0x7fc8ea,z:0x1f78c2,g:0x506070,d:[-.4,.62,.7],b:0xcfeaf0,r:[0x8fb9cc,0x5e9aa6,0x2f7d72],c:0xb9e0ea,low:0x8fcbe0,water:0x2b9cc0,st:0,city:0,hemi:[0xffffff,0x6fa58a,2.5],sun:[0xfffaf0,3],land:[0x2f8558,0x3b9760,0x52aa62,0x7cc069],vale:[0x8cc46a,0x52aa62,0x38925c,0x2b7d56],tree:[0x2c9a5c,0x3fae66]},
 maple:{course:'valley',n:'楓谷溪流',h:0xffe2a8,m:0xf0b470,z:0x6f9fb5,g:0xb88838,d:[-.7,.3,.75],b:0xf6d9a8,r:[0xc99a78,0xa8705a,0x7c4b3c],c:0xffeccb,low:0xeec998,st:0,city:0,hemi:[0xfff0d4,0x8a6a44,2.2],sun:[0xffd08a,2.9],land:[0x7c6a3a,0x927640,0xa8854a,0xbf9a55],vale:[0xc4a25a,0xa07c45,0x83693c,0x6a5a38],tree:[0xc8402a,0xe88a2e],round:1,drop:[0xe8642e,.17,1.1,1.5]},
 snow:{course:'pass',n:'雪嶺髮夾',h:0xf2f4f8,m:0xb9d2e6,z:0x5f8fb8,g:0x5a4c38,d:[-.7,.28,.8],b:0xe4ecf2,r:[0xb4c6d8,0x8fa8c0,0x6a88a2],c:0xffffff,low:0xd8e4ec,st:0,city:0,hemi:[0xf4f8ff,0xb8c8d8,2.3],sun:[0xfff0dc,2.1],land:[0xd2dfe8,0xdfe9f0,0xe8f0f5,0xf4f8fa],vale:[0xf4f8fa,0xe2ebf1,0xd4e0e8,0xc6d5e0],tree:[0x4f7f86,0xe6f0f4],drop:[0xffffff,.13,2,.7]},
 night:{course:'city',n:'星夜都會',h:0x35506e,m:0x1c2f52,z:0x0a1430,g:0x9fc0ff,d:[-.45,.42,.8],b:0x24385a,r:[0x2c4468,0x1e3253,0x13233c],c:0x1a2c48,low:0x101d33,st:1,city:1,hemi:[0x9fbcf0,0x2c4468,1.5],sun:[0xb4ceff,1.2],land:[0x2c5a58,0x346862,0x3c7468,0x4c8270],vale:[0x4c8270,0x3a7066,0x30605c,0x284f52],tree:[0x1d4a4c,0x26595a]},
 tea:{course:'tea',n:'茶山薄霧',fog:[40,300],h:0xe9f1e4,m:0xc4dcd2,z:0x7fb0b4,g:0x5a5840,d:[-.6,.4,.75],b:0xdfeae0,r:[0xb4ccc0,0x93b5a2,0x6c9880],c:0xffffff,low:0xd6e4da,st:0,city:0,hemi:[0xffffff,0x94ae7c,2.4],sun:[0xfff4dc,1.9],land:[0x4f8a4c,0x5d9a50,0x6cab54,0x88be62],vale:[0x92c468,0x74b058,0x5c9a50,0x4c8648],tree:[0x3f8550,0x56995a]},
 canyon:{course:'canyon',n:'赤岩峽谷',h:0xffd2a0,m:0xf29a6a,z:0x5a86a8,g:0x9a6030,d:[-.7,.24,.8],b:0xf3bd94,r:[0xc98c70,0xa86048,0x7a3f34],c:0xf0c09a,low:0xd89a70,st:0,city:0,hemi:[0xffead2,0x9a5c3c,2.1],sun:[0xffc890,2.8],land:[0xa8553a,0xb86244,0xc8744e,0xd68c5c],vale:[0xdc9a68,0xc47250,0xa85a40,0x8e4a38],tree:[0x4f8a58,0x5f9a60]},
 lava:{course:'lava',n:'熔岩火山',h:0xff9a58,m:0xb04a3a,z:0x33243a,g:0xb04818,d:[-.75,.2,.75],b:0xa25a46,r:[0x84504a,0x5a383e,0x38282f],c:0xc87050,low:0x8a3a2c,water:0xff8030,st:0,city:0,hemi:[0xffd0ac,0x9a4028,2.1],sun:[0xffa868,2.4],land:[0x4a3e42,0x564648,0x64504e,0x745c56],vale:[0x6e5650,0x5a4846,0x483c40,0x3a3034],tree:[0x54423a,0x3f3230],drop:[0xffa040,.15,-1.3,1.6]},
 dune:{course:'dune',n:'沙丘古城',h:0xfff0cc,m:0xf2d49a,z:0x5aa4cc,g:0x705428,d:[-.45,.55,.75],b:0xf6e2b8,r:[0xe2c18a,0xd2a86c,0xbd8f56],c:0xfbe8c4,low:0xefd0a0,st:0,city:0,hemi:[0xfff6e2,0xd8aa68,2.4],sun:[0xfff0cc,2.8],land:[0xd4a868,0xdcb474,0xe4c084,0xeccd96],vale:[0xeccd96,0xe0bb7e,0xd2a96a,0xc49a5c],tree:[0x4f9450,0x68aa58],drop:[0xf8e0b0,.09,.25,7]},
 bamboo:{course:'bamboo',n:'竹林古寺',fog:[45,340],h:0xf4f7dc,m:0xc4e2c0,z:0x6cb0a6,g:0x6a6838,d:[-.5,.5,.75],b:0xe2efce,r:[0xb4d0a8,0x8ab48a,0x5e9468],c:0xfafcea,low:0xd2e6c4,st:0,city:0,hemi:[0xffffff,0x9cb870,2.4],sun:[0xfff4c8,2.5],land:[0x55843e,0x639548,0x73a652,0x8cba62],vale:[0x90bc64,0x74a552,0x5f9146,0x4e7e3c],tree:[0x7fb04a,0x9ccf60],drop:[0xc8e080,.14,1,1.5]},
 aurora:{course:'aurora',n:'極光冰原',au:1,h:0x4a8898,m:0x1a3f62,z:0x081430,g:0x406878,d:[-.45,.34,.85],b:0x3a6478,r:[0x5c8aa0,0x3e6886,0x284a66],c:0x7aa6b8,low:0x2c5064,water:0x3f86a4,st:1,city:0,hemi:[0xc4e8f4,0x6a9ab4,1.9],sun:[0xb8f0e0,1.5],land:[0x9cc0d0,0xaccdda,0xbcdae6,0xd2e8f0],vale:[0xd2e8f0,0xbad6e2,0xa6c8d6,0x92b8c8],tree:[0x2f6266,0xc2dce4],drop:[0xffffff,.1,.8,.6]},
 flower:{course:'flower',n:'風車花田',h:0xeef8fb,m:0xa4daf4,z:0x3c90d8,g:0x585038,d:[-.5,.6,.7],b:0xe2f2f4,r:[0xb4d4d8,0x94c0a4,0x74a868],c:0xffffff,low:0xc8e4d0,st:0,city:0,hemi:[0xffffff,0xa8cc78,2.5],sun:[0xfff8e4,2.7],land:[0x62a84c,0x70b454,0x80c05e,0x98cc6c],vale:[0x98cc6c,0x80c05e,0x70b254,0x60a24a],tree:[0x4f9a4a,0x6cb458],round:1,drop:[0xfff4c0,.12,.5,1.8]},
 fair:{course:'fair',n:'海濱樂園',h:0xc87a9a,m:0x5a4088,z:0x161844,g:0xc06080,d:[-.6,.16,.8],b:0x5a4a80,r:[0x6a5490,0x443c74,0x2c2a58],c:0x4a4478,low:0x24284c,water:0x3a5c94,st:1,city:1,hemi:[0xd8c4f8,0x5a5088,1.9],sun:[0xffb8c8,1.5],land:[0x4c7468,0x588272,0x66907a,0x7c9e84],vale:[0xc4ac8c,0xae9880,0x8a7c74,0x6a6068],tree:[0x3c8a6c,0x52a078]}};
const SK=sky.material;
SK.uniforms=Object.fromEntries(['h','m','z','g','b','c','low','r0','r1','r2'].map(k=>[k,{value:new T.Vector3()}]));Object.assign(SK.uniforms,{sd:{value:new T.Vector3()},st:{value:0},city:{value:0},au:{value:0},tm:{value:0}});
SK.fragmentShader=`varying vec3 d;uniform vec3 h,m,z,g,b,c,low,r0,r1,r2,sd;uniform float st,city,au,tm;
 float ridge(float a,float f,float p){return .5+.28*sin(a*f+p)+.16*sin(a*f*2.+p*1.7)+.09*sin(a*f*5.+p*.6)+.04*sin(a*f*11.+p);}
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float spark(vec2 p,float n){vec2 i=floor(p),f=fract(p)-.5;vec2 o=vec2(hash(i+3.),hash(i+7.))-.5;return step(n,hash(i))*smoothstep(.16,.02,length(f-o*.6));}
 void main(){vec3 n=normalize(d);float a=atan(n.x,n.z),y=n.y;
 vec3 o=mix(h,m,smoothstep(0.,.2,y));o=mix(o,z,smoothstep(.14,.62,y));
 float q=max(0.,dot(n,normalize(sd)));o+=g*pow(q,14.)*mix(.4,.16,st);o=mix(o,mix(vec3(1.,.95,.82),vec3(.93,.96,1.),st),smoothstep(.9972,.9978,q));
 float k=smoothstep(.55,.9,sin(y*46.+sin(a*4.)*1.4+a*2.))*smoothstep(.06,.14,y)*smoothstep(.45,.2,y);o=mix(o,mix(h,vec3(1.),.25),k*mix(.4,.12,st));
 o+=st*spark(vec2(a*40.,y*55.),.86)*smoothstep(.08,.3,y)*vec3(.9,.95,1.);
 if(au>0.){for(int i=0;i<3;i++){float j=float(i),w=.2+.09*j+.05*sin(a*(2.+j)+tm*.11+j*2.)+.025*sin(a*(7.+j*3.)-tm*.17),u=y-w;float v=smoothstep(-.012,.02,u)*exp(-max(u,0.)*(5.5+j))*(.55+.45*sin(a*(34.+j*13.)+sin(a*9.+tm*.4)*3.+tm*.5))*smoothstep(-.4,.5,sin(a*(1.5+j*.6)+j*1.9+tm*.05));o+=au*v*mix(vec3(.12,.95,.55),vec3(.5,.25,.85),clamp(u*3.2+j*.18,0.,1.))*.8;}}
 float m1=ridge(a,4.,1.)*.17-.02,m2=ridge(a,6.,4.)*.12-.035,m3=ridge(a,9.,2.5)*.085-.05;
 o=mix(o,mix(b,r0,smoothstep(-.03,.13,y)),smoothstep(.0015,-.0015,y-m1));
 o=mix(o,mix(b,r1,smoothstep(-.04,.1,y)),smoothstep(.0015,-.0015,y-m2));
 o=mix(o,mix(b,r2,smoothstep(-.05,.07,y)),smoothstep(.0015,-.0015,y-m3));
 float cl=-.035+.012*sin(a*13.)+.008*sin(a*29.+1.);o=mix(o,c,smoothstep(.02,-.02,y-cl));
 o=mix(o,low,smoothstep(-.06,-.4,y)*.8);
 o+=city*(spark(vec2(a*70.,y*150.),.72)+spark(vec2(a*120.,y*260.),.8)*.7)*smoothstep(-.03,-.06,y)*smoothstep(-.34,-.08,y)*vec3(1.,.75,.4);
 o=mix(o/12.92,pow((max(o,0.)+.055)/1.055,vec3(2.4)),step(.04045,o));gl_FragColor=vec4(o,1.);
 #include <colorspace_fragment>
 }`;SK.needsUpdate=true;
/* 夜間車燈：只有夜景才加入場景 */
const beam=new T.SpotLight(0xfff0d0,260,95,.52,.7,1.6);beam.visible=false;scene.add(beam,beam.target);
/* 花瓣、落葉、雪：在鏡頭周圍循環飄落 */
const FN=420,FB=44,fP=new Float32Array(FN*3).map(()=>Math.random()*FB),fG=new T.BufferGeometry();fG.setAttribute('position',new T.BufferAttribute(new Float32Array(FN*3),3));
const fM=new T.Points(fG,new T.PointsMaterial({map:puffT,size:.16,transparent:true,opacity:.9,depthWrite:false}));fM.frustumCulled=false;fM.visible=false;scene.add(fM);let fT=0;
function weather(dt){const S=SCENES[scn];worldTick(dt);SK.uniforms.tm.value=wTime;if(!S.drop)return;fT+=dt;const a=fG.attributes.position.array,c=[cam.position.x,cam.position.y,cam.position.z];
  for(let i=0;i<FN;i++){fP[i*3+1]-=S.drop[2]*dt*(.7+i%5*.15);fP[i*3]+=Math.sin(fT*1.3+i)*S.drop[3]*dt;for(let k=0;k<3;k++){const v=fP[i*3+k]-c[k];a[i*3+k]=c[k]+((v%FB)+FB)%FB-FB/2}}fG.attributes.position.needsUpdate=true}
let scn='';
const vec=(u,c)=>{u.value.set((c>>16)/255,(c>>8&255)/255,(c&255)/255)};
function setScene(k){if(k===scn||!SCENES[k])return;scn=k;const S=SCENES[k],U=SK.uniforms;
  for(const x of['h','m','z','g','b','c','low'])vec(U[x],S[x]);S.r.forEach((c,i)=>vec(U['r'+i],c));U.sd.value.set(...S.d);U.st.value=S.st;U.city.value=S.city;U.au.value=S.au||0;
  scene.fog.color.set(S.b);hemi.color.set(S.hemi[0]);hemi.groundColor.set(S.hemi[1]);hemi.intensity=S.hemi[2];sun.color.set(S.sun[0]);sun.intensity=S.sun[1];sun.position.set(...S.d);sun.position.y=Math.max(.5,S.d[1]);
  scene.fog.near=S.fog?.[0]??70;scene.fog.far=S.fog?.[1]??430;loadCourse(S.course);showWorld(k);
  beam.visible=!!S.st;fM.visible=!!S.drop;if(S.drop){fM.material.color.set(S.drop[0]);fM.material.size=S.drop[1]*1.7}}
setScene('dawn');
