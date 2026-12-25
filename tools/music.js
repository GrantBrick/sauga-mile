// ночной синтвейв для ролика: ни одного чужого звука, всё считается в память за секунду-две.
// Время в секундах ролика. 120 ударов в минуту: рывок машины 12.6 и финиш 25.1 приходятся точно на сильную долю.
const START=1.35,GO=12.6,FIN=25.1,END=30.15,LEN=37,B=.5;
const hz=n=>440*2**((n-69)/12); // нота MIDI
export async function song(rate=44100){
  const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,c=new O(2,LEN*rate,rate);
  let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/1073741823.5-1;
  const G=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g},F=(type,f,q,to)=>{const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b},P=(p,to)=>{const n=c.createStereoPanner();n.pan.value=p;n.connect(to);return n};
  const cp=c.createDynamicsCompressor();cp.threshold.value=-15;cp.ratio.value=3.2;cp.attack.value=.006;cp.release.value=.18;cp.connect(c.destination);
  const mix=G(.62,cp),duck=G(1,mix),drum=G(1,mix);
  const buf=(sec,f)=>{const n=sec*rate|0,b=c.createBuffer(2,n,rate);for(const k of [0,1]){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=f(i/rate)}return b};
  const nz=buf(2,rnd),conv=(b,g)=>{const v=c.createConvolver();v.buffer=b;v.connect(G(g,mix));return v};
  // большой ночной зал и короткий обрезанный хвост малого барабана, как в восьмидесятых
  const hall=conv(buf(3.2,t=>rnd()*Math.exp(-t*1.75)*Math.min(1,t*60)),.42),gate=conv(buf(.30,t=>rnd()*(t<.22?1:Math.exp(-(t-.22)*70))*.8),.34);
  // эхо в три шестнадцатых, прыгает по сторонам
  const echo=G(1,F('highpass',320,.4,G(1,duck)));{const a=c.createDelay(1),b=c.createDelay(1);a.delayTime.value=b.delayTime.value=B*.75;const f=F('lowpass',3400,.3,a);echo.gain.value=0;const inp=echo.in=G(1,f);a.connect(P(-.65,G(.55,duck)));a.connect(b);b.connect(P(.65,G(.42,duck)));b.connect(G(.42,f));a.connect(G(.25,hall))}
  const env=(g,t,a,v,d,s,len,r)=>{g.setValueAtTime(0,t);g.linearRampToValueAtTime(v,t+a);g.setTargetAtTime(v*s,t+a,d);g.setTargetAtTime(0,t+Math.max(len,a),r)};
  const osc=(type,f,t,e,to,det=0)=>{const o=c.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(to);o.start(t);o.stop(Math.min(LEN,e));return o};
  const hiss=(t,d,g,type,f,q,to=drum)=>{const s=c.createBufferSource(),e=G(0,to),b=F(type,f,q,e);s.buffer=nz;s.loop=true;s.connect(b);e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.0005,t+d);s.start(t,Math.abs(rnd())*1.5);s.stop(t+d+.02);return{e,b}};
  // ---- барабаны
  const kick=(t,v=1)=>{const e=G(0,drum),o=c.createOscillator();o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(52,t+.07);o.frequency.exponentialRampToValueAtTime(43,t+.32);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.80*v,t+.002);e.gain.setTargetAtTime(0,t+.09,.085);o.connect(e);o.start(t);o.stop(t+.6);hiss(t,.018,.22*v,'highpass',2200,.5);
    const d=duck.gain;d.setValueAtTime(1-.55*v,t);d.linearRampToValueAtTime(1,t+.30)};
  const snare=(t,v=1)=>{const o=c.createOscillator(),e=G(0,drum);o.type='triangle';o.frequency.setValueAtTime(260,t);o.frequency.exponentialRampToValueAtTime(175,t+.07);e.gain.setValueAtTime(.55*v,t);e.gain.exponentialRampToValueAtTime(.0005,t+.18);o.connect(e);o.start(t);o.stop(t+.2);const h=hiss(t,.20,1.0*v,'bandpass',2500,.45);h.e.connect(gate);e.connect(gate)};
  const hat=(t,v,open)=>hiss(t,open?.20:.045,v*2.4,'highpass',7800,.6,P(.22,drum));
  const tom=(t,f,v,p)=>{const o=c.createOscillator(),e=G(0,P(p,drum));o.frequency.setValueAtTime(f*1.7,t);o.frequency.exponentialRampToValueAtTime(f,t+.10);e.gain.setValueAtTime(.62*v,t);e.gain.exponentialRampToValueAtTime(.0005,t+.42);e.connect(gate);o.connect(e);o.start(t);o.stop(t+.45)};
  const crash=(t,v)=>{const h=hiss(t,2.6,v*1.4,'highpass',4300,.4);h.e.connect(hall)};
  // ---- голоса
  const bass=(n,t,d,v,cut)=>{const e=G(0,duck),f=F('lowpass',cut,5,e);f.frequency.setValueAtTime(cut*2.6,t);f.frequency.setTargetAtTime(cut,t,.05);env(e.gain,t,.004,.185*v,.12,.7,d,.03);osc('sawtooth',hz(n),t,t+d+.2,f,-5);osc('sawtooth',hz(n),t,t+d+.2,f,6);const s=G(0,duck);env(s.gain,t,.004,.155*v,.12,.8,d,.03);osc('sine',hz(n),t,t+d+.2,s)};
  const pad=(N,t,d,v,c0,c1,at=.5,rl=.35)=>{const e=G(0,duck),f=F('lowpass',c0,.8,e);e.connect(G(.55,hall));f.frequency.setValueAtTime(c0,t);f.frequency.linearRampToValueAtTime(c1,t+d);env(e.gain,t,at,v*1.9,1,1,d,rl);N.forEach((n,i)=>{for(const s of [-1,1]){const p=P(s*.6,f);osc('sawtooth',hz(n),t,t+d+rl*5,p,s*(7+i*1.5));}})};
  const arp=(n,t,v,cut,p)=>{const e=G(0,P(p,duck)),f=F('lowpass',cut,3,e);e.connect(G(.55,echo.in));f.frequency.setValueAtTime(cut*1.8,t);f.frequency.setTargetAtTime(cut*.7,t,.05);env(e.gain,t,.003,v*2.5,.07,.15,.09,.05);osc('square',hz(n),t,t+.5,f,3);osc('sawtooth',hz(n),t,t+.5,f,-4)};
  const lead=(n,t,d,v,from)=>{const e=G(0,duck),f=F('lowpass',5200,1.2,e);e.connect(G(.5,echo.in));e.connect(G(.40,hall));env(e.gain,t,.014,v*2.1,.35,.72,d,.06);for(const [ty,dt,k] of [['sawtooth',-9,1],['sawtooth',8,1],['square',0,.5]]){const g=G(k,f),o=osc(ty,hz(n),t,t+d+.5,g,dt);if(from!=null){o.frequency.setValueAtTime(hz(from),t);o.frequency.exponentialRampToValueAtTime(hz(n),t+.07)}const l=c.createOscillator(),m=G(hz(n)*.0065,o.frequency);l.frequency.value=5.4;m.gain.setValueAtTime(0,t);m.gain.linearRampToValueAtTime(d>.6?hz(n)*.0065:0,t+Math.min(d,.6));l.connect(m);l.start(t);l.stop(t+d+.5)}};
  const bell=(n,t,v)=>{const e=G(0,mix);e.connect(G(.9,hall));e.connect(G(.5,echo.in));env(e.gain,t,.002,v*1.5,.5,.05,.7,.4);osc('sine',hz(n),t,t+3,e);osc('sine',hz(n)*2.756,t,t+1.2,G(.22,e))};
  // ---- аккорды: ля минор, фа, до, соль
  const CH={Am:[45,[57,60,64,71]],F:[41,[57,60,65,69]],C:[48,[55,60,64,67]],G:[43,[55,59,62,67]],E:[40,[56,59,64,68]]};
  const S=GO-24*B; // .6: такты до рывка
  // тишина улицы: гул и редкие капли; к удару ладони входит сердце
  pad([33,45],START,4.6,.050,180,420,.9);pad([57,60,64,71],START+.2,3.1,.026,420,1100,1.0);pad(CH.F[1],S+4,4,.030,700,1500,.5);pad(CH.C[1],S+8,2,.030,900,1300,.3);pad(CH.G[1],S+10,2-.12,.036,900,4200,.3,.05);
  [[START+.75,76],[START+1.75,71],[START+2.5,72],[4.84,64],[4.84,76]].forEach(([t,n],i)=>bell(n,t,i>2?.12:.085));
  // бег: сердце, бас восьмыми, фильтр открывается
  for(let i=0;i<8;i++){const t=S+4+i*B;kick(t,i<1?.5:.62);for(const h of [0,1])bass(CH.F[0]-(i>3?0:0),t+h*B/2,.16,.55+.03*i,240+i*45);if(i>1)hat(t+B/2,.05+.008*i)}
  for(let i=0;i<32;i++){const t=S+4+i*B/4,A=[65,69,72,77,72,69];if(i>7)arp(A[i%6],t,.028+.0012*i,700+i*45,(i%2?.4:-.4))}
  // посадка: ударные выдохнули, осталась нитка; потом нарастание
  bass(48,S+8,1.7,.55,260);for(let i=0;i<16;i++)arp([60,64,67,72,76,72,67,64][i%8],S+8+i*B/4,.040,900+i*70,(i%2?.45:-.45));
  bass(43,S+10,1.8,.5,300);for(let i=0;i<15;i++){const t=S+10+i*B/4;arp([62,67,71,74,79,74,71,67][i%8],t,.045,1600+i*160,(i%2?.45:-.45));if(i>1)snare(t,.10+.42*(i/15)**1.6)}for(let i=0;i<3;i++)kick(S+10+i*B,.6);
  {const s=c.createBufferSource(),e=G(0,mix),f=F('bandpass',400,1.1,e);s.buffer=nz;s.loop=true;s.connect(f);f.frequency.setValueAtTime(350,S+9);f.frequency.exponentialRampToValueAtTime(7500,GO-.1);e.gain.setValueAtTime(0,S+9);e.gain.linearRampToValueAtTime(.20,GO-.12);e.gain.linearRampToValueAtTime(0,GO-.05);s.start(S+9);s.stop(GO)}
  // ---- миля: шесть тактов на полном ходу и одна доля на вдох перед чертой
  const BAR=['Am','F','C','G','Am','F'];
  BAR.forEach((k,b)=>{const T=GO+b*4*B,[r,N]=CH[k];pad(N.map(n=>n+(n<60?12:0)),T,4*B-.05,.026,1500+b*250,2600+b*250,.03,.12);
    for(let i=0;i<4;i++){kick(T+i*B);if(i%2)snare(T+i*B);hat(T+(i+.5)*B,.13,true)}
    for(let i=0;i<16;i++){const t=T+i*B/4;if(i%4)bass(r+(i%4==2||i==15?12:0)-(r>45?12:0),t,.095,.92,520+b*60);else bass(r-(r>45?12:0),t,.095,.8,480);if(i%4!=2)hat(t,.045+(i%2?0:.02));
      arp([N[0]+12,N[1]+12,N[2]+12,N[3]+12,N[2]+12,N[1]+12][i%6],t,.030,2200,(i%2?.6:-.6))}});
  crash(GO,.30);crash(GO+16*B,.22);
  const L=(b,A)=>{let t=GO+b*4*B,p=null;for(const [n,d] of A){if(n)lead(n,t,d*B-.03,.072,p!=null&&d>=1?p:null);p=n;t+=d*B}};
  L(0,[[76,1.5],[74,.5],[72,1],[69,1]]);L(1,[[72,1.5],[74,.5],[76,2]]);L(2,[[79,1.5],[76,.5],[74,1],[72,1]]);L(3,[[74,1.5],[76,.5],[71,2]]);L(4,[[81,1.5],[79,.5],[76,1],[72,1]]);L(5,[[77,1],[76,.5],[74,.5],[72,.5],[74,.5],[76,.5],[79,.5]]);
  for(let i=0;i<4;i++){tom(GO+22*B+(i+4)*B/4,[190,165,140,118][i],.42,-.5+i*.33)}
  // последняя доля перед чертой: барабаны молчат, только бас и длинная нота, чтобы удар на черте был чистым
  {const t=GO+24*B;kick(t,.7);snare(t+B/2,.45);bass(45,t,.40,.8,520);lead(76,t,B-.03,.055)}
  // ---- черта: широко и вполтемпа, машина выкатывается
  crash(FIN,.22);kick(FIN,1);pad([53,60,65,69,72],FIN,4*B-.05,.040,3800,1700,.01,.25);pad([55,59,62,67,74],FIN+4*B,4*B-.05,.036,1700,1500,.05,.25);pad([55,59,62,67,71],FIN+8*B,2*B-.1,.034,1200,3200,.05,.06);
  lead(81,FIN,1.7,.060);lead(79,FIN+4*B,1.6,.050);lead(76,FIN+8*B,.8,.042);
  bass(41,FIN,1.9,.85,420);bass(43,FIN+4*B,1.9,.7,360);bass(43,FIN+8*B,.85,.65,380);
  for(let i=0;i<16;i++)arp([77,81,84,89,84,81][i%6]-(i>7?0:0)-(i>7?2:0),FIN+i*B/2,.028*(1-i/22),1900-i*50,(i%2?.6:-.6));
  snare(FIN+2*B,.75);kick(FIN+3.5*B,.6);kick(FIN+4*B,.8);snare(FIN+6*B,.65);[0,2].forEach(i=>tom(FIN+9*B+i*B/4,[160,0,115][i],.4,-.3+i*.3));
  // ---- надпись: последний удар и длинный хвост в ночь
  kick(END,1);snare(END,.8);crash(END,.34);bass(33,END,2.2,1,330);pad([57,64,69,71,76],END,2.0,.042,3600,500,.01,1.0);bell(76,END,.13);bell(71,END+1.5,.07);bell(69,END+2.25,.06);
  const b=await new Promise((ok,no)=>{c.oncomplete=e=>ok(e.renderedBuffer);const p=c.startRendering();p&&p.then&&p.then(ok,no)});
  let m=0;for(const k of [0,1]){const d=b.getChannelData(k);for(let i=0;i<d.length;i++)m=Math.max(m,Math.abs(d[i]))}
  for(const k of [0,1]){const d=b.getChannelData(k),n=rate*2.2|0,g=.86/m;for(let i=0;i<d.length;i++)d[i]*=g*Math.min(1,(d.length-i)/n)}return b}
