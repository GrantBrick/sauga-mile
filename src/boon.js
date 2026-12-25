// подобранный бонус виден на самой машине: удар кольцом и искры, потом пламя из труб или отвал на носу, пока он действует
import {THREE,V,PI,rr,fx,clamp} from './ink.js';
export const TINT=[[1.0,.40,.08],[1.0,.74,.08],[.16,1.0,.80]];
const C=()=>({value:new THREE.Color()}),K=()=>({value:0});
export class Boon{constructor(scene){this.g=new THREE.Group();scene.add(this.g);this.t=9;this.k=0;const add=(g,m,o)=>{const q=new THREE.Mesh(g,m);q.renderOrder=o;q.frustumCulled=false;q.visible=false;this.g.add(q);return q};
    this.u={col:C(),kk:K()};
    this.ring=add(new THREE.PlaneGeometry(2,2).rotateX(-PI/2),fx('vec2 q=(vUv-.5)*2.;float r=length(q),n=vn(vec2(atan(q.y,q.x)*5.,kk*9.))*.16,a=smoothstep(.96,.90,r+n)*smoothstep(.50+kk*.36,.56+kk*.36,r+n);c=vec4(mix(vec3(1.),col,smoothstep(.62,.80,r))*1.5,a*(1.-kk)*.95);',{uniforms:this.u}),5);
    this.hoop=add(new THREE.PlaneGeometry(2,2).rotateY(-PI/2),this.ring.material,7);
    // искры: короткие мазки, разлетаются от носа назад
    this.S=Array.from({length:12},()=>{const m=add(new THREE.PlaneGeometry(1,1),fx('float y=abs(vUv.y-.5)*2.;c=vec4(mix(col*1.5,vec3(1.5),step(y,.35)),step(y,.9*sin(3.14*clamp(vUv.x,0.,1.))+.05));',{uniforms:this.u}),8);return{m,v:V(),p:V()}});
    // пламя: рваный язык с белой серединой
    const f='float x=1.-vUv.x,y=abs(vUv.y-.5)*2.,n=vn(vec2(x*5.+uTime*26.,vUv.y*4.))*.5+vn(vec2(x*13.+uTime*44.,vUv.y*9.))*.3;float w=(1.-x)*(.55+.55*sin(min(1.,x*4.)*1.57))+(n-.4)*.55*x;float a=step(y,w);vec3 f=mix(vec3(1.5,.34,.05),vec3(1.6,.95,.20),step(y,w*.68));f=mix(f,vec3(.75,1.25,1.7),step(y,w*.36)*step(x,.55));f=mix(f,vec3(f.b*.25,f.g*1.05,1.5),cool);c=vec4(f,a);';this.fu={cool:K()};this.fm=fx(f,{uniforms:this.fu});
    this.F=[-1,1].map(s=>[0,1].map(r=>{const g=new THREE.PlaneGeometry(1,1);g.translate(-.5,0,0);if(r)g.rotateX(PI/2);const m=add(g,this.fm,7);m.userData.s=s;return m})).flat();
    // отвал: жёлто-чёрная дуга перед бампером
    this.pu={kk:K()};const p=new THREE.CylinderGeometry(1.5,1.72,1.0,26,1,true,.10*PI,.80*PI);this.P=add(p,fx('float b=step(.5,fract(vUv.x*7.+vUv.y*.7*sign(vUv.x-.5)-uTime*1.2));float e=step(.10,vUv.y)*step(vUv.y,.90);vec3 k=mix(vec3(.03,.03,.05),vec3(1.35,.92,.08),b);k=mix(vec3(1.5,1.35,.9),k,e);c=vec4(k,(.92-.25*vUv.y)*kk);',{uniforms:this.pu}),7)}
  got(ty){this.t=0;this.ty=ty;this.u.col.value.setRGB(...TINT[ty]);for(const s of this.S){const a=rr(0,2*PI);s.p.set(rr(.6,2.4),rr(.4,1.2),0);s.v.set(rr(-13,3),Math.abs(Math.sin(a))*rr(3,9),Math.cos(a)*rr(4,9));s.l=rr(.35,.75)}this.k=.32}
  hide(){this.t=9;this.k=0;for(const m of this.g.children)m.visible=false}
  // c — машина, n и r — сколько ещё действуют кофе и каска
  update(dt,T,c,n,r){this.t+=dt;const t=this.t;this.g.position.set(c.x,0,c.z);this.g.rotation.y=c.yaw;const u=clamp(t/.42);this.u.kk.value=u;const e=1-(1-u)**3;this.ring.visible=u<1;this.ring.position.y=.07;this.ring.scale.setScalar(1.3+e*1.3);this.hoop.position.set(.4-e*3.2,.8,0);this.hoop.scale.setScalar(.9+e*.9);
    for(const s of this.S){const q=t/(s.l||1);s.m.visible=q<1;if(q>=1)continue;s.v.y-=15*dt;s.p.addScaledVector(s.v,dt);s.p.y=Math.max(.08,s.p.y);s.m.position.copy(s.p);s.m.rotation.set(0,-PI/2,Math.atan2(s.v.y,s.v.z));s.m.scale.set(.75*(1-q)+.12,.10*(1-q*.6),1)}
    // последние полсекунды пламя и отвал моргают: сейчас кончится
    this.fu.cool.value=c.kind=='volt'?1:0;const on=v=>v>0&&(v>.6||Math.floor(T*14)%2==0),m=c.front>2.4||c.H>1.7,L=(n>3.6?1.9:1.45)*(.86+.14*Math.sin(T*57));for(const f of this.F){f.visible=on(n);f.position.set(m?-2.62:-2.42,m?.55:.38,f.userData.s*(m?.62:.34));f.scale.set(L,.44,.44)}
    this.P.visible=on(r);const g=Math.min(1,(3-r)*7);this.pu.kk.value=g;this.P.position.set((m?1.35:.98)+.2*Math.sin(T*40)*.1,.62,0);this.P.scale.set(1,1,m?.78:.72);
    this.k=Math.max(n>0?.07:r>0?.06:0,this.k*Math.exp(-dt*5))}}
