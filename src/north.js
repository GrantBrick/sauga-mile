// север от Burnhamthorpe: по карте тут кварталы частных домов, таунхаусы вдоль Parkside и новые корпуса
import {THREE,B,PI,rnd,rr,pick,canvas,tex,paint,withAid,reseed,stroke,mergeGeometries} from './ink.js';
import {walls,rect} from './city.js';
const IK='#0b0c14',WARM=['#ffcf7a','#ffb85a','#ffe0a4','#ff9f4a'];
export function north({add,box,fac,wp,gp,dk,tw,roadM,plane}){
  // ---- дома: четыре отделки в одной текстуре, у каждого своя
  const N=8,FT=fac(N,1,256,200,341,(x,m,w,h)=>{const col=['#8a5546','#c9b89a','#7a6a62','#a8725a','#d2cab8','#6d4a42','#b59a7c','#94908c'];for(let i=0;i<N;i++){const a=i*256;x.fillStyle=col[i];x.fillRect(a,0,256,h);m.fillStyle='#17120f';m.fillRect(a,0,256,h);if(i%2==0)for(let k=0;k<20;k++)stroke(x,[[a,k*10],[a+256,k*10]],1.2,'rgba(30,20,20,.35)');
      const win=(X,Y,W,H,p)=>{x.fillStyle='#1a2a38';x.fillRect(a+X,Y,W,H);if(rnd()<p){m.globalAlpha=rr(.55,1);m.fillStyle=pick(WARM);m.fillRect(a+X,Y,W,H);m.globalAlpha=1}for(const c of [x,m]){const k=c==x?'#e6e2d6':'#1a1512';stroke(c,[[a+X,Y],[a+X+W,Y],[a+X+W,Y+H],[a+X,Y+H],[a+X,Y]],6,k);stroke(c,[[a+X+W/2,Y],[a+X+W/2,Y+H]],5,k)}};
      win(24,24,56,50,.6);win(110,24,40,50,.35);win(180,24,52,50,.55);win(26,116,66,56,.7);x.fillStyle=pick(['#e4e0d4','#5a4a40','#cfc8b8']);x.fillRect(a+146,118,92,82);for(let k=1;k<4;k++)stroke(x,[[a+146,118+k*20],[a+238,118+k*20]],3);x.fillStyle='#3a2420';x.fillRect(a+104,112,30,88);m.fillStyle='#ffcf7a';m.beginPath();m.arc(a+140,112,7,0,7);m.fill();stroke(x,[[a,98],[a+256,98]],5)}},{env:1.9});
  reseed(83);const W=[],b=new B(),far=[],near=[],tree=(x,z,k)=>(z>-80?near:far).push([x,-.05,z,rr(0,6),k]);
  const house=(x,z,w,d,h)=>{const y=-.14,rh=rr(2.4,3.6),c=pick(['#2f3643','#3d3a3f','#4a3f3c','#2a3038']),v=(rnd()*N|0);W.push(walls(rect(x-w/2,x+w/2,z-d/2,z+d/2),y,h,w*N,h-y,v*w));
    // крыша на четыре ската с карнизом
    const e=.5,X0=x-w/2-e,X1=x+w/2+e,Z0=z-d/2-e,Z1=z+d/2+e,r=w*.22,A=[X0,h,Z0],Bq=[X1,h,Z0],C=[X1,h,Z1],D=[X0,h,Z1],R=[x-r,h+rh,z],S=[x+r,h+rh,z],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([D,C,S,D,S,R,Bq,A,R,Bq,R,S,A,D,R,C,Bq,S].flat(),3));g.computeVertexNormals();b.add(g,c,[0,0,0],[0,0,0],1,rnd());b.box(.7,2.0,.7,'#6d4a42',[x+r*.8,h+rh*.9,z-d*.15],[0,0,0],.7);
    if(rnd()<.6){const g2=new THREE.CylinderGeometry(.01,2.6,1.7,4,1);g2.rotateY(PI/4);b.add(g2,c,[x-w*.22,h+.7,z+d*.42],[0,0,0],1,rnd())}};
  // улицы района: Wallenberg, Turnbridge, Parkview
  const st=[[-742,-470,-94],[-1000,-465,-168],[-727,-460,-256],[-718,-457,-341],[-984,-834,-83]],busy=x=>x>-762&&x<-732;for(const [a,c,z] of st)add(plane(a,c,z-3.6,z+3.6,-.10,16),roadM);add(plane(-470,-462,-341,-94,-.09,16),roadM);add(plane(-754,-744,-340,-18,-.09,16),roadM);
  for(const z of [-47,-112,-149,-187,-238,-275,-322,-361])for(let x=-484+rr(-3,3);x>-1010;x-=rr(14,17)){if(busy(x)||z>-60&&x>-505)continue;house(x,z+rr(-1.2,1.2),rr(10,12.5),rr(9.5,12),rr(5.4,6.6));if(rnd()<.55)tree(x+rr(6,8),z+rr(-9,9),rr(.9,1.5))}
  // деревья между дорожкой и первым рядом домов, парк за таунхаусами
  for(let x=-458;x>-1000;x-=rr(9,16))if(!busy(x)&&(x>-484||x<-500))tree(x,x>-484?-rr(30,46):-rr(25,36),x>-484?rr(1,1.5):rr(.8,1.2));for(let i=0;i<34;i++)tree(rr(-460,-450),-60-i*8+rr(-2,2),rr(1,1.5));for(let i=0;i<46;i++)tree(rr(-560,-420),-rr(380,440),rr(1.6,2.5));
  // вдоль Parkside: ещё два ряда таунхаусов и деревья у бордюра
  for(const [x,z0,z1] of [[-437,-200,-160],[-435,-243,-206],[-435,-284,-249],[-435,-326,-291]]){box(x-8,x+8,z0,z1,10.8,tw,14,10.8);box(x-4,x+4,z0+1,z1+1.4,14.2,tw,11,14.2)}
  for(let z=-66;z>-300;z-=13)for(const x of [-428.2,-409.4])tree(x+rr(-.3,.3),z+rr(-2,2),rr(.75,1.0));
  // корпуса восточнее Parkside, Curran Place поперёк, башни у Square One
  add(plane(-412,-262,-168,-159,-.010,16),roadM);box(-388,-357,-278,-208,27,gp,27,24);box(-344,-331,-292,-176,24,wp,41,24);box(-318,-268,-292,-176,17,wp,41,24);box(-370,-338,-483,-450,96,dk);box(-338,-306,-560,-528,122,gp,27,24);box(-274,-240,-552,-520,138,dk);box(-452,-420,-600,-570,88,gp,27,24);
  for(let x=-404;x<-332;x+=9)tree(x,-rr(60,74),rr(1,1.5));for(let x=-404;x<-270;x+=11)tree(x,-rr(150,157),rr(.9,1.3));
  // за Confederation: корпуса вокруг Amica и деревья на пустыре
  box(-211,-166,-289,-230,23,gp,27,24);for(let x=-216;x<-150;x+=9)for(const z of [-129])tree(x+rr(-3,3),z+rr(-4,4),rr(1,1.6));
  add(mergeGeometries(W),FT);add(mergeGeometries(b.g),paint({rim:.1,env:1.7}));
  // ---- даль: зубчатые деревья, крыши и редкие огни
  {let e;const c=canvas(4096,256,(x,w,h)=>{reseed(91);e=canvas(w,h,m=>{m.fillStyle='#000';m.fillRect(0,0,w,h);const lay=(base,col,roof,n)=>{for(let i=0;i<n;i++){const a=rnd()*w,q=base+rr(-16,16);if(rnd()<.30){const W=rr(50,110),H=rr(26,44);x.fillStyle=roof;x.beginPath();x.moveTo(a,h);x.lineTo(a,h-q-H*.3);x.lineTo(a+W*.25,h-q-H);x.lineTo(a+W*.75,h-q-H);x.lineTo(a+W,h-q-H*.3);x.lineTo(a+W,h);x.fill();for(let k=0;k<3;k++)if(rnd()<.6){m.fillStyle=pick(WARM);m.globalAlpha=rr(.4,.9);m.fillRect(a+W*(.15+k*.28),h-q-H*.05,9,11);m.globalAlpha=1}}else{x.fillStyle=col;const R=rr(18,42);for(let k=0;k<7;k++){x.beginPath();x.arc(a+rr(-R,R),h-q-rr(0,R*.9),R*rr(.35,.7),0,7);x.fill();}x.fillRect(a-R,h-q,R*2,q)}}};
        lay(118,'#24424a','#2b3c4c',190);lay(74,'#1b343a','#223040',210);x.fillStyle='#17292d';x.fillRect(0,h-64,w,64)})});
    const t=tex(c,{wrapS:THREE.RepeatWrapping}),g=[];for(const [x,z,w,ry,u] of [[-960,-400,1000,0,3.2],[-1180,-215,420,PI/2,1.3],[-330,-650,900,0,2.6]]){const q=new THREE.PlaneGeometry(w,24),v=q.attributes.uv;for(let i=0;i<4;i++)v.setX(i,v.getX(i)*u+g.length*.37);q.rotateY(ry);q.translate(x,11,z);g.push(withAid(q.toNonIndexed(),.5))}
    add(mergeGeometries(g),paint({map:t,emissiveMap:tex(e,{wrapS:THREE.RepeatWrapping}),emi:.9,alphaTest:.5,rim:0,ink:.5,env:2.2,side:THREE.DoubleSide}))}
  return{near,far}}
