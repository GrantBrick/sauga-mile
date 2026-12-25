// Темников издалека: каждый дом стоит на земле в метрах и рисуется в перспективе, свет справа
import {rnd,rr,pick,clamp,lerp,PI,noise} from './gfx.js';
const HC=46,D=180/PI,SL=[.66,.48,-.58];
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const HAZE=[214,190,150];
export function town(x,k,X,Y){
  const tone=(c,b,d,j=0)=>{const q=hex(c),s=[.50,.43,.52],l=[1.13,1.02,.82],h=clamp((d-300)/900)*.55;return `rgb(${q.map((v,i)=>Math.round(clamp(lerp(v*lerp(s[i],l[i],b)*(1+j),HAZE[i],h),0,255))).join()})`};
  const pr=p=>[X(Math.atan2(p[0],p[2])*D),Y(Math.atan2(p[1]-HC,Math.hypot(p[0],p[2]))*D)];
  const at=(a,d)=>[Math.sin(a/D)*d,Math.cos(a/D)*d],px=d=>k*D/d;
  const path=P=>{x.beginPath();P.forEach(p=>x.lineTo(...pr(p)));x.closePath()};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),mid=P=>P[0].map((_,i)=>P.reduce((s,p)=>s+p[i],0)/P.length);
  // грань с наружной нормалью от центра тела; возвращает, видна ли
  const face=(P,c,col,d,tex)=>{let n=cross(sub(P[1],P[0]),sub(P[2],P[0]));const m=mid(P);if(dot(n,sub(m,c))<0)n=n.map(v=>-v);const l=Math.hypot(...n)||1;n=n.map(v=>v/l);if(dot(n,[-m[0],HC-m[1],-m[2]])<=0)return 0;
    const b=clamp(dot(n,SL)*1.35+.05);path(P);x.fillStyle=tone(col,b,d);x.fill();
    if(tex){x.save();x.clip();const [a,q,r,s]=P.length==4?P:[P[0],P[1],P[2],P[2]];for(let i=0;i<tex.n;i++){const v=(i+.5)/tex.n,u0=rnd()*.6,u1=u0+rr(.2,.5),f=(u,v)=>{const e=a.map((w,j)=>lerp(w,q[j],u)),g=s.map((w,j)=>lerp(w,r[j],u));return e.map((w,j)=>lerp(w,g[j],v))};x.strokeStyle=tone(col,b,d,rr(-.2,.2));x.lineWidth=Math.max(.5,px(d)*tex.w);x.beginPath();if(tex.up){x.moveTo(...pr(f(v,0)));x.lineTo(...pr(f(v,1)))}else{x.moveTo(...pr(f(u0,v)));x.lineTo(...pr(f(u1,v)))}x.stroke()}x.restore()}
    path(P);x.strokeStyle='rgba(48,28,30,.62)';x.lineWidth=.026*k;x.stroke();return{b,P}};
  const quad=(P,u0,u1,v0,v1,c)=>{const [a,q,r,s]=P,f=(u,v)=>a.map((w,j)=>lerp(lerp(w,q[j],u),lerp(s[j],r[j],u),v));path([f(u0,v0),f(u1,v0),f(u1,v1),f(u0,v1)]);x.fillStyle=c;x.fill()};
  const frame=(cx,cz,rot)=>{const c=Math.cos(rot),s=Math.sin(rot);return(u,y,v)=>[cx+u*c-v*s,y,cz+u*s+v*c]};
  const shade=(T,w,l,d,g=.55)=>{x.fillStyle=`rgba(46,44,58,${g})`;const o=w*.75;path([T(-w/2,0,-l/2),T(w/2,0,-l/2),T(w/2,0,l/2),T(-w/2,0,l/2)].map(p=>[p[0]-o,0,p[2]+o*.5]));x.fill();path([T(-w/2-.5,0,-l/2-.5),T(w/2+.5,0,-l/2-.5),T(w/2+.5,0,l/2),T(-w/2-.5,0,l/2)]);x.fill()};
  function box(T,w,l,y0,y1,col,d,o={}){const c=T(0,(y0+y1)/2,0),q=[[-w/2,-l/2],[w/2,-l/2],[w/2,l/2],[-w/2,l/2]];for(let i=0;i<4;i++){const [a,b]=[q[i],q[(i+1)%4]],P=[T(a[0],y0,a[1]),T(b[0],y0,b[1]),T(b[0],y1,b[1]),T(a[0],y1,a[1])],f=face(P,c,col,d,o.tex);if(f&&o.win){const n=o.win[i%2],[v0,v1]=o.v||[.34,.80],rows=o.rows||1;for(let r=0;r<rows;r++)for(let j=0;j<n;j++){const u=(j+.5)/n,h=.5*(o.ww||.42)/n,e0=(r+v0)/rows,e1=(r+v1)/rows;quad(P,u-h*1.45,u+h*1.45,e0-.05/rows,e1+.09/rows,tone(o.trim||'#f1ead8',.35+f.b*.65,d));quad(P,u-h,u+h,e0,e1,rnd()<.3?tone('#ffcf74',1,d):tone('#4b4f63',.6,d));if(px(d)>5){quad(P,u-h*.08,u+h*.08,e0,e1,tone('#f1ead8',.6,d))}}}if(f&&o.band)quad(P,0,1,.93,1,tone(o.band,.3+f.b*.7,d))}}
  function roof(T,w,l,y,h,ins,col,d,ov=.7){const W=w/2+ov,Lh=l/2+ov,r0=T(0,y+h,-l/2+ins),r1=T(0,y+h,l/2-ins),A=T(-W,y-.25,-Lh),B=T(W,y-.25,-Lh),C=T(W,y-.25,Lh),E=T(-W,y-.25,Lh),c=T(0,y-1,0),t={n:9,w:.13,up:1};const G=[[[A,E,r1,r0],0],[[B,C,r1,r0],0],[[A,B,r0],1],[[E,C,r1],1]];for(const [P,g] of G)face(P,c,g&&ins<1?'#a9774c':col,d,g?null:t)}
  const WALL=['#a9603a','#94512f','#b77a48','#8a5638','#a86a42','#7f5a43','#4f7f8c','#6f8a68','#c6a572','#b9634a'],ROOF=['#7c7f86','#8f8a86','#6e7378','#8a6552','#79584b','#66757a','#9a8f80'];
  function house(a,d){const [cx,cz]=at(a,d),rot=a/-D+rr(-.65,.65)+(rnd()<.4?PI/2:0),T=frame(cx,cz,rot),w=rr(6.5,8.5),l=rr(8.5,12.5),h=rr(3.1,3.8),c=pick(WALL),r=pick(ROOF);shade(T,w,l,d);
    if(rnd()<.55){const q=(u,y,v)=>T(u+w*.5+1.6,y,v+l*.12);box(q,3.4,l*.6,0,h*.74,c,d,{tex:{n:5,w:.1}});roof(q,3.4,l*.6,h*.74,1.3,.3,r,d,.4)}
    box(T,w,l,0,.7,'#8d8580',d);box(T,w,l,.6,h,c,d,{tex:{n:8,w:.12},win:[2,3],v:[.28,.76]});roof(T,w,l,h,rr(2.4,3.3),rnd()<.6?w*.42:.2,r,d);
    const q=(u,y,v)=>T(u+.9,y,v-l*.1);box(q,.9,.9,h+1.2,h+4,'#a4573d',d);
    // забор
    const f=[[-w*.9,-l*.95],[w*1.35,-l*.95],[w*1.35,l*.5]];x.strokeStyle=tone('#8c7a62',.55,d);x.lineWidth=Math.max(.6,px(d)*.16);for(let i=0;i<2;i++)for(let j=0;j<=15;j++){const u=lerp(f[i][0],f[i+1][0],j/15),v=lerp(f[i][1],f[i+1][1],j/15);x.beginPath();x.moveTo(...pr(T(u,0,v)));x.lineTo(...pr(T(u,1.4,v)));x.stroke()}}
  function merchant(a,d,c){const [cx,cz]=at(a,d),T=frame(cx,cz,rr(-.5,.2)),w=11,l=17,h=7.4;shade(T,w,l,d);box(T,w,l,0,h,c,d,{win:[3,5],rows:2,v:[.26,.76],ww:.4,band:'#f3ead8',tex:{n:8,w:.1}});roof(T,w,l,h,3.2,4,pick(['#6f8078','#7b6a62']),d,.6);box((u,y,v)=>T(u+1.5,y,v+3),1,1,h+1.5,h+4.6,'#a4573d',d)}
  function tree(a,d,H,g){const [cx,cz]=at(a,d),s=px(d),[ax,ay]=pr([cx,0,cz]),R=H*.34*s,C=g?['#464526','#7d6e2c','#ad8a34','#d9b552']:['#22362a','#3b532e','#5f7435','#9c9a45'];
    x.fillStyle='rgba(38,42,46,.5)';x.beginPath();x.ellipse(ax-R*.6,ay,R*1.3,R*.28,0,0,7);x.fill();x.strokeStyle=tone('#4a352b',.4,d);x.lineWidth=Math.max(.8,s*.35);x.beginPath();x.moveTo(ax,ay);x.lineTo(ax,ay-H*.45*s);x.stroke();
    const Lb=Array.from({length:6},()=>[rr(-.62,.62)*R,-H*s*rr(.36,.80),R*rr(.42,.68)]);
    for(let j=0;j<4;j++){const n=[22,20,17,9][j];x.fillStyle=tone(C[j],.45+j*.17,d);x.beginPath();for(const [u,v,r] of Lb)for(let i=0;i<n;i++){const t=rnd()*7,q=Math.sqrt(rnd())*r*[1.02,.86,.68,.5][j],m=j*r*.16,px0=ax+u+Math.cos(t)*q+m,py=ay+v+Math.sin(t)*q*.85-m*1.1,z=r*rr(.13,.26);x.moveTo(px0+z,py);x.ellipse(px0,py,z,z*.72,rr(-.6,.6),0,7)}x.fill()}}
  function fir(a,d,H){const [cx,cz]=at(a,d),s=px(d),[ax,ay]=pr([cx,0,cz]);for(const [c,m,o] of [['#22382f',1,0],['#4d6337',.62,.18],['#98944a',.26,.36]]){x.fillStyle=tone(c,.6,d);x.beginPath();const n=8;for(let i=0;i<n;i++){const q=(i+1)/n,y=ay-H*s*(1-q*.94),r=H*.19*s*q*m,xx=ax+o*H*.19*s*q;x.moveTo(xx,y-H*s*.16);x.lineTo(xx+r*rr(.8,1.15),y+rr(-.02,.03)*H*s);x.lineTo(xx-r*rr(.8,1.15),y+rr(-.02,.03)*H*s)}x.fill()}}
  // главка: луковица с бликом и крест
  const LG=(p0,p1,cs)=>{const g=x.createLinearGradient(p0,0,p1,0);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g};
  function dome(T,y,r,d){const s=px(d),[cx,cy]=pr(T(0,y,0)),q=r*s,f=()=>{x.beginPath();x.moveTo(cx,cy-q*2.35);x.bezierCurveTo(cx+q*.10,cy-q*1.7,cx+q*1.32,cy-q*1.42,cx+q*1.10,cy-q*.62);x.quadraticCurveTo(cx+q*.98,cy-q*.18,cx+q*.70,cy);x.lineTo(cx-q*.70,cy);x.quadraticCurveTo(cx-q*.98,cy-q*.18,cx-q*1.10,cy-q*.62);x.bezierCurveTo(cx-q*1.32,cy-q*1.42,cx-q*.10,cy-q*1.7,cx,cy-q*2.35);x.closePath()};
    f();x.fillStyle=LG(cx-q*1.1,cx+q*1.1,['#1c3a5e','#27588a','#3f83b4','#8fc0d2','#4a86ab']);x.fill();x.save();x.clip();x.strokeStyle='rgba(20,40,70,.35)';x.lineWidth=q*.05;for(const e of [-.72,-.35,.05,.45,.8]){x.beginPath();x.moveTo(cx+e*q*.65,cy);x.quadraticCurveTo(cx+e*q*1.75,cy-q*1.0,cx,cy-q*2.3);x.stroke()}x.fillStyle='rgba(255,240,205,.55)';x.beginPath();x.ellipse(cx+q*.55,cy-q*.85,q*.10,q*.34,-.2,0,7);x.fill();x.restore();f();x.strokeStyle='rgba(30,26,44,.7)';x.lineWidth=.028*k;x.stroke();
    x.strokeStyle='#d9a441';x.lineWidth=Math.max(1,q*.10);const t=cy-q*2.3,H=Math.max(q*.95,1.7*s);x.beginPath();x.moveTo(cx,t+2);x.lineTo(cx,t-H);x.moveTo(cx-H*.24,t-H*.68);x.lineTo(cx+H*.24,t-H*.68);x.moveTo(cx-H*.13,t-H*.84);x.lineTo(cx+H*.13,t-H*.84);x.moveTo(cx-H*.13,t-H*.40);x.lineTo(cx+H*.13,t-H*.30);x.stroke()}
  function drum(T,y0,y1,r,d,arch=3){const s=px(d),[cx,b]=pr(T(0,y0,0)),t=pr(T(0,y1,0))[1],q=r*s;x.fillStyle=LG(cx-q,cx+q,['#8d8193','#c3b4b0','#f6e8cc','#fff3d8','#e8d2ae']);x.beginPath();x.moveTo(cx-q,b);x.quadraticCurveTo(cx,b+q*.22,cx+q,b);x.lineTo(cx+q,t);x.lineTo(cx-q,t);x.closePath();x.fill();x.strokeStyle='rgba(48,28,30,.55)';x.lineWidth=.026*k;x.stroke();
    for(let i=0;i<arch;i++){const e=(i-(arch-1)/2)*(1.25/arch),w=q*.17*(1-Math.abs(e)*.4),h=(b-t)*.52,u=cx+e*q,v=b-(b-t)*.2;x.fillStyle='#575468';x.beginPath();x.moveTo(u-w,v);x.lineTo(u-w,v-h+w);x.arc(u,v-h+w,w,PI,0);x.lineTo(u+w,v);x.fill()}x.fillStyle='#fff3d8';x.fillRect(cx-q*1.08,t-.10*s,q*2.16,Math.max(1.2,.5*s))}
  function church(a,d){const [cx,cz]=at(a,d),T=frame(cx,cz,.42),W='#f2e6d0',O=(u,v)=>(p,y,q)=>T(p+u,y,q+v),win={win:[3,3],v:[.22,.72],ww:.24,trim:'#fffaf0',band:'#fffaf0'};
    shade(T,16,26,d,.6);
    const bt=()=>{const q=O(-3,-24);shade(q,7,7,d);box(q,6.6,6.6,0,9,W,d,{win:[1,1],ww:.3,v:[.1,.62],band:'#fffaf0'});box(q,5.6,5.6,9,16,W,d,{win:[1,1],ww:.42,v:[.18,.78],band:'#fffaf0'});box(q,4.5,4.5,16,21.5,W,d,{win:[1,1],ww:.46,v:[.16,.78],band:'#fffaf0'});
      const c=q(0,22,0),P=[[-2.4,-2.4],[2.4,-2.4],[2.4,2.4],[-2.4,2.4]];for(let i=0;i<4;i++){const u=P[i],v=P[(i+1)%4];face([q(u[0],21.5,u[1]),q(v[0],21.5,v[1]),q(0,31,0)],c,'#8f9ba3',d)}drum(q,29.6,31.4,.55,d,0);dome(q,31.2,.85,d)};
    box(O(0,15),9,8,0,6,W,d,win);roof(O(0,15),9,8,6,2.2,2,'#6f8a84',d,.4);
    box(T,15,16,0,11,W,d,{...win,rows:2,v:[.2,.7]});roof(T,15,16,11,2.6,7,'#6f8a84',d,.6);
    const small=[[-4.6,4.6],[4.6,4.6],[-4.6,-4.6],[4.6,-4.6]].map(p=>[p,Math.hypot(...[0,2].map(i=>T(p[0],0,p[1])[i]))]).sort((p,q)=>q[1]-p[1]);const sm=([p])=>{const q=O(...p);drum(q,11.4,15.6,1.35,d,2);dome(q,15.6,1.65,d)};
    small.slice(0,2).forEach(sm);drum(T,12.6,19,3.3,d,4);dome(T,19,3.9,d);small.slice(2).forEach(sm);
    box(O(0,-12),9.5,10,0,5.4,W,d,win);roof(O(0,-12),9.5,10,5.4,2.4,.3,'#6f8a84',d,.4);bt()}
  // земля: луга, огороды, улицы
  const A0=5.5,blobE=(a,m)=>{const t=(a-A0)/(15.5*m);return Math.abs(t)>1?0:Math.sqrt(1-t*t)};
  for(const [m,c] of [[1.12,'#59652f'],[1,'#7f8339'],[.9,'#8f8f40']]){x.fillStyle=c;x.beginPath();for(let a=-13;a<=24;a+=.2){const b=blobE(a,m);x.lineTo(X(a),Y(-6.15+b*1.65*m+noise(a*1.3,m*9)*.28*b))}for(let a=24;a>=-13;a-=.2){const b=blobE(a,m);x.lineTo(X(a),Y(-6.15-b*2.05*m-noise(a*1.1,m*5+3)*.35*b))}x.fill()}
  const inside=(a,d,m=1)=>{const e=Math.atan2(-HC,d)*D,b=blobE(a,m);return b&&e<-6.15+b*1.6*m&&e>-6.15-b*1.95*m};
  for(let i=0;i<2600;i++){const a=rr(-10,21),d=rr(330,600);if(!inside(a,d))continue;const [cx,cz]=at(a,d),p=pr([cx,0,cz]);x.strokeStyle=tone(pick(['#a39a42','#c6b04e','#6a7434','#878a3c','#5d6c33']),.8,d);x.lineWidth=rr(.02,.05)*k;x.beginPath();x.moveTo(...p);x.lineTo(p[0]+rr(.06,.32)*k,p[1]+rr(-.015,.015)*k);x.stroke()}
  for(let i=0;i<34;i++){const a=rr(-8,19),d=rr(350,540);if(!inside(a,d,.9))continue;const [cx,cz]=at(a,d),T=frame(cx,cz,a/-D+rr(-.3,.3)),w=rr(9,16),l=rr(16,30);for(let j=0;j<9;j++){path([T(lerp(-w/2,w/2,j/9),0,-l/2),T(lerp(-w/2,w/2,(j+.6)/9),0,-l/2),T(lerp(-w/2,w/2,(j+.6)/9),0,l/2),T(lerp(-w/2,w/2,j/9),0,l/2)]);x.fillStyle=tone(j%2?'#6d4f35':pick(['#5c7433','#7d8a3a','#8a6a3f']),.7,d);x.fill()}}
  const street=(pts,w)=>{for(const [m,c] of [[1.25,'#9c8a4a'],[1,'#c9ab78'],[.45,'#dcc190']]){const L=[],R=[];for(let i=0;i<=40;i++){const q=i/40*(pts.length-1),j=Math.min(pts.length-2,Math.floor(q)),f=q-j,g=f*f*(3-2*f),a=lerp(pts[j][0],pts[j+1][0],f),d=lerp(pts[j][1],pts[j+1][1],g),[cx,cz]=at(a,d),r=Math.abs(pts[j][0]-pts[j+1][0])*7>Math.abs(pts[j][1]-pts[j+1][1])*.8;L.push(r?[cx,0,cz-w*m/2]:[cx-w*m/2,0,cz]);R.push(r?[cx,0,cz+w*m/2]:[cx+w*m/2,0,cz])}path([...L,...R.reverse()]);x.fillStyle=tone(c,.75,430);x.fill()}};
  street([[-8,455],[0,440],[8,452],[19,440]],6);street([[-6,385],[3,378],[12,386],[18,398]],5.5);street([[1,322],[3,378],[4.5,440],[5,500],[3,545]],6);street([[12,330],[13,390],[14.5,450]],5);
  // всё, что стоит, от дальнего к ближнему
  const O=[],busy=[],CH=[7.4,476],clear=(a,d,ga,gd)=>!busy.some(b=>Math.abs(b[0]-a)<ga&&Math.abs(b[1]-d)<gd);
  O.push([CH[1],()=>church(...CH)]);busy.push([CH[0]-.6,CH[1],1.8],[CH[0]+1.2,CH[1]],[CH[0]-2.2,CH[1]-6]);
  for(const [a,d,c] of [[2.6,462,'#e8d3b0'],[11.2,466,'#b4573f'],[5.0,414,'#d9b98a'],[-.6,468,'#b4573f']]){O.push([d,()=>merchant(a,d,c)]);busy.push([a,d])}
  for(const d of [352,366,402,416,470,496,524,556])for(let a=-9;a<21;a+=rr(1.9,2.7)){const q=d+rr(-6,6),b=a+rr(-.3,.3);if(!inside(b,q,.97)||!clear(b,q,1.75,17)||rnd()<.10)continue;busy.push([b,q]);O.push([q,()=>house(b,q)])}
  const hs=busy.slice();for(const [a,d] of hs)for(let i=0;i<2;i++){const b=a+(rnd()<.5?-1:1)*rr(.85,1.35),q=d+rr(2,16);if(Math.abs(b-CH[0])<3&&q<CH[1]+4&&q>400)continue;O.push([q,()=>tree(b,q,rr(5.5,9.5),rnd()<.24)])}
  for(let i=0;i<300;i++){const a=rr(-13,24),d=rr(318,640);if(inside(a,d,.93)||!inside(a,d,1.24))continue;const g=rnd();O.push([d,()=>g<.42?fir(a,d,rr(13,21)):tree(a,d,rr(9,15),g>.86)])}
  O.sort((p,q)=>q[0]-p[0]).forEach(o=>o[1]());
  // дымка и дымок из труб
  const e0=-4.3,g=x.createLinearGradient(0,Y(e0),0,Y(-7.4));g.addColorStop(0,'rgba(238,200,140,.20)');g.addColorStop(1,'rgba(238,200,140,0)');x.fillStyle=g;x.fillRect(X(-14),Y(e0+1.2),39*k,4.5*k);
}
