// меха-аниме: рваная тушь, плоские тени с жёстким краем, мазки. Подменяет paint и Out из gfx.js
import * as G from './gfx.js';
export * from './gfx.js';
const {THREE,U,SUN,FAST,TN}=G;
export const S={uSh:{value:null},uShM:{value:new THREE.Matrix4()},uShOn:{value:0},uBoil:{value:0},uKey:{value:new THREE.Color('#fff1d8')}};
const VS=(leaf,sway)=>`attribute float aid;${leaf?'attribute vec2 off;':''}
varying vec3 vW,vN,vL;varying vec2 vUv2;varying float vId,vZ;varying vec3 vC;uniform float uTime,uWind;
void main(){vec3 p=position,n=normal;vec4 w=vec4(p,1.);vec3 ip=vec3(0.);float sc=1.;
#ifdef USE_INSTANCING
w=instanceMatrix*w;n=mat3(instanceMatrix)*n;ip=instanceMatrix[3].xyz;sc=length(instanceMatrix[0].xyz);
#endif
vL=p;w=modelMatrix*w;vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);vUv2=uv;vId=fract(aid+ip.x*.713+ip.z*.371);
#ifdef USE_COLOR
vC=color;
#else
vC=vec3(1.);
#endif
vec4 mv=viewMatrix*w;${leaf?'mv.xy+=off*sc;':''}vZ=-mv.z;gl_Position=projectionMatrix*mv;}`;
export function paint(o={}){
  const {leaf=null,ink=1,soft=0,id=0,rim=.35,glow=0,shine=0,emi=1,map=null,emissiveMap=null,color=null,alphaTest=0,hero=0,glass=0,env=1,brush=1,dis=null,gobo,sway,emissive,grid=null,...p}=o;
  const f2=v=>+v.toFixed(2),lc=leaf&&['uLf[0]','uLf[1]','uLf[2]'];
  const m=new THREE.ShaderMaterial({vertexColors:!map&&!color&&!leaf,...p,side:leaf?THREE.DoubleSide:p.side??THREE.FrontSide,
    uniforms:{...S,tN:TN,uSun:U.uSun,uTime:U.uTime,uWind:U.uWind,uHaze:U.uHaze,uHazeD:U.uHazeD,uPL:U.uPL,uPC:U.uPC,tx:{value:map},te:{value:emissiveMap},uDis:dis||{value:0},uCol:{value:new THREE.Color(color||'#fff')},kA:{value:new THREE.Vector4(f2(brush),f2(env),f2(rim),f2(emi))},kB:{value:new THREE.Vector4(f2(glow),f2(ink*(hero?1:.62)),+id.toFixed(3),f2(alphaTest))},kC:{value:new THREE.Vector4(f2(shine*.75),f2(shine*.26),f2(Math.min(1,shine)),+(hero?1.02:.56*env).toFixed(3))},...(leaf?{uLf:{value:leaf.slice(0,3).map(c=>new THREE.Color(c))}}:{}),...(grid?{kG:{value:new THREE.Vector2(+grid[0].toFixed(1),+grid[1].toFixed(1))}}:{})},vertexShader:VS(leaf),
    fragmentShader:`layout(location=1) out highp vec4 gInfo;varying vec3 vW,vN,vL,vC;varying vec2 vUv2;varying float vId,vZ;
uniform vec3 uSun,uHaze,uCol,uKey;uniform vec4 kA,kB,kC;${leaf?'uniform vec3 uLf[3];':''}${grid?'uniform vec2 kG;':''}uniform vec2 uHazeD;uniform float uTime,uShOn,uDis;uniform sampler2D tx,te,uSh;uniform mat4 uShM;uniform vec4 uPL[8];uniform vec3 uPC[8];${FAST}
float st(float e,float v){float w=clamp(fwidth(v),.0015,.12);return smoothstep(e-w,e+w,v);}
void main(){vec4 q=${map?'texture2D(tx,vUv2)':'vec4(uCol*vC,1.)'};${alphaTest?`if(q.a<kB.w)discard;`:''}${dis?'if(vn(vUv2*vec2(34.,20.))*.7+vn(vUv2*vec2(140.,90.))*.3<uDis)discard;':''}vec3 alb=q.rgb;
vec3 N=normalize(vN);if(!gl_FrontFacing${leaf?'&&false':''})N=-N;vec3 E=normalize(cameraPosition-vW);vec3 a=abs(N);
vec3 bp=${hero?'vL':'vW'};vec2 s=a.y>.6?bp.xz:a.x>a.z?bp.zy:bp.xy;float ks=${hero?'3.4':'clamp(26./vZ,.05,1.6)'};ks=exp2(floor(log2(ks)+.5));
float br=(vn(s*ks*vec2(.7,1.9)+vId*31.)-.5)*.62+(vn(s*ks*vec2(4.,9.))-.5)*.38;
float d=dot(N,uSun),sh=1.;
${hero||shine<0?`if(uShOn>.5){vec4 lp=uShM*vec4(vW+N*.03,1.);vec3 l=lp.xyz/lp.w*.5+.5;l.xy+=(vn(vW.xz*9.+vW.y*7.)-.5)*.0025;if(l.x>0.&&l.x<1.&&l.y>0.&&l.y<1.)sh=step(l.z-.0035,texture2D(uSh,l.xy).r);}`:''}
float t=(d*.5+.5)+br*.16*kA.x;t=min(t,mix(.34+br*.06,1.,sh));
float A=st(.605,t),D=st(.29,t);
vec3 LIT=uKey*kC.w,SHD=${hero?'vec3(.300,.335,.440)':'vec3(.100,.150,.215)*kA.y'},DEP=${hero?'vec3(.075,.085,.140)':'vec3(.026,.045,.082)*kA.y'};
${leaf?`float tone=q.r*.7+d*.35+(vId-.5)*.25;alb=mix(${lc[0]},${lc[1]},st(.38,tone));alb=mix(alb,${lc[2]},st(.72,tone));A=st(.62,tone);D=st(.25,tone);`:''}
vec3 k=mix(mix(DEP,SHD,D),LIT,A);
// лужи света фонарей: две ступени с рваным краем
float dx=mod(vW.x+20.,40.)-20.;vec2 lq=vec2(dx,abs(vW.z)-11.)*vec2(.105,.16);float lp0=1./(1.+dot(lq,lq));lp0=lp0*lp0*smoothstep(12.,4.,vW.y)+br*.13;
k+=vec3(.95,.66,.36)*(smoothstep(.12,.95,lp0)*.24)*(${hero?'.35':'1.'}*max(N.y,.25))*${shine<0?'(.35+.65*sh)':'1.'};
for(int i=0;i<8;i++){vec3 r=uPL[i].xyz-vW;float l=length(r);k+=uPC[i]*st(.42,max(0.,dot(N,r/l))/(1.+l*l/(uPL[i].w*uPL[i].w))+br*.1)*.55;}
vec3 c=alb*k;${soft?'':`c*=1.+br*.22*kA.x;`}
// штриховка на границе тени
{float f=${hero?'26.':'exp2(floor(log2(150./max(vZ,1.))))'};float h=sin((s.x+s.y*.62)*f+vn(s*f*.21)*3.);float z=smoothstep(.29,.33,t)*(1.-smoothstep(.36,.45,t));c=mix(c,c*.32,smoothstep(.45,.8,h+vn(s*f*.35)-.5)*z*${leaf||soft?'0.':hero?'.85':'.55'});}
${glass?`{vec3 r=reflect(-E,N);float g=r.y*2.3+r.x*.55+r.z*.9;float b=st(.80,fract(g*.8+br*.03));vec3 gc=mix(vec3(.010,.045,.060),vec3(.045,.23,.25),st(.32,r.y+br*.1));gc=mix(gc,vec3(.42,.86,.82),b*st(.1,r.y)*.75);c=gc*${glass.toFixed(2)};}`:''}
${shine>0?`{vec3 r=reflect(-E,N);float up=st(.44,r.y+br*.05)*(1.-st(.62,r.y+br*.05));float lo=st(-.16,r.y)*(1.-st(.06,r.y+br*.09));c=mix(c,c*vec3(.34,.40,.52),lo*kC.x);c+=vec3(.80,.86,.92)*up*kC.y*(.35+A);float sp=pow(max(0.,dot(r,uSun)),46.)*sh;c=mix(c,vec3(1.35,1.3,1.18),st(.42,sp+br*.12)*kC.z);}`:''}
float fr=1.-max(0.,dot(N,E));c+=alb*vec3(.20,.62,.66)*st(.80,fr+br*.12)*kA.z*${hero?'.8':'.16'};
${emissiveMap?`${grid?`{vec2 g=floor(vUv2*kG);float h=h21(g+.5),t0=uTime*.11+h*17.;c+=texture2D(te,vUv2).rgb*kA.w*(h21(g+floor(t0)*1.7)<.17?.06:1.);}`:`c+=texture2D(te,vUv2).rgb*kA.w;`}`:''}c+=alb*kB.x;
float hz=smoothstep(uHazeD.x,uHazeD.y,vZ);c=mix(c,uHaze,hz*.80);
gl_FragColor=vec4(c,${p.transparent?'q.a':'kB.y*(1.-.75*smoothstep(150.,900.,vZ))'});gInfo=vec4(normalize(mat3(viewMatrix)*N).xy*.5+.5,fract(vId*.61803+kB.z),vZ);}`});
  m.color=m.uniforms.uCol.value;return m}
// тень от машины: снимок глубины со стороны света
export class CarShadow{constructor(R,size=2048){this.R=R;this.t=new THREE.WebGLRenderTarget(size,size,{format:THREE.RedFormat,generateMipmaps:false,depthTexture:new THREE.DepthTexture(size,size,THREE.FloatType)});this.t.depthTexture.minFilter=this.t.depthTexture.magFilter=THREE.NearestFilter;this.c=new THREE.OrthographicCamera(-7,7,7,-7,1,34);this.m=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});S.uSh.value=this.t.depthTexture}
  render(scene,car,L,p=car.position){const c=this.c;c.position.copy(p).addScaledVector(L,16);c.lookAt(p.x,p.y+.4,p.z);c.updateMatrixWorld();S.uShM.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);S.uShOn.value=0;const v=[];scene.children.forEach(o=>{if(o!==car){v.push([o,o.visible]);o.visible=false}});scene.overrideMaterial=this.m;this.R.setRenderTarget(this.t);this.R.clear();this.R.render(scene,c);scene.overrideMaterial=null;v.forEach(([o,x])=>o.visible=x);this.R.setRenderTarget(null);S.uShOn.value=1}}
const FS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Out extends G.Out{constructor(r){super(r);this.u.uBoil=S.uBoil;this.u.tN=TN;this.u.asp={value:1};this.u.wipe={value:0};this.u.kick={value:new THREE.Vector4(0,0,0,0)};
  this.m=new THREE.ShaderMaterial({uniforms:this.u,vertexShader:FS,depthTest:false,fragmentShader:`varying vec2 v;uniform sampler2D tC,tI,tB;uniform vec2 px;uniform float w,uTime,speed,vig,uBoil,fade,asp,wipe;uniform vec4 kick;${FAST}
#define Z(s) (s.a<.01?3000.:s.a)
vec2 edge(vec2 c,float r){vec4 i=texture2D(tI,c),a=texture2D(tI,c+vec2(r,0.)*px),b=texture2D(tI,c-vec2(r,0.)*px),d=texture2D(tI,c+vec2(0.,r)*px),e=texture2D(tI,c-vec2(0.,r)*px);
 float zz=Z(i),mn=min(min(Z(a),Z(b)),min(min(Z(d),Z(e)),zz));float ed=smoothstep(.006,.022,(abs(Z(a)+Z(b)-2.*zz)+abs(Z(d)+Z(e)-2.*zz))/mn);
 float en=smoothstep(.22,.55,length(a.xy-b.xy)+length(d.xy-e.xy));float ei=smoothstep(.02,.05,max(abs(a.z-b.z),abs(d.z-e.z)));return vec2(ed,max(en,ei))*step(.01,max(i.a,max(a.a,max(b.a,max(d.a,e.a)))));}
void main(){vec2 P=v/px/max(w,1.);
 // рука дрожит: линии живут только на машине, дома стоят спокойно
 float bo=uBoil*step(.9,texture2D(tC,v).a);vec2 j=vec2(vn(P*.045+bo*.45),vn(P*.045+17.+bo*.35))-.5;vec2 j2=vec2(vn(P*.19+5.),vn(P*.19+41.))-.5;vec2 q=v+(j*2.4+j2*1.3)*px*w;
 vec4 c=texture2D(tC,v);float n1=vn(P*.021+bo*.12),n2=vn(P*.11+9.),n3=vn(P*.55);
 float k=max(c.a,texture2D(tC,q+vec2(0.,1.6)*px*w).a);
 float r1=w*mix(.55,1.05,k),r2=w*mix(1.1,2.7,k);vec2 a=edge(q,r1),b=edge(q,r2);
 float heavy=smoothstep(.47,.62,n1*.65+n2*.35);
 float o=max(a.x,b.x*heavy);float inn=a.y*smoothstep(.20,.36,n2+n3*.18);
 float e=max(o,max(inn*.92,b.y*heavy*.75*step(.8,k)));e*=smoothstep(.02,.45,k)*mix(.82,1.,n3);
 vec3 col=c.rgb;
 // смаз от точки схода: чем быстрее, тем ближе к центру; своя машина посередине остаётся чёткой
 float ms=0.;if(speed>.01){vec2 vp=vec2(.5,.56),dv=v-vp;float r=length(dv*vec2(min(asp,1.3),1.)),own=step(.9,c.a)*smoothstep(.30,.17,abs(dv.x*asp))*step(v.y,.60);ms=smoothstep(mix(.34,.10,min(1.,speed*.6)),mix(.80,.52,min(1.,speed*.6)),r)*min(1.,speed*.9)*(1.-own);vec2 dd=dv*speed*.135*smoothstep(.10,.75,r);float j0=h21(floor(v/px))-.5;vec3 s=vec3(0.);float wt=0.;for(float i=0.;i<12.;i++){vec4 q0=texture2D(tC,v-dd*(i+j0)/12.);float k0=1.-step(.9,q0.a)*smoothstep(.30,.17,abs((v.x-dd.x*(i+j0)/12.-.5)*asp))*step(v.y,.60);s+=q0.rgb*(k0+.001);wt+=k0+.001;}col=mix(col,s/wt,ms);}

 // скорость: штрихи от точки схода, перерисовываются 12 раз в секунду
 if(speed>.2){vec2 d=(v-vec2(.5,.56))*vec2(asp,1.);float r=length(d),a=atan(d.y,d.x),f=floor(uTime*12.);float s=vn(vec2(a*26.+f*7.3,f*3.1))*.6+vn(vec2(a*90.+f*11.,f*5.7))*.4;float on=smoothstep(.70,.76,s)*smoothstep(.42,.80,r+vn(vec2(a*40.,f))*.25);col=mix(col,s>.80?vec3(.74,.92,.92):vec3(.02,.03,.05),on*min(1.,speed-.2)*.62);}
 col=mix(col,vec3(.010,.012,.022)+col*.05,clamp(e,0.,1.)*.97*(1.-ms*.88));col+=texture2D(tB,v).rgb*.50;
 float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,1.06);col=mix(col*vec3(.86,1.,1.10)+vec3(.002,.006,.010),col*vec3(1.04,1.,.93),smoothstep(.05,.5,l));
 vec2 g=v-.5;col*=1.-vig*dot(g,g)*.75;col=col/(1.+max(col-.80,0.)*.7);col=pow(max(col,0.),vec3(1./2.2));
 float pa=(vn(P*.5)-.5)*.6+(h21(floor(P*.8))-.5)*.7;col*=1.+pa*.07;if(kick.a>.01){float r=length((v-.5)*vec2(1.25,1.15))+(vn(vec2(atan(v.y-.5,v.x-.5)*14.,floor(uTime*12.)))-.5)*.16;col=mix(col,kick.rgb,smoothstep(.54,.90,r)*min(1.,kick.a)*.72);}col*=1.-fade;if(wipe>0.){float m=v.x*.72+vn(vec2(v.x*2.2,v.y*17.))*.20+vn(vec2(v.x*5.,v.y*90.))*.08;float c0=step(m,wipe),c1=step(m,wipe-1.);col=mix(col,vec3(.030,.034,.055)*(.8+.5*vn(vec2(v.x*3.,v.y*120.))),c0*(1.-c1));}gl_FragColor=vec4(col,1.);}`})}
  size(w,h,d){super.size(w,h,d);this.u.w.value=Math.max(1,d*.95*Math.min(1.25,Math.max(.8,Math.min(w,h)/800)));this.u.asp.value=w/h}}
// тушь на холсте: штрих с нажимом
export const stroke=(x,P,w,c='#0b0c14')=>{x.fillStyle=c;const ph=G.rnd()*99;let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);let d=0;for(let i=1;i<P.length;i++){const [ax,ay]=P[i-1],[bx,by]=P[i],l=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(l/Math.max(1,w*.3)));for(let j=0;j<=n;j++){const t=(d+l*j/n)/(L||1),k=w*(.38+.75*G.noise(t*L*.012+ph,ph))*Math.min(1,.35+Math.sin(t*G.PI)*2.2);x.beginPath();x.arc(ax+(bx-ax)*j/n,ay+(by-ay)*j/n,Math.max(.4,k*.5),0,7);x.fill()}d+=l}};
