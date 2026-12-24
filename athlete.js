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
  const nv=pos.length/3,reg=new Uint8Array(nv),head=J.map(wp),tail=J.map((ni,k)=>{const c=(j.nodes[ni].children||[]).find(c=>J.includes(c));return c!=null?wp(c):head[k].clone().add(new T.Vector3(0,.08,0).applyQuaternion(wq(ni)))});
  const box={};const v=new T.Vector3(),d=new T.Vector3();
  for(let i=0;i<nv;i++){let bk=0,bw=-1;for(let k=0;k<4;k++)if(wt[i*4+k]>bw){bw=wt[i*4+k];bk=ji[i*4+k]}const n=jName[bk];v.fromArray(pos,i*3);
   d.subVectors(tail[bk],head[bk]);const t=Math.max(0,Math.min(1,v.clone().sub(head[bk]).dot(d)/d.lengthSq()));let r;
   if(/head|neck/.test(n))r=REG.skin;else if(/spine|shoulder/.test(n))r=REG.jer;else if(/hips/.test(n))r=v.y>.985?REG.jer:v.y>.94?REG.belt:REG.pan;
   else if(/thigh/.test(n))r=REG.pan;else if(/shin/.test(n))r=t<.2?REG.pan:REG.sock;else if(/foot|toe/.test(n))r=REG.cleat;else if(/upper_arm/.test(n))r=t<.42?REG.jer:REG.arm;else if(/forearm/.test(n))r=REG.arm;else r=REG.glove;
   reg[i]=r;const bb=box[n]||(box[n]={min:new T.Vector3(1e9,1e9,1e9),max:new T.Vector3(-1e9,-1e9,-1e9)});bb.min.min(v);bb.max.max(v)}
  /* the clips: tracks keyed by bone name */
  const clips={};for(const a of j.animations){const tr=[];for(const c of a.channels){const s=a.samplers[c.sampler],n=nm(j.nodes[c.target.node].name),tt=A(s.input),vv=A(s.output);
    tr.push(c.target.path==='rotation'?new T.QuaternionKeyframeTrack(n+'.quaternion',tt,vv):new T.VectorKeyframeTrack(n+'.position',tt,vv))}clips[a.name]=new T.AnimationClip(a.name,-1,tr)}
  const ibm=A(sk.inverseBindMatrices),IB=J.map((_,k)=>new T.Matrix4().fromArray(ibm,k*16));
  const Dt={j,J,jName,rig,W,par,wp,wq,geo:g,reg,box,clips,IB,head,mesh:j.nodes.findIndex(n=>n.mesh!=null),mat:new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0})};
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
 function drive(p,Dq,hp){if(!TQ)TQ=tq();const Q=p.Q;
  for(const n of ORDER){const q=Q[n]||(Q[n]=tq());q.copy(Dq[n]).multiply(D.CAL[n]);const pq=Q[D.PAR[n]]&&ORDER.includes(D.PAR[n])?Q[D.PAR[n]]:D.SQ[D.PAR[n]];p.bones[n].quaternion.copy(TQ.copy(pq).invert().multiply(q))}
  const hv=p.bones['DEF-hips'].position;hv.copy(D.HOFF).applyQuaternion(Dq['DEF-hips']).add(hp).applyMatrix4(D.ROOTINV)}

 /* ---------- kit ---------- */
 function gearGeo(Dt){const T=THREE,b=Dt.box['DEF-head'],hc=b.min.clone().add(b.max).multiplyScalar(.5),hs=b.max.clone().sub(b.min);
  /* everything below is built in the body's rest space (y up, facing +z), then hung on a bone */
  const r=Math.max(hs.x,hs.z)*.6,G={},cy=hc.y+.02,cz=hc.z-.01;
  const shell=new T.SphereGeometry(r,32,22,0,Math.PI*2,0,Math.PI*.66);shell.scale(1,1.02,1.07);shell.translate(0,cy,cz);
  const ear=new T.CylinderGeometry(r*.3,r*.3,.012,20);ear.rotateZ(Math.PI/2);
  const shellE=[shell];for(const s of[-1,1]){const e=ear.clone();e.translate(s*r*.99,cy-r*.32,cz-.005);shellE.push(e)}G.shell=mergeT(shellE);
  /* facemask: three bars around the front and two uprights */
  const bars=[];for(const[y,k]of[[-.16,1.13],[-.42,1.1],[-.68,1.02]]){const t=new T.TorusGeometry(r*k,.0085,6,28,Math.PI*.95);t.rotateX(Math.PI/2);t.rotateY(-Math.PI/2+Math.PI*.025);t.scale(1,1,1.05);t.translate(0,cy+r*y,cz+.01);bars.push(t)}
  for(const s of[-.32,.32]){const u=new T.CylinderGeometry(.008,.008,r*.62,6);u.translate(s*r,cy-r*.43,cz+r*1.06);bars.push(u)}
  const ch=new T.TorusGeometry(r*.55,.012,6,18,Math.PI);ch.rotateX(Math.PI/2);ch.rotateY(-Math.PI/2);ch.translate(0,cy-r*.95,cz+r*.35);bars.push(ch);G.mask=mergeT(bars);
  const st=new T.TorusGeometry(r*1.006,.011,4,40,Math.PI*.95);st.rotateY(Math.PI/2);st.rotateX(-Math.PI*.1);st.scale(1,1.02,1.07);st.translate(0,cy,cz);G.stripe=st;
  for(const s of[-1,1]){const pl=new T.PlaneGeometry(r*.78,r*.78);pl.rotateY(s*Math.PI/2);pl.translate(s*r*1.005,cy+r*.12,cz-r*.06);G['logo'+s]=pl}
  /* shoulder pads under the jersey and the numbers on it */
  const ua=Dt.head[Dt.jName.indexOf('DEF-upper_arm.L')],sw=Math.abs(ua.x),sy=ua.y,ch2=Dt.box['DEF-spine.003'],front=ch2.max.z,back=ch2.min.z;
  const dep=Math.max(.15,(front-back)*.58),pad=new T.SphereGeometry(1,28,14,0,Math.PI*2,0,Math.PI*.55);pad.scale(sw+.07,.12,dep);pad.translate(0,sy-.035,(front+back)/2);
  const caps=[pad];for(const s of[-1,1]){const c=new T.SphereGeometry(.1,18,12,0,Math.PI*2,0,Math.PI*.6);c.scale(1.15,.8,1.25);c.translate(s*(sw+.02),sy-.01,(front+back)/2);caps.push(c)}G.pads=mergeT(caps);
  const nf=new T.PlaneGeometry(.2,.17);nf.translate(0,sy-.17,front+.035);G.numF=nf;const nb=new T.PlaneGeometry(.24,.2);nb.rotateY(Math.PI);nb.translate(0,sy-.13,back-.03);G.numB=nb;
  Dt.G=G;
  /* each kit piece hangs on a bone: its rest matrix in that bone's space */
  const ix=n=>Dt.j.nodes.findIndex(x=>x.name===n);Dt.HANG={head:Dt.W[ix('DEF-head')].clone().invert(),chest:Dt.W[ix('DEF-spine.003')].clone().invert()}}
 function mergeT(list){const T=THREE,pos=[],nor=[],uv=[];for(const g0 of list){const g=g0.index?g0.toNonIndexed():g0;pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);if(g.attributes.uv)uv.push(...g.attributes.uv.array)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return g}
 const MC=new Map();const mat=(k,f)=>{let m=MC.get(k);if(!m){m=f();MC.set(k,m)}return m};
 const numTex=(n,fg,bg)=>mat('n|'+n+fg,()=>{const c=document.createElement('canvas');c.width=256;c.height=200;const x=c.getContext('2d');x.font='900 170px "Barlow Condensed","Arial Narrow",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.lineWidth=14;x.strokeStyle=bg;x.strokeText(n,128,108);x.fillStyle=fg;x.fillText(n,128,108);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.35,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2})});
 const logoTex=(L,c1,c2)=>mat('l|'+L+c1+c2,()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=c2;x.beginPath();x.arc(64,64,60,0,7);x.fill();x.fillStyle=c1;x.beginPath();x.arc(64,64,50,0,7);x.fill();
  x.fillStyle=c2;x.font='900 86px "Barlow Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(L,64,70);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.4,roughness:.3,polygonOffset:true,polygonOffsetFactor:-2})});
 const col=c=>new THREE.Color(c);
 /* look: {jer,pan,sock,skin,cleat,glove,arm,belt,helm,mask,stripe,num,numOut,letter,num:'12'} */
 function colors(p,o){const T=THREE,cs=[o.jer,o.pan,o.sock,o.skin,o.cleat,o.glove,o.arm||o.skin,o.belt||'#1c1c1f'].map(c=>col(c).convertSRGBToLinear()),reg=D.reg,a=p.ca||(p.ca=new Float32Array(reg.length*3));
  for(let i=0;i<reg.length;i++){const c=cs[reg[i]];a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}
  const at=p.mesh.geometry.getAttribute('color');if(at){at.needsUpdate=true}else p.mesh.geometry.setAttribute('color',new T.BufferAttribute(a,3))}
 function make(o){const T=THREE,Dt=D,j=Dt.j,outer=new T.Group(),root=new T.Group(),objs=[],bones={};
  const build=(ni,parent)=>{const n=j.nodes[ni];if(n.mesh!=null)return;const ob=Dt.J.includes(ni)?new T.Bone():new T.Group();ob.name=nm(n.name);if(n.translation)ob.position.fromArray(n.translation);if(n.rotation)ob.quaternion.fromArray(n.rotation);if(n.scale)ob.scale.fromArray(n.scale);
   parent.add(ob);objs[ni]=ob;bones[n.name]=ob;for(const c of n.children||[])build(c,ob)};build(Dt.rig,root);
  /* a loose fist, gloved hands a touch smaller */for(const n of['DEF-hand.L','DEF-hand.R'])bones[n].scale.multiplyScalar(.88);
  for(const n in bones)if(/f_(index|middle|ring|pinky)/.test(n))bones[n].quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.85));else if(/thumb\.0[23]/.test(n))bones[n].quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.4));
  const geo=new T.BufferGeometry();for(const k of['position','normal','skinIndex','skinWeight'])geo.setAttribute(k,Dt.geo.getAttribute(k));geo.setIndex(Dt.geo.index);geo.boundingSphere=Dt.geo.boundingSphere;
  const mesh=new T.SkinnedMesh(geo,Dt.mat);mesh.castShadow=true;mesh.receiveShadow=true;objs[Dt.rig].add(mesh);root.updateMatrixWorld(true);
  mesh.bind(new T.Skeleton(Dt.J.map(ni=>objs[ni]),Dt.IB.map(m=>m.clone())),mesh.matrixWorld);
  outer.add(root);outer.quaternion.copy(Dt.OQ);outer.scale.setScalar(S);const wrap=new T.Group();wrap.add(outer);
  const p={obj:wrap,outer,root,mesh,bones,Q:{},kit:{}};
  /* kit on the bones */
  const hang=(bn,key,g,m,cast)=>{const k=new T.Mesh(g,m);k.matrixAutoUpdate=false;k.matrix.copy(Dt.HANG[key]);k.castShadow=!!cast;bones[bn].add(k);return k};
  p.kit.shell=hang('DEF-head','head',Dt.G.shell,null,true);p.kit.mask=hang('DEF-head','head',Dt.G.mask,null,false);p.kit.stripe=hang('DEF-head','head',Dt.G.stripe,null,false);
  p.kit.logoL=hang('DEF-head','head',Dt.G['logo-1'],null);p.kit.logoR=hang('DEF-head','head',Dt.G.logo1,null);
  p.kit.pads=hang('DEF-spine.003','chest',Dt.G.pads,null,true);p.kit.numF=hang('DEF-spine.003','chest',Dt.G.numF,null);p.kit.numB=hang('DEF-spine.003','chest',Dt.G.numB,null);
  dress(p,o);return p}
 function dress(p,o){const T=THREE;colors(p,o);const k=p.kit;
  k.shell.material=mat('h|'+o.helm,()=>new T.MeshPhysicalMaterial({color:col(o.helm),roughness:.28,metalness:.15,clearcoat:1,clearcoatRoughness:.08}));
  k.mask.material=mat('m|'+o.mask,()=>new T.MeshStandardMaterial({color:col(o.mask),roughness:.4,metalness:.5}));
  k.stripe.material=mat('s|'+o.stripe,()=>new T.MeshStandardMaterial({color:col(o.stripe),roughness:.35}));k.stripe.visible=!!o.stripe;
  const lm=o.letter?logoTex(o.letter,o.jer,o.stripe||'#ffffff'):null;k.logoL.visible=k.logoR.visible=!!lm;if(lm)k.logoL.material=k.logoR.material=lm;
  k.pads.material=mat('p|'+o.jer,()=>new T.MeshStandardMaterial({color:col(o.jer),roughness:.7}));
  const nm_=o.num!=null?numTex(String(o.num),o.numC||'#ffffff',o.numOut||'rgba(0,0,0,.35)'):null;k.numF.visible=k.numB.visible=!!nm_;if(nm_)k.numF.material=k.numB.material=nm_}
 return{load,make,dress,drive,get ready(){return !!D},clip:n=>D&&D.clips[n],ORDER}})();
window.ATH=ATH;
