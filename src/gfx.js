import * as THREE from 'three';
import {mergeGeometries as join} from 'three/addons/utils/BufferGeometryUtils.js';
export {THREE};
// склеенные заготовки больше не нужны: отпускаем их сразу, а не держим до конца сборки
export const mergeGeometries=(L,g)=>{const q=join(L,g);if(L.own)L.length=0;return q};

let seed=11;
export const reseed=s=>{seed=s};
export const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const rr=(a,b)=>a+(b-a)*rnd();
export const pick=a=>a[Math.floor(rnd()*a.length)];
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
export const PI=Math.PI;
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
export const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return lerp(lerp(h2(i,j),h2(i+1,j),f),lerp(h2(i,j+1),h2(i+1,j+1),f),g)};

export const SUN=V(.5,.5,.62).normalize();
export const U={
  uTime:{value:0},uGobo:{value:null},uSun:{value:SUN},uWind:{value:1},
  uHaze:{value:new THREE.Color('#3b2a58')},uHazeD:{value:new THREE.Vector2(160,1500)},
  uLit:{value:new THREE.Color(.27,.33,.62)},uShade:{value:new THREE.Color(.066,.070,.175)},
  uPL:{value:Array.from({length:8},()=>new THREE.Vector4(0,-99,0,1))},uPC:{value:Array.from({length:8},()=>new THREE.Color(0,0,0))},
};
// фонари стоят по обе стороны через 40 метров: свет считается формулой, а не лампами
export const LAMPS=`
uniform vec4 uPL[8];uniform vec3 uPC[8];
float lampPool(vec3 p){float dx=mod(p.x+20.,40.)-20.;vec2 q=vec2(dx,abs(p.z)-11.);float k=1./(1.+dot(q*vec2(.105,.17),q*vec2(.105,.17)));return k*k*smoothstep(12.,4.,p.y)*step(-230.,p.x);}
vec3 nightLights(vec3 p,vec3 n){vec3 c=vec3(1.25,.86,.46)*lampPool(p)*(.30+.70*max(n.y,0.)+.25*abs(n.z));
  if(length(p.xz-cameraPosition.xz)<190.)for(int i=0;i<8;i++){vec3 d=uPL[i].xyz-p;float l=length(d);c+=uPC[i]*(.35+.65*max(0.,dot(n,d/l)))/(1.+l*l/(uPL[i].w*uPL[i].w));}return c;}`;
export const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;
// тот же шум, но решётка случайных чисел лежит готовой в картинке: одно чтение вместо четырёх расчётов на точку
export const TN={value:(()=>{const n=256,d=new Uint8Array(n*n);let q=11;for(let i=0;i<d.length;i++){q=q*16807%2147483647;d[i]=q>>>8&255}const t=new THREE.DataTexture(d,n,n,THREE.RedFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})()};
export const FAST=`uniform sampler2D tN;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;return texture2D(tN,(i+f*f*(3.-2.*f)+.5)/256.).r;}
`;
// leaf:[тёмный,средний,светлый,золото] включает листву-карточки; ink — сила контура; gobo — пятна света сквозь листву
export function paint(o={}){
  const {leaf=null,ink=1,gobo=1,sway=0,soft=0,id=0,rim=.35,glow=0,shine=0,emi=1,grid,...p}=o;if(p.emissiveMap)p.emissive='#fff';
  const m=new THREE.MeshLambertMaterial({vertexColors:!p.map&&!p.color&&!leaf,...p});
  if(leaf)m.side=THREE.DoubleSide;
  const lc=leaf&&leaf.map(c=>{const q=new THREE.Color(c);return `vec3(${q.r.toFixed(4)},${q.g.toFixed(4)},${q.b.toFixed(4)})`});
  m.userData.sway=sway;m.userData.leaf=!!leaf;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U);vert(s,!!leaf,sway,true);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      layout(location=1) out highp vec4 gInfo;
      varying vec3 vWp;varying float vRnd;uniform float uTime;uniform sampler2D uGobo;uniform vec3 uSun,uHaze,uLit,uShade;uniform vec2 uHazeD;${NOISE}${LAMPS}`)
    .replace('#include <normal_fragment_begin>',leaf?'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;':'#include <normal_fragment_begin>')
    .replace('#include <lights_lambert_fragment>',`vec3 alb=diffuseColor.rgb;diffuseColor.rgb=vec3(1.);
      #include <lights_lambert_fragment>`)
    .replace('#include <opaque_fragment>',`
      float dist=vViewPosition.z;
      float l=reflectedLight.directDiffuse.r;
      vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz);vec3 NL=nightLights(vWp,wn);
      ${leaf?`
        float tone=alb.r;
        float t=l*.66+tone*.66-.10+(vRnd-.5)*.16;
        vec3 c=mix(${lc[0]},${lc[1]},smoothstep(.12,.34,t));
        c=mix(c,${lc[2]},smoothstep(.42,.58,t));
        c=mix(c,${lc[3]},smoothstep(.70,.86,t));
        outgoingLight=c*(uShade*1.5+uLit*l*.5+NL*.95);`:`
        float pn=(vn(vWp.xz*3.1+vWp.y*4.)-.5)*.16;
        float b=${soft?`smoothstep(.02,.9,l)`:`smoothstep(.16,.30,l+pn)*.62+smoothstep(.46,.66,l+pn)*.38`};
        outgoingLight=alb*mix(uShade,uLit,b);
        float fr=pow(1.-clamp(normalize(vViewPosition).z*normal.z+dot(normalize(vViewPosition).xy,normal.xy),0.,1.),3.);
        outgoingLight+=alb*NL;outgoingLight+=vec3(.45,.40,.95)*fr*${rim.toFixed(2)}*(.25+b)*(alb+.04);
        ${shine?`{vec3 vd=normalize(vWp-cameraPosition);vec3 r=reflect(vd,wn);float f=.16+.84*pow(1.-max(0.,dot(-vd,wn)),3.);
          vec3 e=mix(vec3(.03,.04,.12),vec3(.62,.30,.42),exp(-abs(r.y)*5.5));
          if(r.y>.02){vec3 q=vWp+r*(10.-vWp.y)/r.y;float s=exp(-pow((abs(q.z)-11.)/1.1,2.))*smoothstep(17.,3.,abs(mod(q.x+20.,40.)-20.))*step(length(q.xz-vWp.xz),130.);e+=vec3(2.6,1.95,1.25)*s;
            ${shine<0?'':`vec2 g=vec2(atan(r.z,r.x)*22.,r.y*30.);e+=vec3(1.5,.95,.42)*step(.80,h21(floor(g)))*step(.18,fract(g.x))*step(.3,fract(g.y))*smoothstep(.62,.2,r.y)*(1.-smoothstep(.02,.10,dot(alb,vec3(.33))));`}}
          else e*=.35;
          outgoingLight+=e*f*${Math.abs(shine).toFixed(2)};}`:''}`}
      ${p.emissiveMap?`outgoingLight+=totalEmissiveRadiance*${emi.toFixed(2)};`:''}
      ${glow?`outgoingLight+=alb*${glow.toFixed(2)};`:''}
      float hz=smoothstep(uHazeD.x,uHazeD.y,dist);
      outgoingLight=mix(outgoingLight,uHaze,hz*.72);
      gl_FragColor=vec4(outgoingLight,${ink.toFixed(2)}*(1.-smoothstep(160.,420.,dist)));
      gInfo=vec4(normal.xy*.5+.5,fract(vRnd*.61803+${id.toFixed(3)}),dist);`)
    .replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','').replace('#include <fog_fragment>','').replace('#include <dithering_fragment>','');
  };
  m.customProgramCacheKey=()=>['p',leaf,ink,gobo,sway,soft,id,rim,glow,shine,emi,!!p.emissiveMap].join();
  return m;
}
function vert(s,leaf,sway,main){
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
    ${leaf?'attribute vec2 off;':''} attribute float aid; ${main?'varying vec3 vWp;varying float vRnd;':''} uniform float uTime,uWind;`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
    #ifdef USE_INSTANCING
      vec3 ip=instanceMatrix[3].xyz;float isc=length(instanceMatrix[0].xyz);
    #else
      vec3 ip=vec3(0.);float isc=1.;
    #endif
    ${main?'vRnd=fract(aid+ip.x*.713+ip.z*.371);':''}
    ${sway?`{float k=${sway.toFixed(4)}*pow(max(position.y,0.),1.3)*uWind;transformed.x+=sin(uTime*1.2+ip.x*.4+ip.z*.3+aid*6.)*k;transformed.z+=cos(uTime*.9+ip.x*.4+aid*4.)*k*.6;}`:''}`)
  .replace('#include <project_vertex>',`#include <project_vertex>
    ${leaf?`{float a=sin(uTime*1.7+aid*40.+ip.x)*.05*uWind;vec2 q=vec2(off.x*cos(a)-off.y*sin(a),off.x*sin(a)+off.y*cos(a));mvPosition.xy+=q*isc;gl_Position=projectionMatrix*mvPosition;}`:''}
    ${main?`vec4 wq=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;
    #endif
    vWp=(modelMatrix*wq).xyz;`:''}`);
}
export function shadowMat(m){
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:m.map,alphaTest:m.alphaTest,side:THREE.DoubleSide});
  d.onBeforeCompile=s=>{Object.assign(s.uniforms,U);vert(s,m.userData.leaf,m.userData.sway,false)};
  d.customProgramCacheKey=()=>'d'+m.userData.leaf+m.userData.sway;return d;
}
// прозрачное: пыль, дым, лучи, искры
export function fx(frag,{vert='',add=false,uniforms={},tex=null,inst=false}={}){
  return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,...(add?{blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}:{blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor}),
    uniforms:{uTime:U.uTime,tN:TN,tx:{value:tex},...uniforms},
    vertexShader:`varying vec2 vUv;varying vec4 vA;varying vec3 vW;uniform float uTime;${inst?'attribute vec4 pos,app;':''}
      void main(){vUv=uv;vA=vec4(1.);vec3 p=position;${inst?`vA=app;vec4 mv=viewMatrix*vec4(pos.xyz,1.);float a=app.w;mv.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy*pos.w;vW=pos.xyz;gl_Position=projectionMatrix*mv;`:`vec4 w=modelMatrix*vec4(p,1.);${vert}vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;`}}`,
    fragmentShader:`layout(location=1) out highp vec4 gInfo;varying vec2 vUv;varying vec4 vA;varying vec3 vW;uniform float uTime;uniform sampler2D tx;${FAST}
      ${Object.keys(uniforms).map(k=>`uniform ${uniforms[k].value.isColor?'vec3':'float'} ${k};`).join('')}
      void main(){vec4 c=vec4(0.);${frag} gl_FragColor=c;gInfo=vec4(0.);}`});
}

// clone() переписывает userData в текст вместе со всеми деталями внутри: это долго, мусорно и падает на уже освобождённых данных
THREE.Object3D.prototype.toJSON=THREE.BufferGeometry.prototype.toJSON=()=>({});
// ---- сборщик деталей
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler();let idn=0;
// заготовки деталей после сборки не нужны, а держат десятки мегабайт
const ALL=[];export const sweep=()=>{for(const b of ALL)b.g=Object.freeze([]);ALL.length=0;base.clear()};
// одинаковые болванки (коробки, трубы, шары) строятся один раз
const base=new Map(),stock=(k,f)=>{let g=base.get(k);if(!g){if(base.size>300)base.clear();g=f();base.set(k,g)}return g},_v=new THREE.Vector3(),_n=new THREE.Matrix3();
export class B{
  constructor(){this.g=[];this.g.own=1;ALL.push(this)}
  add(geo,color,p=[0,0,0],r=[0,0,0],s=1,id){
    if(typeof s==='number')s=[s,s,s];_m.compose(V(...p),_q.setFromEuler(_e.set(...r)),V(...s));_n.getNormalMatrix(_m);
    const I=geo.index,sp=geo.attributes.position,sn=geo.attributes.normal,n=I?I.count:sp.count,pa=new Float32Array(n*3),na=sn&&new Float32Array(n*3),g=new THREE.BufferGeometry();
    for(let i=0;i<n;i++){const j=I?I.getX(i):i;_v.fromBufferAttribute(sp,j).applyMatrix4(_m).toArray(pa,i*3);if(na)_v.fromBufferAttribute(sn,j).applyNormalMatrix(_n).toArray(na,i*3)}
    g.setAttribute('position',new THREE.BufferAttribute(pa,3));if(na)g.setAttribute('normal',new THREE.BufferAttribute(na,3));
    const c=new THREE.Color(color),ca=new Float32Array(n*3),ia=new Float32Array(n).fill(id??(++idn%97)/97);
    for(let i=0;i<n*3;){ca[i++]=c.r;ca[i++]=c.g;ca[i++]=c.b}
    g.setAttribute('color',new THREE.BufferAttribute(ca,3));g.setAttribute('aid',new THREE.BufferAttribute(ia,1));this.g.push(g);return this}
  box(w,h,d,c,p,r,id){return this.add(stock('b'+[w,h,d],()=>rbox(w,h,d)),c,p,r,1,id)}
  cyl(a,b,h,c,p,r,seg=16,id){return this.add(stock('c'+[a,b,h,seg],()=>new THREE.CylinderGeometry(a,b,h,seg)),c,p,r,1,id)}
  sph(R,c,p,s=1,r,id){return this.add(stock('s'+R,()=>new THREE.SphereGeometry(R,20,14)),c,p,r,s,id)}
  tor(R,t,c,p,r,id){return this.add(stock('t'+[R,t],()=>new THREE.TorusGeometry(R,t,10,32)),c,p,r,1,id)}
  tube(pts,R,c,id,seg=20){return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>V(...q))),seg,R,8),c,undefined,undefined,1,id)}
  mesh(mat){const m=new THREE.Mesh(mergeGeometries(this.g),mat);m.castShadow=m.receiveShadow=true;return m}
}
export function rbox(w,h,d){const b=Math.min(w,h,d)*.16,s=new THREE.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:1});g.translate(0,0,-(d-2*b)/2);return g}
export const withAid=(g,v=0)=>{g.setAttribute('aid',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(v),1));return g};
export function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const X=c.getContext('2d',{willReadFrequently:true});draw(X,w,h);return c}
// Рисунок сразу уходит в видеопамять, а холст освобождается: иначе всё лежит дважды и Safari на айфоне закрывает страницу.
// Отстаём на несколько штук, чтобы холст успели дорисовать. live: холст перерисовывается по ходу игры, его не трогаем
const GONE={width:0,height:0},wait=[];let half=null;let gpu=null,lite=false;export const upload=(R,small)=>{gpu=R;lite=small};
export const flush=(keep=0)=>{while(gpu&&wait.length>keep){const t=wait.shift(),c=t.image;if(!c.width)continue;let s=c;if(lite){const px=c.width*c.height;let k=px>=250000?.5:px>=64000?.7:1;if(t.userData.soft)k*=t.userData.soft===1?.5:t.userData.soft;if(k<1){const w=Math.max(Math.min(c.width,64),Math.round(c.width*k)),h=Math.max(Math.min(c.height,64),Math.round(c.height*k));if(w<c.width||h<c.height){s=half??=document.createElement('canvas');s.width=w;s.height=h;const x=s.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,w,h);t.image=s}}}gpu.initTexture(t);s.width=s.height=0;c.width=c.height=0;t.image=GONE}};
export function tex(c,o={}){const k=JSON.stringify(o);if(c.t&&c.k==k)return c.t;if(c.t&&!c.width)console.error('холст уже освобождён');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const {live,soft,...q}=o;Object.assign(t,q);t.userData.soft=soft;if(!live){c.t=t;c.k=k;wait.push(t);flush(8)}return t}
export const F=(w,px,sc)=>`${w} ${px}px "Alegreya Sans${sc?' SC':''}", sans-serif`;
export const mix3=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();

// ---- вывод: контур, свечение, бумага
const FS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Out{
  constructor(r){this.r=r;
    this.rt=new THREE.WebGLRenderTarget(4,4,{count:2,type:THREE.HalfFloatType,samples:2});this.rt.textures.forEach(t=>{t.minFilter=t.magFilter=THREE.LinearFilter});
    const q=()=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false});this.a=q();this.b=q();
    this.br=new THREE.ShaderMaterial({uniforms:{t:{value:this.rt.textures[0]}},vertexShader:FS,depthTest:false,fragmentShader:'varying vec2 v;uniform sampler2D t;void main(){vec3 c=texture2D(t,v).rgb;float l=dot(c,vec3(.3,.59,.11));gl_FragColor=vec4(min(c,vec3(3.))*smoothstep(.62,1.25,l),1.);}'});
    this.bl=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:FS,depthTest:false,fragmentShader:'varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.2;for(float i=1.;i<5.;i++){float w=.2*exp(-i*i*.13);c+=(texture2D(t,v+d*i*1.5).rgb+texture2D(t,v-d*i*1.5).rgb)*w;}gl_FragColor=vec4(c*.72,1.);}'});
    this.u={tC:{value:this.rt.textures[0]},tI:{value:this.rt.textures[1]},tB:{value:this.a.texture},px:{value:new THREE.Vector2()},w:{value:1.2},uTime:U.uTime,fade:{value:0},dark:{value:0},tint:{value:new THREE.Color(1,1,1)},pulse:{value:0},speed:{value:0},vig:{value:1}};
    this.m=new THREE.ShaderMaterial({uniforms:this.u,vertexShader:FS,depthTest:false,fragmentShader:`varying vec2 v;uniform sampler2D tC,tI,tB;uniform vec2 px;uniform vec3 tint;uniform float w,uTime,fade,speed,vig,dark,pulse;${NOISE}
    vec4 I(vec2 o){return texture2D(tI,v+o*px*w);}
    #define Z(s) (s.a<.01?600.:s.a)
    void main(){
      vec4 c=texture2D(tC,v),i=texture2D(tI,v);
      vec4 a=I(vec2(1,0)),b=I(vec2(-1,0)),d=I(vec2(0,1)),e=I(vec2(0,-1));
      float zz=Z(i),mn=min(min(Z(a),Z(b)),min(min(Z(d),Z(e)),zz));
      float ed=smoothstep(.0035,.0090,(abs(Z(a)+Z(b)-2.*zz)+abs(Z(d)+Z(e)-2.*zz))/mn);
      float en=smoothstep(.35,.8,length(a.xy-b.xy)+length(d.xy-e.xy));
      float ei=smoothstep(.02,.05,max(abs(a.z-b.z),abs(d.z-e.z)));
      float k=smoothstep(.2,.8,c.a)*step(.01,i.a);
      float edge=max(ed,max(en*.5,ei*.75))*k*mix(1.,.25,smoothstep(120.,380.,mn));
      vec3 col=c.rgb;
      if(speed>.01){vec2 dd=(v-vec2(.5,.56))*speed*.035;float r=length(v-vec2(.5,.56));vec3 s=vec3(0.);for(float q=0.;q<8.;q++)s+=texture2D(tC,v-dd*q/8.*smoothstep(.30,.8,r)*3.).rgb;col=mix(col,s/8.,smoothstep(.32,.62,r));}
      col=mix(col,vec3(.05,.022,.03)+col*.10,clamp(edge,0.,1.)*.9);
      col+=texture2D(tB,v).rgb*.62;
      float l=dot(col,vec3(.3,.59,.11));
      col*=1.17;col=mix(col,col*vec3(.94,.96,1.10)+vec3(.004,.006,.016),smoothstep(.28,.0,l)*.7);
      {float b=smoothstep(.72,1.5,max(col.r,max(col.g,col.b)));vec3 n=mix(vec3(l),col,.62)*vec3(.40,.60,.92)+vec3(.0,.016,.030);col=mix(col,mix(n,col,b),dark);}
      col*=tint;
      col=mix(col,vec3(.02,.30,.30)+col*.35,pulse*smoothstep(.12,.75,length(v-.5)));
      vec2 q=v-.5;col*=1.-vig*dot(q,q)*.62;
      col=col/(1.+max(col-.82,0.)*.62);
      col=pow(max(col,0.),vec3(1./2.2));
      // бумага
      vec2 g=v/px/max(w,1.);
      float paper=(vn(g*.55)-.5)*.6+(h21(floor(g*.8))-.5)*.7;
      col*=1.+paper*.075;
      col*=1.-fade;
      gl_FragColor=vec4(col,1.);}`});
    this.s=new THREE.Scene();this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.m);this.q.frustumCulled=false;this.s.add(this.q);this.c=new THREE.Camera()}
  size(w,h,dpr){const W=Math.round(w*dpr),H=Math.round(h*dpr);this.rt.setSize(W,H);for(const t of [this.a,this.b])t.setSize(W>>2,H>>2);this.u.px.value.set(1/W,1/H);this.u.w.value=Math.max(1,dpr*.8);this.d=[4/W,4/H]}
  pass(m,t){this.q.material=m;this.r.setRenderTarget(t);this.r.render(this.s,this.c)}
  draw(scene,cam){const r=this.r;r.setRenderTarget(this.rt);r.setClearColor(0x000000,0);r.clear();r.render(scene,cam);
    this.pass(this.br,this.a);for(const k of [1,2.2]){this.bl.uniforms.t.value=this.a.texture;this.bl.uniforms.d.value.set(this.d[0]*k,0);this.pass(this.bl,this.b);this.bl.uniforms.t.value=this.b.texture;this.bl.uniforms.d.value.set(0,this.d[1]*k);this.pass(this.bl,this.a)}
    this.pass(this.m,null)}
}
