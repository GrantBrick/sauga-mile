// угол у остановки, как в жизни: бетонная рамка с валунами, тропинка к Wallenberg, забор дворов, самокаты, стрелка поворота
import {THREE,B,PI,rnd,rr,pick,noise,canvas,tex,paint,withAid,reseed,stroke,mergeGeometries} from './ink.js';
const F='#12161f';
export const pathX=z=>-490-5*Math.pow(Math.max(0,(-z-34)/60),1.6);
export function stop({add,walkM}){
  reseed(77);const b=new B(),box=(w,h,d,c,p,id,r=[0,0,0])=>b.add(new THREE.BoxGeometry(w,h,d),c,p,r,1,id);
  // ---- рамка: две стенки и плита сверху, насквозь видно парк
  const C='#f6ead2',fx=-475.8,fz=-17.5;box(.55,2.3,1.5,C,[fx-2.8,1.3,fz],.11);box(.75,2.3,1.5,C,[fx+2.7,1.3,fz],.12);box(6.7,.30,1.6,'#fff6e2',[fx-.05,2.58,fz],.13);box(6.7,.10,1.7,'#a39a87',[fx-.05,.20,fz],.14);box(.26,.34,.04,'#5d6468',[fx-2.8,1.95,fz+.77],.15);box(.22,.22,.04,'#5d6468',[fx+2.72,1.75,fz+.77],.16);
  // валун: сколотые грани и крапинка гранита
  const rock=(n,x,y,z,sx,sy,sz,ry,u=1)=>{const g=new THREE.IcosahedronGeometry(1,3),p=g.attributes.position,q=g.attributes.uv;for(let i=0;i<p.count;i++){let a=p.getX(i),e=p.getY(i),c=p.getZ(i);const k=1+(noise(a*1.3+n,e*1.3+c*.9+n)-.5)*.62+(noise(a*3.4+n*2,e*3.4+c*3+n)-.5)*.20;a*=k;c*=k;e=Math.max(-.62,Math.min(.92,e*k));p.setXYZ(i,a*sx*(1-.22*e),e*sy,c*sz*(1-.15*e));q.setXY(i,(a*sx+c*sz*.6)*.5*u,e*sy*.5*u)}g.rotateY(ry);g.translate(x,y+.60*sy,z);g.computeVertexNormals();return withAid(g,rnd())};
  const gran=(base,spots,n)=>paint({map:tex(canvas(512,512,(x,w)=>{reseed(n);x.fillStyle=base;x.fillRect(0,0,w,w);for(let i=0;i<1500;i++){x.fillStyle=pick(spots);x.globalAlpha=rr(.35,.95);x.beginPath();x.ellipse(rnd()*w,rnd()*w,rr(2,11),rr(2,6),rr(0,3),0,7);x.fill()}x.globalAlpha=1;for(let i=0;i<5;i++){let a=rnd()*w,c=rnd()*w;const P=[];for(let k=0;k<6;k++){P.push([a,c]);a+=rr(-20,60);c+=rr(10,60)}stroke(x,P,3,'#2b3036')}}),{wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping}),rim:.25,env:1.9});
  add(rock(3.1,fx-1.15,.22,fz,1.12,1.36,.62,.15),gran('#a9adac',['#d9dad4','#7c8285','#50575c','#c4beb2'],5));
  add(rock(9.4,fx+1.25,.22,fz+.05,.95,.62,.60,-.2),gran('#4f585c',['#737c7e','#2f363b','#8b908c'],6));
  // гряда светлых камней под оградой, загибается к пруду
  {const L=[];for(let x=-471.6;x<-453;x+=1.5)L.push(rock(x,x,.10,-19.9+rr(-.1,.1),.80,.36,.42,rr(-.15,.15)));for(let z=-22;z>-52;z-=1.6)L.push(rock(z,-486.4+rr(-.15,.15),z<-34?-.14:.10,z,.45,.36,.8,rr(-.1,.1)));add(mergeGeometries(L),gran('#c0bfb4',['#dad8cc','#989a94','#aeb0a8'],7))}
  // чёрная ограда только у парка, перед ней лавка и урна; у дворов глухой забор с белёсыми столбами
  for(const y of [.55,1.5])box(34.5,.06,.06,F,[-469.3,y,-20.6],.43);for(let x=-486.4;x<-452;x+=.30)box(.035,1.45,.035,F,[x,.9,-20.6],.44);for(let x=-486.5;x<=-452;x+=3.1)box(.10,1.7,.10,F,[x,.95,-20.6],.45);
  for(let x=-494;x>-700;x-=5.2){box(5.2,2.0,.14,x%3<-1?'#8d705a':'#957861',[x-2.6,1.05,-20.4],.5+rr(0,.06));for(const y of [.62,1.05,1.48])box(5.0,.05,.04,'#5f4a3c',[x-2.6,y,-20.31],.55);box(.42,2.25,.42,'#b09a80',[x,1.15,-20.4],.6);box(.52,.10,.52,'#c7b59c',[x,2.30,-20.4],.61)}
  for(let z=-22.8;z>-52;z-=4.4){const x=pathX(z)-3.6,y=z<-34?-.14:.1;box(.14,1.9,4.4,'#8d705a',[x,y+.95,z-2.2],.52);box(.4,2.1,.4,'#b09a80',[x,y+1.05,z],.6)}
  for(const y of [.62,.95])box(2.1,.08,y<.8?.5:.08,'#2a3140',[-461.6,y,y<.8?-17.6:-17.85],.49);for(const s of [-.9,0,.9])box(.08,.6,.5,'#2a3140',[-461.6+s,.32,-17.6],.5);
  // будка у пруда: тёмное стекло под плоской крышей
  {const x=-458.6,z=-25.5;box(3.2,3.0,3.0,'#1c2630',[x,1.6,z],.71);for(const s of [-1,1]){box(.35,3.0,.35,'#6b6054',[x+s*1.5,1.6,z+1.45],.72)}box(4.1,.42,3.9,'#b3a58d',[x,3.3,z],.73);box(2.4,1.7,.06,'#4a6d74',[x,1.9,z+1.52],.74);box(.07,1.7,.08,F,[x,1.9,z+1.55],.75)}
  // столбик у входа на тропинку
  box(.12,1.0,.12,'#d8a21e',[pathX(-19),.65,-19],.8);
  // ---- самокаты: белые с зелёным, стоят на подножке
  const scoot=(x,z,ry)=>{const q=new B(),G='#49e06a',W='#eef1ea',K='#151a22';for(const a of [-.46,.50]){q.cyl(.115,.115,.055,K,[a,.115,0],[PI/2,0,0],16,.3);q.cyl(.05,.05,.07,G,[a,.115,0],[PI/2,0,0],10,.31)}q.box(.80,.07,.17,W,[-.02,.17,0],[0,0,0],.32);q.box(.62,.02,.13,K,[-.05,.212,0],[0,0,0],.33);q.box(.26,.05,.13,G,[-.44,.255,0],[0,0,-.12],.34);q.box(.075,.95,.095,W,[.43,.66,0],[0,0,.13],.35);q.box(.085,.36,.105,G,[.455,.50,0],[0,0,.13],.36);q.box(.12,.12,.12,G,[.49,.27,0],[0,0,.13],.37);q.cyl(.018,.018,.50,K,[.365,1.13,0],[PI/2,0,0],8,.38);q.box(.09,.06,.12,W,[.37,1.17,0],[0,0,.2],.39);q.box(.03,.05,.05,'#f6ffe8',[.435,1.09,0],[0,0,0],.40);q.box(.02,.17,.02,K,[-.05,.08,.12],[.5,0,0],.41);const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-.10,ry,0)).setPosition(x,.15,z);for(const g of q.g){g.applyMatrix4(m);b.g.push(g)}};
  for(const [x,z,r] of [[-470.3,-16.7,-1.1],[-469.4,-16.8,-1.25],[-468.4,-16.6,-.95],[-465.6,-16.8,-1.5]])scoot(x,z,r);
  add(mergeGeometries(b.g),paint({rim:.25,env:2.1}));
  // ---- бетон под рамкой и тропинка, по которой ходят к остановке
  const plate=(x0,x1,z0,z1,y)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);const p=g.attributes.position,q=g.attributes.uv;for(let i=0;i<p.count;i++)q.setXY(i,p.getX(i)/8,-p.getZ(i)/8);return withAid(g.toNonIndexed(),.5)},gs=[plate(-492.4,-456,-20.3,-17.9,.152)];
  {const p=[],n=[],u=[],y=z=>z>=-34?.16:z<=-38?-.07:.16-.23*(-34-z)/4,w=z=>1.75+Math.max(0,z+22)*.35;for(let z=-18;z>-91;z-=2){const a=z,c=z-2,A=[pathX(a)-w(a),y(a),a],B1=[pathX(a)+w(a),y(a),a],C1=[pathX(c)+w(c),y(c),c],D=[pathX(c)-w(c),y(c),c];for(const q of [A,B1,C1,A,C1,D]){p.push(...q);n.push(0,1,0);u.push(q[0]/8,-q[2]/8)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));gs.push(withAid(g,.5))}
  add(mergeGeometries(gs),walkM);
  // ---- стрелка поворота в левой полосе
  const at=tex(canvas(512,1024,(x,w,h)=>{x.fillStyle='#e6e9e0';x.beginPath();x.moveTo(330,1010);x.lineTo(330,520);x.quadraticCurveTo(330,390,240,352);x.lineTo(240,500);x.lineTo(20,262);x.lineTo(240,20);x.lineTo(240,176);x.quadraticCurveTo(490,220,490,520);x.lineTo(490,1010);x.fill();x.globalCompositeOperation='destination-out';for(let i=0;i<70;i++){const a=rnd()*w,c=rnd()*h;stroke(x,[[a,c],[a+rr(-14,14),c+rr(8,60)]],rr(2,5),'#000')}for(let i=0;i<60;i++){x.beginPath();x.ellipse(rnd()*w,rnd()*h,rr(2,9),rr(2,6),0,0,7);x.fill()}x.globalCompositeOperation='source-over'}),{anisotropy:16});
  const dis={value:-.1};[[-437.0,2.95],[-481,2.95],[-51,2.95],[-94,2.95],[-271,2.95],[-233,-2.95,1],[-192,-2.95,1],[158,2.95],[116,2.95],[-4,-2.95,1],[38,-2.95,1],[624,2.95],[584,2.95],[204,-2.95,1],[240,-2.95,1],[671,-2.95,1],[706,-2.95,1],[946,2.95],[912,2.95],[1010,-2.95,1],[1042,-2.95,1],[1222,2.95],[1270,-2.95,1]].forEach(([x,z,o],i)=>{const g=new THREE.PlaneGeometry(1.75,3.9);g.rotateX(-PI/2);g.rotateY(o?PI/2:-PI/2);g.translate(x,.022,z);add(withAid(g.toNonIndexed(),.4),paint({map:at,...(i?{}:{dis}),alphaTest:.5,rim:0,ink:0,shine:-.01,env:1.45,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}))});
  return dis;
}
