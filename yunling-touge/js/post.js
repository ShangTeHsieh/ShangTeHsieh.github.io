/* ── 精細畫質的後製：濕路面倒影、環境光遮蔽、光束、光暈、動態模糊、調色 ──
   只在「精細」開啟；跑不動會自動降級，其他畫質走原本的直接輸出。 */
const POST=(()=>{
  const ok=gl.capabilities.isWebGL2,V=new T.Vector2(),quadS=new T.Scene(),quadC=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;quadS.add(quad);
  let A=null,ao=null,b1=null,b2=null,b3=null,w=0,h=0;
  const rt=(w,h,o={})=>new T.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),{type:T.HalfFloatType,depthBuffer:false,...o});
  const mat=(fs,u)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fs});
  const U={tC:{value:null},tD:{value:null},tA:{value:null},tB:{value:null},tG:{value:null},iP:{value:new T.Matrix4()},P:{value:new T.Matrix4()},iV:{value:new T.Matrix4()},pVP:{value:new T.Matrix4()},up:{value:new T.Vector3(0,1,0)},px:{value:new T.Vector2()},sun:{value:new T.Vector3()},sunC:{value:new T.Color()},tm:{value:0},mb:{value:0},night:{value:0},tN:{value:cloudT},near:{value:8},stp:{value:30},gro:{value:1.17}};
  const LIB=`varying vec2 v;uniform sampler2D tD;uniform mat4 iP,P;float dz(vec2 u){return texture2D(tD,u).x;}
   vec3 vp(vec2 u,float d){vec4 q=iP*vec4(vec3(u,d)*2.-1.,1.);return q.xyz/q.w;}vec3 vpos(vec2 u){return vp(u,dz(u));}
   float rn(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
  const mAO=mat(LIB+`uniform vec2 px;void main(){float d=dz(v);if(d>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=vp(v,d);
    vec3 r=vpos(v+vec2(px.x,0.))-p,l=p-vpos(v-vec2(px.x,0.)),t=vpos(v+vec2(0.,px.y))-p,b=p-vpos(v-vec2(0.,px.y));
    vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));float R=clamp(.55-p.z*.02,.55,2.4),s=R/-p.z*.9,a=rn(gl_FragCoord.xy)*6.283,o=0.;
    for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,g=a+float(i)*2.4;vec2 u=v+vec2(cos(g),sin(g)*px.y/px.x)*s*sqrt(k)*.6;vec3 q=vpos(u)-p;float L=length(q);o+=max(0.,dot(n,q)/(L+1e-4)-.12)*smoothstep(R*1.6,0.,L);}
    gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.3,0.,1.)),1.);}`,U);
  const mAB=mat(LIB+`uniform sampler2D tA;uniform vec2 px;void main(){float z=vpos(v).z,s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 u=v+(vec2(i,j)+.5)*px*2.;float k=exp(-abs(vpos(u).z-z)*4./(1.-z*.05));s+=texture2D(tA,u).r*k;w+=k;}gl_FragColor=vec4(vec3(s/max(w,1e-3)),1.);}`,U);
  /* 亮部與光束：太陽在畫面內時，從樹縫往外拉出光束 */
  const mBr=mat(`varying vec2 v;uniform sampler2D tC,tD;uniform vec3 sun;uniform vec3 sunC;void main(){vec3 c=min(texture2D(tC,v).rgb,vec3(3.6));float l=max(c.r,max(c.g,c.b));vec3 o=c*smoothstep(1.15,2.6,l)*.55;
    if(sun.z>0.){vec2 q=v,d=(sun.xy-v)/22.;float s=0.,k=1.;for(int i=0;i<22;i++){q+=d;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)s+=step(.99999,texture2D(tD,q).x)*k;k*=.945;}s/=22.;o+=sunC*s*s*sun.z*exp(-length((sun.xy-v)*vec2(1.6,1.))*2.4)*.8;}gl_FragColor=vec4(o,1.);}`,U);
  const mBl=mat(`varying vec2 v;uniform sampler2D tB;uniform vec2 dir;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-5;i<=5;i++){float k=exp(-float(i*i)*.09);s+=texture2D(tB,v+dir*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`,{tB:{value:null},dir:{value:new T.Vector2()}});
  const mF=mat(LIB+`uniform sampler2D tC,tA,tB,tG,tN;uniform mat4 iV,pVP;uniform vec3 up;uniform vec2 px;uniform float tm,mb,night,near,gro;uniform int stp;
    vec3 aces(vec3 c){c*=1./.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
    vec3 refl(vec3 p,vec3 n,out float hit){vec3 d=reflect(normalize(p),n);hit=0.;float t=.25+rn(gl_FragCoord.xy+tm*37.)*.35,st=.35;vec3 q=p;vec2 u=v;
      for(int i=0;i<30;i++){if(i>=stp)break;q=p+d*t;vec4 c=P*vec4(q,1.);if(c.w<=0.)return vec3(0.);u=c.xy/c.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec3(0.);float z=vpos(u).z;if(q.z<z-.02&&z-q.z<st*1.6+.5){float a=t-st,b=t;for(int j=0;j<5;j++){float m=(a+b)*.5;q=p+d*m;c=P*vec4(q,1.);u=c.xy/c.w*.5+.5;if(q.z<vpos(u).z-.01)b=m;else a=m;}
        vec2 e=smoothstep(vec2(0.),vec2(.12),u)*smoothstep(vec2(0.),vec2(.12),1.-u);hit=e.x*e.y;return (texture2D(tC,u).rgb*2.+texture2D(tC,u+vec2(0.,px.y*4.)).rgb+texture2D(tC,u-vec2(0.,px.y*4.)).rgb)*.25;}st*=gro;t+=st;}
      /* 沒打到東西就是天空：取反射方向在畫面上的顏色 */vec4 c=P*vec4(d*900.,1.);if(c.w>0.){u=clamp(c.xy/c.w*.5+.5,vec2(.01),vec2(.99));if(dz(u)>=.99999){hit=.8;return texture2D(tC,u).rgb;}}return vec3(0.);}
    void main(){float d=dz(v);vec4 C=texture2D(tC,v);vec3 p=vp(v,d),c=C.rgb;float wet=1.-C.a;
      if(d<.99999){
        /* 動態模糊：依鏡頭前後兩格的位置算出每一點的移動方向；自己的車不模糊 */
        if(mb>0.&&-p.z>near){vec4 w=iV*vec4(p,1.);vec4 q=pVP*w;vec2 m=(v-(q.xy/q.w*.5+.5))*mb;float L=length(m);if(L>.0008){m*=min(1.,.026/L);vec3 s=c;float n=1.,j=rn(gl_FragCoord.xy)-.5;for(int i=1;i<8;i++){vec2 u=v+m*((float(i)+j)/7.-.5);float dd=dz(u);if(-vp(u,dd).z>near){s+=texture2D(tC,u).rgb;n++;}}c=s/n;}}
        c*=mix(1.,texture2D(tA,v).r,.85);
        if(wet>.02&&-p.z<170.){vec3 wp=(iV*vec4(p,1.)).xyz;vec3 n=normalize(up+(vec3(texture2D(tN,wp.xz*.23).r,texture2D(tN,wp.xz*.61+.3).g,0.)-.5).xzy*vec3(.05,0.,.05)*(1.2-wet));float h;vec3 R=refl(p,normalize((vec4(n,0.)*iV).xyz),h);
          float f=pow(1.-max(0.,dot(-normalize(p),normalize((vec4(up,0.)*iV).xyz))),3.);c=mix(c,R,h*clamp(wet*(.12+.88*f),0.,.92)*smoothstep(170.,90.,-p.z));}}
      c+=texture2D(tB,v).rgb*.55+texture2D(tG,v).rgb*.6;
      vec2 q=v-.5;c*=1.-dot(q,q)*.55;c=aces(c);
      /* 調色：暗部偏冷、亮部偏暖，提高反差 */
      float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.1);c=mix(c,c*c*(3.-2.*c),.18);c+=mix(vec3(-.006,.002,.012),vec3(.012,.004,-.012),smoothstep(.1,.75,l))*(1.-night*.5);
      c+=(rn(gl_FragCoord.xy+fract(tm)*61.)-.5)*.014;c=clamp(c,0.,1.);
      gl_FragColor=vec4(mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)),1.);}`,U);
  function free(){for(const r of[A,ao,b1,b2,b3])r?.dispose();A?.depthTexture?.dispose();A=null}
  function alloc(){gl.getDrawingBufferSize(V);const n=fxs().aa;if(A&&V.x===w&&V.y===h&&A.samples===n)return;free();had=false;w=V.x;h=V.y;const dt=new T.DepthTexture(w,h,T.UnsignedIntType);A=rt(w,h,{depthBuffer:true,samples:n,depthTexture:dt});ao=[rt(w/2,h/2),rt(w/2,h/2)];ao.dispose=()=>{ao[0].dispose();ao[1].dispose()};
    const two=k=>{const r=[rt(w/k,h/k),rt(w/k,h/k)];r.dispose=()=>{r[0].dispose();r[1].dispose()};return r};b1=two(4);b2=two(16)}
  const run=(m,t)=>{quad.material=m;gl.setRenderTarget(t);gl.render(quadS,quadC)};
  const blur=(src,r,k)=>{let s=src;for(let i=0;i<k;i++){mBl.uniforms.tB.value=s.texture;mBl.uniforms.dir.value.set(1.2/r[0].width,0);run(mBl,r[1]);mBl.uniforms.tB.value=r[1].texture;mBl.uniforms.dir.value.set(0,1.2/r[0].height);run(mBl,r[0]);s=r[0]}return r[0]};
  const whiteT=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);whiteT.needsUpdate=true;
  const vpm=new T.Matrix4(),sp=new T.Vector3(),cd=new T.Vector3(),lastP=new T.Vector3();let had=false;
  function draw(dt,vis){alloc();gl.setRenderTarget(A);gl.render(scene,cam);
    U.tC.value=A.texture;U.tD.value=A.depthTexture;U.P.value.copy(cam.projectionMatrix);U.iP.value.copy(cam.projectionMatrixInverse);U.iV.value.copy(cam.matrixWorld);U.px.value.set(1/w,1/h);U.tm.value=(U.tm.value+dt)%60;U.night.value=nightLit();
    vpm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);if(!had||lastP.distanceTo(cam.position)>9)U.pVP.value.copy(vpm);U.mb.value=dt>0&&!still&&fxs().mb?clamp(1/60/Math.max(dt,.004),.3,1)*(CBN.on||hoodOn?.36+.34*clamp((me.v-16)/40,0,1):.2+.2*clamp((me.v-20)/40,0,1)):0;
    U.near.value=state==='watch'?14:CBN.on?3.2:hoodOn?2.6:8.4;const r=at(me.s);U.up.value.set(Math.sin(r.a)*-r.g,1,Math.cos(r.a)*-r.g).normalize();
    sp.set(sunDir.x,Math.max(.12,sunDir.y),sunDir.z).multiplyScalar(900).add(cam.position);cam.getWorldDirection(cd);const f=cd.dot(sunDir);sp.project(cam);U.sun.value.set(sp.x*.5+.5,sp.y*.5+.5,f>0&&!(SCENES[scn].st>0)?clamp(f*1.6-.5,0,1)*(1-ENV.rain)*(1-ENV.night):0);U.sunC.value.copy(sun.color).multiplyScalar(1.5);
    U.stp.value=fxs().st;U.gro.value={30:1.17,24:1.22,18:1.32,14:1.45}[fxs().st];if(fxs().ao){run(mAO,ao[0]);U.tA.value=ao[0].texture;run(mAB,ao[1]);U.tA.value=ao[1].texture}else U.tA.value=whiteT;run(mBr,b1[1]);{const q=b1[1];mBl.uniforms.tB.value=q.texture;mBl.uniforms.dir.value.set(1.2/b1[0].width,0);run(mBl,b1[0]);mBl.uniforms.tB.value=b1[0].texture;mBl.uniforms.dir.value.set(0,1.2/b1[0].height);run(mBl,b1[1])}U.tB.value=b1[1].texture;U.tG.value=blur(b1[1],b2,2).texture;
    run(mF,null);U.pVP.value.copy(vpm);lastP.copy(cam.position);had=true}
  return{draw,on:()=>ok&&qual()===3&&!POST.bad,free,bad:false}})();
function drawScene(dt){if(POST.on())try{return POST.draw(dt)}catch(e){POST.bad=true;gl.setRenderTarget(null);console.warn('後製關閉',e)}gl.render(scene,cam)}
