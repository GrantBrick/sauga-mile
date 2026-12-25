// Улица строится как удобно, а перед показом ужимается: одинаковые точки хранятся один раз, цвет и нормаль короче,
// длинные склейки режутся на куски вдоль дороги. Сама картинка не меняется
import * as THREE from 'three';
const OK=new Set(['position','normal','uv','color','aid','off']),CELL=160;
const free=a=>a.onUpload(function(){this.array=null});
// строит геометрию из списка треугольников старой
function pack(A,tris,n0,to){
  const m=tris.length*3,pos=A.position.array,nor=A.normal&&A.normal.array,uv=A.uv&&A.uv.array,col=A.color&&A.color.array,aid=A.aid&&A.aid.array,off=A.off&&A.off.array,src=n0;
  const pi=new Int32Array(pos.buffer,pos.byteOffset,pos.length),ui=uv&&new Int32Array(uv.buffer,uv.byteOffset,uv.length),ai=aid&&new Int32Array(aid.buffer,aid.byteOffset,aid.length),oi=off&&new Int32Array(off.buffer,off.byteOffset,off.length);
  let cap=1024;while(cap<m*2)cap*=2;const T=new Int32Array(cap).fill(-1),from=new Int32Array(m),ix=new Uint32Array(m);let n=0;
  const nq=(i,k)=>Math.round(nor[i*3+k]*127),cq=(i,k)=>Math.round(Math.min(1,Math.max(0,col[i*3+k]))*65535);
  for(let t=0,w=0;t<tris.length;t++)for(let k=0;k<3;k++){const v=tris[t]*3+k,i=src?src[v]:v;
    let h=Math.imul(pi[i*3],73856093)^Math.imul(pi[i*3+1],19349663)^Math.imul(pi[i*3+2],83492791);
    if(nor)h^=Math.imul(nq(i,0)*65599+nq(i,1)*257+nq(i,2),2654435);if(ui)h^=Math.imul(ui[i*2],40503)^Math.imul(ui[i*2+1],12289);if(ai)h=Math.imul(h^ai[i],16777619);
    h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>13;let s=h&(cap-1),j;
    for(;;){j=T[s];if(j<0){T[s]=n;from[n]=i;ix[w++]=n++;break}const q=from[j];
      if(pi[q*3]==pi[i*3]&&pi[q*3+1]==pi[i*3+1]&&pi[q*3+2]==pi[i*3+2]&&(!nor||nq(q,0)==nq(i,0)&&nq(q,1)==nq(i,1)&&nq(q,2)==nq(i,2))&&(!ui||ui[q*2]==ui[i*2]&&ui[q*2+1]==ui[i*2+1])&&(!ai||ai[q]==ai[i])&&(!oi||oi[q*2]==oi[i*2]&&oi[q*2+1]==oi[i*2+1])&&(!col||cq(q,0)==cq(i,0)&&cq(q,1)==cq(i,1)&&cq(q,2)==cq(i,2))){ix[w++]=j;break}
      s=s+1&(cap-1)}}
  const take=(a,z)=>{const o=new Float32Array(n*z);for(let i=0;i<n;i++)for(let k=0;k<z;k++)o[i*z+k]=a[from[i]*z+k];const b=new THREE.BufferAttribute(o,z);return b};
  const short=(T,f)=>{const o=new T(n*4);for(let i=0;i<n;i++)for(let k=0;k<3;k++)o[i*4+k]=f(from[i],k);const b=new THREE.InterleavedBuffer(o,4);free(b);return new THREE.InterleavedBufferAttribute(b,3,0,true)};
  for(const k of Object.keys(to.attributes))to.deleteAttribute(k);
  to.setAttribute('position',take(pos,3));if(nor)to.setAttribute('normal',short(Int8Array,nq));if(uv)to.setAttribute('uv',take(uv,2));if(col)to.setAttribute('color',short(Uint16Array,cq));if(aid)to.setAttribute('aid',take(aid,1));if(off)to.setAttribute('off',take(off,2));
  to.setIndex(new THREE.BufferAttribute(n<65536?new Uint16Array(ix):ix,1));
  to.boundingBox=to.boundingSphere=null;to.computeBoundingBox();to.computeBoundingSphere();
  for(const k of ['position','uv','aid','off'])if(to.attributes[k])free(to.attributes[k]);free(to.index);to.slim=1;return n}
export function tight(roots){
  const use=new Map(),todo=[];for(const r of roots)r.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,u=use.get(g);if(u)u.push(o);else{use.set(g,[o]);todo.push(o)}});
  for(const o of todo){const g=o.geometry,A=g.attributes;
    if(g.slim||g.userData.live||g.isInstancedBufferGeometry||g.groups.length||!A.position||A.position.count<500||g.morphAttributes.position||o.isSkinnedMesh||g.drawRange.count!==Infinity)continue;
    const all=Object.entries(A);if(all.some(([k,a])=>!OK.has(k)||a.isInterleavedBufferAttribute||!(a.array instanceof Float32Array)||a.usage!=THREE.StaticDrawUsage||a.itemSize!=(k=='uv'||k=='off'?2:k=='aid'?1:3)))continue;
    const I=g.index&&g.index.array,nt=(I?I.length:A.position.count)/3,p=A.position.array,aid=A.aid&&A.aid.array,M=o.material,plain=!Array.isArray(M)&&!M.transparent&&!M.polygonOffset&&!o.isInstancedMesh&&!A.off&&aid;
    const V=(t,k)=>I?I[t*3+k]:t*3+k;
    if(!plain){const ts=new Uint32Array(nt);for(let t=0;t<nt;t++)ts[t]=t;const sp=g.boundingSphere,bb=g.boundingBox;pack(A,ts,I,g);if(sp)g.boundingSphere=sp;if(bb)g.boundingBox=bb;continue}
    // деталь = подряд идущие треугольники с одним номером
    const mid=new Float32Array(nt);let lo=1e9,hi=-1e9;
    for(let a=0;a<nt;){const id=aid[V(a,0)];let b=a,x0=1e9,x1=-1e9;
      for(;b<nt&&aid[V(b,0)]==id;b++)for(let k=0;k<3;k++){const x=p[V(b,k)*3];if(x<x0)x0=x;if(x>x1)x1=x}
      const long=x1-x0>CELL;
      for(let t=a;t<b;t++){const x=long?(p[V(t,0)*3]+p[V(t,1)*3]+p[V(t,2)*3])/3:(x0+x1)/2;mid[t]=x;if(x<lo)lo=x;if(x>hi)hi=x}a=b}
    const cells=use.get(g).length==1&&nt>4000&&hi-lo>CELL*1.5?Math.ceil((hi-lo+.01)/CELL):1,cnt=new Uint32Array(cells),cell=t=>Math.max(0,Math.min(cells-1,Math.floor((mid[t]-lo)/CELL)));
    for(let t=0;t<nt;t++)cnt[cell(t)]++;
    // мелкие соседние куски держим вместе, чтобы не плодить вызовы
    const part=new Uint16Array(cells);let k=0,sum=0;for(let i=0;i<cells;i++){part[i]=k;sum+=cnt[i];if(sum>2500&&i<cells-1){k++;sum=0}}
    const at=new Uint32Array(k+2);for(let t=0;t<nt;t++)at[part[cell(t)]+1]++;for(let i=1;i<at.length;i++)at[i]+=at[i-1];const put=at.slice(),ord=new Uint32Array(nt);for(let t=0;t<nt;t++)ord[put[part[cell(t)]]++]=t;
    const old={...A};let first=true;
    for(let j=0;j<=k;j++){const ts=ord.subarray(at[j],at[j+1]);if(!ts.length)continue;const q=first?g:new THREE.BufferGeometry();pack(old,ts,I,q);
      const m=first?o:new THREE.Mesh(q,M);if(!first){m.renderOrder=o.renderOrder;m.frustumCulled=o.frustumCulled;m.layers.mask=o.layers.mask;m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;o.add(m)}
      first=false}}
}


// Готовые детали уходят в видеопамять общими пачками: каждый отдельный буфер на телефоне занимает не меньше 16 КБ, а деталей тысячи.
// Копия в обычной памяти сразу освобождается. Кадр при этом пустой: ноль треугольников
const box=new THREE.Scene(),eye=new THREE.Camera(),sent=new WeakSet(),PART=6e6;let spot=null;
function pour(R,L,M){
  // одинаковые по виду данные подряд в один буфер, у детали остаётся только место в нём
  const pool=new Map(),ix=new Map();
  for(const g of L){for(const [k,a] of Object.entries(g.attributes)){if(a.live)continue;const d=a.data||a,z=a.data?d.stride:a.itemSize,key=[d.array.constructor.name,z].join();let p=pool.get(key);if(!p)pool.set(key,p={T:d.array.constructor,z,n:0,to:[]});p.to.push([g,k,a,d.array,p.n]);p.n+=d.array.length}
    if(g.index){const a=g.index.array,key=a.constructor.name;let p=ix.get(key);if(!p)ix.set(key,p={T:a.constructor,n:0,to:[]});p.to.push([g,a,p.n]);p.n+=a.length}}
  const draw=new Map();
  // буфер теперь общий: удаление одной детали не должно забрать его у остальных
  for(const g of L)g.dispose=()=>{};
  for(const g of L)draw.set(g,[0,g.index?g.index.count:g.attributes.position.count]);
  for(const p of pool.values()){const all=new p.T(p.n),b=new THREE.InterleavedBuffer(all,p.z);free(b);for(const [g,k,a,src,at] of p.to){all.set(src,at);g.setAttribute(k,new THREE.InterleavedBufferAttribute(b,a.itemSize,at+(a.offset||0),a.normalized))}}
  for(const p of ix.values()){const all=new p.T(p.n),b=new THREE.BufferAttribute(all,1);free(b);for(const [g,src,at] of p.to){all.set(src,at);g.setIndex(b);draw.get(g)[0]=at}}
  for(const g of L){const m=new THREE.Mesh(g,M);m.frustumCulled=false;box.add(m);g.setDrawRange(0,0)}
  R.setRenderTarget(spot);R.render(box,eye);box.clear();for(const [g,[a,n]] of draw)g.setDrawRange(a,n)}
export function send(R,roots){
  spot??=new THREE.WebGLRenderTarget(1,1);const M=new THREE.MeshBasicMaterial(),was=R.getRenderTarget();let L=[],sum=0;
  for(const r of roots)r.traverse(o=>{const g=o.geometry;if(!o.isMesh||!g||sent.has(g)||g.userData.live||g.isInstancedBufferGeometry||g.groups.length||g.morphAttributes.position||o.isSkinnedMesh||!g.attributes.position||g.drawRange.count!==Infinity)return;
    const A=[...Object.values(g.attributes),...(g.index?[g.index]:[])];if(A.some(a=>(a.data||a).usage!=THREE.StaticDrawUsage||!(a.data||a).array||a.isInstancedBufferAttribute))return;sent.add(g);
    if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingBox)g.computeBoundingBox();
    L.push(g);for(const a of A)if(!a.live)sum+=(a.data||a).array.byteLength;if(sum>PART){pour(R,L,M);L=[];sum=0}});
  if(L.length)pour(R,L,M);R.setRenderTarget(was);M.dispose()}
