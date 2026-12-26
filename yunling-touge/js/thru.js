/* ── 4a-5. 可以開進去的景點 ──
   路線資料 ['thru', 中心位置, 0, 種類, 名稱, 占地半徑, 0, 長度]：路從中間穿過。x 是橫向、z 沿賽道方向，路面淨空至少 ±9.4 m、高 7.5 m。
   ['cave', 起點, 長度, 種類]：山洞、冰洞、熔岩隧道。
   其他景點最後一欄多一個「前方距離」時，會放在直線盡頭的正前方並轉向玩家（見 builder 的 obj） */
const THRU=(()=>{
 /* 金字塔：四面斜牆，前後兩面在路的位置開洞 */
 const pyramid=(b,h,hw,hh,uv)=>{const P=[],U=[],face=(pts,map)=>{const s=new T.Shape();pts[0].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new T.ShapeGeometry(s).toNonIndexed(),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=b*(1-y/h);P.push(...map(x,y,z));U.push(x*uv,y*uv)}};
  for(const m of[-1,1])face([[[-b,0],[-hw,0],[-hw,hh],[hw,hh],[hw,0],[b,0],[0,h]]],(x,y,z)=>[x,y,m*z]);for(const m of[-1,1])face([[[-b,0],[b,0],[0,h]]],(x,y,z)=>[m*z,y,x]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();return g};
 const sand=()=>std(0xd8b880),stoneA=(c=0xd4b484)=>{const k='st'+c;let m=stdC.get(k);if(!m){m=new T.MeshLambertMaterial({color:new T.Color(c).multiplyScalar(1.75),map:stoneT,side:T.DoubleSide});m.userData.keep=true;stdC.set(k,m)}return m};
 /* 拱形管：沿 z 的半圓隧道 */
 const vault=(r,h,L,n=22,k=6)=>{const P=[],U=[],pt=(a,z)=>[Math.cos(a)*r,Math.max(0,Math.sin(a))*h,z];for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=Math.PI*i/n,b=Math.PI*(i+1)/n,z0=-L/2+L*j/k,z1=z0+L/k,q=[[a,z0],[b,z0],[b,z1],[a,z0],[b,z1],[a,z1]];for(const[u,z]of q){P.push(...pt(u,z));U.push(u*r/4,z/4)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();return g};
 const statue=(k,x,z,c)=>{const{Q,B}=k,m=-Math.sign(x);Q(B(5,1.6,5),c,x,.4,z);Q(B(4,4,4.2),c,x,3,z);Q(B(3.4,5.4,2.6),c,x,7.4,z+.8);Q(B(1.4,3,3.4),c,x-1.1,2.6,z-3);Q(B(1.4,3,3.4),c,x+1.1,2.6,z-3);Q(new T.SphereGeometry(1.2,12,10),c,x,11.2,z+.4);Q(B(3.4,2.6,1),0x2c5a9c,x,11,z+1);Q(B(3.2,.4,1.4),0xe0b040,x,12.3,z+.4)};
 const T_={
 /* 凱旋門：從拱門下穿過 */
 arcthru(k,g,L){const{Q,B,C,glow,nt}=k;const o=lmk('triumph',g);if(o)o.scale.multiplyScalar(1.12);else{for(const m of[-1,1])Q(B(9,21,14),0xd0c2a4,m*15,10.5,0);Q(B(40,9,14),0xd0c2a4,0,26,0)}
  for(const[i,c]of[0x2c4a9c,0xf4f1ea,0xd02c30].entries())Q(B(2.2,6,.1),c,-2.2+i*2.2,15.5,0);
  for(const m of[-1,1])for(const e of[-1,1]){Q(C(.9,1.2,1.6,10),0x8c8478,m*21.5,.8,e*13);glow(new T.ConeGeometry(.6,1.8,8),0xffb040,m*21.5,2.4,e*13);for(let i=0;i<6;i++)Q(C(.18,.24,1,8),0x9c948a,m*(11+i*1.7),.5,e*12)}if(nt)for(const m of[-1,1])glow(B(.3,.3,13),0xffd890,m*9.9,1,0)},
 /* 龍虎塔、貨櫃碼頭：見 lmk5.js */
 dragon(k,g,L){K5.dragon(k,g,L)},gantry(k,g,L){K5.gantry(k,g,L)},river(k,g,L,nm,key,X){K5.river(k,g,L,X)},
 /* 金字塔酒店：路從大廳下穿過 */
 luxtun(k,g,L){const{Q,B,C,glow}=k,b=L/2,h=62,hw=10,hh=9;const m=new T.MeshStandardMaterial({color:0x10141c,roughness:.2,metalness:.7,side:T.DoubleSide});Q(pyramid(b,h,hw,hh,.1),m);
  for(const x of[-1,1])for(const z of[-1,1])k.tube([[x*b,0,z*b],[0,h,0]],.35,0xffd070,2,6,1);for(let i=1;i<8;i++){const q=b*(1-i/8)+.25;for(const s of[-1,1]){if(i*h/8>hh+1)glow(B(q*2,.3,.3),0xffb850,0,i*h/8,s*q);else for(const e of[-1,1])glow(B(q-hw,.3,.3),0xffb850,e*(hw+(q-hw)/2),i*h/8,s*q);glow(B(.3,.3,q*2),0xffb850,s*q,i*h/8,0)}}
  const z=b+2;for(const s of[-1,1]){Q(B(.8,hh,z*2),0x2c2620,s*(hw+.4),hh/2,0)}Q(B(hw*2+2,.8,z*2),0x2c2620,0,hh+.4,0);for(const s of[-1,1]){Q(B(hw*2+7,3.4,1.6),0xd8a83c,0,hh+2,s*z);for(const e of[-1,1]){Q(B(3.4,hh+1,1.8),0xd8a83c,e*(hw+2),hh/2,s*z);for(let i=0;i<4;i++)glow(B(2,.4,.2),0x3cd8ff,e*(hw+2),1.6+i*2,s*(z+1))}}
  for(let i=0;i<L/8;i++){const q=-b+4+i*8,c=[0xffb040,0x3cd8ff,0xff4ca0][i%3];glow(B(.2,hh-1,.4),c,-hw+.1,hh/2,q);glow(B(.2,hh-1,.4),c,hw-.1,hh/2,q);glow(B(hw*2-.4,.2,.4),c,0,hh-.1,q)}
  const bm=new T.Mesh(new T.CylinderGeometry(2.4,1,340,12),new T.MeshBasicMaterial({color:0xd8e8ff,transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false,fog:false}));bm.position.y=h+168;g.add(bm);for(const s of[-1,1])statue(k,s*(hw+9),-z-4,0xe0b050)},
 /* 埃及金字塔神殿：石造隧道、火把、坐像 */
 pyrtun(k,g,L){const{Q,B,C,glow}=k,b=L/2,h=58,hw=9.8,hh=8.6,st=stoneA(0xe0bc84),dk=stoneA(0x9c7c50);Q(pyramid(b,h,hw,hh,.12),st);for(let i=1;i<12;i++){const q=b*(1-i/12)+.3,y=i*h/12;for(const s of[-1,1]){if(y>hh+1)Q(B(q*2,.5,.8),dk,0,y,s*q);else for(const e of[-1,1])Q(B(q-hw,.5,.8),dk,e*(hw+(q-hw)/2),y,s*q);Q(B(.8,.5,q*2),dk,s*q,y,0)}}
  const z=b+3;for(const s of[-1,1])Q(boxUV(1,hh,z*2,.12),dk,s*(hw+.5),hh/2,0);Q(boxUV(hw*2+2,1,z*2,.12),dk,0,hh+.5,0);for(const s of[-1,1]){for(const e of[-1,1]){Q(boxUV(8,15,4,.12),st,e*(hw+4.4),7,s*z);statue(k,e*(hw+15),s*(z+3),0xcca468)}Q(boxUV(hw*2+4,5,3.4,.12),st,0,hh+3,s*z);Q(B(hw*2-2,.9,.3),0x2c6aa0,0,hh+3.4,s*(z+1.8));Q(C(1.5,1.5,.5,20).rotateX(Math.PI/2),0xe8b030,0,hh+3.4,s*(z+1.9))}
  for(let i=0;i<L/10;i++)for(const e of[-1,1]){const q=-b+5+i*10;Q(C(.14,.3,1.6,6),0x4a3420,e*(hw-.35),3.6,q);glow(new T.ConeGeometry(.42,1.3,7),0xff9a30,e*(hw-.45),5,q);Q(C(.8,.95,hh,10),st,e*(hw-.2),hh/2,q+5);for(let j=0;j<3;j++)Q(B(.1,.7,.7),[0x2c6aa0,0xc84030,0xe0b040][j],e*(hw-.05),2.4+j*1.5,q+2)}},
 /* 自由廣場牌樓：五間六柱十一樓，中間放寬讓路通過 */
 paifang(k,g,L){const{Q,B,C,roof,glow,nt}=k,W=0xf2f0ea,BL=0x2c62b0,X=[-28,-20,-11.4,11.4,20,28],H=[12,15,18,18,15,12];X.forEach((x,i)=>{Q(B(2,H[i],2),W,x,H[i]/2,0);Q(B(3.6,2.4,4.4),0xd8d6d0,x,1.2,0);Q(B(3,.5,3.8),W,x,2.6,0)});const bay=(a,b,y,h2)=>{const w=b-a,c=(a+b)/2;Q(B(w,2.4,1.4),W,c,y-3,0);Q(B(w-2,1.5,1.5),BL,c,y-3,0);Q(B(w,.9,1.5),0x2c7a6a,c,y-1.2,0);for(let i=0;i<w/1.6;i++)Q(B(.4,.9,2),i%2?0xd8a030:0x2c7a6a,a+.8+i*1.6,y-.4,0);roof(w+3,6,h2,1,0x2c5aa8,c,y,0)};bay(-28,-20,12,2.2);bay(20,28,12,2.2);bay(-20,-11.4,15,2.4);bay(11.4,20,15,2.4);bay(-11.4,11.4,17.6,3);
  Q(B(12,3.4,1.7),W,0,20.6,0);roof(15,6,2.8,1.2,0x2c5aa8,0,23,0);const t=new T.Mesh(new T.PlaneGeometry(9,2.2),new T.MeshBasicMaterial({map:label('自由廣場','#1c3a78'),toneMapped:false}));for(const m of[-1,1]){const u=t.clone();u.position.set(0,20.7,m*.95);if(m<0)u.rotation.y=Math.PI;g.add(u)}for(const m of[-1,1])for(let i=0;i<4;i++){k.lamp(m*(11+i*6),-9);k.bed(m*(12+i*6),9,4,3,[0xe84868,0xffd040])}},
 /* 鐵塔：路從四支腳中間通過 */
 eiffel(k,g,L){const o=lmk('eiffel',g);if(!o)k.Q(towerGeo(150),0x7a5c40);const{Q,B,glow,nt}=k;for(const x of[-1,1])for(const z of[-1,1]){Q(B(15,3,15),0xb8a88c,x*25,.6,z*25);k.bed(x*25,z*37,8,4,[0xe84060,0xfff0e0,0x5060c0]);k.lamp(x*14,z*18);k.lamp(x*14,z*32)}if(nt)for(let i=0;i<8;i++)glow(B(1,.3,1),0xffd890,(i-3.5)*5,28,0)},
 eiffelv(k,g,L){const o=lmk('eiffel',g);if(o)o.scale.multiplyScalar(.74);else k.Q(towerGeo(110),0x7a5c40);const{Q,B,glow}=k;for(const x of[-1,1])for(const z of[-1,1])Q(B(11,2,11),0x3a3e44,x*18.5,.4,z*18.5);for(let i=0;i<40;i++){const y=6+i*2,w=20*Math.pow(1-y/112,2.1)+1;for(const x of[-1,1])for(const z of[-1,1])glow(new T.SphereGeometry(.3,6,5),0xffd070,x*w,y,z*w)}},
 /* 擎天樹叢：兩排大樹與空中步道 */
 supergrove(k,g,L){const{Q,B,C,glow,nt}=k,N=5;for(let i=0;i<N*2;i++){const m=i%2?1:-1,z=-L/2+(i>>1)*L/(N-1)+(m>0?6:-6),x=m*(15+hsh(i,2)*7),h=25+hsh(i,4)*14,q=h/38,c=[0xff5cc8,0x9c6cff,0x4cd8ff,0xffa03c][i%4];Q(new T.LatheGeometry([[2.7,0],[1.9,.12],[1.4,.4],[1.35,.68],[2,.82]].map(p=>new T.Vector2(p[0]*q,p[1]*h)),16),0x5c3468,x,0,z);for(let j=0;j<40;j++){const y=hsh(i,j,2),b=hsh(i,j,3)*6.283,R=(1.4+Math.pow(Math.abs(y-.55),2)*4)*q+.12;Q(new T.IcosahedronGeometry(.42*q+.1,0),[0x3c7a3c,0x5c9c44,0x8cbc4c,0xc85c8c][hsh(i,j,4)*4|0],x+Math.cos(b)*R,y*h*.8+1,z+Math.sin(b)*R)}
   const y0=h*.8,R=10.5*q;for(let j=0;j<18;j++){const b=j/18*6.283,pts=[[1.6*q,0],[2.6*q,h*.07],[6*q,h*.15],[R,h*.19]].map(([r,y])=>[x+Math.cos(b)*r,y0+y,z+Math.sin(b)*r]);k.tube(pts,.14*q+.05,nt?c:0x8c4c98,8,5,nt)}for(const r of[.45,.75,1])Q(new T.TorusGeometry(R*r,.13,5,30).rotateX(Math.PI/2),nt?c:0x8c4c98,x,y0+h*(.1+.09*r),z,nt)}
  /* 空中步道橫跨道路 */const P=[[-17,17,-L*.32],[-6,17.6,-L*.1],[6,17.6,L*.1],[17,17,L*.32]];k.tube(P,.9,0xe0b030,40,8);for(const e of[-.9,.9])k.tube(P.map(p=>[p[0]+e,p[1]+1.6,p[2]]),.09,0xf0e0b0,40,5);for(const m of[-1,1])for(let i=0;i<L/9;i++){k.bed(m*11.6,-L/2+i*9,2.4,5,[0xff5cc8,0xffc040,0x9c6cff]);if(i%2)k.lamp(m*10.4,-L/2+i*9+4)}},
 /* 夜市／霓虹街：兩側招牌、頭頂燈籠與入口牌樓 */
 neonst(k,g,L,nm,key,X){L4.NMST(k,g,L,nm,key,X)}};
 return(kind,part,g,L,nm,X)=>{const k=LKIT(part,g,1,X);k.f=1;try{T_[kind](k,g,L,nm,X.key,X)}catch(e){console.error('景點 '+kind+'：'+e.message)}}})();
/* 洞內外：沿路做出拱形內壁與外面的山體 */
const CAVE={rock:{in:0x7c746a,out:null,gl:0xffd8a0},ice:{in:0x8cc4e4,out:0xb4ccda,gl:0x7ce0ff},lava:{in:0x3a2c28,out:0x2c2624,gl:0xff6a20}};
function caveMesh(f,S,mesh){const[,s0,L,kd]=f,C=CAVE[kd]||CAVE.rock,out=C.out??S.rk,n=18,dz=3,m=Math.ceil(L/dz),cin=new T.Color(C.in),cout=new T.Color(out),cg=new T.Color(C.gl),V=[],K=[],col=new T.Color(),
  inn=(i,j)=>{const a=Math.PI*j/n,q=NN(i*2.7+s0,j*3.1),r=8.35+(j>1&&j<n-1?(q-.35)*1.6:0),h=8.6+(q-.4)*2.2;return[Math.cos(a)*r,Math.max(-.3,Math.pow(Math.max(0,Math.sin(a)),.72)*h)-(j===0||j===n?.3:0)]},
  ext=(i,j)=>{const a=-.55+(Math.PI+1.1)*j/n,q=NN(i*1.3+s0+90,j*1.9+30)*.6+NN(i*3.7+s0,j*4.3+9)*.4,e=Math.min(1,.55+Math.min(i,m-i)*.075+(NN(j*3.3+s0,i<m/2?4:60)-.5)*.35),r=(15+q*24)*e+Math.max(0,-Math.cos(a))*9,h=(11.5+q*17)*e;const w=Math.cos(a)*r;return[Math.abs(w)<9.6&&Math.sin(a)<.45?Math.sign(w||1)*9.6:w,Math.max(Math.sin(a)>.5?10.4:-99,Math.sin(a)*h)+(Math.sin(a)<0?-16*-Math.sin(a):0)]};
 const pt=(F,i,j)=>{const[w,y]=F(i,j);return posB(s0+Math.min(L,i*dz),w,y)},quad=(a,b,c,d,k1,k2)=>{V.push(...a,...b,...c,...a,...c,...d);for(let i=0;i<6;i++){col.copy(k1).lerp(k2,hsh(V.length,i>2?1:0)*.12);K.push(col.r,col.g,col.b)}};
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){const k=.55+NN(i*5,j*6)*.6,lp=i%5===2&&(j===2||j===n-3),c1=cin.clone().multiplyScalar(k*(1+.8*Math.max(0,1-Math.abs(((i+2)%5)-4)*.5)));if(kd==='lava'&&NN(i*9,j*11)>.64)c1.lerp(cg,.75);quad(pt(inn,i,j),pt(inn,i,j+1),pt(inn,i+1,j+1),pt(inn,i+1,j),lp?cg.clone().multiplyScalar(1.6):c1,cg);const c2=cout.clone().multiplyScalar(.7+NN(i*4+7,j*5)*.6);quad(pt(ext,i,j),pt(ext,i,j+1),pt(ext,i+1,j+1),pt(ext,i+1,j),c2,cout)}
 for(const i of[0,m])for(let j=0;j<n;j++)quad(pt(inn,i,j),pt(inn,i,j+1),pt(ext,i,j+1),pt(ext,i,j),cout.clone().multiplyScalar(.75+NN(j*7,i)*.4),cout);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.computeVertexNormals();return g}
