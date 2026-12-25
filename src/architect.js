// Архитект: гонщик-призрак в глухом шлеме. Афиши с ним висят по городу
import {PI,canvas,reseed,rnd,rr,pick} from './gfx.js';
const SF='"Sofia Sans Extra Condensed"',IK='#0b0c14',TL='#43e0cb',YL='#f2b21c',CR='#efe9dc';
// линия с нажимом
const ink=(x,P,w,c=IK)=>{x.strokeStyle=c;x.lineCap=x.lineJoin='round';for(let k=0;k<3;k++){x.lineWidth=w*[1,.7,.4][k];x.beginPath();P.forEach(([a,b],i)=>x.lineTo(a+(k?rr(-1,1)*w*.22:0),b+(k?rr(-1,1)*w*.22:0)));x.stroke()}};
const fill=(x,P,c)=>{x.fillStyle=c;x.beginPath();P.forEach(p=>x.lineTo(...p));x.closePath();x.fill()};
// поясной портрет, 0..1000 по обеим осям
export function racer(x){reseed(17);
  const sh=[[30,1000],[70,810],[190,700],[360,640],[640,640],[810,700],[930,810],[970,1000]];fill(x,sh,'#232b3d');fill(x,[[30,1000],[70,810],[190,700],[360,640],[420,640],[300,790],[260,1000]],'#0f1420');
  for(const s of [-1,1]){fill(x,[[500+s*150,650],[500+s*230,672],[500+s*250,1000],[500+s*165,1000]],CR);ink(x,[[500+s*150,650],[500+s*165,1000]],7);ink(x,[[500+s*230,672],[500+s*250,1000]],7);ink(x,[[500+s*330,730],[500+s*350,860],[500+s*345,1000]],6)}ink(x,sh,16);
  // циркуль на груди
  ink(x,[[500,790],[455,930]],11,TL);ink(x,[[500,790],[545,930]],11,TL);ink(x,[[470,880],[530,880]],7,TL);x.fillStyle=TL;x.beginPath();x.arc(500,782,15,0,7);x.fill();
  fill(x,[[345,600],[655,600],[690,690],[500,735],[310,690]],'#0f1420');ink(x,[[345,600],[310,690],[500,735],[690,690],[655,600]],10);
  // шлем
  const H=[[250,360],[256,250],[300,150],[390,75],[500,50],[610,75],[700,150],[744,250],[750,360],[735,470],[690,575],[610,640],[500,660],[390,640],[310,575],[265,470]],path=()=>{x.beginPath();x.moveTo(250,360);x.bezierCurveTo(240,130,360,48,500,48);x.bezierCurveTo(640,48,760,130,750,360);x.bezierCurveTo(748,520,690,610,610,642);x.quadraticCurveTo(500,668,390,642);x.bezierCurveTo(310,610,252,520,250,360);x.closePath()};
  x.save();path();x.fillStyle='#1b202d';x.fill();x.clip();fill(x,[[230,40],[420,40],[330,200],[318,420],[370,680],[230,680]],'#39445a');fill(x,[[230,120],[320,90],[272,300],[290,480],[340,680],[230,680]],'#10141d');
  x.strokeStyle='rgba(110,140,175,.20)';x.lineWidth=2.5;for(let i=0;i<14;i++){x.beginPath();x.moveTo(330+i*34,40);x.lineTo(300+i*38,280);x.stroke();x.beginPath();x.moveTo(250,60+i*17);x.quadraticCurveTo(500,30+i*17,750,60+i*17);x.stroke()}
  fill(x,[[462,40],[538,40],[548,290],[452,290]],IK);fill(x,[[486,40],[514,40],[518,290],[482,290]],'#e5262f');
  // визор
  fill(x,[[262,292],[500,268],[738,292],[728,420],[640,462],[500,474],[360,462],[272,420]],IK);fill(x,[[290,312],[500,290],[710,312],[702,404],[630,438],[500,448],[370,438],[298,404]],'#0c2a33');fill(x,[[520,291],[640,304],[560,444],[455,446]],'#1d6a70');fill(x,[[665,307],[700,311],[640,434],[608,440]],'#43b9b4');
  fill(x,[[330,372],[670,372],[660,384],[340,384]],TL);
  // подбородок: щели
  for(const s of [-1,1])for(let i=0;i<3;i++)fill(x,[[500+s*(52+i*44),520+i*-4],[500+s*(80+i*44),514-i*4],[500+s*(74+i*42),580-i*8],[500+s*(50+i*42),588-i*6]],'#7b879f');fill(x,[[470,505],[530,505],[522,610],[478,610]],'#59637a');
  x.restore();path();x.strokeStyle=IK;x.lineWidth=17;x.stroke();for(const s of [-1,1]){x.fillStyle='#59637a';x.beginPath();x.arc(500+s*236,350,26,0,7);x.fill();x.lineWidth=9;x.stroke()}
  for(let i=0;i<70;i++){const a=rr(0,2*PI),r=rr(.55,.98),px=500+Math.cos(a)*r*240,py=350+Math.sin(a)*r*290;if(py>270&&py<470)continue;ink(x,[[px,py],[px+rr(-26,26),py+rr(-8,8)]],rr(2,5))}
}
export const posterTex=()=>canvas(2048,1024,(x,w,h)=>{reseed(88);x.fillStyle=YL;x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.fillStyle=pick(['#e09a12','#ffc845']);x.globalAlpha=rr(.15,.5);x.fillRect(rnd()*w,rnd()*h,rr(60,420),rr(2,10))}x.globalAlpha=1;
  fill(x,[[1120,0],[w,0],[w,h],[900,h]],'#142b45');x.save();x.beginPath();x.moveTo(1120,0);x.lineTo(w,0);x.lineTo(w,h);x.lineTo(900,h);x.clip();x.strokeStyle='rgba(120,200,235,.38)';x.lineWidth=3;for(let i=0;i<48;i++){x.beginPath();x.moveTo(880+i*48,0);x.lineTo(880+i*48,h);x.moveTo(880,i*48);x.lineTo(w,i*48);x.stroke()}x.strokeStyle='rgba(160,225,245,.7)';x.lineWidth=6;x.beginPath();x.arc(1510,400,440,0,7);x.stroke();x.restore();ink(x,[[1120,0],[900,h]],24);
  x.save();x.translate(1000,14);x.scale(1.02,1.02);racer(x);x.restore();
  x.textAlign='left';x.fillStyle=IK;x.font=`900 230px ${SF}`;x.fillText('WHO IS THE',66,250,840);x.fillStyle='#c81f2c';x.font=`900 350px ${SF}`;x.fillText('ARCHITECT?',58,560,900);fill(x,[[66,650],[800,650],[770,800],[66,800]],IK);x.fillStyle=YL;x.font=`900 124px ${SF}`;x.fillText('BEAT HIS MILE',96,768,660);x.lineWidth=26;x.strokeStyle=IK;x.strokeRect(13,13,w-26,h-26)});
export const flyer=()=>canvas(512,768,(x,w,h)=>{x.fillStyle=YL;x.fillRect(0,0,w,h);x.save();x.translate(56,196);x.scale(.40,.40);racer(x);x.restore();x.textAlign='center';x.fillStyle=IK;x.font=`900 150px ${SF}`;x.fillText('WHO IS THE',w/2,140,440);x.fillRect(0,592,w,h);x.fillStyle=YL;x.fillText('ARCHITECT?',w/2,725,460);x.lineWidth=14;x.strokeStyle=IK;x.strokeRect(7,7,w-14,h-14)});
export const sticker=()=>canvas(512,300,(x,w,h)=>{x.fillStyle='#fff6df';x.fillRect(0,0,w,h);x.fillStyle=IK;x.fillRect(16,16,w-32,h-32);x.save();x.translate(20,26);x.scale(.25,.25);racer(x);x.restore();x.textAlign='center';x.fillStyle=YL;x.font=`900 112px ${SF}`;x.fillText('WHO IS',372,130,220);x.font=`900 96px ${SF}`;x.fillText('ARCHITECT?',372,226,230)});
