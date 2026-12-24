/* ---------- Athlete: a rigged human body dressed as a football player ----------
   The body, skeleton and motion clips are the CC0 "Universal Animation Library" mannequin by Quaternius (art/athlete.glb, see art/athlete-LICENSE.txt).
   ATH.load() fetches it once; ATH.make(look) builds one player: skinned body coloured by region (jersey, pants, socks, cleats, gloves, skin),
   a helmet with a facemask, stripe and decals, shoulder pads and numbers. The player faces +x, feet on y=0, hips at y=.99.
   ATH.clip(name) gives an AnimationClip for an AnimationMixer; ATH.drive(p,D,hp) poses the skeleton from another rig's joint rotations. */
const ATH=(()=>{
 let D=null,LP=null;const S=1.08;
 const src=()=>{const s=document.querySelector('script[src*="athlete.js"]'),m=s&&/\?v=(\d+)/.exec(s.src);return 'art/athlete.glb'+(m?'?v='+m[1]:'')};
 function load(){if(D)return Promise.resolve(D);if(LP)return LP;LP=fetch(src()).then(r=>{if(!r.ok)throw new Error('athlete '+r.status);return r.arrayBuffer()}).then(ab=>{D=parse(ab);return D});LP.catch(()=>{LP=null});return LP}
 const nm=s=>s.replace(/\./g,'_');
 const REG={jer:0,pan:1,sock:2,skin:3,cleat:4,glove:5,arm:6,belt:7};
 function parse(ab){const T=THREE,dv=new DataView(ab),jl=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,20,jl))),bo=20+jl+8;
  const CT={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
  const A=i=>{const a=j.accessors[i],bv=j.bufferViews[a.bufferView],C=CT[a.componentType],n=a.count*NC[a.type],o=bo+(bv.byteOffset||0);return new C(ab.slice(o,o+n*C.BYTES_PER_ELEMENT))};
  const sk=j.skins[0],J=sk.joints,jName=J.map(i=>j.nodes[i].name),rig=j.scenes[0].nodes[0];
  /* rest pose: every node's matrix in model space */
  const W=[],par=[];const walk=(ni,pm,p)=>{const n=j.nodes[ni],m=new T.Matrix4().compose(new T.Vector3().fromArray(n.translation||[0,0,0]),new T.Quaternion().fromArray(n.rotation||[0,0,0,1]),new T.Vector3().fromArray(n.scale||[1,1,1]));W[ni]=pm.clone().multiply(m);par[ni]=p;for(const c of n.children||[])walk(c,W[ni],ni)};walk(rig,new T.Matrix4(),-1);
  const wp=ni=>new T.Vector3().setFromMatrixPosition(W[ni]),wq=ni=>{const q=new T.Quaternion();W[ni].decompose(new T.Vector3(),q,new T.Vector3());return q};
  /* one geometry from both parts of the body */
  const pos=[],nor=[],ji=[],wt=[],idx=[];let base=0;
  for(const p of j.meshes[0].primitives){const P=A(p.attributes.POSITION),N=A(p.attributes.NORMAL),Jn=A(p.attributes.JOINTS_0),Wt=A(p.attributes.WEIGHTS_0),I=A(p.indices);
   for(let i=0;i<P.length;i++){pos.push(P[i]);nor.push(N[i])}for(let i=0;i<Jn.length;i++){ji.push(Jn[i]);wt.push(Wt[i])}for(let i=0;i<I.length;i++)idx.push(I[i]+base);base+=P.length/3}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ji,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(wt,4));g.setIndex(idx);g.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),1.7);
  /* which piece of kit each vertex is: by the bone that moves it most, and how far along that bone it sits */
  const nv=pos.length/3,BK=new Int16Array(nv),TA=new Float32Array(nv),reg=new Uint8Array(nv),head=J.map(wp),tail=J.map((ni,k)=>{const c=(j.nodes[ni].children||[]).find(c=>J.includes(c));return c!=null?wp(c):head[k].clone().add(new T.Vector3(0,.08,0).applyQuaternion(wq(ni)))});
  const box={};const v=new T.Vector3(),d=new T.Vector3();
  for(let i=0;i<nv;i++){let bk=0,bw=-1;for(let k=0;k<4;k++)if(wt[i*4+k]>bw){bw=wt[i*4+k];bk=ji[i*4+k]}const n=jName[bk];v.fromArray(pos,i*3);
   d.subVectors(tail[bk],head[bk]);const t=Math.max(0,Math.min(1,v.clone().sub(head[bk]).dot(d)/d.lengthSq()));let r;
   if(/head|neck/.test(n))r=REG.skin;else if(/spine|shoulder/.test(n))r=REG.jer;else if(/hips/.test(n))r=v.y>.985?REG.jer:v.y>.94?REG.belt:REG.pan;
   else if(/thigh/.test(n))r=REG.pan;else if(/shin/.test(n))r=t<.2?REG.pan:REG.sock;else if(/foot|toe/.test(n))r=REG.cleat;else if(/upper_arm/.test(n))r=t<.42?REG.jer:REG.arm;else if(/forearm/.test(n))r=REG.arm;else r=REG.glove;
   reg[i]=r;BK[i]=bk;TA[i]=t;const bb=box[n]||(box[n]={min:new T.Vector3(1e9,1e9,1e9),max:new T.Vector3(-1e9,-1e9,-1e9)});bb.min.min(v);bb.max.max(v)}
  /* ---------- the uniform's print: where each jersey and pants vertex sits on one 1024x1024 sheet ----------
     rows 0-400 the torso all the way round (front centre at x 256, back centre at x 768, the seam under the right arm),
     rows 400-600 the sleeves (left half, right half; the top of the arm in the middle), rows 600-1000 the pant legs (outer side in the middle),
     and a white strip at the bottom for everything coloured by vertex alone */
  const PI=Math.PI,UV=[],GRP=new Uint8Array(nv),isT=i=>reg[i]===REG.jer&&!/arm/.test(jName[BK[i]]),isS=i=>reg[i]===REG.jer&&/upper_arm/.test(jName[BK[i]]);
  let yT=-9,yB=9,zc=0,zn=0,pT=-9,pK=9;for(let i=0;i<nv;i++){const y=pos[i*3+1];if(isT(i)){yT=Math.max(yT,y);yB=Math.min(yB,y);zc+=pos[i*3+2];zn++}if(reg[i]===REG.pan){pT=Math.max(pT,y);pK=Math.min(pK,y)}}zc/=zn;
  const thL=head[jName.indexOf('DEF-thigh.L')],thR=head[jName.indexOf('DEF-thigh.R')];
  const tU=(x,z)=>(((Math.atan2(x,z-zc)+PI/2)/(2*PI))%1+1)%1,pyB=y=>16+Math.max(0,Math.min(1,(yT-y)/(yT-yB)))*384;
  const up=new T.Vector3(),sd=new T.Vector3(),dd=new T.Vector3(),rr=new T.Vector3();
  for(let i=0;i<nv;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],rg=reg[i];let u=.5,py=rg===REG.skin?8:rg===REG.arm||rg===REG.glove?604:1010;
   if(isT(i)){u=tU(x,z);py=pyB(y);GRP[i]=1}
   else if(isS(i)){const bk=BK[i];dd.subVectors(tail[bk],head[bk]).normalize();rr.set(x,y,z).sub(head[bk]);rr.addScaledVector(dd,-rr.dot(dd));up.set(0,1,0).addScaledVector(dd,-dd.y).normalize();sd.crossVectors(dd,up);
    const th=Math.atan2(rr.dot(sd),rr.dot(up));u=(/\.L/.test(jName[bk])?0:.5)+(1-(((th/(2*PI)+.5)%1+1)%1))*.5;py=402+Math.max(0,Math.min(1,TA[i]/.42))*194;GRP[i]=u<.5?2:3}
   else if(reg[i]===REG.pan||reg[i]===REG.belt){const L=Math.abs(x-thL.x)<Math.abs(x-thR.x),c=L?thL:thR,inner=c.x>0?-PI/2:PI/2,th=Math.atan2(x-c.x,z-c.z);u=(L?0:.5)+((((th-inner)/(2*PI))%1+1)%1)*.5;py=reg[i]===REG.belt?612:612+Math.max(0,Math.min(1,(pT-y)/(pT-pK)))*384;GRP[i]=u<.5?4:5}
   UV.push(u,1-py/1024)}
  /* torso triangles that straddle the seam get their own copies of the vertices on the far side, a full turn round */
  const dup=new Map(),cp=(a,k,n)=>{for(let q=0;q<n;q++)a.push(a[k*n+q])};
  /* each wrapped piece (torso, each sleeve, each pant leg) gets the same treatment within its own strip of the sheet */
  for(let f=0;f<idx.length;f+=3){const t3=[idx[f],idx[f+1],idx[f+2]],g=GRP[t3[0]];if(!g||GRP[t3[1]]!==g||GRP[t3[2]]!==g)continue;const P_=g===1?1:.5,b0=g===1||g===2||g===4?0:.5,us=t3.map(k=>UV[k*2]);if(Math.max(...us)-Math.min(...us)<P_/2)continue;
   for(let c=0;c<3;c++){const k=t3[c];if(UV[k*2]>=b0+P_/2)continue;let nk=dup.get(k);if(nk==null){nk=pos.length/3;cp(pos,k,3);cp(nor,k,3);cp(ji,k,4);cp(wt,k,4);UV.push(UV[k*2]+P_,UV[k*2+1]);dup.set(k,nk)}idx[f+c]=nk}}
  const reg2=new Uint8Array(pos.length/3);reg2.set(reg);for(const[k,nk]of dup)reg2[nk]=reg[k];const GRP2=new Uint8Array(pos.length/3);GRP2.set(GRP);for(const[k,nk]of dup)GRP2[nk]=GRP[k];
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ji,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(wt,4));
  g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(idx);
  const TOR={yT,yB,zc,tU,pyB};
  /* the clips: tracks keyed by bone name */
  const clips={};for(const a of j.animations){const tr=[];for(const c of a.channels){const s=a.samplers[c.sampler],n=nm(j.nodes[c.target.node].name),tt=A(s.input),vv=A(s.output);
    tr.push(c.target.path==='rotation'?new T.QuaternionKeyframeTrack(n+'.quaternion',tt,vv):new T.VectorKeyframeTrack(n+'.position',tt,vv))}clips[a.name]=new T.AnimationClip(a.name,-1,tr)}
  const ibm=A(sk.inverseBindMatrices),IB=J.map((_,k)=>new T.Matrix4().fromArray(ibm,k*16));
  const Dt={j,J,jName,rig,W,par,wp,wq,geo:g,reg:reg2,GRP:GRP2,TOR,box,clips,IB,head,mesh:j.nodes.findIndex(n=>n.mesh!=null),mat:new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0})};
  calib(Dt);gearGeo(Dt);return Dt}

 /* ---------- driving the skeleton from another rig ----------
    In the driving rig's zero pose the player stands straight, arms hanging, facing +x. CAL[b] turns a driving joint's rotation into this bone's rotation. */
 const ORDER=['DEF-hips','DEF-spine.001','DEF-spine.002','DEF-spine.003','DEF-neck','DEF-head','DEF-shoulder.L','DEF-upper_arm.L','DEF-forearm.L','DEF-hand.L','DEF-shoulder.R','DEF-upper_arm.R','DEF-forearm.R','DEF-hand.R','DEF-thigh.L','DEF-shin.L','DEF-foot.L','DEF-thigh.R','DEF-shin.R','DEF-foot.R'];
 function calib(Dt){const T=THREE,{j}=Dt,OQ=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/2),ix=n=>j.nodes.findIndex(x=>x.name===n);
  Dt.OQ=OQ;Dt.OM=new T.Matrix4().compose(new T.Vector3(),OQ,new T.Vector3(S,S,S));Dt.CAL={};Dt.PAR={};Dt.SQ={};
  const down={L:new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2),R:new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2)};
  for(const n of ORDER){const ni=ix(n),q=OQ.clone().multiply(Dt.wq(ni)),side=/arm|hand/.test(n)&&!/shoulder/.test(n)?n.slice(-1):null;Dt.CAL[n]=side?down[side].clone().multiply(q):q;Dt.PAR[n]=j.nodes[Dt.par[ni]].name;
   const pn=Dt.PAR[n];if(!ORDER.includes(pn))Dt.SQ[pn]=OQ.clone().multiply(Dt.wq(Dt.par[ni]))}
  const hi=ix('DEF-hips'),rootW=Dt.OM.clone().multiply(Dt.W[Dt.par[hi]]);Dt.ROOTINV=rootW.clone().invert();
  Dt.HOFF=Dt.wp(hi).applyMatrix4(new T.Matrix4().compose(new T.Vector3(),OQ,new T.Vector3(S,S,S))).sub(new T.Vector3(0,.99,0))}
 const tq=()=>new THREE.Quaternion();let TQ=null;
 /* D: bone name -> the driving joint's rotation in the player's own space; hp: the driving hips position in that space */
 /* ---------- captured running: the walk, jog and sprint loops from the motion capture, sampled on a shared stride phase
    (0 = left foot farthest forward) and laid over the procedural pose, bone by bone, with per-limb weights ---------- */
 /* ---------- captured motion: walk, jog and sprint loops sampled on a shared stride phase (0 = left foot farthest forward),
    plus the standing, talking and crouching idles, laid over the procedural pose bone by bone with per-limb weights ---------- */
 const MOC={names:['Walk_Loop','Jog_Fwd_Loop','Sprint_Loop'],V:[1.1,3.0,5.2],N:48,E:{},ready:false};
 const LEG=/thigh|shin|foot|toe/,ARM=/shoulder|upper_arm|forearm|hand/,SPN=/hips|spine/,HED=/neck|head/;
 function mocPrep(nm,p){if(MOC.E[nm]!==undefined)return MOC.E[nm];const T=THREE,N=MOC.N,c=D.clips[nm];if(!c)return MOC.E[nm]=null;
  const san=n=>T.PropertyBinding.sanitizeNodeName(n),bk={};for(const k in p.bones){bk[k]=k;bk[san(k)]=k;bk[k.replace(/\./g,'_')]=k}const tr=[];
  for(const t of c.tracks){const dot=t.name.lastIndexOf('.'),node=t.name.slice(0,dot),prop=t.name.slice(dot+1),b=bk[node];if(!b||prop!=='quaternion')continue;
   const it=t.createInterpolant(),arr=new Float32Array(N*4);for(let k=0;k<N;k++)arr.set(it.evaluate(c.duration*k/N).slice(0,4),k*4);
   const g=LEG.test(b)?0:ARM.test(b)?(/\.L|_L/.test(b)?1:2):SPN.test(b)?3:HED.test(b)?4:-1;if(g>=0)tr.push({b,arr,g})}
  /* phase zero where the left foot is farthest forward; and how high the planted foot sits */
  const mx=new T.AnimationMixer(p.root),ac=mx.clipAction(c);ac.play();let best=-9,off=0,fy=9;const L=new T.Vector3(),R=new T.Vector3(),y0=p.obj.getWorldPosition(new T.Vector3()).y;
  for(let k=0;k<N;k++){mx.setTime(c.duration*k/N);p.obj.updateMatrixWorld(true);p.bones['DEF-foot.L'].getWorldPosition(L);p.bones['DEF-foot.R'].getWorldPosition(R);if(L.x-R.x>best){best=L.x-R.x;off=k}fy=Math.min(fy,L.y-y0,R.y-y0)}
  mx.stopAllAction();mx.uncacheRoot(p.root);return MOC.E[nm]={tr,off:MOC.names.includes(nm)?off:0,dur:c.duration,fy}}
 function mocInit(p){MOC.C=MOC.names.map(n=>mocPrep(n,p));MOC.cyc=MOC.names.map((n,i)=>MOC.C[i]?MOC.V[i]*MOC.C[i].dur:2);for(const n of['Idle_Loop','Idle_Talking_Loop','Crouch_Idle_Loop'])mocPrep(n,p);MOC.ready=true}
 /* stride length for this speed, so the feet plant instead of sliding */
 function mocCycle(sp){const V=MOC.V,c=MOC.cyc;if(sp<=V[0])return c[0];if(sp<V[1]){const k=(sp-V[0])/(V[1]-V[0]);return c[0]+(c[1]-c[0])*k}if(sp<V[2]){const k=(sp-V[1])/(V[2]-V[1]);return c[1]+(c[2]-c[1])*k}return c[2]*Math.pow(sp/V[2],.45)}
 const MQa=new Array(4),MQb=new Array(4);
 function mo(p,m){if(!D)return;if(!MOC.ready)mocInit(p);const T=THREE,V=MOC.V,sp=m.sp;let A,B,k=0,ph;
  if(m.idle){A=B=MOC.E[m.idle];if(!A)return;ph=((m.it/A.dur)%1+1)%1}
  else{let i0,i1;if(sp<=V[0]){i0=i1=0}else if(sp<V[1]){i0=0;i1=1;k=(sp-V[0])/(V[1]-V[0])}else if(sp<V[2]){i0=1;i1=2;k=(sp-V[1])/(V[2]-V[1])}else{i0=i1=2}A=MOC.C[i0];B=MOC.C[i1];ph=((m.ph%1)+1)%1}
  if(!A||!B)return;const N=MOC.N,qa=new T.Quaternion(),qb=new T.Quaternion();
  const at=(C,arr,o)=>{const f=(ph*N+C.off)%N,a=Math.floor(f),b=(a+1)%N,t=f-a;for(let q=0;q<4;q++)o[q]=arr[a*4+q]+(arr[b*4+q]-arr[a*4+q])*t;return o};
  const W=[m.wL,m.wA[0],m.wA[1],m.wL*(m.idle?1:.9),m.wL*(m.idle?.6:.25)];
  for(let n=0;n<A.tr.length;n++){const ta=A.tr[n],w=W[ta.g];if(w<=.001)continue;const tb=B===A?ta:(B.tr.find(x=>x.b===ta.b)||ta),bn=p.bones[ta.b];if(!bn)continue;
   at(A,ta.arr,MQa);qa.fromArray(MQa).normalize();if(tb!==ta){at(B,tb.arr,MQb);qb.fromArray(MQb).normalize();qa.slerp(qb,k)}bn.quaternion.slerp(qa,w)}
  /* plant: drop or lift the hips so the lower foot sits on the turf the way it does in the capture (in a sprint's flight, both feet stay up) */
  if(m.wL>.001){const hb=p.bones['DEF-hips'];p.obj.updateMatrixWorld(true);const fl=new T.Vector3(),fr=new T.Vector3(),hw=new T.Vector3();p.bones['DEF-foot.L'].getWorldPosition(fl);p.bones['DEF-foot.R'].getWorldPosition(fr);
   const g0=p.obj.parent?p.obj.parent.getWorldPosition(new T.Vector3()).y:0,fy=A.fy+(B.fy-A.fy)*k,air=!m.idle&&sp>3.5?.035*Math.max(0,Math.sin(ph*4*Math.PI-1.2)):0,dy=(fy+air)-(Math.min(fl.y,fr.y)-g0);
   hb.getWorldPosition(hw);hw.y+=dy*m.wL;hb.position.copy(hb.parent.worldToLocal(hw))}}
 function drive(p,Dq,hp){if(!TQ)TQ=tq();const Q=p.Q;
  for(const n of ORDER){const q=Q[n]||(Q[n]=tq());q.copy(Dq[n]).multiply(D.CAL[n]);const pq=Q[D.PAR[n]]&&ORDER.includes(D.PAR[n])?Q[D.PAR[n]]:D.SQ[D.PAR[n]];p.bones[n].quaternion.copy(TQ.copy(pq).invert().multiply(q))}
  const hv=p.bones['DEF-hips'].position;hv.copy(D.HOFF).applyQuaternion(Dq['DEF-hips']).add(hp).applyMatrix4(D.ROOTINV)}

 /* ---------- kit ---------- */

 /* ---------- helmet: a modern shell with a raised crown ridge, side plates, a flex panel, vents,
    jaw flaps that wrap the cheeks, front and back bumpers, a liner, clips, a full cage and a chin strap.
    Built from one surface function so every piece sits on the shell. Helmet space: facing +z, y up. */
 function helmGeo(G,R,cy,cz){const T=THREE,PI=Math.PI,SZ=1.12,SY=1.04;
  const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  /* where the shell stops: the face opening at the front, jaw flaps down the cheeks, the neck line behind */
  const edge=u=>{const a=Math.abs(((u+PI)%(2*PI)+2*PI)%(2*PI)-PI);return PI*(.47+.45*sm(.56,.82,a)-.15*sm(1.7,2.5,a))};
  const disp=(u,ph)=>{const a=Math.abs(((u+PI)%(2*PI)+2*PI)%(2*PI)-PI),x=Math.abs(Math.sin(ph)*Math.sin(u));let d=0;
   d+=.03*(1-sm(.07,.19,x))*(1-sm(.44*PI,.6*PI,ph));                                   /* crown ridge, front to back */
   d+=.018*sm(.5,.62,x)*sm(.27*PI,.33*PI,ph)*(1-sm(.5*PI,.57*PI,ph))*sm(.55,.8,a)*(1-sm(2.05,2.4,a)); /* raised side plates */
   d+=.012*sm(2.3,2.6,a)*sm(.5*PI,.6*PI,ph);                                             /* flared back over the neck */
   d+=.05*(1-sm(.25,.75,a))*sm(.22*PI,.4*PI,ph)*(1-sm(.47*PI,.5*PI,ph));                 /* the brow juts out over the face */
   return d};
  const base=(u,ph)=>{const t=ph<=PI/2?0:(ph-PI/2)/(PI/2),au=Math.abs(((u+PI)%(2*PI)+2*PI)%(2*PI)-PI),sgu=Math.sin(u)<0?-1:1;if(t>0&&au<2.4){const w=1-sm(1.5,2.4,au);u=sgu*au*(1-.62*Math.pow(t,1.1)*w)}const hr0=ph<=PI/2?Math.sin(ph):1-.27*Math.pow(t,1.3),hr=hr0*(1-.1*t*Math.max(0,Math.cos(u))),yy=ph<=PI/2?Math.cos(ph):-1.08*Math.sin(t*PI/2),k=R*(1+disp(u,ph));
   return new T.Vector3(k*hr*Math.sin(u),k*SY*yy,k*SZ*hr*Math.cos(u))};
  const Pn=(u,ph,off)=>{ph=Math.max(ph,.004);const e=1e-3,p=base(u,ph),du=base(u+e,ph).sub(base(u-e,ph)),dp=base(u,ph+e).sub(base(u,ph-e)),n=du.cross(dp).normalize();if(n.dot(p)<0)n.negate();
   return{p:p.addScaledVector(n,off||0),n}};
  const C=new T.Vector3(0,cy,cz);
  const grid=(nu,nv,f,uvf,inward,pf,uvp)=>{const pos=[],nor=[],uv=[],ix=[];if(pf){uvf=uvp;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=pf(i/nu,j/nv),e=1e-3,n=pf(Math.min(1,i/nu+e),j/nv).sub(pf(Math.max(0,i/nu-e),j/nv)).cross(pf(i/nu,Math.min(1,j/nv+e)).sub(pf(i/nu,Math.max(0,j/nv-e)))).normalize();if(n.z<0)n.negate();pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);uv.push(...uvp(i/nu,j/nv))}}
   else for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const[u,ph,off]=f(i/nu,j/nv),q=Pn(u,ph,off);pos.push(q.p.x,q.p.y+cy,q.p.z+cz);nor.push(q.n.x,q.n.y,q.n.z);if(uvf)uv.push(...uvf(i/nu,j/nv))}
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,c,b,b,c,d)}
   /* wind every face so its front is the side the normal points to (inward for the liner) */
   let vote=0;const V=k=>new T.Vector3(pos[k*3],pos[k*3+1],pos[k*3+2]);for(let k=0;k<ix.length;k+=3){const A=V(ix[k]),fn=V(ix[k+1]).sub(A).cross(V(ix[k+2]).sub(A));vote+=fn.dot(new T.Vector3(nor[ix[k]*3],nor[ix[k]*3+1],nor[ix[k]*3+2]))}
   if(inward)for(let k=0;k<nor.length;k++)nor[k]=-nor[k];if((vote<0)!==!!inward)for(let k=0;k<ix.length;k+=3){const t=ix[k+1];ix[k+1]=ix[k+2];ix[k+2]=t}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));if(uvf)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g};
  const patch=(u0,u1,p0,p1,off,nu=8,nv=3)=>grid(nu,nv,(a,b)=>[u0+(u1-u0)*a,(p0+(p1-p0)*b)*PI,off]);
  const both=(u0,u1,p0,p1,off,nu,nv)=>[patch(u0,u1,p0,p1,off,nu,nv),patch(-u1,-u0,p0,p1,off,nu,nv)];
  const LIN=-.075*R;
  /* shell, liner and the rubber rim between them */
  G.shell=grid(120,30,(a,b)=>{const u=-PI+2*PI*a;return[u,b*edge(u),0]},(a,b)=>[a,1-b]);
  G.liner=grid(96,22,(a,b)=>{const u=-PI+2*PI*a;return[u,b*edge(u),LIN]},null,true);
  const rim=grid(120,1,(a,b)=>{const u=-PI+2*PI*a;return[u,edge(u),b?LIN:.004*R]});
  /* vents, the flex panel seam and the ear holes */
  const tr=[rim,...both(.66,.96,.305,.33,.006*R,8,1),
   ...both(PI-.44,PI-.33,.14,.34,.006*R,2,8),...both(1.95,2.25,.4,.425,.006*R,6,1)];
  /* clips where the cage and the strap fasten */
  const clip=(u,ph,w,h)=>{const q=Pn(u,ph,.004*R),b=new T.BoxGeometry(w*R,h*R,.06*R,1,1,1),o=new T.Object3D();o.position.copy(q.p).add(C);o.lookAt(o.position.clone().add(q.n));
   const up=new T.Vector3(0,1,0).projectOnPlane(q.n).normalize();o.up.copy(up);o.lookAt(o.position.clone().add(q.n));o.updateMatrix();b.applyMatrix4(o.matrix);return b};
  for(const sg of[-1,1]){tr.push(clip(sg*.9,.55*PI,.13,.19),clip(sg*.9,.82*PI,.12,.16))}
  G.trim=mergeT(tr);
  /* bumpers: across the brow and low on the back, each with a lip down to the shell */
  const bump=(u0,u1,p0,p1,t,nu)=>grid(nu,4,(a,b)=>[u0+(u1-u0)*a,(b<.75?p0+(p1-p0)*b/.75:p1)*PI,b<.75?t*R:t*R*(1-(b-.75)/.25)]);
  G.bump=mergeT([bump(-.6,.6,.4,.47,.03,24),bump(PI-.6,PI+.6,.655,.74,.024,24)]);
  /* centre stripe: a band of fixed width over the crown ridge */
  const toSurf=(v)=>{const u=Math.atan2(v.x,v.z),ph=Math.acos(Math.max(-1,Math.min(1,(v.y/SY)/Math.hypot(v.x,v.y/SY,v.z/SZ))));return[u,ph]};
  const W=.17*R,S0=-.405*PI,S1=.66*PI;
  const ribbon=(x0,hw)=>grid(Math.max(2,Math.round(hw/R*40)),70,(a,b)=>{const s_=S0+(S1-S0)*b,u=s_<0?0:PI,ph=Math.abs(s_),p=base(u,Math.max(ph,.004));p.x+=x0*R+(2*a-1)*hw*R;const[uu,pp]=toSurf(p);return[uu,pp,.008*R]});
  /* stripe patterns: one wide, two thin, wide with pinstripes, one narrow, three even */
  G.stripes=[null,ribbon(0,.15),mergeT([ribbon(-.12,.04),ribbon(.12,.04)]),mergeT([ribbon(0,.09),ribbon(-.2,.028),ribbon(.2,.028)]),ribbon(0,.05),mergeT([ribbon(-.16,.045),ribbon(0,.045),ribbon(.16,.045)])];G.stripe=G.stripes[1];
  /* team decals on the side plates */
  const decal=(uc,pc,h,off,n=10)=>{const c=base(uc,pc),tu=base(uc+1e-3,pc).sub(base(uc-1e-3,pc)).normalize(),tv=base(uc,pc+1e-3).sub(base(uc,pc-1e-3)).normalize();
   return grid(n,n,(a,b)=>{const p=c.clone().addScaledVector(tu,(a*2-1)*h).addScaledVector(tv,(b*2-1)*h),[uu,pp]=toSurf(p);return[uu,pp,off]},(a,b)=>[a,1-b])};
  for(const sg of[-1,1])G['logo'+sg]=decal(sg*(PI/2+.3),.42*PI,.54*R,.028*R,14);
  /* award stickers: a grid of spots over the back of the crown, filled in pairs */
  const spots=[];for(const[du,dp]of[[0,0],[.22,.02],[.11,.09],[.33,.1],[0,.17],[.22,.18],[.44,.02],[.11,.25],[.33,.26],[.55,.12]])for(const sg of[-1,1])spots.push([sg*(2.05+du),(.2+dp)*PI]);
  const SG=[];G.stk=k=>SG[k]||(SG[k]=k?mergeT(spots.slice(0,k).map(([u,p])=>decal(u,p,.075*R,.012*R,2))):null);
  G.back=decal(PI-.55,.56*PI,.2*R,.012*R,4);
  /* the cage: every bar lies on one curved surface in front of the face, welded where they cross,
     and the bars sweep back to a side bar that runs down the front edge of each cheek guard */
  const v=(x,y,z)=>new T.Vector3(x*R,y*R,z*R);
  const yT=Pn(0,.47*PI,0).p.y/R-.035,yB=-1.04;
  const M=(th,h)=>{const c2=Math.cos(th)**2,y=yT+(yB-yT)*h+.06*Math.pow(1-h,4)*c2-.09*sm(.55,1,h)*c2,zF=1.25+.3*sm(0,.45,h)-.16*sm(.68,1,h),a=1.02-.28*sm(.3,1,h),b=.95;return v(a*Math.sin(th),y,zF-b*(1-Math.cos(th)))};
  /* the side bar: just off the shell along the cheek guard, found at each bar height */
  const side=(sg,h)=>{const SU=.88+.42*sm(.25,1,h),y=(yT+(yB-yT)*h)*R;let lo=.46*PI,hi=.9*PI;for(let k=0;k<26;k++){const m=(lo+hi)/2;if(Pn(SU,m,0).p.y>y)lo=m;else hi=m}return Pn(sg*SU,(lo+hi)/2,.055*R).p};
  const H=[0,.4,.66,.9],TH=[.12,.56],bars=[],RB=.04*R;
  const tube=(pts,n)=>bars.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts,false,'centripetal'),n,RB,8,false));
  for(const h of H){const pts=[side(-1,h)];for(const th of[-1.02,-.72,-.4,-.15,0,.15,.4,.72,1.02])pts.push(M(th,h));pts.push(side(1,h));tube(pts,64)}
  for(const sg of[-1,1]){const sp=[];for(let k=0;k<=8;k++)sp.push(side(sg,-.06+k*(1.02/8)));tube(sp,40);
   const vp=k=>{const pts=[];for(let i=0;i<=k.n;i++)pts.push(M(sg*k.th,k.h0+(k.h1-k.h0)*i/k.n));return pts};
   tube(vp({th:TH[0],h0:.4,h1:.9,n:6}),24);tube(vp({th:TH[1],h0:.4,h1:.9,n:6}),24)}
  /* welds where bars cross */
  const ball=new T.SphereGeometry(RB*1.18,10,8);const wl=[];
  for(const sg of[-1,1]){for(const h of H){wl.push(side(sg,h));if(h>=.4)wl.push(M(sg*TH[0],h));if(h>=.4)wl.push(M(sg*TH[1],h))}}
  for(const p of wl)bars.push(ball.clone().translate(p.x,p.y,p.z));
  G.mask=mergeT(bars.map(b=>b.translate(0,cy,cz)));
  G.visor=grid(28,8,null,null,false,(a,b)=>{const p=M(-1.08+2.16*a,-.03+.44*b);p.z-=.07*R;p.y+=.0;return p},(a,b)=>[a,1-b]);G.visor.translate(0,cy,cz);
  const at=(u,ph)=>Pn(u,ph,.03*R).p;
  /* chin cup and four-point strap */
  const cup=new T.SphereGeometry(.2*R,18,10,0,PI*2,0,PI*.5);cup.rotateX(PI/2);cup.scale(1,.8,.7);cup.translate(0,cy-.97*R,cz+.8*R);
  const st=[cup];for(const sg of[-1,1]){const a0=v(sg*.22,-.96,.78);for(const[u,ph]of[[.9,.8],[.97,.62]])st.push(new T.TubeGeometry(new T.CatmullRomCurve3([a0.clone(),v(sg*.62,-.86+(ph>.7?0:.25),.62),Pn(sg*u,ph*PI,.02*R).p]),10,.03*R,4,false).translate(0,cy,cz).scale(1,1,1))}
  for(let k=1;k<st.length;k++)st[k].translate(0,0,0);
  G.strap=mergeT(st.map((g,k)=>k?g:g));
  /* referees: a plain cap instead */
  /* a ball cap that fits: the crown covers the top of the head down to the forehead, the brim shades the eyes */
  const cap=new T.SphereGeometry(1,32,14,0,PI*2,0,PI*.5);cap.scale(.75*R,.81*R,.97*R);cap.translate(0,.2*R,.02*R);const band=new T.CylinderGeometry(.75*R,.755*R,.08*R,32,1,true);band.scale(1,1,.97/.75);band.translate(0,.16*R,.02*R);
  const brim=new T.CylinderGeometry(.66*R,.66*R,.04*R,28,1,false,-PI/2,PI);brim.scale(1,1,1.08);brim.rotateX(.13);brim.translate(0,.19*R,.88*R);const btn=new T.SphereGeometry(.06*R,10,6);btn.scale(1,.5,1);btn.translate(0,.96*R,.02*R);
  G.cap=mergeT([cap,band,brim,btn].map(g=>g.translate(0,cy,cz)));
  /* sunglasses for the coaches: two lenses, a bridge, the arms back to the ears */
  const sh=[];for(const sg of[-1,1]){const l=new T.SphereGeometry(.2*R,16,8);l.scale(1.12,.66,.3);l.translate(sg*.25*R,cy-.12*R,cz+1.05*R);sh.push(l);const arm=new T.BoxGeometry(.03*R,.04*R,.75*R);arm.translate(sg*.69*R,cy-.09*R,cz+.5*R);sh.push(arm)}
  const br=new T.BoxGeometry(.12*R,.03*R,.03*R);br.translate(0,cy-.09*R,cz+1.09*R);sh.push(br);const tp=new T.BoxGeometry(.98*R,.035*R,.04*R);tp.translate(0,cy-.05*R,cz+1.06*R);sh.push(tp);G.shades=mergeT(sh)}

 /* ---------- a real face for the people who wear caps (coaches, coordinators, crew, officials)
    The body's own head is a smooth mannequin. Over it goes a sculpted head that fully encloses it:
    superelliptic slices fitted to the body's head, with brow, sockets, cheekbones, lips and chin pushed
    into the front, then a nose, ears, eyeballs and lids. A painted map gives skin tone variation, hair,
    brows, stubble and lips. ---------- */
 const FT={dy:[-.006,.009,.029,.059,.089,.119,.149,.179,.209,.239,.264,.284,.292],
  a:[.028,.054,.07,.078,.084,.089,.092,.093,.091,.083,.064,.036,.0],
  f:[.042,.094,.114,.121,.124,.126,.127,.125,.118,.104,.079,.046,.0],
  k:[.030,.045,.072,.096,.109,.117,.121,.122,.119,.109,.086,.050,.0],N:2.5};
 function ftab(key,dy){const D=FT.dy,A=FT[key];if(dy<=D[0])return A[0];for(let i=1;i<D.length;i++)if(dy<=D[i]){const u=(dy-D[i-1])/(D[i]-D[i-1]),s=u*u*(3-2*u);return A[i-1]+(A[i]-A[i-1])*(u*.5+s*.5)}return A[A.length-1]}
 const G2=(x,y)=>Math.exp(-(x*x+y*y));
 /* how far the front of the face is pushed out at (x, dy): dy is height above the chin */
 function fdisp(x,dy){const ax=Math.abs(x);let d=0;
  d+=.0065*Math.exp(-(((dy-.168)/.009)**2))*Math.max(0,Math.min(1,(.06-ax)/.012));                 /* brow ridge */
  d-=.0065*G2((ax-.033)/.016,(dy-.142)/.011);                                                       /* eye sockets */
  d+=.005*G2((ax-.051)/.019,(dy-.117)/.016);                                                       /* cheekbones */
  d+=.0035*G2(x/.021,(dy-.071)/.007)+.0042*G2(x/.019,(dy-.058)/.006)-.0022*G2(x/.021,(dy-.0645)/.0024); /* lips and the line between */
  d+=.0015*G2(x/.006,(dy-.08)/.008);                                                               /* philtrum */
  {const u=Math.max(0,Math.min(1,(.138-dy)/.04)),top=dy<.138&&dy>.086,h=top?(.0035+.0165*u*u)*(dy<.095?Math.max(0,1-(.095-dy)/.009):1):0,w=.0058+.0055*u;d+=h*Math.exp(-((x/w)**2))}  /* nose */
  d+=.0065*G2((ax-.0105)/.0058,(dy-.0935)/.0055);                                                  /* nostril wings */
  d+=.006*G2(x/.026,(dy-.026)/.013);                                                               /* chin */
  d-=.003*G2(x/.03,(dy-.045)/.006);                                                                /* the fold under the lip */
  return d}
 function faceGeo(Dt){const T=THREE,b=Dt.box['DEF-head'],Y0=b.min.y,s=(b.max.y-b.min.y)/.278,NU=168,NV=110,N=FT.N,pos=[],uv=[],idx=[];
  for(let j=0;j<=NV;j++){const t=j/NV,dy=-.006+t*.298,y=Y0+dy*s,a=ftab('a',dy)*s,f=ftab('f',dy)*s,k=ftab('k',dy)*s;
   for(let i=0;i<=NU;i++){const u=i/NU,th=(u-.5)*Math.PI*2,sn=Math.sin(th),cs=Math.cos(th),ex=2/N;let x=a*Math.sign(sn)*Math.pow(Math.abs(sn),ex),z=cs>0?f*Math.pow(cs,ex):-k*Math.pow(-cs,ex);
    if(cs>0){const w=Math.pow(cs,1.5);z+=fdisp(x/s,dy)*s*w}
    pos.push(x,y,z);uv.push(u,t)}}
  for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a0=j*(NU+1)+i,a1=a0+1,b0=a0+NU+1,b1=b0+1;idx.push(a0,a1,b1,a0,b1,b0)}
  const head=new T.BufferGeometry();head.setAttribute('position',new T.Float32BufferAttribute(pos,3));head.setAttribute('uv',new T.Float32BufferAttribute(uv,2));head.setIndex(idx);head.computeVertexNormals();
  const Yd=dy=>Y0+dy*s,fz=(x,dy)=>(ftab('f',dy)+fdisp(x,dy))*s;
  const parts=[];const el=(rx,ry,rz,x,y,z,rot)=>{const e=new T.SphereGeometry(1,16,12);e.scale(rx*s,ry*s,rz*s);if(rot)e.rotateX(rot);e.translate(x,y,z);parts.push(e.deleteAttribute('uv')&&e||e);return e};
  /* nose: bridge, tip, the wings either side */
  
  /* ears */
  for(const sg of[-1,1]){const ex=ftab('a',.125)*s;const e1=new T.SphereGeometry(1,16,12);e1.scale(.0075*s,.027*s,.016*s);e1.rotateY(sg*.4);e1.rotateX(-.12);e1.translate(sg*(ex+.004*s),Yd(.125),-.012*s);parts.push(e1);
   const lob=new T.SphereGeometry(1,10,8);lob.scale(.0055*s,.0075*s,.0065*s);lob.translate(sg*(ex+.002*s),Yd(.102),-.007*s);parts.push(lob)}
  /* upper lids over the eyeballs */
  const ER=.0108*s,ey=Yd(.141),ez=fz(.033,.142)-.0068*s;
  for(const sg of[-1,1]){const lid=new T.SphereGeometry(ER*1.07,24,10,0,Math.PI*2,0,1.18);lid.rotateX(.36);lid.translate(sg*.033*s,ey+.0004,ez);parts.push(lid);const low=new T.SphereGeometry(ER*1.05,24,6,0,Math.PI*2,2.3,.84);low.rotateX(-.1);low.translate(sg*.033*s,ey,ez);parts.push(low);
   }
  for(const p of parts)if(p.attributes.uv)p.deleteAttribute('uv');
  const merge=gs=>{let n=0;for(const q of gs)n+=q.attributes.position.count;const P=new Float32Array(n*3),Nn=new Float32Array(n*3),I=[];let o=0;for(const q of gs){const qi=q.index?q.index.array:[...Array(q.attributes.position.count).keys()];P.set(q.attributes.position.array,o*3);Nn.set(q.attributes.normal.array,o*3);for(const v of qi)I.push(v+o);o+=q.attributes.position.count}const m=new T.BufferGeometry();m.setAttribute('position',new T.BufferAttribute(P,3));m.setAttribute('normal',new T.BufferAttribute(Nn,3));m.setIndex(I);return m};
  const eyes=[];for(const sg of[-1,1]){const e=new T.SphereGeometry(ER,20,14);e.translate(sg*.033*s,ey,ez);eyes.push(e)}
  const eg=new T.BufferGeometry();{let n=0;for(const q of eyes)n+=q.attributes.position.count;const P=new Float32Array(n*3),Nn=new Float32Array(n*3),U=new Float32Array(n*2),I=[];let o=0;for(const q of eyes){P.set(q.attributes.position.array,o*3);Nn.set(q.attributes.normal.array,o*3);U.set(q.attributes.uv.array,o*2);for(const v of q.index.array)I.push(v+o);o+=q.attributes.position.count}eg.setAttribute('position',new T.BufferAttribute(P,3));eg.setAttribute('normal',new T.BufferAttribute(Nn,3));eg.setAttribute('uv',new T.BufferAttribute(U,2));eg.setIndex(I)}
  FACEPT={mouth:[0,Yd(.0642),fz(0,.0642)-.0035*s],eyes:[-.033*s,.033*s].map(x=>[x,ey,ez]),ER,s,brim:[0,Yd(.19),fz(0,.19)+.05*s],chin:[0,Yd(.01),fz(0,.01)]};
  return{fhead:head,fskin:merge(parts),feyes:eg,Y0,s}}
 let FACEPT=null;
 const FTX=new Map();
 const HAIRS=['#1b1410','#2a1d15','#3b2a1e','#5a4330','#8a6a48','#6e6a66','#a8a29b','#c9b48a'],IRIS=['#4a2f1c','#5b3a20','#3a2716','#43617a','#5e7347','#6a5a3a'];
 function faceTex(skinLin,seed){const key=skinLin.getHexString()+'|'+seed;if(FTX.has(key))return FTX.get(key);const T=THREE;
  const rnd=(k=>()=>(k=(k*16807)%2147483647)/2147483647)(1+(seed*7919)%2147483646);
  const hair=new T.Color(HAIRS[Math.floor(rnd()*HAIRS.length)]).convertSRGBToLinear(),beard=rnd()<.45,stub=beard?.32+rnd()*.25:.07+rnd()*.08,bw=.85+rnd()*.3;
  const W=512,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),d=im.data;
  const sk=skinLin.clone(),lip=sk.clone().lerp(new T.Color(.36,.1,.09),.42).multiplyScalar(.8),blush=sk.clone().lerp(new T.Color(.55,.16,.13),.22),shadow=sk.clone().multiplyScalar(.62);
  const N=FT.N,hash=(i,j)=>{let h=(i*374761393+j*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295},vn=(u,v,f)=>{const X=u*f,Y=v*f,i=Math.floor(X),j=Math.floor(Y),a=X-i,b2=Y-j,s1=a*a*(3-2*a),s2=b2*b2*(3-2*b2);return(hash(i,j)*(1-s1)+hash(i+1,j)*s1)*(1-s2)+(hash(i,j+1)*(1-s1)+hash(i+1,j+1)*s1)*s2},noise=(u,v)=>vn(u,v,64)*.6+vn(u,v,160)*.4,hn=(u,v)=>hash(Math.floor(u*1024),Math.floor(v*1024))*.5+vn(u,v,220)*.5;
  const toS=v=>Math.round(255*Math.min(1,Math.max(0,v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055)));
  const sm=(e0,e1,v)=>{const t=Math.max(0,Math.min(1,(v-e0)/(e1-e0)));return t*t*(3-2*t)};
  for(let py=0;py<H;py++){const t=1-(py+.5)/H,dy=-.006+t*.298,a=ftab('a',dy)||1e-4;
   for(let px=0;px<W;px++){const u=(px+.5)/W,th=(u-.5)*Math.PI*2,sn=Math.sin(th),cs=Math.cos(th),X=a*Math.sign(sn)*Math.pow(Math.abs(sn),2/N),ax=Math.abs(X),at=Math.abs(th);
    let r=sk.r,g=sk.g,b=sk.b;const mix=(C,k)=>{r+=(C.r-r)*k;g+=(C.g-g)*k;b+=(C.b-b)*k};
    const n0=noise(u,t);r*=.97+n0*.05;g*=.97+n0*.045;b*=.97+n0*.04;
    if(cs>0){
     mix(blush,.55*G2((ax-.05)/.022,(dy-.112)/.02));                                      /* cheeks */
     mix(blush,.25*G2(X/.012,(dy-.1)/.012));                                              /* nose tip */
     mix(shadow,.35*G2((ax-.033)/.024,(dy-.139)/.014)+.25*G2((ax-.03)/.02,(dy-.128)/.006)); /* around and under the eyes */
     mix(shadow,.3*G2(X/.022,(dy-.089)/.004));                                            /* under the nose */
     /* lips */
     const ul=Math.max(0,1-ax/.0215),ue=.0728+.0011*Math.cos(Math.min(1,ax/.008)*Math.PI),lipU=sm(.0645,.0662,dy)*(1-sm(ue-.0016,ue,dy))*sm(0,.25,ul),lipL=sm(.0535,.0565,dy)*(1-sm(.0632,.0645,dy))*sm(0,.3,Math.max(0,1-ax/.0195));
     mix(lip,Math.max(lipU,lipL));mix(shadow,.25*G2(X/.018,(dy-.051)/.003));mix(new T.Color(1,1,1),.08*G2(X/.01,(dy-.059)/.002));
     mix(shadow,.85*G2(X/.021,(dy-.0641)/.0013)*sm(0,.15,1-ax/.024));mix(shadow,.3*G2((ax-.023)/.003,(dy-.064)/.003));                       /* the mouth line */
     /* stubble or a beard over the jaw, chin and lip */
     const jaw=(1-sm(.07+.03*sm(.3,1.1,at),.085+.035*sm(.3,1.1,at),dy))*sm(-.006,.01,dy)*(1-sm(1.3,1.5,at)),must=G2(X/.024,(dy-.0775)/.0045)*(1-G2(X/.01,(dy-.083)/.004)),onlip=Math.max(lipU,lipL);
     const sb=Math.max(jaw,must)*(1-onlip)*(1-.7*G2(X/.012,(dy-.045)/.004));
     if(sb>0){const hv=hn(u,t);mix(hair,sb*stub*(.55+hv*.45))}
     /* eyebrows: an arch over each eye, thicker toward the nose */
     const bx=(ax-.012)/.042;if(bx>-.1&&bx<1.08){const cy0=.164+.007*Math.sin(Math.min(1,Math.max(0,bx))*Math.PI*.85)-.004*bx,th2=(.0055-.0025*bx)*bw,e=Math.abs(dy-cy0)/th2;if(e<1.3){const hv=hn(u*1.7,t*3.1);mix(hair,(1-sm(.6,1.3,e))*sm(-.1,.06,bx)*(1-sm(.95,1.08,bx))*(.75+hv*.25))}}
     mix(shadow,.75*(G2((ax-.006)/.0028,(dy-.0905)/.0018)));                                 /* nostrils */
     mix(shadow,.22*G2(X/.004,(dy-.079)/.006));                                             /* philtrum */
     /* lid crease */
     mix(shadow,.28*G2((ax-.033)/.018,(dy-.153)/.0022));
    }
    /* hair: the back and sides under the cap, sideburns, a soft hairline */
    const hl=at>1.42?.1:at>1.28?.115:1;const hm=Math.max(sm(hl,hl+.008,dy)*sm(1.26,1.34,at),sm(.25,.262,dy)*sm(.0,.4,at+.4));
    if(hm>0){const hv=hn(u*.6,t*5.7);mix(hair,hm*(.88+hv*.12))}
    mix(shadow,.35*(1-sm(-.006,.02,dy)));                                                  /* under the jaw */
    const o=(py*W+px)*4;d[o]=toS(r);d[o+1]=toS(g);d[o+2]=toS(b);d[o+3]=255}}
  x.putImageData(im,0,0);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
  /* the eyes: whites, iris, pupil, a highlight */
  const e=document.createElement('canvas');e.width=256;e.height=128;const ex=e.getContext('2d');ex.fillStyle='#c2b6a7';ex.fillRect(0,0,256,128);
  const gr=ex.createRadialGradient(64,64,4,64,64,70);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(150,90,80,.35)');ex.fillStyle=gr;ex.fillRect(0,0,256,128);
  const ic=IRIS[Math.floor(rnd()*IRIS.length)];ex.fillStyle=ic;ex.beginPath();ex.ellipse(64,64,22,19,0,0,7);ex.fill();ex.strokeStyle='rgba(0,0,0,.55)';ex.lineWidth=2.5;ex.stroke();
  ex.fillStyle='#0a0807';ex.beginPath();ex.ellipse(64,64,8,7,0,0,7);ex.fill();
  const et=new T.CanvasTexture(e);et.colorSpace=T.SRGBColorSpace;
  const out={tx,et,hair};FTX.set(key,out);return out}
 function gearGeo(Dt){const T=THREE,b=Dt.box['DEF-head'],hc=b.min.clone().add(b.max).multiplyScalar(.5),hs=b.max.clone().sub(b.min);
  /* everything below is built in the body's rest space (y up, facing +z), then hung on a bone */
  const r=Math.max(hs.x,hs.z)*.6,G={},cy=hc.y+.02,cz=hc.z-.01;
  helmGeo(G,r,cy,cz);try{const fg=faceGeo(Dt);G.fhead=fg.fhead;G.fskin=fg.fskin;G.feyes=fg.feyes}catch(e){console.warn('face',e)}
  try{/* a polo collar on the shoulders, and the sideline headset over the cap */
   const nb=Dt.box['DEF-neck'],ny=nb?nb.min.y+.012:b.min.y-.05,nz=nb?(nb.min.z+nb.max.z)/2+.005:hc.z-.03,PI=Math.PI;
   const c1=new T.CylinderGeometry(.066,.074,.034,32,1,true,.42,PI*2-.84);c1.translate(0,ny+.02,nz);const c2=new T.CylinderGeometry(.075,.098,.03,32,1,true,.5,PI*2-1);c2.translate(0,ny-.006,nz);G.collar=mergeT([c1,c2]);
   const Y0=b.min.y,hx=.099,hy=Y0+.127,hz=-.008,parts=[];const band=new T.TorusGeometry(.104,.0065,6,32,PI+.62);band.rotateZ(-.31);band.scale(1,1.02,1);band.translate(0,Y0+.2,hz);parts.push(band);
   for(const s of[-1,1]){const cup=new T.CylinderGeometry(.03,.03,.022,20);cup.rotateZ(PI/2);cup.translate(s*(hx+.008),hy,hz);parts.push(cup);const pad=new T.CylinderGeometry(.024,.026,.012,18);pad.rotateZ(PI/2);pad.translate(s*(hx+.022),hy,hz);parts.push(pad)}
   const boom=new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-hx-.012,hy-.01,hz+.01),new T.Vector3(-hx+.006,hy-.04,.07),new T.Vector3(-.03,Y0+.07,.128)]),16,.0032,6,false);parts.push(boom);const tip=new T.SphereGeometry(.009,10,8);tip.scale(1.3,1,1);tip.translate(-.028,Y0+.07,.13);parts.push(tip);
   for(const p of parts){if(p.index===null){}}G.headset=mergeT(parts.map(p=>{if(p.attributes.uv)p.deleteAttribute('uv');return p}))}catch(e){console.warn('outfit',e)}
  /* shoulder pads under the jersey and the numbers on it */
  const ua=Dt.head[Dt.jName.indexOf('DEF-upper_arm.L')],sw=Math.abs(ua.x),sy=ua.y,ch2=Dt.box['DEF-spine.003'],front=ch2.max.z,back=ch2.min.z;
  const TR=Dt.TOR,zc=TR.zc,rx=sw+.045,rz=Math.max(.14,(front-back)*.6),ry=.115,pcy=sy-.03,n_=2.7,PI_=Math.PI,P0=.13*PI_;
  const sp=(c,e)=>Math.sign(c)*Math.pow(Math.abs(c),e),NU=72,NV=16,pp=[],pu=[],pi=[];
  const P1=th=>PI_*(.52+.12*Math.cos(th)**2);
  /* rows: a collar lip turning down into the neck, then the yoke from the opening out to the plate's lower edge */
  for(let j=0;j<=NV+2;j++)for(let i=0;i<=NU;i++){const sU=i/NU,th=-PI_/2+2*PI_*sU,sn=Math.sin(th),cs=Math.cos(th),xr=sp(sn,2/n_),zr=sp(cs,2/n_);let x,y,z,py;
   if(j<2){const ph=P0,k=1-.12*(2-j)/2;x=rx*Math.sin(ph)*xr*k;z=zc+rz*Math.sin(ph)*zr*k;y=pcy+ry*Math.cos(ph)-.03*(2-j)/2;py=16+j*4.8}
   else{const t=(j-2)/NV,ph=P0+(P1(th)-P0)*t,tp_=1-.13*t*t;x=rx*Math.sin(ph)*xr*tp_;z=zc+rz*Math.sin(ph)*zr*tp_;y=pcy+ry*Math.cos(ph);py=25.6+(TR.pyB(pcy+ry*Math.cos(P1(th)))-25.6)*t}
   pp.push(x,y,z);pu.push(sU,1-py/1024)}
  for(let j=0;j<NV+2;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i,b=a+1,c=a+NU+1,d=c+1;pi.push(a,b,c,b,d,c)}
  const padG=new T.BufferGeometry();padG.setAttribute('position',new T.Float32BufferAttribute(pp,3));padG.setAttribute('uv',new T.Float32BufferAttribute(pu,2));padG.setIndex(pi);padG.computeVertexNormals();
  {const N=padG.attributes.normal;for(let j=0;j<=NV+2;j++){const a=j*(NU+1),b=a+NU,v=new T.Vector3().fromBufferAttribute(N,a).add(new T.Vector3().fromBufferAttribute(N,b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}
   /* make faces point outward */const P=padG.attributes.position,I=padG.index.array,A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();A.fromBufferAttribute(P,I[NU*6*4]);B.fromBufferAttribute(P,I[NU*6*4+1]);C.fromBufferAttribute(P,I[NU*6*4+2]);
   const fn=B.sub(A).cross(C.sub(A)),nn=new T.Vector3().fromBufferAttribute(N,I[NU*6*4]);if(fn.dot(nn)<0)for(let k=0;k<I.length;k+=3){const t=I[k+1];I[k+1]=I[k+2];I[k+2]=t}}
  const caps=[padG];for(const s_ of[-1,1]){const c=new T.SphereGeometry(1,22,12,0,PI_*2,0,PI_*.55);c.scale(.08,.055,.11);c.rotateZ(-s_*.32);c.translate(s_*(sw+.008),sy-.004,zc);
   const P=c.attributes.position,uv=[];for(let k=0;k<P.count;k++){const x=P.getX(k),y=P.getY(k),z=P.getZ(k);uv.push(TR.tU(x,z),1-(16+.96*Math.max(24,Math.min(66,24+(sy+.05-y)*600)))/1024)}c.setAttribute('uv',new T.Float32BufferAttribute(uv,2));/* the shirt itself takes the cap shape (below), so the cap piece is not drawn */c.dispose()}
  G.pads=mergeT(caps);{const U=G.pads.attributes.uv.array;for(let k=0;k<U.length;k+=6){const us=[U[k],U[k+2],U[k+4]];if(Math.max(...us)-Math.min(...us)>.5)for(let q=0;q<3;q++)if(U[k+q*2]<.5)U[k+q*2]+=1}}
  G.pads.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(G.pads.attributes.position.count*3).fill(1),3));
  /* the jersey drapes over the pads: the shirt is pushed out onto the pad and the shoulder caps, hangs off the pad's lower edge
     and settles back onto the body below it, then the fold is relaxed so there is no hard line where pad meets shirt */
  {const BG=Dt.geo,BP=BG.attributes.position,BN=BG.attributes.normal,nb=BP.count,RG=Dt.reg,I=BG.index.array,TB=[];
   for(let k=0;k<=1440;k++){const th=-PI_+2*PI_*k/1440,xr=sp(Math.sin(th),2/n_),zr=sp(Math.cos(th),2/n_);TB.push([Math.atan2(rx*xr,rz*zr),Math.hypot(rx*xr,rz*zr),th])}TB.sort((a,b)=>a[0]-b[0]);
   const look=a=>{let lo=0,hi=TB.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(TB[m][0]<a)lo=m;else hi=m}return TB[lo]};
   const padR=(a,y)=>{const[,rho,th]=look(a),p1=P1(th),c=(y-pcy)/ry;if(c>Math.cos(P0))return null;const yb=pcy+ry*Math.cos(p1);
    if(y>=yb){const ph=Math.acos(Math.max(-1,Math.min(1,c))),t=(ph-P0)/(p1-P0);return{r:rho*Math.sin(ph)*(1-.13*t*t),w:1}}
    const D=.025+.1*Math.cos(a)**2,w=1-(yb-y)/D;if(w<=0)return null;return{r:rho*Math.sin(p1)*.87,w:w*w*(3-2*w)}};
   const CM=[-1,1].map(s_=>({s_,c:new T.Vector3(s_*(sw+.008),sy-.004,zc)})),v=new T.Vector3(),q=new T.Vector3();
   const NP=new Float32Array(BP.array),mv=new Uint8Array(nb);
   const push=i=>{v.set(NP[i*3],NP[i*3+1],NP[i*3+2]);let moved=0;const x=v.x,y=v.y,z=v.z,a=Math.atan2(x,z-zc),r=Math.hypot(x,z-zc),P=padR(a,y);
    if(P){const tr=P.w>=1?Math.max(r,P.r*1.012):r+Math.max(0,P.r*1.012-r)*P.w;if(tr>r+1e-5){const k=tr/r;NP[i*3]=x*k;NP[i*3+2]=zc+(z-zc)*k;moved=1}}
    for(const{s_,c}of CM){v.set(NP[i*3],NP[i*3+1],NP[i*3+2]);q.copy(v).sub(c).applyAxisAngle(new T.Vector3(0,0,1),s_*.32);q.set(q.x/.08,q.y/.055,q.z/.11);const L=q.length();
     if(L<1.03&&q.y>-.12*L){q.multiplyScalar(1.03/L);q.set(q.x*.08,q.y*.055,q.z*.11).applyAxisAngle(new T.Vector3(0,0,1),-s_*.32).add(c);NP[i*3]=q.x;NP[i*3+1]=q.y;NP[i*3+2]=q.z;moved=1}}
    return moved};
   for(let i=0;i<nb;i++)if(RG[i]===REG.jer)mv[i]=push(i);
   /* the shirt hangs from the chest to the belt instead of dropping into the stomach: per slice round the body, a gentle line from the
      fullest point of the chest down to the waistband, filled in below it (less at the sides, so the body doesn't turn into a box) */
   {const GR=Dt.GRP,yB=TR.yB,NB=36,bin=a=>Math.min(NB-1,Math.floor((a/(2*PI_)+.5)*NB)),Rc=new Float32Array(NB),Yc=new Float32Array(NB),Rb=new Float32Array(NB),yTop=pcy-.06;
    for(let i=0;i<nb;i++){const x=NP[i*3],y=NP[i*3+1],z=NP[i*3+2],a=Math.atan2(x,z-zc),r=Math.hypot(x,z-zc),k=bin(a);
     if(GR[i]===1&&y>yB+.15&&y<yTop&&r>Rc[k]){Rc[k]=r;Yc[k]=y}
     if((GR[i]===1||RG[i]===REG.belt||RG[i]===REG.pan)&&y>yB-.04&&y<yB+.03&&r>Rb[k]&&r<.3)Rb[k]=r}
    for(let i=0;i<nb;i++){if(GR[i]!==1)continue;const x=NP[i*3],y=NP[i*3+1],z=NP[i*3+2],a=Math.atan2(x,z-zc),r=Math.hypot(x,z-zc),k=bin(a);if(!Rc[k]||!Rb[k]||y>=Yc[k]||y<yB-.02)continue;
     const f=Math.max(0,Math.min(1,(y-yB)/(Yc[k]-yB))),E=(Rb[k]+(Rc[k]-Rb[k])*Math.pow(f,.75))*.992,c2=Math.cos(a)**2,tr=r+Math.max(0,E-r)*(.5+.45*c2);
     if(tr>r+1e-5){const q_=tr/r;NP[i*3]=x*q_;NP[i*3+2]=zc+(z-zc)*q_;mv[i]=1}}}
   /* weld coincident vertices, so seams move together and the relax step sees real neighbours */
   const key=i=>Math.round(BP.array[i*3]*1e4)+','+Math.round(BP.array[i*3+1]*1e4)+','+Math.round(BP.array[i*3+2]*1e4),wid=new Int32Array(nb),WM=new Map();let nw=0;
   for(let i=0;i<nb;i++){const k=key(i);let w=WM.get(k);if(w==null){w=nw++;WM.set(k,w)}wid[i]=w}
   const nbr=Array.from({length:nw},()=>new Set());for(let f=0;f<I.length;f+=3)for(let e=0;e<3;e++){const a=wid[I[f+e]],b=wid[I[f+(e+1)%3]];nbr[a].add(b);nbr[b].add(a)}
   const WP=new Float32Array(nw*3),wj=new Uint8Array(nw),wm=new Uint8Array(nw);for(let i=0;i<nb;i++){const w=wid[i];WP.set(NP.subarray(i*3,i*3+3),w*3);if(RG[i]===REG.jer)wj[w]=1;if(mv[i])wm[w]=1}
   /* relax the moved shirt and a ring of cloth around it */
   const band=new Uint8Array(nw);for(let w=0;w<nw;w++)if(wm[w]){band[w]=1;for(const b of nbr[w])if(wj[b])band[b]=1}
   for(let it=0;it<4;it++){const NW=new Float32Array(WP);for(let w=0;w<nw;w++){if(!band[w]||!wj[w])continue;let sx=0,sy_=0,sz=0,n=0;for(const b of nbr[w]){sx+=WP[b*3];sy_+=WP[b*3+1];sz+=WP[b*3+2];n++}if(!n)continue;
     NW[w*3]=WP[w*3]*.5+sx/n*.5;NW[w*3+1]=WP[w*3+1]*.5+sy_/n*.5;NW[w*3+2]=WP[w*3+2]*.5+sz/n*.5}WP.set(NW);
    /* never let the relaxed shirt sink back inside the pads */
    for(let w=0;w<nw;w++){if(!band[w])continue;const x=WP[w*3],y=WP[w*3+1],z=WP[w*3+2],a=Math.atan2(x,z-zc),r=Math.hypot(x,z-zc),P=padR(a,y);if(P&&P.w>=1&&r<P.r*1.008){const k=P.r*1.008/r;WP[w*3]=x*k;WP[w*3+2]=zc+(z-zc)*k}}}
   for(let i=0;i<nb;i++)if(band[wid[i]]){BP.array[i*3]=WP[wid[i]*3];BP.array[i*3+1]=WP[wid[i]*3+1];BP.array[i*3+2]=WP[wid[i]*3+2]}BP.needsUpdate=true;
   /* fresh normals over the reshaped cloth, shared across seams */
   const FN=new Float32Array(nw*3),A_=new T.Vector3(),B_=new T.Vector3(),C_=new T.Vector3();
   for(let f=0;f<I.length;f+=3){const a=I[f],b=I[f+1],c=I[f+2];A_.fromBufferAttribute(BP,a);B_.fromBufferAttribute(BP,b).sub(A_);C_.fromBufferAttribute(BP,c).sub(A_);B_.cross(C_);for(const k of[a,b,c]){const w=wid[k];FN[w*3]+=B_.x;FN[w*3+1]+=B_.y;FN[w*3+2]+=B_.z}}
   const grow=new Uint8Array(nw);for(let w=0;w<nw;w++)if(band[w]){grow[w]=1;for(const b of nbr[w])grow[b]=1}
   for(let i=0;i<nb;i++){const w=wid[i];if(!grow[w])continue;A_.set(FN[w*3],FN[w*3+1],FN[w*3+2]).normalize();if(!band[w]){B_.fromBufferAttribute(BN,i);A_.add(B_).normalize()}BN.setXYZ(i,A_.x,A_.y,A_.z)}BN.needsUpdate=true;
   BG.computeBoundingSphere()}
  const nf=new T.PlaneGeometry(.2,.17);nf.translate(0,sy-.17,front+.035);G.numF=nf;const nb=new T.PlaneGeometry(.24,.2);nb.rotateY(Math.PI);nb.translate(0,sy-.13,back-.03);G.numB=nb;
  Dt.G=G;
  /* each kit piece hangs on a bone: its rest matrix in that bone's space */
  const ix=n=>Dt.j.nodes.findIndex(x=>x.name===n);Dt.HANG={head:Dt.W[ix('DEF-head')].clone().invert(),chest:Dt.W[ix('DEF-spine.003')].clone().invert()}}
 function mergeT(list){const T=THREE,pos=[],nor=[],uv=[];for(const g0 of list){const g=g0.index?g0.toNonIndexed():g0;pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);if(g.attributes.uv)uv.push(...g.attributes.uv.array)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));if(uv.length/2===pos.length/3)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g}
 const MC=new Map();const mat=(k,f)=>{let m=MC.get(k);if(!m){m=f();MC.set(k,m)}return m};
 const numTex=(n,fg,bg)=>mat('n|'+n+fg,()=>{const c=document.createElement('canvas');c.width=256;c.height=200;const x=c.getContext('2d');x.font='900 170px "Barlow Condensed","Arial Narrow",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.lineWidth=14;x.strokeStyle=bg;x.strokeText(n,128,108);x.fillStyle=fg;x.fillText(n,128,108);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.35,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2})});
 const logoTex=(L,c1,c2)=>mat('l|'+L+c1+c2,()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=c2;x.beginPath();x.arc(64,64,60,0,7);x.fill();x.fillStyle=c1;x.beginPath();x.arc(64,64,50,0,7);x.fill();
  x.fillStyle=c2;x.font='900 86px "Barlow Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(L,64,70);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.4,roughness:.3,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})});
 const col=c=>new THREE.Color(c);
 /* ---------- each team's helmet look, the same every time for that team ----------
    finish (gloss, matte, metallic flake), stripe pattern, a mascot badge read from the team's name,
    award stickers, and a flag, number or initials on the back */
 const hsh=t=>{let h=2166136261;for(const c of String(t))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
 const ICONS=[[/lion|tiger|panther|cougar|wildcat|cat|jaguar|leopard|bear|grizzl|bruin|dog|husk|wol|fox|coyote|bobcat|lynx|puma/i,'paw'],[/eagle|hawk|falcon|cardinal|raven|owl|bird|jay|osprey|condor|phoenix|griffin|crow|seahawk|duck/i,'wing'],
  [/knight|spartan|trojan|warrior|viking|raider|crusader|titan|gladiator|patriot|minute|colonial|general|chief|brave/i,'shield'],[/ram|devil|bull|longhorn|ox|buffalo|bison|goat|demon|steer|stag|buck/i,'horns'],
  [/thunder|lightning|bolt|charger|storm|volt|flash|electric|spark|power/i,'bolt'],[/pirate|buccaneer|corsair|sword|blade|saber|musket/i,'swords'],[/hurricane|cyclone|tornado|wave|tide|surf|wind/i,'swirl'],
  [/star|comet|meteor|rocket|astro|galax|sky|sun|flame|fire|blaze|heat|torch/i,'star']];
 const style=o=>{const key=String(o.team||o.letter||'')+'|'+(o.tp||o.jer),h=hsh(key),name=String(o.team||'');let icon=null;const last=name.trim().split(/\s+/).pop()||'';for(const t of[last,name]){for(const[r,i]of ICONS)if(r.test(t)){icon=i;break}if(icon)break}
  if(!icon)icon=['block','circle','block','shield','star','circle'][h%6];
  const mc=col(o.helm),hl=.3*mc.r+.59*mc.g+.11*mc.b,metal=(mc.r>.55&&mc.g>.4&&mc.b<.45&&mc.r>mc.b*1.6)||(hl>.55&&hl<.85&&Math.abs(mc.r-mc.b)<.08);
  return{h,icon,stripe:[1,2,3,4,5,0,1,3][(h>>3)%8],finish:metal&&(h>>6)%3?'metal':(h>>8)%5===0?'matte':'gloss',stk:(h>>10)%3===0?2*(2+(h>>12)%4):0,back:['flag','num','init','flag',''][(h>>14)%5]}};
 /* a bright stadium sky to reflect in the glossy shells */
 let ENVT=null;const env=()=>{if(ENVT)return ENVT;const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'#cfe0f5');g.addColorStop(.42,'#f4f6f8');g.addColorStop(.5,'#9aa3ad');g.addColorStop(.56,'#3d4a3c');g.addColorStop(1,'#1d2a1c');x.fillStyle=g;x.fillRect(0,0,512,256);
  x.fillStyle='rgba(40,44,52,.55)';for(let i=0;i<512;i+=64)x.fillRect(i,96,48,26);x.fillStyle='#ffffff';for(let i=0;i<4;i++){x.fillRect(40+i*128,70,34,10)}x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.ellipse(150,40,30,16,0,0,7);x.fill();
  ENVT=new THREE.CanvasTexture(c);ENVT.mapping=THREE.EquirectangularReflectionMapping;ENVT.colorSpace=THREE.SRGBColorSpace;return ENVT};
 const ic=(x,kind,fg,ol,L)=>{const P=new Path2D();const st=(path,w=12)=>{x.lineJoin='round';x.lineWidth=w;x.strokeStyle=ol;x.stroke(path);x.fillStyle=fg;x.fill(path)};
  const txt=(t,sz,y=134,it=1)=>{x.font=(it?'italic ':'')+'900 '+sz+'px "Barlow Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=sz*.16;x.strokeStyle=ol;x.strokeText(t,128,y);x.fillStyle=fg;x.fillText(t,128,y)};
  if(kind==='paw'){const p=new Path2D();p.ellipse(128,160,58,50,0,0,7);for(const[a,b,r]of[[62,92,24],[100,58,26],[156,58,26],[194,92,24]])p.ellipse(a,b,r*.85,r,0,0,7);st(p,14)}
  else if(kind==='wing'){const p=new Path2D();p.moveTo(28,170);p.bezierCurveTo(70,60,170,40,232,52);p.lineTo(196,84);p.lineTo(222,96);p.lineTo(180,120);p.lineTo(204,134);p.lineTo(150,152);p.lineTo(168,166);p.lineTo(96,182);p.closePath();st(p,12)}
  else if(kind==='shield'){const p=new Path2D();p.moveTo(128,22);p.lineTo(220,52);p.bezierCurveTo(218,150,180,206,128,236);p.bezierCurveTo(76,206,38,150,36,52);p.closePath();st(p,12);x.save();const t=fg;fg=ol;ol=t;txt(L,104,124,0);x.restore()}
  else if(kind==='horns'){const p=new Path2D();p.moveTo(40,40);p.bezierCurveTo(30,150,96,160,112,130);p.lineTo(96,118);p.bezierCurveTo(80,126,56,110,40,40);p.moveTo(216,40);p.bezierCurveTo(226,150,160,160,144,130);p.lineTo(160,118);p.bezierCurveTo(176,126,200,110,216,40);st(p,10);txt(L,96,178)}
  else if(kind==='bolt'){const p=new Path2D();p.moveTo(150,16);p.lineTo(60,140);p.lineTo(118,140);p.lineTo(96,240);p.lineTo(200,104);p.lineTo(140,104);p.closePath();st(p,12)}
  else if(kind==='swords'){const p=new Path2D();for(const s of[-1,1]){x.save();x.translate(128,128);x.rotate(s*.75);const q=new Path2D();q.moveTo(0,-118);q.lineTo(15,-96);q.lineTo(15,56);q.lineTo(-15,56);q.lineTo(-15,-96);q.closePath();q.rect(-50,52,100,20);q.rect(-11,72,22,40);x.lineWidth=12;x.strokeStyle=ol;x.stroke(q);x.fillStyle=fg;x.fill(q);x.restore()}}
  else if(kind==='swirl'){x.lineCap='round';for(const[w,c]of[[34,ol],[20,fg]]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();for(let t=0;t<16;t+=.1){const r=8+t*6.2;x.lineTo(128+Math.cos(t)*r,128+Math.sin(t)*r)}x.stroke()}}
  else if(kind==='star'){const p=new Path2D();for(let i=0;i<10;i++){const r=i%2?46:112,a=-Math.PI/2+i*Math.PI/5;p.lineTo(128+Math.cos(a)*r,136+Math.sin(a)*r)}p.closePath();st(p,12)}
  else if(kind==='circle'){x.fillStyle=ol;x.beginPath();x.arc(128,128,118,0,7);x.fill();x.fillStyle=fg;x.beginPath();x.arc(128,128,100,0,7);x.fill();const t=fg;fg=ol;ol=t;txt(L,140,138,0)}
  else txt(L.length>1?L:L,L.length>1?150:200,136)};
 const texMat=(key,draw,extra)=>mat(key,()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');draw(x);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return new THREE.MeshPhysicalMaterial(Object.assign({map:t,transparent:true,alphaTest:.4,roughness:.25,clearcoat:1,clearcoatRoughness:.05,envMap:env(),envMapIntensity:.6,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4},extra||{}))});
 /* game wear: scratches, scuffs and paint from other helmets. Dark marks show on light shells (colour map),
    bright scrapes show on dark shells (a faint emissive map). A few variants so no two helmets match. */
 const WEAR=[];const wear=i=>{if(WEAR[i])return WEAR[i];let sd=1013904223+i*7919;const R_=()=>(sd=Math.imul(sd^sd>>>15,2246822507)+(i+1)>>>0,(sd>>>8)/16777216);
  const mk=()=>{const c=document.createElement('canvas');c.width=1024;c.height=256;return c},cd=mk(),cl=mk(),xd=cd.getContext('2d'),xl=cl.getContext('2d');xd.fillStyle='#fff';xd.fillRect(0,0,1024,256);xl.fillStyle='#000';xl.fillRect(0,0,1024,256);
  const front=()=>{const r=R_();return r<.55?362+R_()*300:r<.8?120+R_()*240:664+R_()*240};
  for(let k=0;k<44;k++){const x0=front(),y0=40+R_()*200,len=8+R_()*60,a=R_()*Math.PI*2,w=.6+R_()*1.6;for(const[x,col_,al]of[[xd,'#5b5b5b',.18+R_()*.25],[xl,'#ffffff',.3+R_()*.35]]){x.strokeStyle=col_;x.globalAlpha=al;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo(x0+Math.cos(a+.3)*len*.5,y0+Math.sin(a+.3)*len*.5,x0+Math.cos(a)*len,y0+Math.sin(a)*len);x.stroke()}}
  for(let k=0;k<9;k++){const x0=front(),y0=60+R_()*170,rw=5+R_()*16,rh=2+R_()*6,a=R_()*3;xd.globalAlpha=.06+R_()*.1;xd.fillStyle=['#7a7a7a','#9b5a3a','#5a6a9b','#8a8a5a'][k%4];xd.beginPath();xd.ellipse(x0,y0,rw,rh,a,0,7);xd.fill();xl.globalAlpha=.1+R_()*.2;xl.fillStyle=['#ffffff','#ffd2c2','#c9d6ff','#f4f0c8'][k%4];xl.beginPath();xl.ellipse(x0+3,y0+2,rw*.8,rh*.8,a,0,7);xl.fill()}
  for(let k=0;k<120;k++){const x0=front(),y0=30+R_()*220;xd.globalAlpha=.3;xd.fillStyle='#6a6a6a';xd.fillRect(x0,y0,1+R_()*2,1+R_()*2);xl.globalAlpha=.45;xl.fillStyle='#fff';xl.fillRect(x0,y0,1+R_()*2,1+R_()*2)}
  const tx=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.wrapS=THREE.RepeatWrapping;return t};return WEAR[i]={d:tx(cd),l:tx(cl)}};

 /* ---------- the uniform, painted per team and per player ----------
    Every team gets its own cut from a hash of its name: collar, side panels, a shoulder yoke, shoulder stripes over the pads,
    sleeve stripes and cuffs, TV numbers, the number style and font, a nameplate, a chest mark, and the stripes down the pants.
    Home and road share the cut; the colours flip. */
 const SURN=['Walker','Brooks','Carter','Hayes','Coleman','Bennett','Russell','Griffin','Foster','Sanders','Price','Morgan','Reed','Bailey','Howard','Ward','Torres','Peterson','Gray','Ramirez','James','Watson','Kelly','Sullivan','Bell','Cooper','Richardson','Cox','Murphy','Rivera','Jenkins','Perry','Powell','Long','Patterson','Hughes','Flores','Washington','Butler','Simmons','Barnes','Fisher','Henderson','Myers','Ford','Hamilton','Graham','Wallace','Woods','Cole','West','Jordan','Owens','Reynolds','Ellis','Harrison','Gibson','McDonald','Marshall','Wells','Tucker','Porter','Hunter','Hicks','Crawford','Boyd','Mason','Warren','Dixon','Ramos','Burns','Gordon','Shaw','Holmes','Rice','Robertson','Hunt','Black','Daniels','Palmer','Mills','Nichols','Grant','Knight','Ferguson','Stone','Hawkins','Dunn','Perkins','Hudson','Spencer','Gardner','Stephens','Payne','Pierce','Berry','Matthews','Arnold','Wagner','Willis','Ray','Watkins','Olson','Carroll','Duncan','Snyder','Hart','Cunningham','Bradley','Lane','Andrews','Ruiz','Harper','Fox','Riley','Armstrong','Carpenter','Weaver','Greene','Lawrence','Elliott','Chavez','Sims','Austin','Peters','Kelley','Franklin','Lawson'];
 const cut=o=>{const h=hsh('j|'+String(o.team||o.letter||'')+'|'+(o.tp||'')),b=k=>h>>>k;
  return{h,side:b(1)%4===0?2:b(1)%4===1?1:0,yoke:b(3)%6===0,shS:b(5)%5===0?(1+b(8)%2):0,sleeve:['two','three','band','cuff','none','two','loop','three'][b(9)%8],collar:['v','v','round','v','crew'][b(12)%5],
   num:['out1','out2','shadow','out1','plain','out2'][b(15)%6],font:['900 F "Barlow Condensed",Impact,sans-serif','800 F "Barlow Condensed",Impact,sans-serif','F Impact,"Arial Black",sans-serif','900 F "Barlow Condensed",Impact,sans-serif'][b(18)%4],
   name:b(20)%5<3,chest:['none','badge','word','none','badge'][b(22)%5],tv:b(25)%4!==0,round:b(29)%3===0,pst:[0,1,2,3,4,1,3][b(27)%7]}};
 const lumC=c=>{const k=col(c);return .3*k.r+.59*k.g+.11*k.b},near=(a,b)=>{const x=col(a),y=col(b);return Math.abs(x.r-y.r)+Math.abs(x.g-y.g)+Math.abs(x.b-y.b)<.25};
 let KNIT=null;const knit=()=>{if(KNIT)return KNIT;const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),im=x.createImageData(32,32);
  for(let y=0;y<32;y++)for(let i=0;i<32;i++){const k=(y*32+i)*4,cx=(i%8)-3.5,cy=(y%8)-3.5,r=Math.hypot(cx,cy)/4.5,nx=r<1?cx/4.5:0,ny=r<1?cy/4.5:0;im.data[k]=128+nx*90;im.data[k+1]=128-ny*90;im.data[k+2]=230;im.data[k+3]=255}
  x.putImageData(im,0,0);KNIT=new THREE.CanvasTexture(c);KNIT.wrapS=KNIT.wrapT=THREE.RepeatWrapping;KNIT.repeat.set(130,130);return KNIT};
 /* digit bars: 7 wide, 10 tall, bars 1.9 thick, so the counters stay open */
 const BLK=(()=>{const W=7,t=1.9,m=(10-t)/2,T_=[0,0,W,t],B=[0,10-t,W,t],M=[0,m,W,t],L=[0,0,t,10],R=[W-t,0,t,10],LU=[0,0,t,m+t],LD=[0,m,t,10-m],RU=[W-t,0,t,m+t],RD=[W-t,m,t,10-m];
  return{'0':[T_,B,L,R],'1':[[2.6,0,t,10],[1,0,3.5,t]],'2':[T_,RU,M,LD,B],'3':[T_,R,[1.6,m,W-1.6,t],B],'4':[LU,M,R],'5':[T_,LU,M,RD,B],'6':[T_,L,M,RD,B],'7':[T_,R],'8':[T_,B,L,R,M],'9':[T_,LU,M,R,B]}})();
 const UNI=new Map();const uniform=o=>{const C=cut(o),jer=o.jer,tp=o.tp||jer,ts=o.ts||'#ffffff',white=lumC(jer)>.8,
  t1=white?(lumC(tp)>.8?ts:tp):(near(jer,tp)?(near(ts,jer)?'#ffffff':ts):tp),t2=lumC(t1)>.55?(white?'#1b1d22':'#15171c'):'#ffffff',
  nC=o.numC||t2,nO=near(nC,t1)?t2:t1,num=String(o.num==null?'':o.num),nm=(o.noName?'':(o.name||(C.name?SURN[hsh('n'+num+(o.team||''))%SURN.length]:''))).toUpperCase(),
  key=[jer,o.pan,t1,t2,nC,nO,num,C.name?nm:'',C.h,o.ref?'R':''].join('|');
  if(UNI.has(key)){const m=UNI.get(key);UNI.delete(key);UNI.set(key,m);return m}
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.scale(.5,.5);
  /* fabric: the base, a faint weave, darker down the sides where the light falls off */
  x.save();x.translate(0,16);x.scale(1,.96);x.fillStyle=jer;x.fillRect(0,0,1024,400);if(o.ref){x.fillStyle='#141414';for(let i=0;i<1024;i+=36)x.fillRect(i,0,17,400)}
  const shade=(x0,x1,y0,y1)=>{const g=x.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(0,0,0,.16)');g.addColorStop(.25,'rgba(0,0,0,0)');g.addColorStop(.75,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.16)');x.fillStyle=g;x.fillRect(x0,y0,x1-x0,y1-y0)};
  /* side panels under the arms (the seam sits at x 0 and 1024; the other side at 512) */
  if(C.side){for(const cx of[0,512,1024]){x.fillStyle=C.side===2?t1:'rgba(0,0,0,.28)';x.fillRect(cx-64,70,128,330);x.fillStyle=t2;if(C.side===2){x.fillRect(cx-68,70,5,330);x.fillRect(cx+63,70,5,330)}}}
  /* shoulder yoke across the top of the pads */
  if(C.yoke){x.fillStyle=t1;x.fillRect(0,0,1024,58);x.fillStyle=t2;x.fillRect(0,58,1024,5)}
  /* stripes running front to back over each shoulder */
  if(C.shS)for(const cx of[0,512,1024]){x.fillStyle=t1;if(C.shS===1)x.fillRect(cx-16,0,32,64);else{x.fillRect(cx-30,0,14,64);x.fillRect(cx+16,0,14,64)}x.fillStyle=t2;x.fillRect(cx-3,0,6,64)}
  /* collar: a ribbed band round the neck and the V (or a crew) at the front */
  x.fillStyle=t1;x.fillRect(0,0,1024,12);x.fillStyle=t2;x.fillRect(0,12,1024,3);
  if(C.collar==='v'){x.fillStyle=t1;x.beginPath();x.moveTo(196,10);x.lineTo(256,84);x.lineTo(316,10);x.lineTo(296,10);x.lineTo(256,60);x.lineTo(216,10);x.fill();x.strokeStyle=t2;x.lineWidth=3;x.beginPath();x.moveTo(196,12);x.lineTo(256,86);x.lineTo(316,12);x.stroke()}
  else if(C.collar==='crew'){x.fillStyle=t1;x.fillRect(0,0,1024,22);x.fillStyle=t2;x.fillRect(0,22,1024,3)}
  for(let i=0;i<1024;i+=6){x.fillStyle='rgba(0,0,0,.12)';x.fillRect(i,0,2,12)}
  /* numbers, front and back, in the team's style; letters squeezed to undo the stretch of the wrap */
  /* numbers: athletic block numerals built from bars on a 6x10 grid, every digit the same width and height,
     solid fill, outlines grown evenly round the whole number (no strokes inside the digits) */
  const drawNum=(cx,cy,sz,small)=>{const H=sz*.74,u=H/10,gap=1.2*u,ds=num.split(''),Wd=ds.length*7*u+(ds.length-1)*gap,o1=small?u*.55:u*.5,o2=C.num==='out2'?u*.45:0,pad=Math.ceil(o1+o2+u*1.2+4);
   const m=document.createElement('canvas');m.width=Math.ceil(Wd)+pad*2;m.height=Math.ceil(H)+pad*2;const g=m.getContext('2d'),rr=C.round?u*.55:u*.12;
   const bar=(x0,y0,w,h)=>{g.beginPath();g.roundRect(x0,y0,w,h,rr);g.fill()};g.fillStyle='#000';
   ds.forEach((d,k)=>{const ox=pad+k*(7*u+gap),oy=pad;for(const[x0,y0,w,h]of(BLK[d]||[]))bar(ox+x0*u,oy+y0*u,w*u,h*u)});
   const tint=c=>{const t=document.createElement('canvas');t.width=m.width;t.height=m.height;const q=t.getContext('2d');q.drawImage(m,0,0);q.globalCompositeOperation='source-in';q.fillStyle=c;q.fillRect(0,0,t.width,t.height);return t};
   const grow=(c,r)=>{if(r<=0)return;const t=tint(c);for(let k=0;k<32;k++){const a=k/32*Math.PI*2;for(const f of[1,.6])x.drawImage(t,cx-m.width/2+Math.cos(a)*r*f,cy-m.height/2+Math.sin(a)*r*f)}x.drawImage(t,cx-m.width/2,cy-m.height/2)};
   if(C.num==='shadow'){const t=tint('rgba(0,0,0,.35)');x.drawImage(t,cx-m.width/2+u*.7,cy-m.height/2+u*.7)}
   if(C.num==='out2')grow(t2===nC?t1:t2,o1+o2);if(C.num!=='plain')grow(nO,o1);x.drawImage(tint(nC),cx-m.width/2,cy-m.height/2)};
  if(num){drawNum(256,C.chest==='none'?222:236,C.chest==='none'?210:186);drawNum(768,C.name?236:220,240)}
  /* chest: the mascot badge or a wordmark above the number */
  const word=String(o.team||'').trim().split(/\s+/).pop().toUpperCase().slice(0,10);
  if(C.chest==='badge'&&(o.team||o.letter)){x.save();x.translate(256-26,96);x.scale(.2,.2);ic(x,style(o).icon,t1,t2,String(o.abbr||o.letter||'').toUpperCase().slice(0,1));x.restore()}
  else if(C.chest==='word'&&word){x.save();x.translate(256,120);x.font='italic 900 46px "Barlow Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=7;x.lineJoin='round';x.strokeStyle=nO;x.strokeText(word,0,0);x.fillStyle=nC;x.fillText(word,0,0);x.restore()}
  /* nameplate on the back */
  if(C.name&&nm){x.save();x.translate(768,92);x.font='800 50px "Barlow Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=nC;x.fillText(nm.split('').join(String.fromCharCode(8202)),0,0);x.restore()}
  shade(0,1024,15,400);x.restore();x.save();x.translate(0,400);x.scale(1,.98);x.translate(0,-400);x.fillStyle=jer;x.fillRect(0,400,1024,200);
  /* sleeves: stripes near the cuff, the cuff itself, and a TV number on top */
  for(const ox of[0,512]){const sl=C.sleeve,cy=560;x.fillStyle=t1;
   if(sl==='two'){x.fillRect(ox,cy-26,512,14);x.fillRect(ox,cy-4,512,14)}else if(sl==='three'){x.fillRect(ox,cy-34,512,10);x.fillRect(ox,cy-17,512,16);x.fillRect(ox,cy+6,512,10)}
   else if(sl==='band'){x.fillRect(ox,cy-30,512,40);x.fillStyle=t2;x.fillRect(ox,cy-30,512,5);x.fillRect(ox,cy+5,512,5)}else if(sl==='loop'){x.fillRect(ox,cy-40,512,12);x.fillStyle=t2;x.fillRect(ox,cy-28,512,10);x.fillStyle=t1;x.fillRect(ox,cy-18,512,12)}
   x.fillStyle=sl==='cuff'||sl==='none'?t1:jer;x.fillRect(ox,584,512,16);x.fillStyle='rgba(0,0,0,.18)';for(let i=ox;i<ox+512;i+=6)x.fillRect(i,584,2,16);
   if(C.tv&&num)drawNum(ox+256,470,104,1)
   const g=x.createLinearGradient(ox,0,ox+512,0);g.addColorStop(0,'rgba(0,0,0,.22)');g.addColorStop(.3,'rgba(0,0,0,0)');g.addColorStop(.7,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.22)');x.fillStyle=g;x.fillRect(ox,400,512,200)}
  x.restore();x.save();x.translate(0,612);x.scale(1,384/404);x.translate(0,-600);x.fillStyle=o.pan;x.fillRect(0,600,1024,404);
  /* pants: stripes down the outer seam, a waistband shadow, the knee padding and its stitching */
  for(const ox of[0,512]){const cx=ox+256;x.fillStyle=t1;
   if(C.pst===1){x.fillRect(cx-16,600,32,404)}else if(C.pst===2){x.fillRect(cx-22,600,12,404);x.fillRect(cx+10,600,12,404)}else if(C.pst===3){x.fillRect(cx-28,600,9,404);x.fillRect(cx-12,600,24,404);x.fillRect(cx+19,600,9,404);x.fillStyle=t2;x.fillRect(cx-19,600,7,404);x.fillRect(cx+12,600,7,404)}
   else if(C.pst===4){x.fillRect(cx-30,600,60,404);x.fillStyle=t2;x.fillRect(cx-6,600,12,404)}
   const g=x.createLinearGradient(0,600,0,640);g.addColorStop(0,'rgba(0,0,0,.3)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(ox,600,512,40);
   x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=3;x.setLineDash([8,6]);x.beginPath();x.ellipse(ox+128,930,70,50,0,0,7);x.stroke();x.beginPath();x.ellipse(ox+384,930,70,50,0,0,7);x.stroke();x.setLineDash([]);
   const g2=x.createLinearGradient(ox,0,ox+512,0);g2.addColorStop(0,'rgba(0,0,0,.2)');g2.addColorStop(.35,'rgba(0,0,0,0)');g2.addColorStop(.65,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,.2)');x.fillStyle=g2;x.fillRect(ox,600,512,404)}
  x.restore();x.fillStyle='#ffffff';x.fillRect(0,0,1024,16);x.fillRect(0,596,1024,16);x.fillRect(0,996,1024,28);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.wrapS=THREE.RepeatWrapping;
  const lite=window.matchMedia&&matchMedia('(pointer:coarse)').matches,m=lite?new THREE.MeshStandardMaterial({vertexColors:true,map:t,roughness:.75,metalness:0}):new THREE.MeshPhysicalMaterial({vertexColors:true,map:t,roughness:.72,metalness:0,sheen:.5,sheenRoughness:.55,sheenColor:new THREE.Color(1,1,1),normalMap:knit(),normalScale:new THREE.Vector2(.22,.22)});
  UNI.set(key,m);if(UNI.size>56){const k0=UNI.keys().next().value,m0=UNI.get(k0);UNI.delete(k0);m0.map.dispose();m0.dispose()}return m};
 const contrast=(a,b,bg)=>{const L=c=>{const k=col(c);return .3*k.r+.59*k.g+.11*k.b},lb=L(bg),da=Math.abs(L(a)-lb)+col(a).sub(col(bg)).toArray().reduce((s,v)=>s+Math.abs(v),0)*.15,db=Math.abs(L(b)-lb)+col(b).sub(col(bg)).toArray().reduce((s,v)=>s+Math.abs(v),0)*.15;return da>=.18||da>=db?a:b};

 /* look: {jer,pan,sock,skin,cleat,glove,arm,belt,helm,mask,stripe,num,numOut,letter,num:'12'} */
 function colors(p,o){const T=THREE,cs=['#ffffff','#ffffff',o.sock,o.skin,o.cleat,o.glove,o.arm||o.skin,o.belt||'#1c1c1f'].map(c=>col(c).convertSRGBToLinear()),reg=D.reg,a=p.ca||(p.ca=new Float32Array(reg.length*3));
  for(let i=0;i<reg.length;i++){const c=cs[reg[i]];a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}
  const at=p.mesh.geometry.getAttribute('color');if(at){at.needsUpdate=true}else p.mesh.geometry.setAttribute('color',new T.BufferAttribute(a,3))}
 function make(o){const T=THREE,Dt=D,j=Dt.j,outer=new T.Group(),root=new T.Group(),objs=[],bones={};
  const build=(ni,parent)=>{const n=j.nodes[ni];if(n.mesh!=null)return;const ob=Dt.J.includes(ni)?new T.Bone():new T.Group();ob.name=nm(n.name);if(n.translation)ob.position.fromArray(n.translation);if(n.rotation)ob.quaternion.fromArray(n.rotation);if(n.scale)ob.scale.fromArray(n.scale);
   parent.add(ob);objs[ni]=ob;bones[n.name]=ob;for(const c of n.children||[])build(c,ob)};build(Dt.rig,root);
  /* a loose fist, gloved hands a touch smaller */for(const n of['DEF-hand.L','DEF-hand.R'])bones[n].scale.multiplyScalar(.88);
  for(const n in bones)if(/f_(index|middle|ring|pinky)/.test(n))bones[n].quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.85));else if(/thumb\.0[23]/.test(n))bones[n].quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.4));
  const geo=new T.BufferGeometry();for(const k of['position','normal','skinIndex','skinWeight','uv'])geo.setAttribute(k,Dt.geo.getAttribute(k));geo.setIndex(Dt.geo.index);geo.boundingSphere=Dt.geo.boundingSphere;
  const mesh=new T.SkinnedMesh(geo,Dt.mat);mesh.castShadow=true;mesh.receiveShadow=true;objs[Dt.rig].add(mesh);root.updateMatrixWorld(true);
  mesh.bind(new T.Skeleton(Dt.J.map(ni=>objs[ni]),Dt.IB.map(m=>m.clone())),mesh.matrixWorld);
  outer.add(root);outer.quaternion.copy(Dt.OQ);outer.scale.setScalar(S);const wrap=new T.Group();wrap.add(outer);
  const p={obj:wrap,outer,root,mesh,bones,Q:{},kit:{}};
  /* kit on the bones */
  const hang=(bn,key,g,m,cast)=>{const k=new T.Mesh(g,m||mat('nil',()=>new T.MeshBasicMaterial({visible:false})));k.matrixAutoUpdate=false;k.matrix.copy(Dt.HANG[key]);k.castShadow=!!cast;bones[bn].add(k);return k};
  p.kit.shell=hang('DEF-head','head',Dt.G.shell,null,true);p.kit.mask=hang('DEF-head','head',Dt.G.mask,null,false);p.kit.stripe=hang('DEF-head','head',Dt.G.stripe,null,false);
  p.kit.logoL=hang('DEF-head','head',Dt.G['logo-1'],null);p.kit.logoR=hang('DEF-head','head',Dt.G.logo1,null);
  for(const n of['liner','trim','bump','strap','cap','back','visor','shades','fhead','fskin','feyes','headset'])if(Dt.G[n])p.kit[n]=hang('DEF-head','head',Dt.G[n],null,n==='cap'||n==='fhead');p.kit.stk=hang('DEF-head','head',new THREE.BufferGeometry(),null);
  if(FACEPT){const T=THREE,F_=FACEPT,hold=hang('DEF-head','head',new T.BufferGeometry(),null);hold.visible=true;const fx={hold};
   const mo=new T.Mesh(new T.SphereGeometry(1,20,10),null);mo.scale.set(.0185*F_.s,.008*F_.s,.006*F_.s);mo.position.set(...F_.mouth);hold.add(mo);fx.mouth=mo;
   const tg=new T.CylinderGeometry(.021*F_.s,.021*F_.s,.0055*F_.s,20,1,true,-.9,1.8);tg.rotateY(Math.PI);const te=new T.Mesh(tg,null);te.position.set(F_.mouth[0],F_.mouth[1]+.0022*F_.s,F_.mouth[2]-.016*F_.s);hold.add(te);fx.teeth=te;
   const tl=new T.Mesh(new T.CylinderGeometry(.0195*F_.s,.0195*F_.s,.004*F_.s,20,1,true,-.8,1.6),null);tl.geometry.rotateY(Math.PI);tl.position.set(F_.mouth[0],F_.mouth[1]-.004*F_.s,F_.mouth[2]-.0155*F_.s);hold.add(tl);fx.teethL=tl;
   fx.lidC=[];fx.lidS=[];for(const e of F_.eyes){const c=new T.Mesh(new T.SphereGeometry(F_.ER*1.1,22,12,0,Math.PI*2,0,2.15),null);c.rotation.x=.25;c.position.set(...e);hold.add(c);fx.lidC.push(c);
    const q=new T.Mesh(new T.SphereGeometry(F_.ER*1.09,22,10,0,Math.PI*2,0,1.62),null);q.rotation.x=.36;q.position.set(e[0],e[1]+.0004,e[2]);hold.add(q);fx.lidS.push(q);
    const lo=new T.Mesh(new T.SphereGeometry(F_.ER*1.07,22,6,0,Math.PI*2,1.95,1.2),null);lo.position.set(...e);hold.add(lo);(fx.lidL||(fx.lidL=[])).push(lo)}
   for(const m of[mo,te,tl,...fx.lidC,...fx.lidS,...fx.lidL])m.visible=false;p.kit.fx=fx}
  if(Dt.G.collar)p.kit.collar=hang('DEF-spine.003','chest',Dt.G.collar,null,true);
  p.kit.pads=hang('DEF-spine.003','chest',Dt.G.pads,null,true);p.kit.numF=hang('DEF-spine.003','chest',Dt.G.numF,null);p.kit.numB=hang('DEF-spine.003','chest',Dt.G.numB,null);
  dress(p,o);if(!MOC.ready&&!p.obj.parent)try{mocInit(p)}catch(e){console.warn("mocap",e);MOC.ready=true}return p}
 function face(p,e){const fx=p.kit&&p.kit.fx;if(!fx)return;const on=!!fx.on&&p.kit.fhead.visible,op=Math.max(0,Math.min(1,e.open||0)),sm=Math.max(0,Math.min(1,e.smile||0)),bl=!!e.blink,sq=Math.max(0,Math.min(1,e.squint||0)),s=FACEPT.s,M=FACEPT.mouth;
  fx.mouth.visible=on&&op>.04;fx.mouth.scale.set((.0175+.006*sm+.002*op)*s,(.0015+.0105*op)*s,.006*s);fx.mouth.position.set(M[0],M[1]-.003*op*s+.001*sm*s,M[2]);
  fx.teeth.visible=on&&(op>.12||sm>.5);fx.teethL.visible=on&&op>.45;fx.teeth.scale.set(1+.15*sm,1,1);
  for(let i=0;i<fx.lidC.length;i++){fx.lidC[i].visible=on&&bl;fx.lidS[i].visible=on&&!bl&&sq>.35;fx.lidL[i].visible=on&&!bl&&(sq>.35||sm>.5)}}
 function dress(p,o){const T=THREE;p._o=o;colors(p,o);const k=p.kit;
  const hb=!o.cap&&!o.bare;for(const n of['shell','mask','stripe','logoL','logoR','liner','trim','bump','strap','stk','back'])k[n].visible=hb;k.cap.visible=!!o.cap;if(k.headset){k.headset.visible=!!o.headset;if(o.headset)k.headset.material=mat('hset',()=>new T.MeshStandardMaterial({color:0x1a1b1e,roughness:.45,metalness:.25}))}if(k.collar){k.collar.visible=!!o.collar;if(o.collar)k.collar.material=mat('col|'+o.jer+(o.wet?'w':''),()=>new T.MeshStandardMaterial({color:col(o.jer).convertSRGBToLinear(),roughness:o.wet?.4:.85,side:T.DoubleSide}))}if(k.fhead){const on=!hb&&!o.noFace;k.fhead.visible=k.fskin.visible=k.feyes.visible=on;if(on){const sl=col(o.skin||'#c58c5c').convertSRGBToLinear(),sd=o.faceSeed!=null?o.faceSeed:p._fs!=null?p._fs:Math.abs(hsh('f'+(o.name||'')+(o.team||'')+(o.num||''))|0)%9973,ft=faceTex(sl,sd);p._fs=sd;
   const wt=o.wet?1:0;k.fhead.material=mat('fh|'+sl.getHexString()+'|'+sd+'|'+wt,()=>new T.MeshPhysicalMaterial({map:ft.tx,roughness:wt?.32:.62,clearcoat:wt?.9:0,clearcoatRoughness:.15,sheen:.4,sheenColor:sl.clone().multiplyScalar(.6),sheenRoughness:.6}));
   k.fskin.material=mat('fs|'+sl.getHexString()+'|'+wt,()=>new T.MeshPhysicalMaterial({color:sl.clone().multiplyScalar(.97),roughness:wt?.3:.6,clearcoat:wt?.9:0,clearcoatRoughness:.15,sheen:.4,sheenColor:sl.clone().multiplyScalar(.6),sheenRoughness:.6}));
   k.feyes.material=mat('fe|'+sd,()=>new T.MeshPhysicalMaterial({map:ft.et,roughness:.08,clearcoat:1,clearcoatRoughness:.05}))}
   const fx=k.fx;if(fx){fx.on=on;if(on){fx.mouth.material=mat('fmo',()=>new T.MeshStandardMaterial({color:0x2a0e0c,roughness:.9}));fx.teeth.material=fx.teethL.material=mat('fte',()=>new T.MeshStandardMaterial({color:0xd9d2c2,roughness:.35,side:T.DoubleSide}));for(const l of[...fx.lidC,...fx.lidS,...fx.lidL])l.material=k.fskin.material}face(p,{})}}if(k.shades){k.shades.visible=!!o.shades;if(o.shades)k.shades.material=mat('shades',()=>new T.MeshStandardMaterial({color:0x0c0d10,roughness:.12,metalness:.55}))}const Y=style(o),E=env();
  /* about a third of players wear an eye shield: clear, smoked or mirrored */
  const vh=hsh('v'+o.num+(o.team||'')),vt=o.visor!=null?o.visor:(vh%100<34?['clear','smoke','smoke','mirror'][vh>>8&3]:'');k.visor.visible=hb&&!!vt;
  if(vt)k.visor.material=mat('v|'+vt,()=>new T.MeshPhysicalMaterial(vt==='clear'?{color:0xe8f0f4,transparent:true,opacity:.18,roughness:.02,metalness:0,clearcoat:1,envMap:E,envMapIntensity:1.2,side:T.DoubleSide,depthWrite:false}:
   vt==='smoke'?{color:0x0b0c0e,transparent:true,opacity:.82,roughness:.04,metalness:.2,clearcoat:1,envMap:E,envMapIntensity:1.1,side:T.DoubleSide,depthWrite:false}:
   {color:0x1a1c24,transparent:true,opacity:.9,roughness:.05,metalness:.9,iridescence:1,iridescenceIOR:1.6,iridescenceThicknessRange:[200,600],envMap:E,envMapIntensity:1.6,side:T.DoubleSide,depthWrite:false}));
  const WI=hsh(String(o.num)+(o.team||''))%4,W_=wear(WI);
  k.shell.material=mat('h|'+o.helm+Y.finish+WI,()=>new T.MeshPhysicalMaterial(Object.assign({map:W_.d,emissive:0xffffff,emissiveMap:W_.l,emissiveIntensity:.12},Y.finish==='metal'?{color:col(o.helm),roughness:.28,metalness:.75,clearcoat:1,clearcoatRoughness:.04,envMap:E,envMapIntensity:1.1}:Y.finish==='matte'?{color:col(o.helm),roughness:.62,metalness:0,clearcoat:.15,clearcoatRoughness:.5,envMap:E,envMapIntensity:.35}:{color:col(o.helm),roughness:.24,metalness:.05,clearcoat:1,clearcoatRoughness:.03,envMap:E,envMapIntensity:.75})));
  k.liner.material=mat('hl',()=>new T.MeshStandardMaterial({color:0x26272a,roughness:.95}));
  k.trim.material=mat('ht',()=>new T.MeshStandardMaterial({color:0x101113,roughness:.55,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
  k.bump.material=mat('hb|'+(o.bump||''),()=>new T.MeshStandardMaterial({color:col(o.bump||'#e6e7e9'),roughness:.42,side:T.DoubleSide}));
  k.strap.material=mat('hs',()=>new T.MeshStandardMaterial({color:0xd9dadc,roughness:.75}));
  k.cap.material=mat('hc|'+o.helm,()=>new T.MeshStandardMaterial({color:col(o.helm),roughness:.8}));
  k.mask.material=mat('m|'+o.mask,()=>new T.MeshStandardMaterial({color:col(o.mask),roughness:.3,metalness:.25,envMap:E,envMapIntensity:.5}));
  k.stripe.material=mat('s|'+o.stripe,()=>new T.MeshPhysicalMaterial({color:col(o.stripe),roughness:.3,clearcoat:1,envMap:E,envMapIntensity:.6,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
  k.stripe.geometry=D.G.stripes[Y.stripe]||D.G.stripes[1];k.stripe.visible=hb&&!!o.stripe&&Y.stripe>0;
  const tp=o.tp||o.jer,ts=o.ts||o.stripe||'#ffffff',fg=contrast(tp,ts,o.helm),ol=contrast('#ffffff','#15171c',fg),L=String(o.abbr||o.letter||'').toUpperCase().slice(0,Y.icon==='block'?2:1);
  if(o.letter||o.team){const lm=texMat('L|'+Y.icon+L+fg+ol,x=>ic(x,Y.icon,fg,ol,L||'?'));k.logoL.material=k.logoR.material=lm}else k.logoL.visible=k.logoR.visible=false;
  const sk=Y.stk&&D.G.stk(Y.stk);k.stk.visible=hb&&!!sk;if(sk){k.stk.geometry=sk;const si=['star','paw','bolt','star','wing'].includes(Y.icon)&&Y.icon!=='wing'?Y.icon:['star','football'][Y.h%2];
   k.stk.material=texMat('S|'+si+fg,x=>{if(si==='football'){x.translate(128,128);x.rotate(-.5);x.fillStyle='#ffffff';x.beginPath();x.ellipse(0,0,120,72,0,0,7);x.fill();x.fillStyle='#6b3a1f';x.beginPath();x.ellipse(0,0,106,60,0,0,7);x.fill();x.fillStyle='#fff';x.fillRect(-40,-6,80,12);for(let i=-30;i<=30;i+=15)x.fillRect(i-3,-18,6,36)}else ic(x,si,fg,ol,'')})}
  k.back.visible=hb&&!!Y.back;if(Y.back==='flag')k.back.material=texMat('B|flag',x=>{x.fillStyle='#ffffff';x.fillRect(8,60,240,136);for(let i=0;i<7;i++){x.fillStyle='#b22234';x.fillRect(8,60+i*19.4,240,9.7)}x.fillStyle='#3c3b6e';x.fillRect(8,60,104,73);x.fillStyle='#fff';for(let i=0;i<5;i++)for(let j=0;j<4;j++)x.fillRect(18+i*20,68+j*17,4,4)});
  else if(Y.back==='num')k.back.material=texMat('B|n'+o.num+fg+ol,x=>{x.font='900 170px "Barlow Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=18;x.lineJoin='round';x.strokeStyle=ol;x.strokeText(String(o.num||''),128,136);x.fillStyle=fg;x.fillText(String(o.num||''),128,136)});
  else if(Y.back==='init')k.back.material=texMat('B|i'+L+fg+ol,x=>{x.font='italic 900 150px "Barlow Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=18;x.lineJoin='round';x.strokeStyle=ol;x.strokeText(L||'?',128,136);x.fillStyle=fg;x.fillText(L||'?',128,136)});
  const U_=uniform(o);p.mesh.material=U_;k.pads.material=U_;
  const nm_=o.num!=null?numTex(String(o.num),o.numC||'#ffffff',o.numOut||'rgba(0,0,0,.35)'):null;k.numF.visible=k.numB.visible=false;if(nm_)k.numF.material=k.numB.material=nm_}
 return{load,make,dress,face,drive,mo,cycle:sp=>MOC.ready?mocCycle(sp):2,get ready(){return !!D},get D(){return D},clip:n=>D&&D.clips[n],ORDER}})();
window.ATH=ATH;
