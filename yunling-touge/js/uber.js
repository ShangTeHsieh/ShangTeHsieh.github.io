/* ── 4a. 零件合併：一台車原本 12 種材質＋4 個輪子＋車手，要畫 60 次以上 ──
   把不透明、沒有貼圖的零件合成一個模型，顏色、粗糙度、金屬感、清漆、發光都寫在頂點上，畫一次就好，外觀和分開畫相同。
   會隨車或人改變的顏色（車漆、尾燈、飾線、賽車服…）用色盤編號，換塗裝不必重做模型。 */
const UB=(()=>{
  const LIN=v=>Math.round(Math.sqrt(clamp(v,0,1))*255),B=v=>Math.round(clamp(v,0,1)*255);
  /* 合併 list=[[mesh,材質,色盤編號],…]，座標換成 root 上一層的座標（等於把 root 放進車子裡的樣子）；morph：保留變形（車手的手臂） */
  function merge(root,list,o={}){let nv=0,ni=0;const inv=new T.Matrix4(),M=new T.Matrix4(),N=new T.Matrix3(),v=new T.Vector3();root.updateMatrixWorld(true);if(root.parent){root.parent.updateMatrixWorld();inv.copy(root.parent.matrixWorld).invert()}
    for(const[m]of list){nv+=m.geometry.attributes.position.count;ni+=m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count}
    const P=new Float32Array(nv*3),NM=new Int8Array(nv*4),C=new Uint8Array(nv*4),Q=new Uint8Array(nv*4),E=new Uint8Array(nv*4),U=o.uv?new Float32Array(nv*2):null,I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
    const nm=o.morph?Math.max(...list.map(l=>l[0].geometry.morphAttributes.position?.length||0)):0,MP=Array.from({length:nm},()=>new Float32Array(nv*3));let a=0,b=0;
    for(const[m,mt,id=0]of list){const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,c=mt.color,e=mt.emissive,ei=e&&mt.emissiveIntensity||0;M.multiplyMatrices(inv,m.matrixWorld);N.getNormalMatrix(M);
      const col=[LIN(c.r),LIN(c.g),LIN(c.b),B(mt.roughness??.6)],par=[B(mt.metalness||0),B((mt.envMapIntensity??1)/2),B(mt.clearcoat||0),id],em=mt.name==='Accent'?[LIN(1.5/4),0,0,255]:e?[LIN(e.r*ei/4),LIN(e.g*ei/4),LIN(e.b*ei/4),0]:[0,0,0,0];
      for(let i=0;i<p.count;i++){const j=a+i;v.fromBufferAttribute(p,i).applyMatrix4(M);P[j*3]=v.x;P[j*3+1]=v.y;P[j*3+2]=v.z;if(n){v.fromBufferAttribute(n,i).applyMatrix3(N).normalize();NM[j*4]=Math.round(v.x*127);NM[j*4+1]=Math.round(v.y*127);NM[j*4+2]=Math.round(v.z*127)}C.set(col,j*4);Q.set(par,j*4);E.set(em,j*4);if(U&&u){U[j*2]=u.getX(i);U[j*2+1]=u.getY(i)}}
      if(nm&&g.morphAttributes.position){const L=new T.Matrix3().setFromMatrix4(M);g.morphAttributes.position.forEach((q,k)=>{for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);if(!g.morphTargetsRelative)v.sub(new T.Vector3().fromBufferAttribute(p,i));v.applyMatrix3(L);MP[k].set([v.x,v.y,v.z],(a+i)*3)}})}
      const x=g.index,cnt=x?x.count:p.count,flip=M.determinant()<0;for(let i=0;i<cnt;i++)I[b+i]=a+(x?x.getX(i):i);if(flip)for(let i=0;i<cnt;i+=3){const t=I[b+i];I[b+i]=I[b+i+1];I[b+i+1]=t}
      a+=p.count;b+=cnt}
    const G=new T.BufferGeometry(),A=(n,r,s,z)=>G.setAttribute(n,new T.BufferAttribute(r,s,z));A('position',P,3);A('normal',NM,4,true);A('aC',C,4,true);A('aM',Q,4,true);A('aE',E,4,true);if(U)A('uv',U,2);G.setIndex(new T.BufferAttribute(I,1));if(nm){G.morphAttributes.position=MP.map(r=>new T.BufferAttribute(r,3));G.morphTargetsRelative=true}G.computeBoundingSphere();return G}
  const meshes=o=>{const L=[];o.traverse(m=>{if(m.isMesh)L.push(m)});return L};
  /* 讀取頂點參數的材質。pal：色盤（[顏色或 null,…]，編號 1 起）；em：會變的發光色 {i:編號,c:顏色,v:()=>強度}；k：著色器種類 */
  const IBL=T.ShaderChunk.envmap_physical_pars_fragment.replaceAll('envMapIntensity','(vMt.y*2.)').replaceAll('uniform float (vMt.y*2.);','');
  function wire(m,pal,em,k='',more){pal=Array.from({length:8},(_,i)=>new T.Color(pal?.[i]??0));m.userData.pal=pal;const EM={value:new T.Color(0)},Ei={value:em?.i??99};
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uPal:{value:pal},uEm:EM,uEi:Ei});more?.(sh);/* 彩繪要在底色之後，所以先放 */
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aC,aM,aE;uniform vec3 uPal[8];uniform vec3 uEm;uniform float uEi;varying vec3 vCo,vEm;varying vec4 vMt;varying float vPn;').replace('#include <begin_vertex>','#include <begin_vertex>\n{int id=int(aM.w*255.+.5);vPn=id==1?1.:0.;vCo=id>0?uPal[id-1]:aC.rgb*aC.rgb;vEm=aE.w>.5?vCo*aE.r*aE.r*4.:float(id)==uEi?uEm:aE.rgb*aE.rgb*4.;vMt=vec4(aC.w,aM.y,aM.x,aM.z);}');
      let f=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCo,vEm;varying vec4 vMt;varying float vPn;').replace('#include <envmap_physical_pars_fragment>',IBL).replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vCo;')
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=vMt.x;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=vMt.z;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vEm;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
/* 低角度陽光打在平直的側裙上會亮成一整條白線：限制太陽反光的上限，車漆留得多、其他零件留得少 */
{vec3 mx=vec3(mix(.14,.85,max(vPn,vMt.z*.6)));reflectedLight.directSpecular=min(reflectedLight.directSpecular,mx);
#ifdef USE_CLEARCOAT
clearcoatSpecularDirect=min(clearcoatSpecularDirect,mx);clearcoatSpecularIndirect=min(clearcoatSpecularIndirect,vec3(mix(.1,1.2,vPn)));
#endif
reflectedLight.indirectSpecular=min(reflectedLight.indirectSpecular,vec3(mix(.2,1.6,max(vPn,vMt.z))));}`).replace('#include <lights_physical_fragment>',T.ShaderChunk.lights_physical_fragment.replace('material.clearcoat = clearcoat;','material.clearcoat = clearcoat*vMt.w;'));
      sh.fragmentShader=f};
    m.customProgramCacheKey=()=>'uber'+k;/* 尾燈：煞車時變亮，每次畫之前更新 */m.userData.tick=em?()=>EM.value.copy(em.c).multiplyScalar(em.v()):null;return m}
  const plain=(pal,o={},k='')=>wire(new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,...o}),pal,null,'P'+k);
  let sm=null;const shared=()=>sm||(sm=plain());
  const mesh=(g,m,sh=false)=>{const o=new T.Mesh(g,m);o.castShadow=sh;if(m.userData.tick)o.onBeforeRender=m.userData.tick;return o};
  return{merge,meshes,wire,plain,shared,mesh}})();
/* 半透明的雙面材質預設會畫兩次，而且每次都重新決定著色器；一律改成一次畫完 */
Object.defineProperty(T.Material.prototype,'forceSinglePass',{get(){return true},set(){}});
