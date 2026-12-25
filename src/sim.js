// правила заезда без картинки. Набор помех берётся по номеру: каждый номер из POOL проверен расчётом, что 29 секунд достижимы
export const FLOW=13,LINEX=1283,KEYS=['volt','moose','slider'],FRONT={volt:2.4,moose:3.35,slider:2.4},Z=[3.05,6.65,10.05];
// A разгон, V предел, lat скорость перестроения, grip хваткость, hit доля скорости, что съедает удар, stun сколько секунд после удара мотор не тянет
export const SPEC={volt:{A:17,V:55.7,lat:9.4,grip:8,hit:.80,stun:.45,kick:26,top:.27},moose:{A:12.5,V:56.4,lat:7.8,grip:5.4,hit:.38,stun:.28,kick:19,top:.29},slider:{A:13.5,V:57.5,lat:11,grip:9.5,hit:.88,stun:.55,kick:17,top:.26}};
export const BUS=9,FIRE=10,BIN=11,HALF=k=>k==BUS?6:k==FIRE?5.1:k==BIN?4.6:2.45;
const FIX=[...Array.from({length:8},(_,i)=>[904+i*6.4,12-i*.34]),...[996.5,1002.5,1009,1016].map(x=>[x,9.7+(x-996)*.1])];
export const NFIX=FIX.length;
// перекрёстки и когда до них обычно доезжают
const CROSS=[[-253,5.4],[-33,9.4],[180,12.9],[646,20.6],[1246,29.6]],ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// за последним светофором поток разгоняется и освобождает финиш
const rush=x=>x<1150?x:x<1210?1150+(x-1150)*(1+(x-1150)/90):1250+(x-1210)*2.33;
export const carX=(o,t)=>rush(o.x+FLOW*t+(o.v?0:Math.sin(t*.7+o.s)*1.6));
// насколько машина отстала, потому что ждала за игроком
export const lagT=(s,i)=>s.lag&&s.lag[i]||0;
export const carZ=(o,t,p)=>{let z=Z[o.l]+o.o;if(o.t1!=null)z+=(Z[o.l2]-Z[o.l])*ss(o.t1,o.t1+1.5,t);z+=Math.sin(t*(.9+o.s*.09)+o.s*2)*o.w;const x=o.x+FLOW*t;for(const q of p.zones)if(Math.abs(z-Z[q.l])<1.9&&x>q.x0-30&&x<q.x1+16)z+=(Z[1]-z)*ss(q.x0-30,q.x0-10,x)*(1-ss(q.x1+4,q.x1+16,x));return z};
export const blink=(o,t)=>o.t1!=null&&t>o.t1-1.1&&t<o.t1+1.3?Math.sign(o.l2-o.l):0;
export function plan(seed){let r=(seed*7919+4177)%2147483647;const q=()=>(r=r*16807%2147483647)/2147483647,I=n=>Math.floor(q()*n);for(let i=0;i<5;i++)q();
  const p={seed,zones:[],bars:FIX.slice(),cross:[],cars:[],gifts:[]};
  const cones=(x,l)=>{const s=l?1:-1,e=l?12.1:1.7;for(let i=0;i<5;i++)p.bars.push([x+i*4.2,e-s*i*.86]);for(let i=1;i<5;i++)p.bars.push([x+16.8+i*5,e-s*3.5]);p.zones.push({x0:x,x1:x+37,l})};
  // на каждом перекрёстке что-то своё
  let jam=0;CROSS.forEach(([x,t],i)=>{const u=q();if(u<.72||jam>1||i==4){const south=q()<.62,big=q()<.18;p.cross.push({x:x+(south?3.2:-3.2)+(q()-.5)*2,t,d:south?1:-1,z0:south?18.5:-16.5,k:big?BIN:I(8),h:big?4.6:2.45,w:(south?.40:.0)+q()*.55,a:big?6.5:8.5+q()*3,vm:big?8:11+q()*3,stop:big?(south?10.6:2.6):q()<.42?(south?9.4-q()*3.2:4.2+q()*2.2):null})}else{jam++;if(u<.88)cones(x+18,q()<.5?0:2);else{const l=q()<.6?2:0,X=x+30;p.cross.push({x:X,park:1,z0:Z[l]+(l?.6:-.2),d:1,k:q()<.5?FIRE:BIN,h:5.1});p.zones.push({x0:X-8,x1:X+8,l})}}});
  // конусы посреди квартала
  const mid=[-150,70,360,470,760].sort(()=>q()-.5).slice(0,2);for(const x of mid)cones(x+q()*24,q()<.5?0:2);
  // поток
  let x=-292,open=1,n=0;const b1=6+I(6),b2=20+I(8);while(x<860){const two=q()<.62,next=Math.max(0,Math.min(2,open+(q()<.5?-1:1)));for(const l of two?[0,1,2].filter(l=>l!=next):[open]){const bus=n==b1||n==b2,k=bus?BUS:I(8),o={x:x+(two?(q()-.5)*9:0),l,o:(q()-.5)*.5,k,h:HALF(k),s:q()*6,w:bus?.05:.08+q()*.34};if(!bus&&q()<.36){o.l2=l==1?(q()<.5?0:2):1;o.t1=Math.max(1.5,(o.x+436)/36-1.6+q()*2.2)}p.cars.push(o);n++}open=next;x+=46+q()*18}
  // к выезду с боковой улицы поток расступается; кто бы столкнулся сам, того не выпускаем
  p.cars=p.cars.filter(o=>!p.cross.some(c=>!c.park&&Math.abs(o.x+FLOW*c.t-c.x+6)<24));
  for(let i=0;i<p.cars.length;i++)for(let j=p.cars.length-1;j>i;j--){const a=p.cars[i],e=p.cars[j];if(Math.abs(a.x-e.x)>30)continue;for(let t=0;t<40;t+=.3)if(Math.abs(carX(a,t)-carX(e,t))<a.h+e.h+1.5&&Math.abs(carZ(a,t,p)-carZ(e,t,p))<2.15){p.cars.splice(j,1);break}}
  // бонусы: кофе, каска, минус секунда; каждого не больше двух на заезд, не в конусах
  const T=[0,0,1,2];if(q()<.5)T.push(1);if(q()<.5)T.push(2);const at=[-345,-120,85,330,545,790,1105].sort(()=>q()-.5).slice(0,T.length);T.forEach((ty,n)=>{const X=at[n];let l=I(3);const gx=X+(q()-.5)*44;if(p.zones.some(z=>z.l==l&&gx>z.x0-14&&gx<z.x1+12))l=1;if(gx>890&&l==2)l=q()<.5?0:1;p.gifts.push([gx,Z[l],ty])});
  return p}
export const crossAt=(c,s,i)=>{const t0=s.trig[i];return c.park||t0==null?c.z0:pathZ(c,s.t-t0-c.w)};
// где выезжающая будет через t секунд после того, как тронулась
const pathZ=(c,t)=>{if(t<=0)return c.z0;const t1=c.vm/c.a,d=t<t1?.5*c.a*t*t:.5*c.vm*t1+c.vm*(t-t1);let z=c.z0-c.d*d;if(c.stop!=null){const D=Math.abs(c.z0-c.stop),q=1.6;z=c.z0-c.d*(d<D-q?d:D-q*Math.exp(-(d-D+q)/q))}return z};
// перед выездом проигрываем ближайшие секунды: водителю даём .4 с на реакцию, и потом хоть один простой манёвр должен пройти без удара. Нет такого — машина стоит, моргает и пропускает
const fair=(o,s,k,i)=>{const a=copy(s);a.sim=1;a.r=0;a.trig[i]=s.t;const h=a.hits,end=o.x+9,go=(c,z,br,n)=>{for(let q=0;q<n&&c.hits==h&&c.x<end;q++)step(c,k,{z,brake:q<br*30&&c.v>16},1/30);return c};go(a,a.z,0,12);if(a.hits>h)return false;let m=0;for(const br of [0,.5])for(const z of [6.65,3.05,10.05,4.8,8.4])if(go(copy(a),z,br,120).hits==h&&++m>1)return true;return false};
export const fresh=(x,z,p)=>({p,t:0,x,z,v:0,vz:0,b:0,n:0,r:0,cut:0,off:0,stun:0,hits:0,close:0,cups:0,gone:{},bar:{},got:{},cg:{},trig:{},w:null});
export const copy=s=>({...s,lag:s.lag?{...s.lag}:null,gone:{...s.gone},bar:{...s.bar},got:{...s.got},cg:{...s.cg},trig:{...s.trig}});
// inp: s от -1 до 1 или z — куда тянется палец; brake; ev — что случилось за шаг
export function step(s,k,inp,dt,ev){const c=SPEC[k],p=s.p;s.t+=dt;
  if(s.off>0){s.off-=dt;if(s.off>0)return s}
  if(s.r>0)s.r=Math.max(0,s.r-dt);const up=s.n>0,V=c.V*(1+(s.b>0?.13:0)+(up?c.top:0));let a=c.A*(1-Math.pow(s.v/V,2));if(s.b>0){s.b=Math.max(0,s.b-dt);a+=7*(1-s.v/V)}if(up){s.n=Math.max(0,s.n-dt);a+=c.kick*(1-s.v/V)}if(k=='slider'&&s.slip>0){s.slip-=dt;a*=.45}if(s.stun>0){s.stun-=dt;a=Math.min(a,-3)}if(inp.brake)a=-24;
  s.v=Math.max(0,s.v+a*dt-Math.abs(s.vz)*.22*dt);const lim=c.lat*(up&&k=='slider'?1.3:1)*Math.min(1,s.v/11),want=inp.z!=null?Math.max(-lim,Math.min(lim,(inp.z-s.z)*7)):(inp.s||0)*lim;
  s.vz+=(want-s.vz)*(1-Math.exp(-dt*c.grip));s.z+=s.vz*dt;const px=s.x;s.x+=s.v*dt;
  if(s.z<2.35||s.z>11.35){s.z=Math.max(2.35,Math.min(11.35,s.z));s.vz*=.2;s.v*=Math.exp(-dt*.35);ev&&ev('kerb')}
  // встал посреди дороги — задние тормозят и ждут, а не въезжают в корму
  if(!s.sim&&(s.v<FLOW||s.lag)){const Q=[[s.x-3.4,s.z]];for(let i=p.cars.length-1;i>=0;i--){if(s.gone[i])continue;const o=p.cars[i],l=lagT(s,i),X=carX(o,s.t-l);if(X>s.x||s.x-X>140)continue;const z=carZ(o,s.t-l,p),z2=carZ(o,s.t-l+.8,p);let D=1e9;for(const [x,q] of Q)if(x>X&&(Math.abs(q-z)<2.3||Math.abs(q-z2)<2.3))D=Math.min(D,x-X-o.h);const u=Math.max(0,Math.min(FLOW,(D-1.2)*1.2));if(u<FLOW)(s.lag??={})[i]=l+dt*(1-u/FLOW);if(s.lag&&s.lag[i])Q.push([X-o.h-.8,z])}}
  const bang=(d,glance,heavy)=>{const v0=s.v,ram=s.r>0;if(ram)s.v*=.985;else s.hits++;if(!ram){const l=Math.min(.95,c.hit*(heavy?(k=='moose'?1.9:1.1):1))*(glance?.5:1);s.v=Math.max(Math.min(s.v,FLOW*.8),s.v-(s.v-FLOW*.7)*l);s.stun=Math.max(s.stun,c.stun*(glance?.5:1));if(k!='moose'){s.b=0;s.n*=.4}}s.vz+=(d<0?-1:1)*(ram?.6:k=='moose'?1.5:heavy?6.5:4.5);return v0};
  for(let i=0;i<p.cars.length;i++){const o=p.cars[i];if(s.gone[i])continue;const T=s.t-lagT(s,i),X=carX(o,T);if(X<s.x-18||X>s.x+18)continue;const z=carZ(o,T,p),d=s.z-z,g=Math.abs(d),w=o.k==BUS?2.2:1.86;
    if(g<w&&s.x+FRONT[k]>X-o.h&&s.x-2.45<X+o.h){s.gone[i]=1;const v0=bang(d,g>w-.42,o.k==BUS);if(o.k==BUS&&!s.r)s.w={id:'l'+i,x:X,z,hx:6,hz:2.2,vx:8,vz:0};ev&&ev('hit',i,d,v0);continue}
    if(px<=X-FLOW*dt&&s.x>X&&s.v>27&&g>=w&&g<w+1.0){s.gone[i]=2;s.close++;s.b=Math.min(2.4,s.b+.9);ev&&ev('close',i,d)}}
  for(let i=0;i<p.cross.length;i++){const o=p.cross[i],D=o.x-s.x;if(D<-14||s.cg[i])continue;if(!o.park&&!s.sim&&s.trig[i]==null&&D<s.v*2.15+8){const go=s.v>=12&&fair(o,s,k,i);s.trig[i]=go?s.t:1e9;if(go)ev&&ev('warn',i)}if(D>9)continue;const z=crossAt(o,s,i),hx=o.park?o.h:1.0,hz=o.park?1.25:o.h,d=s.z-z;if(Math.abs(d)<hz+.86&&s.x+FRONT[k]>o.x-hx&&s.x-2.4<o.x+hx){s.cg[i]=1;const v0=bang(d,Math.abs(d)>hz+.45,o.h>3);if(o.h>3&&!s.r)s.w=o.park?{id:'c'+i,x:o.x,z,hx:o.h,hz:2.15,vx:0,vz:0}:{id:'c'+i,x:o.x,z,hx:1.3,hz:o.h+.9,vx:0,vz:-o.d*6};ev&&ev('cross',i,d,v0)}}
  // большую машину насквозь не проехать: стоишь у неё, пока не сдвинешься вбок
  if(s.w){const w=s.w={...s.w};w.x+=w.vx*dt;w.z+=w.vz*dt;const d=s.z-w.z,F=FRONT[k];if(s.x-2.45>w.x+w.hx+1)s.w=null;else if(s.x+F>w.x-w.hx&&s.x-2.45<w.x+w.hx&&Math.abs(d)<w.hz){const deep=s.x+F-w.x+w.hx,side=d<0?-1:1,to=w.z+side*w.hz,dir=to>2.35&&to<11.35?side:-side;if(deep<1.6){s.x-=deep;s.v=Math.min(s.v,Math.max(w.vx,4));if(!w.vz)s.z+=dir*4.5*dt}else{s.z+=dir*Math.min(w.hz-Math.abs(d),9*dt);s.vz*=.9}s.z=Math.max(2.35,Math.min(11.35,s.z))}}
  for(let i=0;i<p.gifts.length;i++){const o=p.gifts[i];if(!s.got[i]&&Math.abs(s.z-o[1])<1.65&&s.x+2.2>o[0]&&s.x-2<o[0]){s.got[i]=1;s.cups++;if(o[2]==0)s.n=4;if(o[2]==1){s.r=3;s.w=null}if(o[2]==2)s.cut++;ev&&ev('cup',i,o[2])}}
  for(let i=0;i<p.bars.length;i++){const o=p.bars[i];if(!s.bar[i]&&Math.abs(s.z-o[1])<1.2&&s.x+FRONT[k]>o[0]-.3&&s.x-2.4<o[0]){s.bar[i]=1;s.v*=s.r>0?1:k=='moose'?.985:.94;ev&&ev('bar',i,s.z-o[1])}}
  return s}
export const launch=(s,q,k)=>{if(q=='perfect')s.b=1.1;if(q=='early')s.off=.75;if(k=='slider')s.slip=q=='perfect'?.15:.7;return s};
export const GATES=[-253,-33,180,646,978,1246];
// побили его время — он тут же проезжает на десятую быстрее и снова первый
export const target=best=>best>0&&best<29?+(best-.1).toFixed(2):29;
export const ARCH=29,SPLIT=[5.44,9.03,12.26,19.14,24.32,28.43],POOL=[2,3,4,5,6,8,11,13,17,18,19,20,22,23,25,26,28,30,31,33,34,36,37,39,42,44,45,46,47,51,52,53,54,56,57,61,62,63,65,70,71,73,75,80,82,83,89,91,93,95,98,99,101,102,103,104,108,111,113,114,117,121,125,126,127,129,130,134,139,141,142,143,145,146,158,159,160,161,166,167,168,169,171,175,176,177];
