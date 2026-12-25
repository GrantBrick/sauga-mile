// звук заезда: два живых мотора из петель, электричка из генераторов, всё остальное синтезом на месте
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,PI2=Math.PI*2;
// v: до какой скорости (м/с) тянет каждая передача
const BOX={moose:{idle:690,red:6200,v:[14,25,38,53,77],sh:.24,g:1.0},slider:{idle:960,red:8600,v:[13,22,32,43,57,79],sh:.10,g:.86}};
const raw=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
export class Sound{
  constructor(ctx,off=false){this.c=ctx;this.off=off;this.ot=0;this.car=null;this.buf={};this.gear=0;this.sh=0;this.rpm=800;this.ld=0;this.kerb=0;this.last={};
    const c=ctx,cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.16;this.out=c.createGain();this.out.gain.value=.70;this.out.connect(cp);cp.connect(c.destination);
    // шум на три секунды без шва: петля сходится сама с собой, потому что шум белый
    const n=this.nb=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=n.getChannelData(0);let q=7;for(let i=0;i<d.length;i++){q=q*16807%2147483647;d[i]=q/1073741823.5-1}
    this.eng=this.gain(0);this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=3000;this.lp.Q.value=.4;this.lp.connect(this.eng);
    this.tyre=this.bed('lowpass',240,.6);this.wind=this.bed('bandpass',700,.5);this.city=this.bed('lowpass',95,.4);this.trick=this.bed('bandpass',3100,1.4);this.rub=this.bed('bandpass',46,1.6);
    this.scr=this.gain(0);for(const [f,g] of [[930,.9],[1390,.6],[2150,.25]]){const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=16;const s=this.noise(),k=c.createGain();k.gain.value=g*3.2;s.connect(b);b.connect(k);k.connect(this.scr);s.start()}}
  get t(){return this.off?this.ot:this.c.currentTime}
  get on(){return this.off||this.c.state=='running'}
  gain(v,to=this.out){const g=this.c.createGain();g.gain.value=v;g.connect(to);return g}
  noise(){const s=this.c.createBufferSource();s.buffer=this.nb;s.loop=true;return s}
  bed(type,f,q){const s=this.noise(),b=this.c.createBiquadFilter(),g=this.gain(0);b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(g);s.start(0,Math.random()*2);return{g:g.gain,f:b.frequency}}
  async load(){const {LOOPS,TUNE}=await(this.src||fetch('sound.json').then(r=>r.json()));await Promise.all(Object.entries(LOOPS).map(async([k,L])=>{this.buf[k]=await Promise.all(L.map(async p=>Promise.all(p.map(async o=>({b:await this.c.decodeAudioData(raw(o.d)),r:o.r,s:o.s})))))}));const k=this.car;this.car=null;if(k)this.use(k);this.tune=await this.c.decodeAudioData(raw(TUNE)).catch(()=>null)}
  // музыка ролика идёт по часам ролика: если кадры отстали, подхватывает с нужного места
  score(t,on){if(!this.on)return;const T=this.t,M=this.pl;if(!on||!this.tune||t>this.tune.duration-.3){if(M&&!on){M.g.gain.setTargetAtTime(0,T,.12);M.s.stop(T+.8);this.pl=null}return}
    if(M&&Math.abs(T-M.z-t)<.12)return;if(M){M.g.gain.setTargetAtTime(0,T,.02);M.s.stop(T+.15)}
    const s=this.c.createBufferSource(),g=this.gain(0,this.mus||(this.mus=this.gain(.80)));s.buffer=this.tune;s.connect(g);g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(1,T+.03);s.start(T,t);this.pl={s,g,z:T-t}}
  use(k){if(this.car==k)return;const t=this.t;if(this.V){const V=this.V;V.g.gain.setTargetAtTime(0,t,.07);V.n.forEach(n=>n.stop(t+.5));this.V=null}this.car=k;this.gear=0;this.sh=0;if(!k)return;
    const V=this.V={g:this.gain(0,this.lp),n:[],k};V.g.gain.setTargetAtTime(.50,t,.08);
    if(k=='volt'){// вой мотора: порядки вращения; под ним низкий гул корпуса
      const F=V.f=this.c.createBiquadFilter();F.type='lowpass';F.Q.value=.9;F.frequency.value=260;F.connect(V.g);
      V.o=[[1,'sawtooth',.17],[1.006,'sawtooth',.15],[1.5,'triangle',.16],[2.003,'triangle',.11],[3,'sine',.035]].map(([m,ty,a])=>{const o=this.c.createOscillator(),g=this.gain(0,F);o.type=ty;o.connect(g);o.start(t);V.n.push(o);return{o,g:g.gain,m,a}});return}
    if(!this.buf[k])return;V.p=this.buf[k].map(p=>p.map(({b,r,s})=>{const o=this.c.createBufferSource(),g=this.gain(0,V.g);o.buffer=b;o.loop=true;o.loopStart=.08;o.loopEnd=.08+s;o.connect(g);o.start(t,.08+Math.random()*.6*s);V.n.push(o);return{o:o.playbackRate,g:g.gain,r}}))}
  // s: car, v, gas 0..1, rev 0..1 (перегазовка на месте), run, yaw, brake, boost, vol
  tick(dt,s){if(this.off)this.ot+=dt;if(!this.on)return;const t=this.t,S=(p,v,k=.04)=>p.setTargetAtTime(v,t,k),v=s.v||0,ev=s.car=='volt'?.5:1;{const q=t-(this.boot??-9);if(q>0&&q<1.5&&!s.run)s.rev=Math.max(s.rev||0,q<.16?q/.16*.75:.75*Math.exp(-(q-.16)*3.4))}this.use(s.car);
    const sp=cl(v/55);S(this.tyre.g,s.run?.30*sp**1.2*ev:0,.08);S(this.tyre.f,180+sp*420,.1);S(this.wind.g,s.run?.11*ev*sp*sp*(s.boost?1.5:1):0,.1);S(this.wind.f,500+sp*900,.1);S(this.city.g,s.menu?.10:.03,.5);this.mood(s,dt);S(this.trick.g,s.pee?.010+.004*Math.sin(t*37)*Math.sin(t*13):0,.06);if(s.menu&&t>(this.next??t+2.5)){this.street();this.next=t+7+Math.random()*7}else if(this.next==null)this.next=t+2.5;
    this.kerb*=Math.exp(-dt*12);S(this.rub.g,cl(this.kerb)*1.5,.02);const sq=s.run?cl(Math.max((Math.abs(s.yaw||0)-.10)*5,s.spin?.55:0,s.brake&&v>5?.45:0)):0;S(this.scr.gain,sq*.42,.03);
    const V=this.V;if(!V)return;S(this.eng.gain,s.vol??1,.12);
    // электричка: низкий тёплый аккорд, который раскрывается от газа, без свиста и шипения
    if(s.car=='volt'){const u=cl(s.gas),e=s.rev||0,f=49+v*2.0+e*46+(s.boost?9:0);S(this.lp.frequency,2600,.08);S(V.f.frequency,230+v*13+u*260+e*700+(s.boost?500:0),.09);for(const q of V.o){S(q.o.frequency,f*q.m,.05);S(q.g,q.a*(.42+.58*cl(v/16+e))*(.55+.45*Math.max(u,e))*(s.boost?1.2:1),.05)}return}
    if(!V.p)return;const B=BOX[s.car];this.sh=Math.max(0,this.sh-dt);let r;
    if(s.run){const n=B.v.length-1;let g=this.gear;if(this.sh<=0){if(g<n&&v/B.v[g]>.965&&s.gas>.3){this.gear=++g;this.sh=B.sh}else if(g>0&&v<B.v[g-1]*(s.gas>.3?.80:.55)){this.gear=--g;this.sh=B.sh*.5}}r=v/B.v[this.gear]*B.red;if(this.gear==0)r=Math.max(r,s.gas>.3?B.red*mix(.52,.30,cl(v/9)):0);if(s.spin)r=Math.max(r,B.red*.90)}else{this.gear=0;r=B.idle+Math.max((s.rev||0)*.62,cl(v/4)*.13)*(B.red-B.idle)}
    r=cl(r,B.idle,B.red*1.02);const up=r>this.rpm;this.rpm+=(r-this.rpm)*(1-Math.exp(-dt*(s.run?this.sh>0?16:26:up?13:4.5)));const cut=this.sh>0&&s.run,load=cut?.05:s.run?Math.max(cl(s.gas),v<9?.5:0):cl((r-this.rpm)/900+(s.rev||0)*.6);this.ld+=(load-this.ld)*(1-Math.exp(-dt*(cut?40:18)));
    const x=this.rpm*(1+Math.sin(t*23)*.003+Math.sin(t*7.3)*.004),L=V.p,ld=this.ld;let i=0;while(i<L.length-2&&x>L[i+1][0].r)i++;const w=cl((x-L[i][0].r)/(L[i+1][0].r-L[i][0].r)),k=x/B.red,G=B.g*(.56+.52*k)*(s.boost?1.14:1);
    L.forEach((p,j)=>{const a=j==i?Math.cos(w*Math.PI/2):j==i+1?Math.sin(w*Math.PI/2):0;p.forEach((q,m)=>{S(q.g,a*G*(m?Math.sqrt(1-ld)*.62:Math.sqrt(ld)),.018);if(a>0)S(q.o,x/q.r,.012)})});
    S(this.lp.frequency,1500+k*3800+ld*4600,.05)}
  // ---- кирпичики
  lpf(f,to=this.out){const b=this.c.createBiquadFilter();b.type='lowpass';b.frequency.value=f;b.connect(to);return b}
  pan(p,to=this.out){const n=this.c.createStereoPanner();n.pan.value=cl(p,-1,1);n.connect(to);return n}
  tone(f,d,g,{t=0,type='sine',f1=f,a=.004,to=this.out,q}={}){const T=this.t+t,o=this.c.createOscillator(),e=this.gain(0,to);o.type=type;o.frequency.setValueAtTime(f,T);if(f1!=f)o.frequency.exponentialRampToValueAtTime(f1,T+d*(q||1));e.gain.setValueAtTime(0,T);e.gain.linearRampToValueAtTime(g,T+a);e.gain.exponentialRampToValueAtTime(.0004,T+d);o.connect(e);o.start(T);o.stop(T+d+.02);return o}
  hiss(f,d,g,{t=0,type='bandpass',q=1,f1=f,a=.003,to=this.out}={}){const T=this.t+t,s=this.noise(),b=this.c.createBiquadFilter(),e=this.gain(0,to);b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,T);if(f1!=f)b.frequency.exponentialRampToValueAtTime(f1,T+d);e.gain.setValueAtTime(0,T);e.gain.linearRampToValueAtTime(g,T+a);e.gain.exponentialRampToValueAtTime(.0004,T+d);s.connect(b);b.connect(e);s.start(T,Math.random()*2);s.stop(T+d+.02)}
  // автомобильный гудок: две ноты, держится ровно
  horn(d,g,pan,t=0,k=1){const T=this.t+t,p=this.pan(pan),f=this.c.createBiquadFilter(),e=this.gain(0,p);f.type='bandpass';f.frequency.value=1150;f.Q.value=.7;f.connect(e);for(const h of [405*k,508*k]){const o=this.c.createOscillator();o.type='sawtooth';o.frequency.value=h;o.connect(f);o.start(T);o.stop(T+d+.1)}e.gain.setValueAtTime(0,T);e.gain.linearRampToValueAtTime(g,T+.012);e.gain.setValueAtTime(g,T+d);e.gain.linearRampToValueAtTime(0,T+d+.05)}
  goose(t,g,pan,k=1){const T=this.t+t,p=this.pan(pan),e=this.gain(0,p),o=this.c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(330*k,T);o.frequency.exponentialRampToValueAtTime(560*k,T+.07);o.frequency.exponentialRampToValueAtTime(430*k,T+.21);for(const [f,a] of [[1050,1],[2100,.55]]){const b=this.c.createBiquadFilter();b.type='bandpass';b.frequency.value=f*k;b.Q.value=4;const m=this.gain(a*2,e);o.connect(b);b.connect(m)}e.gain.setValueAtTime(0,T);e.gain.linearRampToValueAtTime(g,T+.018);e.gain.setValueAtTime(g*.8,T+.12);e.gain.exponentialRampToValueAtTime(.0005,T+.24);o.start(T);o.stop(T+.26)}
  // меню: город дышит. Далёкие машины накатывают и уходят волной, поверх мягкий тёплый аккорд, как музыка из окна, и шаги прохожих
  mood(s,dt){const t=this.t,on=s.menu?1:0;if(!this.md){if(!on)return;const g=this.gain(0),f=this.c.createBiquadFilter(),e=this.c.createDelay(1),fb=this.gain(.34,e);f.type='lowpass';f.frequency.value=1100;f.Q.value=.3;f.connect(g);f.connect(e);e.delayTime.value=.42;e.connect(fb);const w=this.gain(.45,g);e.connect(w);this.md={g:g.gain,f,n:0,i:0,k:0};
      this.sw=[-.6,.55].map((p,i)=>{const b=this.c.createBiquadFilter(),m=this.gain(0,this.pan(p)),q=this.noise();b.type='lowpass';b.frequency.value=260;b.Q.value=.2;q.connect(b);b.connect(m);q.start(0,i*1.3);return{g:m.gain,f:b.frequency}})}
    const M=this.md,lv=on?(s.car?.55:1):0;M.g.setTargetAtTime(lv,t,on?1.6:.35);this.sw.forEach((q,i)=>{const u=Math.max(0,Math.sin(t*(.31+i*.09)+i*2.1))**2;q.g.setTargetAtTime(on*(.035+.13*u),t,.4);q.f.setTargetAtTime(170+190*u,t,.4)});if(!on){M.n=0;return}
    if(!M.n)M.n=t+.15;const CH=[[110,261.6,329.6,392,493.9],[87.3,220,261.6,329.6,392],[130.8,246.9,293.7,329.6,392],[98,246.9,293.7,329.6,440]],BT=.72;
    if(t+.1>=M.n){const c=CH[M.i%4],d=M.n-t;for(const [j,h] of c.entries())this.swell(h,BT*8+1.4,j?.021:.050,d+j*.05,j?'triangle':'sine',M.f);M.st=M.n;M.k=0;M.i++;M.n+=BT*8}
    // редкие капли мелодии в такт
    const c=CH[(M.i+3)%4],MEL=[[1,4],[2.5,3],[4,2],[5.5,4],[6.5,1]];while(M.k<MEL.length&&t+.1>=M.st+MEL[M.k][0]*BT){const [b,n]=MEL[M.k++];if((M.i*7+M.k*5)%8<5)this.tone(c[n]*2,1.5,.020,{t:Math.max(0,M.st+b*BT-t),type:'sine',a:.015,to:M.f})}
    if(s.steps&&!s.car&&t>(this.ns??0)){this.ns=t+.27+Math.random()*.06;const p=this.pan(.1+Math.random()*.5);this.tone(150,.05,.022,{f1:85,to:p});this.hiss(900,.03,.022,{q:.8,to:p})}}
  swell(f,d,g,t0,type,to){const T=this.t+t0,e=this.gain(0,to);e.gain.setValueAtTime(0,T);e.gain.linearRampToValueAtTime(g,T+1.3);e.gain.setValueAtTime(g,T+d-2.4);e.gain.linearRampToValueAtTime(0,T+d);for(const k of [.9985,1.0018]){const o=this.c.createOscillator();o.type=type;o.frequency.value=f*k;o.connect(e);o.start(T);o.stop(T+d+.05)}}
  // редкие далёкие звуки ночного города, между ними тишина: гудок, сирена, поезд GO, лай, люк под колесом
  street(){let k;do k=Math.floor(Math.random()*5);while(k==this.lk);this.lk=k;const p=Math.random()*1.6-.8,T=this.t;if(k==0)this.horn(.12+Math.random()*.2,.018,p,0,.8+Math.random()*.2);
    if(k==1){const o=this.c.createOscillator(),e=this.gain(0,this.pan(p)),m=this.c.createOscillator(),mg=this.c.createGain();o.type='triangle';o.frequency.value=760;m.frequency.value=.24;mg.gain.value=230;m.connect(mg);mg.connect(o.frequency);o.connect(e);e.gain.setValueAtTime(0,T);e.gain.linearRampToValueAtTime(.012,T+3.5);e.gain.linearRampToValueAtTime(0,T+10);for(const x of [o,m]){x.start(T);x.stop(T+10)}}
    if(k==2){const f=this.c.createBiquadFilter(),q=this.pan(p,f);f.type='lowpass';f.frequency.value=620;f.connect(this.out);for(const [d,l] of [[0,1.5],[2.0,1.5],[4.0,.5],[4.9,2.3]])for(const h of [311,370,415,494,622])this.tone(h,l,.011,{t:d,type:'sawtooth',a:.12,to:q})}
    if(k==3){const q=this.pan(p);for(const d of [0,.34,1.2])this.tone(430,.16,.030,{t:d,f1:190,type:'sawtooth',a:.012,to:q})}
    if(k==4){const q=this.pan(p);for(const [a,b,d] of [[62,48,0],[70,52,.42]])this.tone(a,.30,.13,{t:d,f1:b,a:.012,to:q})}}
  // машина проезжает мимо: мягкий низкий шорох и гул мотора, без шипения
  pass(big){const T=this.t,s=this.noise(),b=this.c.createBiquadFilter(),p=this.pan(-.25),e=this.gain(0,p),D=big?3.6:2.8,g=big?.24:.15,o=this.c.createOscillator(),f=this.c.createBiquadFilter();b.type='lowpass';b.Q.value=.3;b.frequency.setValueAtTime(big?300:430,T);b.frequency.setTargetAtTime(big?170:230,T+D*.42,.2);s.connect(b);b.connect(e);e.gain.setValueAtTime(.0005,T);e.gain.exponentialRampToValueAtTime(g,T+D*.42);e.gain.exponentialRampToValueAtTime(.0005,T+D);p.pan.linearRampToValueAtTime(-.75,T+D*.5);p.pan.linearRampToValueAtTime(-.4,T+D);s.start(T,Math.random()*2);s.stop(T+D+.05);
    const h=big?74:96;o.type='sawtooth';o.frequency.setValueAtTime(h,T);o.frequency.setTargetAtTime(h*.84,T+D*.42,.2);f.type='lowpass';f.frequency.value=big?230:260;const m=this.gain(big?.5:.32,e);o.connect(f);f.connect(m);o.start(T);o.stop(T+D)}
  fx(n,o={}){if(!this.on)return;const t=this.t,R=Math.random,sd=o.side||0;if(t-(this.last[n]??-9)<(n=='pop'?.05:.06))return;this.last[n]=t;
    if(n=='count')for(const d of [0,.13])this.tone(1950,.10,.13,{t:d,f1:2750,type:'triangle'}); // чириканье говорящего светофора
    if(n=='go'){this.tone(1950,.40,.16,{f1:2750,type:'triangle',q:.3});this.tone(975,.40,.10,{f1:1375,type:'triangle',q:.3})}
    if(n=='pick')this.hiss(1800,.10,.18,{q:.8,f1:500});
    // первый голос машины: V8 заводится и рявкает, электричка мягко просыпается
    if(n=='boot'){this.boot=t+(o.car=='volt'?.05:.30);if(o.car=='volt')[147,220,294].forEach((f,i)=>this.tone(f,.9,.045,{t:i*.09,type:'sine',a:.06}));else for(let i=0;i<4;i++)this.tone(o.car=='moose'?88:120,.07,.16,{t:i*.075,f1:62,type:'triangle'})}
    if(n=='open'){this.tone(98,.5,.30,{f1:49,a:.006});this.hiss(300,.35,.20,{q:.7,f1:1400,a:.18});[392,587,784].forEach((f,i)=>this.tone(f,.55,.055,{t:.10+i*.07,type:'triangle',a:.01}))}
    // бонус схвачен: удар снизу и свой характер — кофе раздувает турбину, каска лязгает, секунда отрезана
    if(n=='hero'){this.hiss(260,1.5,.42,{f1:2600,q:.8,a:.35});[392,587,880].forEach((f,i)=>this.tone(f,.7,.10,{t:.1+i*.09,type:'triangle'}))}
    if(n=='power'){this.tone(170,.34,.55,{f1:44,a:.003});if(o.k==0){this.hiss(260,1.0,.60,{t:.05,q:.8,f1:3000,a:.35});this.tone(90,.9,.20,{t:.05,f1:420,type:'sawtooth',a:.2,to:this.lpf(900)})}if(o.k==1)for(const [f,g,d] of [[210,.34,0],[318,.22,.01],[533,.14,.02],[210,.22,.16]])this.tone(f,.42,g,{t:d,type:'square',to:this.lpf(1500)});if(o.k==2)[784,1175,1568].forEach((f,i)=>this.tone(f,.28,.12,{t:.05+i*.055,type:'triangle'}))}
    if(n=='chirp')for(let i=0;i<5;i++)for(const d of [0,.13])this.tone(1950,.09,.012,{t:i*1.1+d,f1:2650,type:'sine',to:this.pan(.55)});
    if(n=='hit'){const g=o.g||1,p=this.pan(sd*.35);this.tone(125,.34,.75*g,{f1:36,to:p});this.hiss(320,.26,1.1*g,{q:.7,f1:120,to:p});this.hiss(2500,.15,.55*g,{q:.9,f1:900,to:p});for(const f of [412,687,1130,1710])this.tone(f*(.94+R()*.12),.18+R()*.2,.055*g,{type:'square',to:p});if(!o.soft)for(let i=0;i<7;i++)this.tone(3200+R()*4200,.06+R()*.09,.035*g,{t:.04+R()*.33,to:p});if(!o.quiet)this.horn(.34+R()*.3,.20,sd*.6,.22+R()*.15,.86+R()*.3)}
    if(n=='close'){const p=this.pan(sd*.85);this.hiss(1500,.42,.55,{q:.9,f1:260,a:.07,to:p});this.tone(210,.40,.10,{f1:120,type:'triangle',a:.06,to:p})}
    if(n=='bar')for(const [f,d] of [[235,0],[178,.09],[205,.21]])this.tone(f*(.95+R()*.1),.13,.42*Math.exp(-d*5),{t:d,f1:f*.6,type:'triangle'}),this.hiss(900,.06,.4*Math.exp(-d*5),{t:d,q:1.5});
    if(n=='kerb')this.kerb=1;
    if(n=='warn')this.horn(.16,.15,sd*.8,0,1.08),this.horn(.30,.15,sd*.7,.24,1.08);
    if(n=='coffee'){for(let i=0;i<3;i++)this.hiss(700+i*160,.075,.34,{t:i*.085,q:5,f1:1500+i*300});[523,784].forEach((f,i)=>this.tone(f,.30,.13,{t:.24+i*.085,type:'triangle'}));this.hiss(300,.9,.22,{t:.22,q:.7,f1:2600,a:.4})}
    if(n=='hat'){for(const [f,g] of [[640,.30],[1015,.18],[1660,.10]])this.tone(f,.24,g,{type:'triangle'});this.hiss(1500,.04,.7,{q:1});for(let i=0;i<5;i++)this.hiss(3000,.022,.42,{t:.17+i*.045,q:3})}
    if(n=='clock'){for(let i=0;i<3;i++)this.hiss(i%2?2600:3500,.025,.75,{t:i*.10,q:6});for(const [f,g] of [[1568,.17],[3136,.07],[4710,.03]])this.tone(f,.85,g,{t:.30})}
    if(n=='perfect')[659,988,1319].forEach((f,i)=>this.tone(f,.20,.09,{t:.05+i*.06,type:'triangle'}));
    if(n=='gate')this.tone(o.good?1175:392,.13,.07,{type:'triangle'});
    if(n=='pop'){const p=this.pan(R()*1.2-.6);this.tone(82,.9,.42,{t:.28,f1:30,to:p});this.hiss(240,.8,.5,{t:.28,q:.5,f1:90,to:p});for(let i=0;i<9;i++)this.hiss(3800+R()*2500,.03,.10,{t:.42+R()*.6,q:3,to:p})}
    if(n=='geese')for(let i=0;i<26;i++){const d=(i<4?.1*i:.35+R()*4.3);this.goose(d+R()*.08,.13*Math.min(1,1.5-d*.24)*(.6+R()*.4),cl(-.75+d*.32+R()*.3),.82+R()*.38)}
    if(n=='plane'){const T=this.t,p=this.pan(-.05),e=this.gain(0,p),b=this.c.createBiquadFilter(),s=this.noise(),w=this.c.createOscillator(),wg=this.gain(.035,e);b.type='lowpass';b.Q.value=.6;b.frequency.setValueAtTime(900,T);b.frequency.exponentialRampToValueAtTime(170,T+20);s.connect(b);b.connect(e);w.frequency.setValueAtTime(1480,T);w.frequency.exponentialRampToValueAtTime(760,T+13);w.connect(wg);e.gain.setValueAtTime(.0005,T);e.gain.exponentialRampToValueAtTime(.34,T+4.5);e.gain.exponentialRampToValueAtTime(.0005,T+22);p.pan.linearRampToValueAtTime(-.8,T+18);s.start(T);w.start(T);s.stop(T+22);w.stop(T+22)}
    if(n=='pass')this.pass(o.big);if(n=='finish'&&!o.win){this.goose(1.5,.14,.45,.80);this.goose(1.86,.10,.45,.74)}if(n=='finish'&&o.win&&o.film){this.hiss(720,3.2,.16,{q:1.2,a:.5,f1:520});return}if(n=='finish'&&o.win){// болельщики: шум с голосовой окраской и редкие свистки; победа над Архитектором даёт хоккейный гудок
      const T=this.t,W=o.win,e=this.gain(0);for(const [f,q,a] of [[620,1.6,1.1],[1150,2,.8],[2500,2.4,.35]]){const s=this.noise(),b=this.c.createBiquadFilter(),m=this.gain(a,e);b.type='bandpass';b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(m);s.start(T,R());s.stop(T+7)}
      const A=W?.55:.28;e.gain.setValueAtTime(.0005,T);e.gain.exponentialRampToValueAtTime(A,T+.7);for(let i=0;i<8;i++)e.gain.linearRampToValueAtTime(A*(1-i*.09)*(.75+R()*.35),T+1+i*.4);e.gain.exponentialRampToValueAtTime(.0005,T+6.8);
      for(let i=0;i<(W?7:3);i++)this.tone(1900+R()*300,.34,.045,{t:.4+R()*3.2,f1:2900,q:.5,a:.03,to:this.pan(R()*1.6-.8)});
      if(W){const p=this.gain(0),f=this.c.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;f.connect(p);for(const h of [233,277.5,349.5,466]){const x=this.c.createOscillator();x.type='sawtooth';x.frequency.setValueAtTime(h*.96,T);x.frequency.linearRampToValueAtTime(h,T+.12);x.connect(f);x.start(T);x.stop(T+2.3)}p.gain.setValueAtTime(0,T);p.gain.linearRampToValueAtTime(.12,T+.06);p.gain.setValueAtTime(.12,T+1.8);p.gain.linearRampToValueAtTime(0,T+2.2)}}}
}
