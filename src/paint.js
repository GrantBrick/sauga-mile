// всё рисованное: листва, кора, дорога, трава, даль с Темниковом
import {rnd,rr,pick,clamp,lerp,ss,PI,canvas,mix3,noise,reseed} from './gfx.js';
import {town} from './town.js';
const g8=v=>{v=Math.round(clamp(v)*255);return `rgb(${v},${v},${v})`};
// лист: заострённый, с жилкой
function leaf(x,cx,cy,a,s,t){x.save();x.translate(cx,cy);x.rotate(a);x.beginPath();x.moveTo(0,-s);x.bezierCurveTo(s*.75,-s*.45,s*.55,s*.5,0,s);x.bezierCurveTo(-s*.55,s*.5,-s*.75,-s*.45,0,-s);x.fillStyle=g8(t);x.fill();x.strokeStyle=g8(t*.45);x.lineWidth=s*.07;x.stroke();x.beginPath();x.moveTo(0,-s*.7);x.lineTo(0,s*.9);x.strokeStyle=g8(t*.72);x.stroke();x.restore()}
export const leafTex=()=>canvas(512,512,(x,w)=>{const n=95;for(let i=0;i<n;i++){const q=i/n,a=rnd()*7,r=Math.sqrt(rnd())*w*.39;const px=w/2+Math.cos(a)*r,py=w/2+Math.sin(a)*r;leaf(x,px,py,rr(-1.3,1.3)+(a),rr(24,40),lerp(.12,.78,q)+rr(-.12,.12)+(.5-py/w)*.35)}});
export const needleTex=()=>canvas(512,512,(x,w)=>{ // лапа хвои: веер вниз
  for(let L=0;L<4;L++)for(let i=0;i<34;i++){const t=L/3,cx=w/2+rr(-.30,.30)*w*(1-.12*L),cy=w*(.30+.10*L)+rr(-40,40),a=(cx-w/2)/w*2.0+rr(-.25,.25),len=rr(70,150)*(1-.12*L);
    x.lineCap='round';for(let k=0;k<11;k++){const b=a+(k-5)*.11;x.beginPath();x.moveTo(cx,cy);x.quadraticCurveTo(cx+Math.sin(b)*len*.5,cy+len*.42,cx+Math.sin(b)*len*(1-Math.abs(k-5)*.06),cy+Math.cos(b)*len*(1-Math.abs(k-5)*.08));x.strokeStyle=g8(lerp(.62,.18,t)+rr(-.10,.14)+(L==0&&rnd()<.3?.2:0));x.lineWidth=rr(5,10);x.stroke()}}});
export const pineTex=()=>canvas(512,512,(x,w)=>{ // сосновая шапка: пучки игл звёздами
  x.lineCap='round';const n=64;for(let i=0;i<n;i++){const q=i/n,a=rnd()*7,r=Math.sqrt(rnd())*w*.36,cx=w/2+Math.cos(a)*r,cy=w/2+Math.sin(a)*r*.8,t=lerp(.1,.72,q)+(.5-cy/w)*.35;for(let k=0;k<15;k++){const b=-PI/2+(k-7)*.23+rr(-.06,.06),l=rr(36,62);x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(b)*l,cy+Math.sin(b)*l);x.strokeStyle=g8(t+rr(-.1,.1));x.lineWidth=rr(4,7.5);x.stroke()}}});
export const barkTex=(c0,c1,c2,c3)=>canvas(512,1024,(x,w,h)=>{x.fillStyle=c1;x.fillRect(0,0,w,h);
  for(let i=0;i<340;i++){const cx=rr(0,w),cy0=rr(0,h),a=rr(14,34),b=rr(50,130),fc=pick([c0,c1,c2,c2,c3]),fa=rr(.5,1),fl=rr(2,5);for(const dy of [0,-h])for(const dx of [0,-w]){x.save();x.translate(dx,0);const cy=cy0+dy;x.fillStyle=fc;x.globalAlpha=fa;x.beginPath();x.moveTo(cx,cy-b/2);x.lineTo(cx+a*.8,cy-b*.3);x.lineTo(cx+a,cy+b*.3);x.lineTo(cx+a*.2,cy+b/2);x.lineTo(cx-a*.4,cy+b*.1);x.closePath();x.fill();x.globalAlpha=1;x.strokeStyle=c0;x.lineWidth=fl;x.stroke();x.restore()}}
  for(let i=0;i<60;i++){x.strokeStyle=c0;x.lineWidth=rr(2,7);x.beginPath();let px=rr(0,w),py=rr(0,h);x.moveTo(px,py);for(let k=0;k<4;k++){px+=rr(-16,16);py+=rr(30,70);x.lineTo(px,py)}x.stroke()}});
// пятна света сквозь листву
export const goboTex=()=>canvas(1024,1024,(x,w)=>{x.fillStyle='#000';x.fillRect(0,0,w,w);const put=(cx,cy,r,a,s)=>{for(const dx of [-w,0,w])for(const dy of [-w,0,w]){if(cx+dx<-40||cx+dx>w+40||cy+dy<-40||cy+dy>w+40)continue;x.save();x.translate(cx+dx,cy+dy);x.rotate(a);x.scale(1,s);x.beginPath();for(let i=0;i<9;i++){const b=i/9*2*PI,q=r*(i%2?.72:1.05);x.lineTo(Math.cos(b)*q,Math.sin(b)*q)}x.closePath();x.fill();x.restore()}};
  for(let i=0;i<620;i++){const cx=rnd()*w,cy=rnd()*w,d=noise(cx/170+3,cy/170);if(d<.42)continue;x.fillStyle=`rgba(255,255,255,${rr(.75,1)})`;put(cx,cy,rr(6,26)*(.4+d),rr(0,3),rr(.35,.8))}
  x.fillStyle='rgba(0,0,0,.9)';for(let i=0;i<360;i++)put(rnd()*w,rnd()*w,rr(4,12),rr(0,3),.45);x.filter='blur(2px)';x.drawImage(x.canvas,0,0);x.filter='none'});
export const grassGround=()=>canvas(1024,1024,(x,w)=>{x.fillStyle='#7f8a37';x.fillRect(0,0,w,w);x.lineCap='round';
  const put=(cx,cy,f)=>{for(const dx of [-w,0,w])for(const dy of [-w,0,w]){if(cx+dx<-60||cx+dx>w+60||cy+dy<-60||cy+dy>w+60)continue;x.save();x.translate(cx+dx,cy+dy);f();x.restore()}};
  for(let i=0;i<5200;i++){const cx=rnd()*w,cy=rnd()*w,n=noise(cx/128,cy/128),c=pick(n>.5?['#98a03c','#b5ae45','#83913a','#d1bd55']:['#66793a','#75833a','#586b36','#8a933e']),l=rr(8,24),a=rr(-.5,.5);x.strokeStyle=c;x.lineWidth=rr(3,8);put(cx,cy,()=>{x.beginPath();x.moveTo(0,0);x.lineTo(Math.sin(a)*l,-Math.cos(a)*l);x.stroke()})}});
// старый асфальт, лиловый в тени, с песком по краям; прозрачные рваные кромки
export const roadTex=(wide)=>canvas(1024,2048,(x,w,h)=>{
  const wrap=(cy,f)=>{for(const d of [-h,0,h]){x.save();x.translate(0,cy+d);f();x.restore()}};
  // песок
  x.fillStyle='#c9a26a';x.fillRect(w*.035,0,w*.93,h);
  for(let i=0;i<1500;i++){const s=rnd()<.5?-1:1,cx=w/2+s*w*rr(.38,.495),cy=rnd()*h;x.fillStyle=pick(['#d9b57c','#b98f5c','#e6c78e','#a97e52','#c9a26a']);x.globalAlpha=.8;wrap(cy,()=>{x.beginPath();x.ellipse(cx,0,rr(6,26),rr(5,16),rr(0,3),0,7);x.fill()})}x.globalAlpha=1;
  // асфальт
  const edge=s=>{x.beginPath();x.moveTo(w/2,0);for(let i=0;i<=64;i++){const y=i/64*h,k=noise((i%64)*.7,s*9+5)*26+noise((i%64)*2.3,s*3+1)*10;x.lineTo(w/2+s*(w*.395-k+10),y)}x.lineTo(w/2,h);x.closePath()};
  for(const s of [-1,1]){x.fillStyle='#86786f';edge(s);x.fill()}
  x.save();x.beginPath();x.rect(w*.12,0,w*.76,h);x.clip();
  for(let i=0;i<5200;i++){const cx=rr(w*.13,w*.87),cy=rnd()*h,u=(cx-w/2)/w,rut=Math.exp(-Math.pow((Math.abs(u)-.19)/.05,2));x.fillStyle=pick(rut>.4?['#9a8a7c','#8d7f76','#a4917d']:['#7b6e6a','#86786f','#918374','#756a6b','#a08d78']);x.globalAlpha=rr(.25,.6);wrap(cy,()=>{x.beginPath();x.ellipse(cx,0,rr(8,34),rr(3,9),rr(-.15,.15),0,7);x.fill()})}
  x.globalAlpha=.9;for(let i=0;i<1700;i++){x.fillStyle=pick(['#b9a48c','#5d5558','#c7b295','#6a6062']);const cx=rr(w*.13,w*.87),cy=rnd()*h;x.fillRect(cx,cy,rr(2,5),rr(2,4))}
  // заплаты и трещины
  for(const [cx,cy,a,b] of [[.32,.2,120,170],[.62,.55,150,120],[.4,.8,100,150]]){x.fillStyle='rgba(84,74,78,.55)';x.beginPath();for(let i=0;i<14;i++){const t=i/14*2*PI;x.lineTo(cx*w+Math.cos(t)*a*rr(.85,1.05),cy*h+Math.sin(t)*b*rr(.85,1.05))}x.closePath();x.fill();x.strokeStyle='#4b4146';x.lineWidth=5;x.stroke()}
  x.strokeStyle='#4b4146';x.lineJoin='round';for(let i=0;i<26;i++){let px=rr(w*.16,w*.84),py=rr(60,h-260);const go=(n,lw)=>{x.lineWidth=lw;x.beginPath();x.moveTo(px,py);for(let k=0;k<n;k++){px+=rr(-46,46);py+=rr(6,40);x.lineTo(px,py)}x.stroke()};go(5,5);go(3,3)}
  x.restore();x.globalAlpha=1;
  // разметка: белая кромка, стёртый пунктир
  for(const s of [-1,1])for(let i=0;i<150;i++){if(rnd()<.10)continue;x.fillStyle=pick(['#efe3c8','#e4d5b8','#f5ecd6']);x.globalAlpha=rr(.7,1);x.fillRect(w/2+s*w*.345-9+rr(-1.5,1.5),i/150*h,18,h/150+2)}
  for(let k=0;k<4;k++)for(let i=0;i<22;i++){if(rnd()<.14)continue;x.fillStyle='#eadcc0';x.globalAlpha=rr(.55,.95);const j=rr(-2,2);for(const c of wide?[-1,1]:[0])x.fillRect(w/2+c*w*wide-9+j,(k/4+i/22*.12)*h,18,h*.0062)}
  x.globalAlpha=1;
  // рваная кромка
  x.globalCompositeOperation='destination-out';for(const s of [-1,1])for(let i=0;i<420;i++){const cy=rnd()*h,cx=w/2+s*(w*.5-rr(-6,22)*(.4+1.6*noise(cy/90,s+4)));wrap(cy,()=>{x.beginPath();x.ellipse(cx,0,rr(6,24),rr(6,26),0,0,7);x.fill()})}x.globalCompositeOperation='source-over';
});
// яма: вид всегда сзади, поэтому дальняя стенка светлая, ближняя в тени, на дне вода
export const holeTex=v=>canvas(640,900,(x,w,h)=>{reseed(300+v*7);x.translate(w/2,h/2);x.lineJoin='round';const n=26,R=Array.from({length:n},()=>rr(.84,1.08)),P=(a,b,dy,k=1)=>{x.beginPath();for(let i=0;i<n;i++){const t=i/n*2*PI,q=1+(R[i]-1)*k;x.lineTo(Math.cos(t)*a*q,Math.sin(t)*b*q+dy)}x.closePath()};
  // раскрошенный край и трещины вокруг
  x.strokeStyle='#4b4146';for(let i=0;i<16;i++){const t=i/16*2*PI+rr(-.15,.15);let a=Math.cos(t)*232,b=Math.sin(t)*352;x.lineWidth=rr(4,8);x.beginPath();x.moveTo(a,b);for(let k=0;k<3;k++){a+=Math.cos(t+rr(-.8,.8))*rr(16,30);b+=Math.sin(t+rr(-.8,.8))*rr(16,32);x.lineTo(a,b)}x.stroke()}
  P(262,384,0,1.3);x.fillStyle='#a5968a';x.fill();x.lineWidth=7;x.strokeStyle='#4b4146';x.stroke();P(238,356,4,1.2);x.fillStyle='#c9b9a2';x.fill();
  P(224,338,8);x.save();x.clip();x.fillStyle='#2a1d1e';x.fillRect(-w,-h,2*w,2*h);
  // стенка слоями: асфальт, щебень, рыжая глина
  for(const [dy,c] of [[0,'#6a5c5c'],[34,'#8d7a66'],[80,'#a2683a'],[136,'#6d4226']]){P(224,338,8+dy);x.fillStyle=c;x.fill()}
  for(let i=0;i<60;i++){x.fillStyle=pick(['#c7b295','#75655a','#b0926c']);x.beginPath();x.ellipse(rr(-200,200),rr(-300,-170),rr(5,12),rr(4,8),0,0,7);x.fill()}
  P(196,262,96,.8);x.fillStyle='#3a2a2a';x.fill();P(178,232,112,.7);const g=x.createLinearGradient(0,-120,0,330);g.addColorStop(0,'#5f7f8c');g.addColorStop(.5,'#9fbcc0');g.addColorStop(1,'#e9d3a2');x.fillStyle=g;x.fill();x.lineWidth=6;x.strokeStyle='#2a1d1e';x.stroke();
  x.fillStyle='rgba(255,246,220,.75)';for(const [a,b,c] of [[-60,40,70],[50,120,54],[-20,210,80]]){x.beginPath();x.ellipse(a,b,c,8,-.05,0,7);x.fill()}x.restore();
  P(224,338,8);x.lineWidth=9;x.strokeStyle='#2a1a1a';x.stroke();
  // отколотые куски
  for(let i=0;i<13;i++){const t=rnd()*2*PI,a=Math.cos(t)*rr(255,290),b=Math.sin(t)*rr(385,430),r=rr(9,24);x.beginPath();for(let k=0;k<6;k++){const u=k/6*2*PI,q=r*rr(.7,1.2);x.lineTo(a+Math.cos(u)*q,b+Math.sin(u)*q)}x.closePath();x.fillStyle=pick(['#8d8078','#a5968a','#766a68']);x.fill();x.lineWidth=5;x.strokeStyle='#4b4146';x.stroke()}});
// травы карточками: 4 вида в ряд. Цветные.
export const weedTex=()=>canvas(2048,512,(x,W,h)=>{x.lineCap='round';x.lineJoin='round';const w=512;
  const blade=(bx,by,l,b,c,lw)=>{x.fillStyle=c;x.beginPath();x.moveTo(bx-lw,by);x.quadraticCurveTo(bx-lw*.6+b*.3,by-l*.6,bx+b,by-l);x.quadraticCurveTo(bx+lw*1.2+b*.3,by-l*.5,bx+lw,by);x.closePath();x.fill()};
  const tuft=(o,n,hh,cs)=>{for(let i=0;i<n;i++){const q=i/n;blade(o+rr(90,w-90),h,rr(.5,1)*hh*(1-.3*q),rr(-90,90),cs[Math.min(cs.length-1,Math.floor(q*cs.length+rr(0,.8)))],rr(5,10))}};
  const G=['#3c5230','#516a34','#6f8236','#99a03e','#cdbb4c','#efd766'];
  const cl=(o,f)=>{x.save();x.beginPath();x.rect(o,0,w,h);x.clip();f();x.restore()};
  cl(0,()=>tuft(0,85,340,G));
  cl(w,()=>{tuft(w,46,220,G);for(let i=0;i<6;i++){const bx=w+rr(130,w-130),tx=bx+rr(-70,70),ty=rr(50,210);x.strokeStyle='#5b7030';x.lineWidth=7;x.beginPath();x.moveTo(bx,h);x.quadraticCurveTo(bx,(h+ty)/2,tx,ty);x.stroke(); // зонтики
     for(let k=0;k<9;k++){const a=-PI/2+(k-4)*.3,r=58,ux=tx+Math.cos(a)*r,uy=ty+Math.sin(a)*r*.55-4;x.lineWidth=3;x.beginPath();x.moveTo(tx,ty+22);x.lineTo(ux,uy);x.stroke();for(let j=0;j<9;j++){x.fillStyle=pick(['#fff6e2','#f2e2c4','#ffffff','#d9c3b2']);x.beginPath();x.arc(ux+rr(-15,15),uy+rr(-9,8),rr(4,7.5),0,7);x.fill()}}}});
  cl(2*w,()=>{tuft(2*w,46,210,G);for(let i=0;i<5;i++){const bx=2*w+rr(120,w-120),tx=bx+rr(-30,30),c=pick([['#a13d64','#d76a86','#f0a0a0'],['#7c4b8f','#a874b6','#d9a9d4']]);x.strokeStyle='#4f6530';x.lineWidth=8;x.beginPath();x.moveTo(bx,h);x.quadraticCurveTo(bx,300,tx,70);x.stroke();const top=rr(40,130);for(let k=0;k<30;k++){const q=k/30,y=lerp(top,330,q),r=lerp(5,30,Math.sqrt(q));x.fillStyle=pick(c);x.beginPath();x.ellipse(tx+(k%2?1:-1)*r*rr(.2,1),y,lerp(5,14,q),lerp(6,12,q),0,0,7);x.fill()}}});
  cl(3*w,()=>{for(let i=0;i<7;i++){const bx=3*w+rr(190,w-190),tx=3*w+rr(60,w-60),ty=rr(60,260);x.strokeStyle='#4a4a26';x.lineWidth=7;x.beginPath();x.moveTo(bx,h);x.quadraticCurveTo(bx,(h+ty)/2,tx,ty);x.stroke();for(let k=0;k<17;k++){const q=k/17,py=lerp(h*.86,ty,q),px=lerp(bx,tx,q*q),s=k%2?1:-1,l=rr(26,46);const c=pick(['#5d7029','#8b9030','#c4ab36','#e8c645','#f3da62']);x.fillStyle=c;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+s*l*.4,py-l*.9,px+s*l*1.35,py-l*.45);x.quadraticCurveTo(px+s*l*.8,py+l*.25,px,py);x.fill();x.strokeStyle='rgba(50,44,16,.55)';x.lineWidth=2.5;x.stroke()}}tuft(3*w,16,130,G)});
});
export const puffTex=()=>canvas(256,256,(x,w)=>{for(let i=0;i<60;i++){const a=rnd()*7,r=Math.sqrt(rnd())*w*.25,cx=w/2+Math.cos(a)*r,cy=w/2+Math.sin(a)*r,R=rr(26,64),g=x.createRadialGradient(cx-R*.2,cy-R*.3,R*.1,cx,cy,R);const l=Math.round(lerp(150,255,clamp(1-cy/w+.2)));g.addColorStop(0,`rgba(${l},${l},${l},.22)`);g.addColorStop(.55,`rgba(${l-20},${l-20},${l-20},.12)`);g.addColorStop(1,'rgba(120,120,120,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,7);x.fill()}});

// ---- даль: небо, Мокша, Темников. k точек на градус, центр — город
export const PANO={deg:150,up:23,down:17};
export function pano(k){const W=Math.round(PANO.deg*k),H=Math.round((PANO.up+PANO.down)*k);return canvas(W,H,x=>{
  const X=a=>(a+PANO.deg/2)*k,Y=e=>(PANO.up-e)*k;reseed(77);x.lineJoin='round';x.lineCap='round';
  let g=x.createLinearGradient(0,0,0,Y(0));for(const [p,c] of [[0,'#2f74b2'],[.35,'#5a9ac4'],[.68,'#9fc3c6'],[.86,'#ecd6a6'],[1,'#f8cf92']])g.addColorStop(p,c);x.fillStyle=g;x.fillRect(0,0,W,H);
  // мазки неба
  for(let i=0;i<900;i++){x.globalAlpha=.06;x.fillStyle=pick(['#fff','#2f74b2','#ffe9c2']);x.beginPath();x.ellipse(rnd()*W,rnd()*Y(1),rr(1,5)*k,rr(.1,.4)*k,rr(-.08,.03),0,7);x.fill()}x.globalAlpha=1;
  // облака
  const cloud=(a,e,s)=>{const P=[];const n=Math.round(13+s*4);for(let i=0;i<n;i++){const u=(i/(n-1)-.5)*2,h=(1-u*u)*rr(.45,1);P.push([a+u*s*2.6,e+h*s*.75,s*(.42+.5*(1-Math.abs(u)))*rr(.7,1.05)])}
    const lay=(dx,dy,m,c)=>{x.fillStyle=c;x.beginPath();for(const [p,q,r] of P){x.moveTo(X(p+dx*s)+r*m*k,Y(q+dy*s));x.arc(X(p+dx*s),Y(q+dy*s),r*m*k,0,7)}x.fill()};
    x.save();x.beginPath();x.rect(0,0,W,Y(e-.12*s));x.clip();lay(0,0,1.03,'#d99b86');lay(.02,.05,1,'#e9b795');lay(.10,.17,.90,'#f8d8ac');lay(.18,.28,.74,'#ffefcf');lay(.26,.40,.45,'#fffaeb');x.restore();
    for(let i=0;i<9;i++){x.fillStyle=pick(['#e9b795','#f3cba2','#d99b86']);x.globalAlpha=.8;x.beginPath();x.ellipse(X(a+rr(-2.8,2.8)*s),Y(e-.1*s+rr(-.12,.05)*s),rr(.5,1.5)*s*k,rr(.05,.14)*s*k,0,0,7);x.fill()}x.globalAlpha=1};
  for(let i=0;i<24;i++)cloud(-72+i*6.3+rr(-2,2),rr(2.3,4.2),rr(.55,1.0));
  for(let i=0;i<13;i++)cloud(-70+i*11.5+rr(-3,3),rr(5.5,11),rr(1.1,2.1));
  // хвойный мазок
  const fir=(px,py,s,d,l)=>{x.fillStyle=d;x.beginPath();x.moveTo(px,py-s);const n=4;for(let i=1;i<=n;i++){const q=i/n;x.lineTo(px+s*.30*q,py-s*(1-q)+s*.05);x.lineTo(px+s*.17*q,py-s*(1-q))}x.lineTo(px-s*.17,py);for(let i=n;i>=1;i--){const q=i/n;x.lineTo(px-s*.17*q,py-s*(1-q));x.lineTo(px-s*.30*q,py-s*(1-q)+s*.05)}x.closePath();x.fill();
    if(l){x.fillStyle=l;x.globalAlpha=.62;x.beginPath();x.moveTo(px,py-s);for(let i=1;i<=n;i++){const q=i/n;x.lineTo(px+s*.29*q,py-s*(1-q)+s*.04);x.lineTo(px+s*.19*q,py-s*(1-q)+s*.01)}x.lineTo(px,py);x.closePath();x.fill();x.globalAlpha=1}};
  const bush=(px,py,s,cs)=>{const Lb=Array.from({length:5},()=>[rr(-.32,.32)*s,-rr(.25,.85)*s,s*rr(.22,.34)]);for(let j=0;j<3;j++){x.fillStyle=cs[j];x.beginPath();for(const [u,v,r] of Lb)for(let i=0;i<[14,12,8][j];i++){const t=rnd()*7,q=Math.sqrt(rnd())*r*(1-j*.2),z=r*rr(.15,.3),a=px+u+Math.cos(t)*q+j*r*.2,b=py+v+Math.sin(t)*q-j*r*.25;x.moveTo(a+z,b);x.ellipse(a,b,z,z*.7,rr(-.6,.6),0,7)}x.fill()}};
  // гряды: верх хребта f(a), низ, цвет, размер дерева
  const ridge=(f,dn,base,ds,ls,s0,s1,dens,skip)=>{x.fillStyle=base;x.beginPath();x.moveTo(0,H);for(let a=-75;a<=75;a+=.25)x.lineTo(X(a),Y(f(a)));x.lineTo(W,H);x.fill();
    const P=[];const n=Math.round(150*dens);for(let r=0;r<dn.length;r++){for(let i=0;i<n;i++){const a=-75+150*(i+rnd())/n;P.push([a,f(a)-dn[r]-rr(0,.25),lerp(s0,s1,r/dn.length)*rr(.7,1.25)])}}
    P.sort((p,q)=>q[1]-p[1]);for(const [a,e,s] of P){if(skip&&skip(a,e))continue;const lit=noise(a*.55+9,e*2.2)>.47;fir(X(a),Y(e),s*k,pick(ds),lit?pick(ls):0)}};
  const seq=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1));
  x.fillStyle='#8fa6a4';x.beginPath();x.moveTo(0,H);for(let a=-75;a<=75;a+=.3)x.lineTo(X(a),Y(1.35+noise(a*.07+2,1)*1.2+noise(a*.9,4)*.12));x.lineTo(W,H);x.fill();
  ridge(a=>.55+noise(a*.09+7,2)*1.1,seq(0,.7,4),'#6d8a88',['#64827f','#5c7a77'],['#a3a983','#93a07f'],.30,.36,3.2);
  ridge(a=>-.15+noise(a*.075+3,5)*1.0,seq(0,1.3,6),'#4f6f5c',['#456452','#4d6d58','#3f5d4c'],['#a79d55','#8d9154'],.42,.55,2.5);
  // поля
  for(const [a,e,w,h] of [[9,-1.0,11,.42],[-14,-.9,9,.35],[27,-1.2,12,.4],[-38,-1.2,14,.45]]){for(const [m,c] of [[1,'#a98f42'],[.93,'#dcb552'],[.6,'#f0cf73']]){x.fillStyle=c;x.beginPath();x.moveTo(X(a-w/2*m),Y(e));x.quadraticCurveTo(X(a-w*.1),Y(e+h*m),X(a+w/2*m),Y(e+h*.35));x.quadraticCurveTo(X(a+w*.2),Y(e-h*.8*m),X(a-w/2*m),Y(e));x.fill()}for(let i=0;i<26;i++){x.strokeStyle=pick(['#f7dd8c','#c39c44']);x.lineWidth=.03*k;const p=a+rr(-w*.35,w*.35);x.beginPath();x.moveTo(X(p),Y(e+rr(-.1,h*.4)));x.lineTo(X(p+rr(.4,1.2)),Y(e+rr(-.05,h*.3)));x.stroke()}}
  ridge(a=>-1.35-.5*Math.exp(-Math.pow((a-4)/11,2))+noise(a*.11+1,8)*1.0,seq(0,1.5,5),'#3d5a43',['#33503c','#3b5a40','#2d4838'],['#b7a24a','#8f9143','#a39a48'],.6,.8,2.0);
  // Мокша
  const riv=a=>-3.25-.35*Math.sin(a*.16+.6)-.12*Math.sin(a*.41);
  const wd=a=>.20+.34*ss(-34,-4,a)*(1-.55*ss(6,30,a));
  const river=(m,c,o=0)=>{x.fillStyle=c;x.beginPath();for(let a=-46;a<=52;a+=.5)x.lineTo(X(a),Y(riv(a)+wd(a)*m+o));for(let a=52;a>=-46;a-=.5)x.lineTo(X(a),Y(riv(a)-wd(a)*m+o));x.fill()};
  river(1.35,'#d8b87c');river(1.0,'#5e92b0');river(.72,'#8fb6c4',.05);
  for(let i=0;i<260;i++){const a=rr(-40,46);x.strokeStyle=pick(['#fff0cf','#f6d9a4','#c5dadb','#4a7f9f']);x.globalAlpha=rr(.4,.9);x.lineWidth=.035*k;const e=riv(a)+wd(a)*rr(-.8,.8),l=rr(.2,1);x.beginPath();x.moveTo(X(a),Y(e));x.lineTo(X(a+l),Y(e+(riv(a+l)-riv(a))));x.stroke()}x.globalAlpha=1;
  // ближний берег
  const bank=a=>riv(a)-wd(a)-.12+noise(a*.5,3)*.16;
  const inTown=(a,e)=>a>-9&&a<20&&e<-4.15&&e>-7.6;
  x.fillStyle='#3d5237';x.beginPath();x.moveTo(0,H);for(let a=-75;a<=75;a+=.25)x.lineTo(X(a),Y(bank(a)));x.lineTo(W,H);x.fill();
  {const P=[];for(let i=0;i<2600;i++){const a=rr(-75,75),e=bank(a)-Math.pow(rnd(),1.3)*3.6;if(!inTown(a,e))P.push([a,e])}P.sort((p,q)=>q[1]-p[1]);for(const [a,e] of P){const s=lerp(.65,1.5,clamp((-e-3.5)/4))*rr(.75,1.2);rnd()<.84?fir(X(a),Y(e-.35),s*k,pick(['#2b4535','#33503a','#263e33']),noise(a*.6,e)>.42?pick(['#8f8b40','#6f7f3c','#a39544']):0):bush(X(a),Y(e-.3),s*.8*k,pick([['#33482f','#5d6c34','#93903f'],['#54502a','#94812f','#d0a943']]))}}
  town(x,k,X,Y);
  // ближний лес под обрывом
  {const P=[];for(let i=0;i<2300;i++)P.push([rr(-75,75),-7.4-rnd()*rnd()*9.4]);P.sort((p,q)=>q[1]-p[1]);for(const [a,e] of P){const s=lerp(1.3,3.8,clamp((-e-7.2)/8))*rr(.75,1.2);if(Math.abs(a-3)<7&&e>-8.2&&s>1.3)continue;rnd()<.86?fir(X(a),Y(e-s*.4),s*k,pick(['#22382e','#2a4434','#1e332c']),noise(a*.6+5,e)>.40?pick(['#5f7038','#6f7d38','#8a8438']):0):bush(X(a),Y(e-s*.3),s*.8*k,pick([['#26392b','#47592f','#7f8339'],['#4a4826','#8a782c','#cba440']]))}}
})}
