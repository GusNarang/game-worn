/* Live snaps in 3D. The home team's real stadium fills the whole game screen behind the score bug and the controls,
   and stays there between snaps (dimmed, with the camera drifting) so the game flows from play to play.
   During a snap a broadcast camera rides behind the offense; players are in their team's uniforms with numbers,
   run with real strides, crouch in their stance and go down when they're hit.
   play.js runs the play and draws the reads on top; without WebGL it keeps its flat diagram. */
const GM3=(()=>{const LK={};let R=null,PP=null,W=null,key='',fail=false,cam=null,figs=[],ball=null,los=null,fdl=null,ring=null,cring=null,last=0,host=null,raf=0,liveAt=0,ctx=null;
 const ZS=1.25,T_=()=>THREE,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
 const todFor=opp=>S.stage==='hs'?'night':['day','day','dusk','night'][pgH(opp+'|'+(S.sea&&S.sea.wk))%4];
 function renderer(){if(R||fail)return R;try{const T=T_();R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});if(!R.getContext())throw 0;
   VG.mob=matchMedia('(max-width:760px)').matches||(navigator.maxTouchPoints>1&&matchMedia('(pointer:coarse)').matches);VG.aniso=Math.min(8,R.capabilities.getMaxAnisotropy());
   R.setPixelRatio(Math.min(devicePixelRatio||1,VG.mob?1.25:1.5));R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
   try{if(R.capabilities.isWebGL2)PP=vgPost(R)}catch(e){PP=null}
   const c=R.domElement;c.className='film3';c.setAttribute('aria-hidden','true');
   cam=new T.PerspectiveCamera(46,1,.5,9000);cam.position.set(-30,16,0)}catch(e){fail=true;R=null}return R}
 /* ---------- players: bodies ----------
    Shaped bodies (lathed torso, pads, tapered limbs), a clear-coated helmet with a real facemask and chin strap,
    sleeves with stripes, gloves, cleats, numbers front, back and on the sleeves. Linemen are wider, skill players leaner. */
 let GEO=null,SKM=null,FAB=null;const MATS={},NUMS={};
 function mergeG(list){const T=T_(),pos=[],nor=[],uv=[];for(const g0 of list){const g=g0.index?g0.toNonIndexed():g0,P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv?g.attributes.uv.array:null;for(let i=0;i<P.length;i++){pos.push(P[i]);nor.push(N[i])}for(let i=0;i<P.length/3;i++)uv.push(U?U[i*2]:0,U?U[i*2+1]:0)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeBoundingSphere();return g}
 const lathe=(pts,seg,sx=1,sz=1)=>{const T=T_(),g=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg);g.scale(sx,1,sz);return g};
 function geo(){if(GEO)return GEO;const T=T_(),G={};
  G.pelvis=lathe([[0,-.15],[.15,-.14],[.2,-.05],[.205,.05],[.185,.12],[0,.13]],14,.8,1.06);
  G.thigh=lathe([[0,.03],[.118,.01],[.132,-.1],[.124,-.26],[.102,-.42],[.092,-.5],[0,-.52]],12);
  G.stripe=new T.BoxGeometry(.05,.4,.012);
  G.shin=lathe([[0,.02],[.086,0],[.099,-.12],[.088,-.22],[.067,-.36],[.059,-.44],[0,-.46]],10);
  {const c=new T.SphereGeometry(.112,12,8);c.scale(1.75,.55,.82);c.translate(.07,-.02,0);const s=new T.BoxGeometry(.31,.025,.14);s.translate(.065,-.065,0);G.cleat=mergeG([c,s])}
  G.torso=lathe([[0,-.02],[.19,0],[.2,.12],[.235,.28],[.258,.42],[.252,.52],[.2,.6],[0,.62]],16,.76,1);
  {const d=new T.SphereGeometry(.36,18,8,0,Math.PI*2,0,Math.PI/2);d.scale(.8,.4,1.18);d.translate(0,.49,0);const fl=[];for(const s of[-1,1]){const b=new T.SphereGeometry(.15,10,6);b.scale(1.3,.45,1.05);b.translate(0,.51,s*.38);fl.push(b)}G.pads=mergeG([d,...fl])}
  G.neck=new T.CylinderGeometry(.085,.1,.16,10);G.neck.translate(0,.69,0);
  G.num=new T.PlaneGeometry(.3,.27);G.tv=new T.PlaneGeometry(.13,.12);
  G.sleeve=new T.CylinderGeometry(.106,.093,.2,12);G.sleeve.translate(0,-.06,0);
  G.band=new T.CylinderGeometry(.097,.095,.035,12);G.band.translate(0,-.145,0);
  G.bicep=lathe([[0,-.13],[.072,-.15],[.079,-.22],[.067,-.32],[.06,-.37],[0,-.38]],10);
  G.fore=lathe([[0,.02],[.064,0],[.069,-.08],[.053,-.22],[.046,-.27],[0,-.28]],10);
  {const p=new T.BoxGeometry(.06,.11,.1);p.translate(0,-.33,0);const f=new T.BoxGeometry(.055,.09,.09);f.rotateZ(.35);f.translate(.012,-.41,0);const th=new T.BoxGeometry(.04,.07,.035);th.rotateZ(-.4);th.translate(.04,-.32,0);G.glove=mergeG([p,f,th])}
  {const s=new T.SphereGeometry(.19,24,16,0,Math.PI*2,0,Math.PI*.64);s.scale(1.12,1.04,.97);const jw=[];for(const z of[-1,1]){const b=new T.BoxGeometry(.13,.12,.035);b.translate(.1,-.1,z*.165);jw.push(b)}G.helm=mergeG([s,...jw])}
  {const bars=[],arc=(Rr,y,a)=>{const t=new T.TorusGeometry(Rr,.012,5,14,a);t.rotateX(Math.PI/2);t.rotateY(a/2);t.translate(0,y,0);bars.push(t)};arc(.218,-.035,Math.PI*.62);arc(.208,-.1,Math.PI*.55);arc(.172,-.155,Math.PI*.5);
   const v=new T.CylinderGeometry(.011,.011,.15,5);v.translate(.216,-.1,0);bars.push(v);for(const z of[-1,1]){const c=new T.CylinderGeometry(.009,.009,.12,4);c.translate(.19,-.1,z*.09);bars.push(c)}const strap=new T.BoxGeometry(.08,.03,.05);strap.translate(.13,-.19,0);bars.push(strap);G.mask=mergeG(bars)}
  {const f=new T.SphereGeometry(.13,12,8);f.scale(.9,1.15,.85);f.translate(.06,-.07,0);G.face=f}
  {const t=new T.TorusGeometry(.198,.014,4,20,Math.PI*.78);t.rotateZ(Math.PI*.12);t.scale(1.13,1.05,1);G.hstripe=t}
  {const hs=(r,p0,pl,t0,tl)=>{const g=new T.SphereGeometry(r,10,8,p0,pl,t0,tl);g.scale(1.12,1.04,.97);return g};G.logoR=hs(.1928,Math.PI/2-.62,1.24,.62,.86);G.logoL=hs(.1928,Math.PI*1.5-.62,1.24,.62,.86);G.visor=hs(.178,Math.PI-.78,1.56,1.3,.44)}
  G.collar=new T.TorusGeometry(.11,.016,6,16);G.collar.rotateX(Math.PI/2);G.collar.translate(0,.615,0);
  G.roll=new T.TorusGeometry(.15,.05,6,16);G.roll.rotateX(Math.PI/2);G.roll.scale(1,1,1.18);G.roll.translate(-.03,.6,0);
  G.belt=lathe([[.203,.055],[.208,.083],[.205,.11]],14,.8,1.06);
  G.wrist=new T.CylinderGeometry(.057,.055,.065,10);G.wrist.translate(0,-.232,0);
  G.towel=new T.BoxGeometry(.012,.25,.13);G.towel.translate(0,-.125,0);
  return GEO=G}
 /* the helmet logo: the team's letters, in their colours */
 const LOGOS={};function logoMat(tm){const k=tm.p+tm.s+(tm.name||'');if(LOGOS[k])return LOGOS[k];const T=T_(),[c,x]=vgCan(128,96),ab=(tm.ab||tm.abbr||String(tm.name||'T').split(/\s+/).map(w=>w[0]).join('')).replace(/[^A-Za-z]/g,'').slice(0,2).toUpperCase()||'T';
  const fg=Math.abs(lum(tm.s)-lum(tm.p))>.25?tm.s:(lum(tm.p)>.55?'#15171c':'#ffffff'),ol=lum(fg)>.55?'#15171c':'#ffffff';x.font=`italic 900 ${ab.length>1?70:86}px "Barlow Condensed",Impact,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=9;x.lineJoin='round';x.strokeStyle=ol;x.strokeText(ab,64,50);x.fillStyle=fg;x.fillText(ab,64,50);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return LOGOS[k]=new T.MeshPhysicalMaterial({map:t,transparent:true,roughness:.25,clearcoat:1,clearcoatRoughness:.06,polygonOffset:true,polygonOffsetFactor:-3,depthWrite:false})}
 const SKIN=['#f0c9a4','#c9946c','#8d5a3b','#5e3a26','#3b241a'];
 const lum=h=>{const c=parseInt(String(h).slice(1),16);return((c>>16&255)*.3+(c>>8&255)*.59+(c&255)*.11)/255};
 /* jersey mesh: a fine knit you can catch in the light */
 function fab(){if(FAB)return FAB;const T=T_(),[c,x]=vgCan(64,64),img=x.createImageData(64,64);for(let y=0;y<64;y++)for(let i=0;i<64;i++){const k=(y*64+i)*4,nx=Math.cos(i*1.57)*Math.sin(y*1.57)*.4,ny=Math.sin(i*1.57)*Math.cos(y*1.57)*.4;img.data[k]=128+nx*127;img.data[k+1]=128+ny*127;img.data[k+2]=255;img.data[k+3]=255}x.putImageData(img,0,0);
  FAB=new T.CanvasTexture(c);FAB.wrapS=FAB.wrapT=T.RepeatWrapping;FAB.repeat.set(9,9);return FAB}
 function mats(tm,home){const k=tm.p+'|'+tm.s+'|'+home;if(MATS[k])return MATS[k];const T=T_(),M=(c,r=.62,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
  const alt=lum(tm.s)>.62?'#ecebe6':tm.s,jersey=home?tm.p:'#f3f2ee',pants=home?(lum(tm.p)<.2?'#d9d6cf':alt):(lum(tm.p)<.25?'#e2dfd8':tm.p),fb=fab();
  return MATS[k]={j:M(jersey,.8,0,{normalMap:fb,normalScale:new T.Vector2(.32,.32)}),p:M(pants,.48,0,{normalMap:fb,normalScale:new T.Vector2(.12,.12)}),
   h:new T.MeshPhysicalMaterial({color:tm.p,roughness:.26,metalness:.12,clearcoat:1,clearcoatRoughness:.06}),st:M(home?alt:tm.p,.5),sock:M(home?tm.p:tm.p,.75),shoe:M(pgH(tm.p+tm.s)%3===0?'#ebebec':'#121418',.38),
   sl:M('#141518',.72,0,{normalMap:fb,normalScale:new T.Vector2(.2,.2)}),wt:M('#f1f0ec',.85),belt:M('#18191d',.5,0,{side:2}),vis:M('#0a0c10',.08,.75,{transparent:true,opacity:.88}),
   mask:M(lum(tm.s)>.25&&lum(tm.s)<.85?tm.s:'#c9cdd2',.32,.55),glove:M(home?alt:tm.p,.55),num:home?(lum(tm.p)>.6?'#14161b':'#ffffff'):tm.p,numE:home?alt:'#14161b'}}
 function numMat(n,c,e){const k=n+c+e;if(NUMS[k])return NUMS[k];const T=T_(),[cv,g]=vgCan(128,112);g.font='800 92px "Barlow Condensed",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle=e;g.strokeText(n,64,60);g.fillStyle=c;g.fillText(n,64,60);
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return NUMS[k]=new T.MeshStandardMaterial({map:t,transparent:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2})}
 function fig(){const T=T_(),G_=geo(),g=new T.Group(),mk=(geo,p,x,y,z,sh=true)=>{const m=new T.Mesh(geo);m.position.set(x,y,z);m.castShadow=sh;p.add(m);return m};
  const tilt=new T.Group();g.add(tilt);const hips=new T.Group();hips.position.y=.99;tilt.add(hips);const P={j:[],p:[],sock:[],shoe:[],h:[],st:[],mask:[],glove:[],skin:[],num:[],face:[],arm:[],wr:[],logo:[],vis:[]};
  P.p.push(mk(G_.pelvis,hips,0,0,0));
  const legs=[];for(const s of[-1,1]){const hp=new T.Group();hp.position.set(0,-.04,s*.115);hips.add(hp);P.p.push(mk(G_.thigh,hp,0,0,0));P.st.push(mk(G_.stripe,hp,0,-.22,s*.128,false));
   const kn=new T.Group();kn.position.y=-.48;hp.add(kn);P.sock.push(mk(G_.shin,kn,0,0,0));const an=new T.Group();an.position.y=-.44;kn.add(an);P.shoe.push(mk(G_.cleat,an,0,0,0));legs.push({hp,kn,an})}
  const up=new T.Group();up.position.y=.06;hips.add(up);P.j.push(mk(G_.torso,up,0,0,0));P.j.push(mk(G_.pads,up,0,0,0));P.skin.push(mk(G_.neck,up,0,0,0,false));
  const arms=[];for(const s of[-1,1]){const sh=new T.Group();sh.position.set(0,.53,s*.37);up.add(sh);P.j.push(mk(G_.sleeve,sh,0,0,0));P.st.push(mk(G_.band,sh,0,0,0,false));
   const tv=mk(G_.tv,sh,0,-.05,s*.109,false);tv.rotation.y=s>0?0:Math.PI;P.num.push(tv);P.arm.push(mk(G_.bicep,sh,0,0,0));const el=new T.Group();el.position.y=-.36;sh.add(el);P.arm.push(mk(G_.fore,el,0,0,0));P.wr.push(mk(G_.wrist,el,0,0,0,false));P.glove.push(mk(G_.glove,el,0,0,0));arms.push({sh,el})}
  const hd=new T.Group();hd.position.y=.88;up.add(hd);P.h.push(mk(G_.helm,hd,0,0,0));P.mask.push(mk(G_.mask,hd,0,0,0,false));P.face.push(mk(G_.face,hd,0,0,0,false));P.st.push(mk(G_.hstripe,hd,0,0,0,false));P.logo.push(mk(G_.logoR,hd,0,0,0,false),mk(G_.logoL,hd,0,0,0,false));P.vis.push(mk(G_.visor,hd,0,0,0,false));P.st.push(mk(G_.collar,up,0,0,0,false));
  const roll=mk(G_.roll,up,0,0,0,false),belt=mk(G_.belt,hips,0,0,0,false),towel=mk(G_.towel,hips,.168,.085,.07,false);towel.rotation.z=-.12;P.xt={roll,belt,towel};
  for(const s of[1,-1]){const n=mk(G_.num,up,s*.198,.3,0,false);n.rotation.y=s>0?Math.PI/2:-Math.PI/2;P.num.push(n)}
  g.userData={tilt,j:{},F:0,fv:0,down:0,fdir:0,tuck:-1,hips,up,hd,legs,arms,parts:P,ph:Math.random()*6,px:null,pz:null,ry:0,bl:null};if(window.ATH){if(ATH.ready)athOn(g);else if(!window._athL){window._athL=1;ATH.load().then(()=>figs.forEach(athOn),()=>{window._athL=0})}}return g}
 const BUILD={OL:[1.12,1,1.2],DL:[1.1,1.01,1.16],TE:[1.05,1.03,1.08],LB:[1.04,1.01,1.07],QB:[1,1.03,1],RB:[1.04,.96,1.05],WR:[.94,1.03,.93],CB:[.94,1,.93],S:[.97,1.01,.97]};
 function dress(f,tm,home,num,skin,role,pnm){const u=f.userData,M=mats(tm,home),P=u.parts;for(const k of['j','p','sock','shoe','h','st','mask','glove'])P[k].forEach(m=>m.material=M[k]);
  SKM=SKM||SKIN.map(c=>new (T_().MeshStandardMaterial)({color:c,roughness:.55}));P.skin.forEach(m=>m.material=SKM[skin%SKIN.length]);P.face.forEach(m=>m.material=SKM[Math.min(4,skin%SKIN.length+1)]);P.num.forEach(m=>m.material=numMat(num,M.num,M.numE));
  /* every player wears it a little differently: sleeves, bands, a visor, a towel, a neck roll */
  const h=pgH(num+role+tm.p),as=h%7,sk=SKM[skin%SKIN.length],skill=['QB','RB','WR','TE','CB','S'].includes(role),big=['OL','DL','LB'].includes(role);
  P.arm.forEach((m,k)=>m.material=as===2||as===3&&k<2?M.sl:as===4?M.st:as===5&&k%2?M.sl:sk);P.wr.forEach((m,k)=>{m.visible=as===6||skill&&(h>>4)%3===0;m.material=(h>>6)%2?M.wt:M.st});
  P.logo.forEach(m=>m.material=logoMat(tm));P.vis.forEach(m=>{m.visible=(h>>3)%10<3;m.material=M.vis});const X=P.xt;X.belt.material=M.belt;X.towel.material=M.wt;X.towel.visible=skill&&(h>>7)%2===0;X.roll.material=M.st;X.roll.visible=big&&(h>>5)%3===0;
  const b=BUILD[role]||[1,1,1],v=1+((pgH(num+role)%7)-3)*.01;f.scale.set(b[0]*v,b[1]*(2-v),b[2]*v);
  if(u.ath){const hx=m=>'#'+m.color.getHexString(),sl=as===2||as===3||as===5;ATH.dress(u.ath,{jer:hx(M.j),pan:hx(M.p),sock:hx(M.sock),skin:SKIN[skin%SKIN.length],cleat:hx(M.shoe),glove:hx(M.glove),arm:sl?'#141518':as===4?hx(M.st):SKIN[skin%SKIN.length],
   helm:hx(M.h),mask:hx(M.mask),stripe:hx(M.st),letter:String(tm.ab||tm.abbr||tm.name||'?')[0].toUpperCase(),abbr:String(tm.ab||tm.abbr||String(tm.name||'').split(/\s+/).map(w=>w[0]).join('')).replace(/[^A-Za-z]/g,'').slice(0,2),team:tm.name||tm.ab||'',tp:tm.p,ts:tm.s,name:pnm?String(pnm).trim().split(/\s+/).pop():'',num,numC:M.num,numOut:M.numE});athHide(f)}}
 const numFor=(q,i)=>{if(q===ctx.me)return String(S.num);if(q.mt&&q.mt.num)return String(q.mt.num);const h=pgH(q.role+i+ctx.o.def),r={OL:[50,79],QB:[3,17],RB:[20,34],WR:[80,89],TE:[81,88],DL:[90,99],LB:[40,58],CB:[20,39],S:[21,45]}[q.role]||[1,99];return String(r[0]+h%(r[1]-r[0]+1))};
 /* ---------- players: movement ----------
    Every joint has a target and eases toward it. Feet: the stride length is matched to speed so cleats don't skate.
    Hands: a two-bone reach puts the hands where they belong (on a blocker's chest, around a ball carrier, on the ball). */
 const J0={al:0,ar:0,roll:0,hl:0,hr:0,kl:-.05,kr:-.05,pl:.04,pr:.04,sl:.08,sr:.08,xl:.12,xr:.12,el:.25,er:.25,lean:-.04,tw:0,hy:0,hdz:0,hdy:0};
 /* linemen: a real three-point (flat back, right foot back, right hand on the turf, left forearm across the thigh, eyes up)
    and, for the interior defensive linemen, a four-point with both hands down */
 const STN={three:{lean:-1.42,hl:1.25,kl:-1.85,hr:.82,kr:-1.95,pl:.1,pr:.06,sl:.3,el:1.45,xl:.05,hdz:.66},
  four:{lean:-1.46,hl:1.2,kl:-1.9,hr:1.2,kr:-1.9,pl:.16,pr:.16,hdz:.7},
  two:{lean:-.3,hl:.45,kl:-.6,hr:.05,kr:-.45,sl:.3,el:1.0,sr:.3,er:1.0,hdz:.2},
  qb:{lean:-.22,hl:.32,kl:-.45,hr:.32,kr:-.45,pl:.12,pr:.12,sl:.42,el:1.55,sr:.42,er:1.55,xl:-.36,xr:-.36,hdz:.15},
  rb:{lean:-.62,hl:.75,kl:-.95,hr:.75,kr:-.95,pl:.1,pr:.1,sl:.6,el:.2,sr:.6,er:.2,hdz:.55},
  lb:{lean:-.55,hl:.78,kl:-1.05,hr:.78,kr:-1.05,pl:.15,pr:.15,sl:.55,el:1.3,sr:.55,er:1.3,hdz:.45},
  db:{lean:-.45,hl:.62,kl:-.8,hr:.2,kr:-.62,sl:.45,el:1.2,sr:.45,er:1.2,hdz:.35},
  pp:{lean:-.22,hl:.6,kl:-1.0,hr:.6,kr:-1.0,pl:.2,pr:.2,hdz:.25},
  ready:{lean:-.42,hl:.62,kl:-.9,hr:.62,kr:-.9,pl:.16,pr:.16,hdz:.3}};
 const KNEES={lean:-.72,hl:.72,kl:-.85,hr:.72,kr:-.85,pl:.12,pr:.12,sl:.55,el:.12,sr:.55,er:.12,xl:.05,xr:.05,hdz:.55};
 const stanceOf=(q,O)=>q.role==='OL'?'three':q.role==='DL'?(Math.abs(q.x)<1.2?'four':'three'):q.role==='QB'?'qb':q.role==='RB'?'rb':q.role==='LB'?'lb':!O?'db':'two';
 const legH=(h,k)=>.48*Math.cos(h)+.44*Math.cos(h+k)+.07;
 /* gaits: run (stride grows with speed), back (backpedal / drop), shuffle (side step, feet never cross), chop (short choppy drive steps) */
 /* footwork poses for one point in the stride cycle: run, backpedal, side shuffle, choppy drive steps */
 function legsPose(t,ph,s,mode,stepL){if(mode==='shuffle'){for(let i=0;i<2;i++){const L=i?'r':'l',a=Math.sin(ph+(i?Math.PI:0));t['p'+L]=.12+Math.max(0,a)*.3;t['h'+L]=.55+Math.max(0,a)*.12;t['k'+L]=-.95-Math.max(0,a)*.4;t['a'+L]=-.3*Math.max(0,a);t['s'+L]=.4;t['e'+L]=1.1;t['x'+L]=.18}
   t.lean=-.3;t.bob=Math.abs(Math.sin(ph))*.025;t.tw=0;t.hy=0;t.roll=Math.sin(ph)*.04;return t}
  const amp=Math.asin(Math.min(.9,stepL*.5/.95));
  for(let i=0;i<2;i++){const L=i?'r':'l',a=ph+(i?Math.PI:0),sw=Math.sin(a),swing=Math.max(0,Math.sin(a+1.4)),drive=Math.max(0,Math.sin(a+.5));
   if(mode==='back'){t['h'+L]=.45-sw*amp*.8;t['k'+L]=-(.75+swing*.55)}
   else{t['h'+L]=sw*amp+.08*s+drive*.25*s+(mode==='chop'?.4:0);t['k'+L]=-(.1+swing*(.35+1.35*s)+(mode==='chop'?.6:0))}
   {const off=Math.max(0,-Math.sin(a+.2)),hs=Math.max(0,Math.sin(a-.2));t['a'+L]=mode==='back'?-.35*Math.max(0,Math.sin(a+1)):(-.85*off*off+.35*hs*hs*hs)*(.35+.65*s)}
   t['p'+L]=.05;t['s'+L]=-sw*(.18+.75*s)*(mode==='back'?.45:1)+(mode==='back'?.3:0);t['e'+L]=.4+1.15*s;t['x'+L]=.1+.06*s}
  t.bob=mode==='run'?Math.abs(Math.cos(ph))*.075*s:mode==='back'?Math.abs(Math.cos(ph))*.03:0;t.lean=mode==='back'?-.38:mode==='chop'?-.62:-(.06+.3*s);t.tw=Math.sin(ph)*.18*s;t.hy=-Math.sin(ph)*.12*s;t.roll=Math.sin(ph)*(.05-.02*s);return t}
 const STEP=(mode,sp)=>mode==='chop'?.26:mode==='shuffle'?.42:mode==='back'?.5+.07*sp:Math.min(1.65,.42+.18*sp);
 function gait(t,u,sp,dt,mode){const stepL=STEP(mode,sp);u.ph+=dt*Math.max(sp,mode==='chop'?3.4:0)*Math.PI/stepL;legsPose(t,u.ph,Math.min(1,sp/7.5),mode,stepL)}
 /* the three footwork styles blend into each other as his direction of travel changes, so there is never a pop between them */
 const GK=['al','ar','hl','hr','kl','kr','pl','pr','sl','sr','el','er','xl','xr','lean','tw','hy','bob','roll'],GA={},GB={},GC={};
 function gaitMix(t,u,sp,dt,vF,vS){const g=u.gw||(u.gw={b:0,s:0}),cl=v=>Math.max(0,Math.min(1,v)),tb=cl((-vF/sp-.15)/.4),ts=cl((Math.abs(vS)/sp-.5)/.35)*cl((6.2-sp)/1.6)*(1-tb);g.b=damp(g.b,tb,6,dt);g.s=damp(g.s,ts,6,dt);
  const wb=g.b,ws=Math.min(g.s,1-wb),wr=Math.max(0,1-wb-ws),stepL=STEP('run',sp)*wr+STEP('back',sp)*wb+STEP('shuffle',sp)*ws;u.ph+=dt*sp*Math.PI/stepL;const S_=Math.min(1,sp/7.5),fade=cl(sp/1.4);
  Object.assign(GA,t);Object.assign(GB,t);Object.assign(GC,t);legsPose(GA,u.ph,S_,'run',STEP('run',sp));legsPose(GB,u.ph,S_,'back',STEP('back',sp));legsPose(GC,u.ph,S_,'shuffle',.42);
  for(const k of GK){const m=(GA[k]??0)*wr+(GB[k]??0)*wb+(GC[k]??0)*ws,b0=t[k]??J0[k]??0;t[k]=b0+(m-b0)*fade}}
 /* a critically damped spring: eases in and out instead of snapping, and stays steady at any frame rate */
 function spr(o,v,k,tgt,st,dt){if(o[k]===undefined){o[k]=tgt;v[k]=0;return}if(!dt)return;const om=2/st,x=om*dt,ex=1/(1+x+.48*x*x+.235*x*x*x),ch=o[k]-tgt,tmp=((v[k]||0)+om*ch)*dt;v[k]=((v[k]||0)-om*tmp)*ex;o[k]=tgt+(ch+tmp)*ex}
 /* two-bone reach: angles that put the hand on point P (in the torso's frame) */
 const AU=.36,AF=.33;let CURJ=null;
 function plant(t,both){const lh=Math.max(legH(t.hl,t.kl),legH(t.hr,t.kr)),a=-t.lean,c=Math.cos(a),s_=Math.sin(a),sx=-.53*Math.sin(t.lean);
  for(const side of both?[0,1]:[1]){const gx=sx+.07,gy=-lh+.05-.06,gz=(side?.37:-.37)*.72;reach(side,{x:gx*c-gy*s_,y:gx*s_+gy*c,z:gz},t)}}
 function reach(side,P,t,w=1){const sz=side?.37:-.37,dx=P.x,dy=P.y-.53,dz=P.z-sz,rho=Math.hypot(dy,dz)||1e-4;let L=Math.max(.08,Math.min(AU+AF-.005,Math.hypot(dx,dy,dz)));
  let x=Math.atan2(-dz,-dy),be=Math.atan2(dx,rho);const x2=Math.atan2(dz,dy),be2=Math.atan2(dx,-rho);
  const ga=Math.acos(Math.max(-1,Math.min(1,(AU*AU+AF*AF-L*L)/(2*AU*AF)))),de=Math.acos(Math.max(-1,Math.min(1,(AU*AU+L*L-AF*AF)/(2*AU*L)))),K=side?'r':'l';
  /* the arm can bend two ways to reach the same point: keep whichever is closer to where the arm already is, so it never flips */
  {const J=CURJ,an=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(J&&J['s'+K]!==undefined){const cx=side?-J['x'+K]:J['x'+K],cs=J['s'+K],d1=an(x-cx)+an(be-de-cs),d2=an(x2-cx)+an(be2-de-cs);if(d2<d1){x=x2;be=be2}}else if(Math.abs(x2)<Math.abs(x)){x=x2;be=be2}}
  t['s'+K]=t['s'+K]*(1-w)+(be-de)*w;t['x'+K]=t['x'+K]*(1-w)+(side?-x:x)*w;t['e'+K]=t['e'+K]*(1-w)+(Math.PI-ga)*w}
 let V3=null,V4=null;
 function applyBody(f,t,dt,rate){const u=f.userData,j=u.j,L=u.legs;const jv=u.jv||(u.jv={}),st=1.9/rate;for(const k of['hl','hr','kl','kr','pl','pr','lean','tw','hy','hdz','hdy','roll','al','ar'])spr(j,jv,k,t[k]??J0[k],st,dt);
  L[0].hp.rotation.set(j.pl,0,j.hl);L[1].hp.rotation.set(-j.pr,0,j.hr);L[0].kn.rotation.z=j.kl;L[1].kn.rotation.z=j.kr;L[0].an.rotation.z=-(j.hl+j.kl)*.85+j.al;L[1].an.rotation.z=-(j.hr+j.kr)*.85+j.ar;
  u.up.rotation.set(0,j.tw,j.lean);u.hd.rotation.set(0,j.hdy-j.tw*.6,-j.lean*.55+j.hdz);u.hips.rotation.set((u.bank||0)+(j.roll||0),j.hy,0);
  const lh=Math.max(legH(j.hl,j.kl),legH(j.hr,j.kr));u.hips.position.y=damp(u.hips.position.y,lh+(t.bob||0),24,dt);
  /* a fall: gravity takes him over in the direction of the hit; he gets back up slowly */
  if(u.down){if(!u.fs){u.fs=1;u.fv*=.6}u.fv+=dt*(u.F<.08?4:8.5);u.F+=u.fv*dt;if(u.F>1){u.F=1;u.fv=-u.fv*.12}}else{u.fs=0;u.fv=0;u.F=damp(u.F,0,2.4,dt)}
  if(u.F>.002){const la=u.fdir-u.ry,dx=Math.cos(la),dz=-Math.sin(la);u.tilt.quaternion.setFromAxisAngle(V3.set(dz,0,-dx).normalize(),u.F*1.42);u.tilt.position.set(-dx*.62*u.F,.16*u.F,-dz*.62*u.F)}else{u.tilt.quaternion.identity();u.tilt.position.set(0,0,0)}}
 function applyArms(f,t,dt,rate){const u=f.userData,j=u.j,A=u.arms;const jv=u.jv||(u.jv={}),st=1.9/rate;for(const k of['sl','sr','xl','xr','el','er'])spr(j,jv,k,t[k]??J0[k],st,dt);
  A[0].sh.rotation.set(j.xl,0,j.sl);A[1].sh.rotation.set(-j.xr,0,j.sr);A[0].el.rotation.z=j.el;A[1].el.rotation.z=j.er}
 function apply(f,t,dt,rate=16){if(!V3){const T=T_();V3=new T.Vector3();V4=new T.Vector3()}applyBody(f,t,dt,rate);applyArms(f,t,dt,rate)}
 /* ---------- the real body: a skinned human posed from this figure's joints ---------- */
 function athOn(f){const u=f.userData;if(u.ath||!window.ATH||!ATH.ready)return;try{const p=ATH.make({jer:'#888888',pan:'#dddddd',sock:'#333333',skin:SKIN[1],cleat:'#111111',glove:'#eeeeee',helm:'#888888',mask:'#cccccc'});f.add(p.obj);u.ath=p;athHide(f);u.dk=null}catch(e){console.warn('athlete',e)}}
 function athHide(f){f.userData.tilt.traverse(o=>{if(o.isMesh)o.visible=false})}
 const AQ={};let AV=null;
 function athDrive(f){const u=f.userData,p=u.ath;if(!p)return;const T=T_();if(!AV){AV=new T.Vector3();for(const n of ATH.ORDER)AQ[n]=new T.Quaternion()}
  const t=u.tilt.quaternion,hips=AQ['DEF-hips'].copy(t).multiply(u.hips.quaternion),up=AQ['DEF-spine.003'].copy(hips).multiply(u.up.quaternion);
  AQ['DEF-spine.001'].copy(hips).slerp(up,.35);AQ['DEF-spine.002'].copy(hips).slerp(up,.7);const hd=AQ['DEF-head'].copy(up).multiply(u.hd.quaternion);AQ['DEF-neck'].copy(up).slerp(hd,.5);
  AQ['DEF-shoulder.L'].copy(up);AQ['DEF-shoulder.R'].copy(up);
  for(const[k,s]of[[0,'L'],[1,'R']]){const a=u.arms[k],l=u.legs[k],ua=AQ['DEF-upper_arm.'+s].copy(up).multiply(a.sh.quaternion),fa=AQ['DEF-forearm.'+s].copy(ua).multiply(a.el.quaternion);AQ['DEF-hand.'+s].copy(fa);
   const th=AQ['DEF-thigh.'+s].copy(hips).multiply(l.hp.quaternion),sh=AQ['DEF-shin.'+s].copy(th).multiply(l.kn.quaternion);AQ['DEF-foot.'+s].copy(sh).multiply(l.an.quaternion)}
  AV.copy(u.hips.position).applyQuaternion(t).add(u.tilt.position);ATH.drive(p,AQ,AV);const mw=u.mo?u.mo.wL:0;if(u.mo&&(mw>.01||u.mo.wA[0]>.01||u.mo.wA[1]>.01)&&ATH.mo)ATH.mo(p,u.mo);
  /* on the captured stride, the whole body leans into turns and forward when he accelerates, pivoting at the feet */
  p.obj.rotation.x=(u.bank||0)*.85*mw;p.obj.rotation.z=u.mo&&!u.mo.idle?-Math.max(-.08,Math.min(.16,(u.acc||0)*.009))*mw:0}
 function hand(f,k,v){const u=f.userData;if(u.ath){athDrive(f);const b=u.ath.bones[k?'DEF-hand.R':'DEF-hand.L'];b.updateWorldMatrix(true,false);return b.localToWorld(v.set(0,.06,0))}return u.parts.glove[k].getWorldPosition(v)}
 /* a world point in this player's torso frame, for the reach */
 const inUp=(f,x,y,z)=>{f.userData.up.updateWorldMatrix(true,false);return f.userData.up.worldToLocal(V4.set(x,y,z))};
 const turn=(u,to,k,dt)=>{if(!dt)return;let d=to-u.ry;d=Math.atan2(Math.sin(d),Math.cos(d));const st=1.7/k,om=2/st,x=om*dt,ex=1/(1+x+.48*x*x+.235*x*x*x),v0=u.ryv||0,tmp=(v0-om*d)*dt;u.ryv=(v0-om*tmp)*ex;const r=d+(-d+tmp)*ex;u.ry+=r;u.yr=damp(u.yr||0,r/dt,12,dt)};
 /* ---------- the world ---------- */
 function world(vid,tod){const k=vid+'|'+tod;if(W&&key===k)return W;if(W){try{for(const f of figs)W.scene.remove(f);vgDispose(W.scene);W.scene.environment&&W.scene.environment.dispose()}catch(e){}}
  VG.game=1;try{W=vgWorld(vnOf(vid),tod,R)}finally{VG.game=0}key=k;const T=T_(),S_=W.scene;
  try{vgFreeze(W,S_)}catch(e){console.warn('freeze',e)}
  for(const f of figs)S_.add(f);
  ball=new T.Mesh(new T.SphereGeometry(.15,18,12),new T.MeshStandardMaterial({color:0x6e3518,roughness:.5}));ball.scale.set(1.75,1,1);ball.castShadow=true;S_.add(ball);
  const lace=new T.Mesh(new T.BoxGeometry(.16,.012,.025),new T.MeshStandardMaterial({color:0xffffff}));lace.position.y=.15;ball.add(lace);
  const ln=c=>{const m=new T.Mesh(new T.PlaneGeometry(.32,53.3),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.82,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,toneMapped:false}));m.rotation.x=-Math.PI/2;m.position.y=.1;m.renderOrder=3;S_.add(m);return m};
  los=ln(0x2f6dff);fdl=ln(0xffcf1a);
  const rg=(a,b,o)=>{const m=new T.Mesh(new T.RingGeometry(a,b,48),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:o,depthWrite:false,toneMapped:false}));m.rotation.x=-Math.PI/2;m.position.y=.11;m.renderOrder=4;S_.add(m);return m};
  ring=rg(.7,.84,.95);cring=rg(.95,1.03,.7);return W}
 function vgFreeze(W,S_){const T=T_(),ext=(W.S&&W.S.ext)||130,snap=o=>o.position.x+o.position.y*3.1+o.position.z*7.3+o.rotation.x+o.rotation.y*2.3+o.rotation.z*5.1+o.scale.x+o.scale.y+o.scale.z,
   all=[];S_.traverse(o=>{if(o!==S_)all.push([o,snap(o)])});const t0=performance.now();for(const k of[0,700,1500,4200,9000])W.tick(t0+k,16);
   const moving=new Set();for(const[o,v]of all)if(Math.abs(snap(o)-v)>1e-6){for(let p=o;p&&p!==S_;p=p.parent)moving.add(p)}
   const hasMove=o=>{let m=false;o.traverse(c=>{if(moving.has(c))m=true});return m};
   for(const c of S_.children){if(hasMove(c))continue;c.updateMatrixWorld(true);c.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false})}
   const bs=new T.Sphere();S_.traverse(o=>{if(!o.isMesh||!o.castShadow||o.isSkinnedMesh)return;const g=o.geometry;if(o.isInstancedMesh){if(!o.boundingSphere)o.computeBoundingSphere();bs.copy(o.boundingSphere).applyMatrix4(o.matrixWorld)}else{if(!g.boundingSphere)g.computeBoundingSphere();bs.copy(g.boundingSphere).applyMatrix4(o.matrixWorld)}
    if(bs.radius>ext*2.2||Math.hypot(bs.center.x,bs.center.z)-bs.radius>ext+12)o.castShadow=false})}
 /* keep the frame rate up: when frames run long, draw fewer pixels; when there is headroom again, step back up */
 const QL={lv:0,acc:0,n:0,t:0,last:0},QF=[1,.86,.74,.62,.52];
 function quality(now){const raw=now-(QL.last||now);QL.last=now;if(document.hidden||!(raw>0&&raw<250))return;QL.acc+=raw;QL.n++;if(QL.n<40)return;const avg=QL.acc/QL.n;QL.acc=QL.n=0;
  let lv=QL.lv;if(avg>20.5&&lv<QF.length-1)lv++;else if(avg<13&&lv>0&&now-QL.t>6000)lv--;if(lv===QL.lv)return;QL.lv=lv;QL.t=now;
  const base=Math.min(devicePixelRatio||1,VG.mob?1.25:1.5);R.setPixelRatio(base*QF[lv]);const c=R.domElement,w=c.clientWidth|0,h=c.clientHeight|0;if(w&&h){R.setSize(w,h,false);if(PP)PP.setSize(w*R.getPixelRatio(),h*R.getPixelRatio())}}
 function size(){const c=R.domElement,w=c.clientWidth|0,h=c.clientHeight|0,s=R.getSize(new (T_().Vector2)());if(w&&h&&(s.x!==w||s.y!==h)){R.setSize(w,h,false);if(PP)PP.setSize(w*R.getPixelRatio(),h*R.getPixelRatio())}return[w||1,h||1]}
 /* the part of the screen that isn't covered by the score bug or the controls: the camera aims into that window */
 function frameCam(w,h,base){const b=host.getBoundingClientRect(),a=host.querySelector('.arena'),d=host.querySelector('.dock');let top=0,bot=h;if(a)top=a.getBoundingClientRect().top-b.top;if(d){const r=d.getBoundingClientRect();if(r.height)bot=r.top-b.top+Math.min(60,r.height*.25)}
  const vis=Math.max(120,bot-top),vc=(top+bot)/2;cam.aspect=w/h;cam.fov=2*Math.atan(Math.tan(base*Math.PI/360)*h/vis)*180/Math.PI;cam.setViewOffset(w,h,0,h/2-vc,w,h);cam.updateProjectionMatrix()}
 /* weather: rain streaks or snow around the camera, a wet sheen or a dusting on the field, breath in the cold */
 const WX={k:null,o:null};
 function wxNow(){try{return window.WX_FORCE||(typeof S!=='undefined'&&S&&S.wx)||'clear'}catch(e){return'clear'}}
 function wxStep(dt){const k=wxNow();if(k!==WX.k||WX.sc!==W.scene){if(WX.o){for(const m of WX.o.m)m.parent&&m.parent.remove(m)}WX.o=null;WX.k=k;WX.sc=W.scene;wxTurf(null);if(k==='rain'||k==='snow')WX.o=wxMake(k)}const o=WX.o;if(!o)return;
  const fw=new (T_().Vector3)();cam.getWorldDirection(fw);const BX=o.B,cx=cam.position.x+fw.x*BX*.9,cy=Math.max(BX*.5,cam.position.y+fw.y*BX*.9),cz=cam.position.z+fw.z*BX*.9,P=o.P,N=o.N;for(let i=0;i<N;i++){let x=P[i*o.st],y=P[i*o.st+1],z=P[i*o.st+2];if(k==='rain'){y-=19*dt;x+=3*dt}else{const s=o.s[i];s.p+=dt*s.f;y-=s.v*dt;x+=(Math.sin(s.p)*.5+.6)*dt;z+=Math.cos(s.p*.8)*.35*dt}
   if(y<0||y>cy+BX||x<cx-BX||x>cx+BX||z<cz-BX||z>cz+BX){x=cx+(Math.random()*2-1)*BX;z=cz+(Math.random()*2-1)*BX;y=(y<0&&y>-.5)?cy+BX*.8:Math.random()*(cy+BX*.8)}
   P[i*o.st]=x;P[i*o.st+1]=y;P[i*o.st+2]=z;if(k==='rain'){P[i*6+3]=x-.09;P[i*6+4]=y+.55;P[i*6+5]=z}}o.g.attributes.position.needsUpdate=true}
 function wxMake(k){const T=T_(),mob=VG.mob,o={m:[],B:18};if(k==='rain'){const N=mob?1100:2600,P=new Float32Array(N*6);const gq=new T.BufferGeometry();gq.setAttribute('position',new T.BufferAttribute(P,3));const ln=new T.LineSegments(gq,new T.LineBasicMaterial({color:0xc4ccd8,transparent:true,opacity:.5,depthWrite:false}));ln.frustumCulled=false;W.scene.add(ln);o.m.push(ln);Object.assign(o,{P,N,st:6,g:gq});for(let i=0;i<N;i++){P[i*6+1]=-1}
   wxTurf('rain')}
  else{const N=mob?900:2200,P=new Float32Array(N*3),s=[];for(let i=0;i<N;i++){P[i*3+1]=-1;s.push({p:Math.random()*6,f:.6+Math.random(),v:.8+Math.random()*.9})}const gq=new T.BufferGeometry();gq.setAttribute('position',new T.BufferAttribute(P,3));const pt=new T.Points(gq,new T.PointsMaterial({map:SMK(),color:0xffffff,size:.24,transparent:true,opacity:.95,depthWrite:false}));pt.frustumCulled=false;W.scene.add(pt);o.m.push(pt);Object.assign(o,{P,N,st:3,g:gq,s});
   const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');for(let i=0;i<1300;i++){const r=3+Math.random()*20;const gr=x.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');x.setTransform(1,0,0,1,Math.random()*512,Math.random()*512);x.fillStyle=gr;x.fillRect(-r,-r,r*2,r*2)}
   const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(6,3);wxTurf('snow',tx)}return o}
 function wxTurf(k,tx){const fl=W.scene.userData.turf;if(!fl)return;const m=fl.material;if(!m.userData.wx0)m.userData.wx0={c:m.color.getHex(),r:m.roughness,rm:m.roughnessMap,e:m.emissive.getHex(),em:m.emissiveMap,ei:m.emissiveIntensity};const z=m.userData.wx0;m.color.setHex(z.c);m.roughness=z.r;m.roughnessMap=z.rm;m.emissive.setHex(z.e);m.emissiveMap=z.em;m.emissiveIntensity=z.ei;m.metalness=0;
  if(k==='rain'){m.color.multiplyScalar(.72);m.roughnessMap=null;m.roughness=.32;m.metalness=.12}else if(k==='snow'){m.color.multiplyScalar(.85);m.emissive.setHex(0xdfe6ee);m.emissiveMap=tx;m.emissiveIntensity=.3}m.needsUpdate=true}
 function draw(now,dt){quality(now);try{wxStep(Math.min(.05,dt))}catch(e){}R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=!(QL.sf=(QL.sf||0)+1&1);for(const f of figs)if(f.visible&&f.userData.ath)athDrive(f);try{slStep(now,dt)}catch(e){if(!SL.err){SL.err=1;console.warn('sideline',e)}}W.tick(now,dt*1000);if(PP)PP.render(W.scene,cam,W.post);else R.render(W.scene,cam)}
 /* between snaps: the players stand around, the camera drifts slowly over the field */
 function idle(now){raf=0;if(!R||!host||!R.domElement.isConnected){host=null;return}raf=requestAnimationFrame(idle);if(SC&&!document.hidden){const dt=Math.max(0,Math.min(.05,(now-(last||now))/1000));last=now;if(!SC.hold)scStep(now,dt);if(SC)draw(now,dt);return}if(document.hidden||now-liveAt<700)return;if(VG.fans&&now-liveAt>2500)VG.fans.hype(.3);const dt=Math.max(0,Math.min(.05,(now-(last||now))/1000));last=now;
  const [w,h]=size(),port=h>w*1.05;frameCam(w,h,port?52:42);const t=now/1000,t0x=now/900,lx=ctx?ctx.losX:50,a=(calmMotion()?0:Math.sin(t*.06)*.55)-.35,dist=port?34:30;
  /* every so often (and right after a touchdown) the camera cuts away to the crowd, the way TV does */
  const cc=SL.cut&&now>SL.cut.t0&&now<SL.cut.t1&&SL.f.find(g=>g.userData.sl.id===SL.cut.id&&g.userData.sl.role==='hc'),since=now-liveAt,cs=!cc&&!calmMotion()&&VG.fans&&(ctx&&ctx.endType==='td'&&since<7000||since>4000&&(since/1000)%17<6.5);
  if(cc){const p=cc.position,s=p.z<0?1:-1;cam.position.set(damp(cam.position.x,p.x+3.4,2.5,dt),damp(cam.position.y,1.95,2.5,dt),damp(cam.position.z,p.z+s*6.2,2.5,dt));LK.x=damp(LK.x??p.x,p.x,3,dt);LK.y=damp(LK.y??1.5,1.5,3,dt);LK.z=damp(LK.z??p.z,p.z+s*.4,3,dt);cam.lookAt(LK.x,LK.y,LK.z)}
  else if(cs){if(!LK.cs){LK.cs=1;if(VG.fans)VG.fans.cheer('home',ctx&&ctx.endType==='td'?1:.55)}const sd=LK.sd||(LK.sd=-1),hs=STG==='hs',tx=lx+Math.sin(t*.12)*14,tz=sd*(hs?26:40);
   cam.position.set(damp(cam.position.x,tx-6,1.6,dt),damp(cam.position.y,hs?3.2:6,1.6,dt),damp(cam.position.z,sd*(hs?4:8),1.6,dt));LK.x=damp(LK.x??lx,tx,1.6,dt);LK.y=damp(LK.y??0,hs?5:12,1.6,dt);LK.z=damp(LK.z??0,tz,1.6,dt);cam.lookAt(LK.x,LK.y,LK.z)}
  else{if(LK.cs){LK.cs=0;LK.sd=Math.random()<.7?-1:1}cam.position.set(damp(cam.position.x,lx-Math.cos(a)*dist,1.2,dt),damp(cam.position.y,port?20:13,1.2,dt),damp(cam.position.z,Math.sin(a)*dist,1.2,dt));LK.x=damp(LK.x??lx,lx+6,1.6,dt);LK.y=damp(LK.y??0,0,1.6,dt);LK.z=damp(LK.z??0,0,1.6,dt);cam.lookAt(LK.x,LK.y,LK.z)}
  figs.forEach((f,i)=>{if(!f.visible)return;const u=f.userData;if(u.down&&(u.upAt=(u.upAt||0)+dt)>.9)u.down=0;const t=u.down?{...u.j}:{...J0,lean:-.06+Math.sin(t0x+i)*.015};if(u.down){}else if(i%3===0){t.sl=t.sr=.15;t.xl=t.xr=.8;t.el=t.er=1.75}else if(i%5===1){t.lean=-.75;t.hl=t.hr=.75;t.kl=t.kr=-.9;t.sl=t.sr=.55;t.el=t.er=.15}apply(f,t,dt,4)});draw(now,dt)}
 /* ---------- the sidelines: head coaches in team polos, caps and headsets, a coordinator with the call sheet, players on the bench.
    They walk along with the ball and react to every play. ---------- */
 const SL={f:[],key:'',cut:null},slz=()=>STG==='hs'?27.75:28.6;let STG='hs',SC=null;
 const slSide=id=>ctx&&ctx.o&&id===ctx.o.home?-1:1;
 function slKit(f,tm,skin,ofc){const u=f.userData,T=T_(),sk=SKIN[skin%SKIN.length];u.coach=1;u.redress=()=>slKit(f,tm,skin,ofc);
  if(u.ath){ATH.dress(u.ath,{jer:ofc?'#f2f2ef':tm.p,pan:ofc?'#2b2d33':'#b9a982',sock:ofc?'#2b2d33':'#b9a982',skin:sk,cleat:'#1b1c1f',glove:sk,arm:!ofc&&scCold()?vgShade(tm.p,-.18):sk,collar:ofc?0:1,headset:ofc?0:1,helm:ofc?tm.p:vgShade(tm.p,-.15),mask:'#cccccc',stripe:tm.s,cap:1,noName:1,shades:!ofc,faceSeed:(f.id||0)*17+skin,letter:String(tm.ab||tm.name||'?')[0].toUpperCase(),abbr:'',team:tm.name||'',tp:tm.p,ts:tm.s,name:'',num:'',numC:'#ffffff',numOut:'#000000'});const k=u.ath.kit;for(const n of['pads','numF','numB'])if(k[n])k[n].visible=false}
  else{const P=u.parts;for(const k of['h','mask','face','logo','vis','num'])P[k].forEach(m=>m.visible=false);P.j.forEach(m=>m.material=new T.MeshStandardMaterial({color:ofc?0xf2f2ef:tm.p,roughness:.8}))}
  if(!u.kitX){const dk=new T.MeshStandardMaterial({color:0x15161a,roughness:.45,metalness:.35}),g=new T.Group();
   /* headset: band over the cap, a cup on each ear, the mic boom */
   const band=new T.Mesh(new T.TorusGeometry(.118,.011,6,18,Math.PI),dk);band.rotation.set(0,Math.PI/2,0);band.position.y=.03;g.add(band);
   for(const s of[-1,1]){const cup=new T.Mesh(new T.CylinderGeometry(.045,.045,.032,14),dk);cup.rotation.x=Math.PI/2;cup.position.set(0,.03,s*.122);g.add(cup)}
   const boom=new T.Mesh(new T.CylinderGeometry(.006,.006,.13,5),dk);boom.rotation.set(0,0,Math.PI/2.4);boom.position.set(.07,-.03,.125);g.add(boom);const mic=new T.Mesh(new T.SphereGeometry(.014,8,6),dk);mic.position.set(.13,-.06,.12);g.add(mic);
   g.position.set(0,.14,0);u.hd.add(g);
   /* the clipboard with the call sheet */
   const cb=new T.Group(),bd=new T.Mesh(new T.BoxGeometry(.012,.34,.25),new T.MeshStandardMaterial({color:0x6b4a2b,roughness:.7})),sh=new T.Mesh(new T.PlaneGeometry(.3,.22),new T.MeshStandardMaterial({color:0xf4f1e8,roughness:.9,side:T.DoubleSide}));sh.rotation.y=Math.PI/2;sh.position.x=.008;cb.add(bd,sh);cb.position.set(.03,-.36,0);cb.rotation.set(0,0,.25);u.arms[0].el.add(cb);u.kitX={g,cb}}}
 function slBuild(){const o=ctx.o,key=o.home+'|'+o.off+'|'+o.def+'|'+(W&&W.scene.uuid);if(SL.key===key)return;for(const f of SL.f)f.parent&&f.parent.remove(f);SL.f=[];SL.key=key;
  const ids=[o.off,o.def];for(const id of ids){const tm=TEAMS[id];if(!tm)continue;const sd=id===o.home?-1:1,h=pgH(id+'coach');
   const add=(role,xo,zo,ofc,skin)=>{const f=fig();W.scene.add(f);f.userData.sl={id,role,xo,z:sd*(slz()+zo),x:xo,ph:h%7,rx:null,idle:(h>>role.length)%3};if(role==='bp'){dress(f,tm,id===o.home,String(10+((h>>3)+Math.abs(xo|0)*7)%80),(h>>5)%5,['RB','WR','LB','CB','S'][Math.abs(xo|0)%5])}else slKit(f,tm,skin,ofc);SL.f.push(f)};
   add('hc',0,0,0,h%5);add('oc',-3.2,.6,1,(h>>4)%5);if(!VG.mob)for(let k=0;k<5;k++)add('bp',-14+k*7+(h>>k)%3,STG==='hs'?.8:2.6,0,0)}}
 const slEase=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
 function gaitPose(sp,ph){const t={...J0};if(sp<.15)return t;const run=sp>2.6,a=run?.8:.38,s=Math.sin(ph);t.hl=s*a+(run?.15:0);t.hr=-s*a+(run?.15:0);t.kl=-(run?.45+Math.max(0,-s)*1.25:.12+Math.max(0,-s)*.55);t.kr=-(run?.45+Math.max(0,s)*1.25:.12+Math.max(0,s)*.55);t.sl=-s*(run?.85:.32)+.08;t.sr=s*(run?.85:.32)+.08;t.el=t.er=run?1.5:.32;t.lean=run?-.22:-.05;return t}
 /* poses: what a coach (or a player on the bench) does with his arms */
 function slPose(u,t,now){const r=u.sl.rx,e=r?(now-r.t0)/1000:9,role=u.sl.role;let k=r&&e<r.d?r.k:null;
  if(!k){const id=role==='bp'?'hips':['fold','board','ear'][(u.sl.idle+((now/7000)|0))%3];if(id==='fold'){t.sl=t.sr=.15;t.xl=t.xr=.8;t.el=t.er=1.75}else if(id==='board'){t.sl=.55;t.xl=.25;t.el=1.95;t.sr=.25;t.er=.4;t.hdz=-.25}else if(id==='ear'){t.sl=.5;t.el=1.9;t.xl=.2;t.sr=1.15;t.xr=1.05;t.er=2.45}else{t.sl=t.sr=.35;t.xl=t.xr=.95;t.el=t.er=1.6}return}
  const w=Math.sin(e*9);if(k==='td'){if(role==='bp'){t.sl=t.sr=3;t.el=t.er=.15;u.hop=Math.abs(Math.sin(e*7))*.25}else{t.sr=2.85;t.xr=.25;t.er=.9+w*.25;t.sl=.5;t.el=1.9;u.hop=e<.6?Math.sin(e*5.2)*.18:0}}
  else if(k==='good'){t.sr=1.5+w*.15;t.xr=.2;t.er=1.9;t.sl=1.5-w*.15;t.xl=.2;t.el=1.9}
  else if(k==='bad'){if(e<1.6){t.sl=t.sr=2.55;t.xl=t.xr=1.15;t.el=t.er=2.25;t.lean=.06}else{t.sl=t.sr=.6;t.xl=t.xr=.9;t.el=t.er=1.7;t.hdz=-.35}}
  else if(k==='argue'){t.sl=t.sr=1.05+w*.12;t.xl=t.xr=1.25;t.el=t.er=.45;t.lean=-.18}
  else if(k==='timeout'){t.sr=2.95;t.er=.12;t.xr=.05;t.sl=1.6;t.xl=.1;t.el=1.55}
  else if(k==='clap'){const c=Math.abs(Math.sin(e*6));t.sl=t.sr=1.3;t.xl=t.xr=-.15+c*.45;t.el=t.er=.6}}
 function slReact(id,k,d){for(const f of SL.f){const s=f.userData.sl;if(s.id===id)s.rx={k,t0:performance.now()+(s.role==='bp'?Math.random()*200:0),d:d||2.4}}}
 function slStep(now,dt){if(!SL.f.length||!ctx)return;const bx=ctx.losX+(ctx.fx||0);
  for(const f of SL.f){const u=f.userData,s=u.sl;if(!u.ath&&window.ATH&&ATH.ready){athOn(f);if(u.redress)u.redress();else u.dk=null}if(s.scene)continue;
   const tx=Math.max(-22,Math.min(22,(s.role==='bp'?0:bx*.6)))+s.xo,d=tx-s.x,sp=Math.min(1.3,Math.abs(d)*.6)*(Math.abs(d)>.6?1:0);s.x+=Math.sign(d)*sp*dt;s.ph+=dt*sp*6;
   const t=sp>.15?gaitPose(sp,s.ph):{...J0,lean:-.04+Math.sin(now/1300+s.ph)*.015};if(sp<=.15)slPose(u,t,now);u.hop=u.hop?slEase(u.hop,0,3,dt):0;
   const face=s.z<0?-Math.PI/2:Math.PI/2,ry=sp>.15?(d>0?0:Math.PI):face;u.ry=slEase(u.ry,ry,6,dt);if(Math.abs(u.ry-ry)>3)u.ry=ry;
   f.position.set(s.x,u.hop||0,s.z);apply(f,t,dt,8);f.rotation.set(0,u.ry,0);f.updateMatrixWorld(true);if(u.ath)athDrive(f)}}
 /* ---------- cinematic moments, shot like a film ----------
    Actors steer to their marks: they speed up and slow down like people, turn with their bodies, and the stride comes from the
    ground they actually cover (the same footwork the plays use), so the feet stay planted. Hands are placed with the arm solver:
    the grip in a handshake, the cooler's handles, a hug, a hand on a teammate's shoulder.
    Each scene has a shot list: long lenses, hard cuts, eased moves with a little handheld drift, slow motion at the big beat,
    letterbox bars and a darker film grade while it plays. */
 function scPhones(sc,amt){if(sc.ph)return;let im=null;W.scene.traverse(o=>{if(o.isInstancedMesh&&o.count>400&&(!im||o.count>im.count))im=o});if(!im)return;const T=T_(),N=Math.round((VG.mob?140:380)*amt),P=new Float32Array(N*3),C=new Float32Array(N*3),m4=new T.Matrix4(),v=new T.Vector3(),ph=[];
  for(let i=0;i<N;i++){im.getMatrixAt(Math.floor(Math.random()*im.count),m4);v.setFromMatrixPosition(m4).applyMatrix4(im.matrixWorld);P[i*3]=v.x;P[i*3+1]=v.y+1.25;P[i*3+2]=v.z;ph.push({on:Math.random()<.4,t:Math.random()*2})}
  const gq=new T.BufferGeometry();gq.setAttribute('position',new T.BufferAttribute(P,3));gq.setAttribute('color',new T.BufferAttribute(C,3));const pts=new T.Points(gq,new T.PointsMaterial({map:SMK(),size:.5,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));pts.frustumCulled=false;W.scene.add(pts);sc.extra.push(pts);
  sc.ph=dt=>{for(let i=0;i<N;i++){const q=ph[i];q.t-=dt;if(q.t<0){q.on=!q.on;q.t=q.on?.6+Math.random()*3:.3+Math.random()*1.5}const b=q.on?2.4+Math.sin(sc.rt*7+i)*.4:0;C[i*3]=b;C[i*3+1]=b*.97;C[i*3+2]=b*.92}gq.attributes.color.needsUpdate=true}}
 let GM3_CUE=null;
 function scStripes(f,undo){const u=f.userData;if(u.ath&&u.ath._o)ATH.dress(u.ath,{...u.ath._o,ref:1})}
 function scCold(){try{return typeof S!=='undefined'&&S&&(S.wx==='snow'||S.sea&&S.sea.wk>10)}catch(e){return false}}
 function scBare(f,on){const p=f&&f.userData.ath;if(p&&p._o)ATH.dress(p,{...p._o,bare:on?1:0})}
 function scFig(i,tm,home,role){while(figs.length<=i){const f=fig();figs.push(f);W.scene.add(f)}const f=figs[i],u=f.userData;if(!u.ath)athOn(f);f.visible=true;const num=String(1+pgH(tm.p+i+role)%89);dress(f,tm,home,num,pgH(num+tm.p)%5,role,'');u.dk=null;return f}
 const SMK=(()=>{let tx=null;return()=>{if(tx)return tx;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.45,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);tx=new (T_().CanvasTexture)(c);return tx}})();
 const DROP=(()=>{let tx=null;return()=>{if(tx)return tx;const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(13,12,1,16,16,15);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.95)');g.addColorStop(.75,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);tx=new (T_().CanvasTexture)(c);return tx}})();
 const scA=(dx,dz)=>Math.atan2(-dz,dx),scW=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const scFwd=a=>[Math.cos(a.ry),-Math.sin(a.ry)],scRt=a=>[Math.sin(a.ry),Math.cos(a.ry)];
 function scActor(f,o={}){const u=f.userData;return{f,x:o.x??f.position.x,z:o.z??f.position.z,vx:0,vz:0,ry:o.ry??(u.ry||0),wr:0,ph:Math.random()*6,gw:null,tx:null,tz:null,sp:0,acc:o.acc||4.5,face:o.face??null,pose:o.pose||null,rate:o.rate||17,lift:0,route:null,ri:0,look:null,sl:!!u.sl,vis:1}}
 /* go to a mark, or along a route of marks [[x,z,speed],...] */
 function scGo(a,x,z,sp,acc){a.route=null;a.tx=x;a.tz=z;a.sp=sp;if(acc)a.acc=acc}
 function scRoute(a,r,acc){a.route=r;a.ri=0;a.tx=r[0][0];a.tz=r[0][1];a.sp=r[0][2];if(acc)a.acc=acc}
 const scV=()=>new (T_().Vector3)(),SV=[];for(let i=0;i<6;i++)SV.push(null);
 function scHead(a){const v=scV();a.f.userData.hd.getWorldPosition(v);return v}
 /* put a hand on a point in the world */
 function scReach(a,side,x,y,z,t,w=1){if(a.ik&&w>.05)a.ik[side]=1;const u=a.f.userData;
  /* the skinned arm is not the rig arm: measure where the visible hand landed last frame and steer the target until it lands true */
  {const p=u.ath,hb=p&&p.bones&&p.bones[side?'DEF-hand.R':'DEF-hand.L'];const C=a.ikc||(a.ikc=[[0,0,0],[0,0,0]]),P=a.ikp||(a.ikp=[null,null]),c=C[side];const q=P[side],still=q&&Math.hypot(q[0]-x,q[1]-y,q[2]-z)<.012;if(hb&&still&&w>.85){const hw=hb.getWorldPosition(scV());for(let i=0;i<3;i++)c[i]=Math.max(-.2,Math.min(.2,c[i]+([x,y,z][i]-[hw.x,hw.y,hw.z][i])*.3))}else for(let i=0;i<3;i++)c[i]*=.9;P[side]=w>.85?[x,y,z]:null;x+=c[0]*w;y+=c[1]*w;z+=c[2]*w}u.up.updateWorldMatrix(true,false);const p=u.up.worldToLocal(scV().set(x,y,z));CURJ=u.j;reach(side,p,t,w)}
 /* turn the head toward a point */
 function scLook(a,t,x,y,z){const h=a.f.position,dx=x-h.x,dz=z-h.z,c=Math.cos(a.ry),s=Math.sin(a.ry),lx=dx*c-dz*s,lz=dx*s+dz*c;t.hdy=Math.max(-1.1,Math.min(1.1,Math.atan2(-lz,lx)));const hd=Math.hypot(dx,dz)||1;t.hdz=Math.max(-.5,Math.min(.5,Math.atan2(y-1.65,hd)))}
 function scActorStep(a,t_,dt){const f=a.f,u=f.userData;
  if(a.tx!=null){let dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz);if(a.route&&a.ri<a.route.length-1&&d<Math.max(1.2,a.sp*.35)){a.ri++;const r=a.route[a.ri];a.tx=r[0];a.tz=r[1];a.sp=r[2];dx=a.tx-a.x;dz=a.tz-a.z;d=Math.hypot(dx,dz)}
   const last=!a.route||a.ri>=a.route.length-1,want=d<.03?0:last?Math.min(a.sp,Math.sqrt(2*a.acc*.7*Math.max(0,d-.02))):a.sp,wx=d>1e-4?dx/d*want:0,wz=d>1e-4?dz/d*want:0;
   let ax=wx-a.vx,az=wz-a.vz;const am=Math.hypot(ax,az),mx=a.acc*dt;if(am>mx){ax*=mx/am;az*=mx/am}a.vx+=ax;a.vz+=az}
  else{a.vx=damp(a.vx,0,5,dt);a.vz=damp(a.vz,0,5,dt)}
  a.x+=a.vx*dt;a.z+=a.vz*dt;const sp=Math.hypot(a.vx,a.vz);
  const want=sp>.5?scA(a.vx,a.vz):a.face!=null?a.face:a.ry,dr=scW(want-a.ry);a.wr=damp(a.wr,Math.max(-4.5,Math.min(4.5,dr*(sp>3?6:4.2))),9,dt);a.ry+=a.wr*dt;
  const c=Math.cos(a.ry),s=Math.sin(a.ry),vF=a.vx*c-a.vz*s,vS=a.vx*s+a.vz*c,piv=Math.abs(a.wr)*.3,gs=Math.max(sp,piv),t={...J0};
  if(gs>.04)gaitMix(t,a,gs,dt,sp>.08?vF:gs,sp>.08?vS:0);
  else{t.lean=-.035+Math.sin(t_*1.6+a.ph)*.01;t.hy=Math.sin(t_*.7+a.ph)*.03}
  f.position.set(a.x,a.lift,a.z);f.rotation.set(0,a.ry,0);u.ry=a.ry;f.updateMatrixWorld(true);
  a.sp_=sp;const AK=['sl','sr','xl','xr','el','er'],LK2=['hl','hr','kl','kr','lean'],b4={};for(const k of AK)b4[k]=t[k];for(const k of LK2)b4[k]=t[k];a.ik=[0,0];
  if(a.look){const L=a.look();if(L)scLook(a,t,L.x,L.y,L.z)}if(a.pose)a.pose(t,t_,sp,a);
  /* the captured walk, jog, sprint and idle loops carry the body; a limb the scene is directing (a grip, a hug, a pose) is left to it */
  if(window.ATH&&ATH.cycle&&u.ath){const armB=[a.ik[0]||t.sl!==b4.sl||t.xl!==b4.xl||t.el!==b4.el,a.ik[1]||t.sr!==b4.sr||t.xr!==b4.xr||t.er!==b4.er],legB=a.lift>.005||LK2.some(k=>Math.abs((t[k]??0)-(b4[k]??0))>.02)||a.noMo;
   const m=u.mo||(u.mo={wL:0,wA:[0,0],ph:0,sp:0,it:a.ph,idle:null}),idl=!legB&&sp<.3?(a.talk?'Idle_Talking_Loop':'Idle_Loop'):null;if(idl!==m.idle){m.idle=idl;m.wL=0;m.wA[0]=m.wA[1]=0}m.it+=dt;
   const wt=legB?0:idl?1:Math.max(0,Math.min(1,(sp-.3)/.7));m.wL=damp(m.wL,wt,8,dt);for(let s2=0;s2<2;s2++)m.wA[s2]=damp(m.wA[s2],armB[s2]?0:wt,14,dt);m.sp=sp;m.ph+=dt*sp/ATH.cycle(Math.max(.3,sp))}
  if(u.ath&&u.ath.kit.fx&&u.ath.kit.fx.on&&ATH.face){a.bk=(a.bk??(.5+Math.random()*3))-dt;let bl=false;if(a.bk<0){bl=a.bk>-.12;if(a.bk<-.12)a.bk=1.8+Math.random()*3.6}const e=a.expr?{...(a.expr(t_,a)||{})}:{};if(a.talk&&e.open==null)e.open=Math.max(0,Math.sin(t_*10.5+a.ph*3)*.45+Math.sin(t_*5.9+a.ph)*.3+.05);ATH.face(u.ath,{...e,blink:bl||e.blink})}
  apply(f,t,dt,a.rate);f.updateMatrixWorld(true);if(a.sl&&u.ath)athDrive(f)}
 /* crew in plain clothes (photographers): no pads, no numbers, a cap; put back to a player's kit afterward */
 function scCrew(f,jer,pan,skin,sc){const u=f.userData;if(!u.ath)return;ATH.dress(u.ath,{jer,pan,sock:pan,skin:SKIN[skin%SKIN.length],cleat:'#1b1c1f',glove:SKIN[skin%SKIN.length],arm:SKIN[skin%SKIN.length],helm:'#222',mask:'#222',stripe:'#222',cap:1,noName:1,faceSeed:(f.id||0)*31+skin,letter:'',abbr:'',team:'',tp:jer,ts:jer,name:'',num:'',numC:'#fff',numOut:'#000'});const k=u.ath.kit;for(const n of['pads','numF','numB'])if(k[n])k[n].visible=false;
  const T=T_(),g=new T.Group(),bm=new T.MeshStandardMaterial({color:0x101113,roughness:.35,metalness:.4}),b=new T.Mesh(new T.BoxGeometry(.12,.1,.15),bm),l=new T.Mesh(new T.CylinderGeometry(.04,.045,.16,12),bm);l.rotation.z=Math.PI/2;l.position.x=.13;g.add(b,l);g.position.set(.17,0,0);u.hd.add(g);sc.undo.push(()=>{g.parent&&g.parent.remove(g);for(const n of['pads','numF','numB'])if(k[n])k[n].visible=true;u.dk=null});return g}
 /* ---------- the camera ---------- */
 function scShoot(sc,t,dt,w,h){const S=sc.shots;let k=0;while(k<S.length-1&&t>=S[k+1].t)k++;const sh=S[k],lt=t-sh.t,r=sh.f(lt,sc),cut=sc.shot!==k;sc.shot=k;
  if(cut||!sc.cp){sc.cp=r.p.slice();sc.cl=r.l.slice();sc.cf=r.fov}else{const kk=r.k??0;for(let i=0;i<3;i++){sc.cp[i]=kk?damp(sc.cp[i],r.p[i],kk,dt):r.p[i];sc.cl[i]=kk?damp(sc.cl[i],r.l[i],kk*1.3,dt):r.l[i]}sc.cf=damp(sc.cf,r.fov,3,dt)}
  if(W&&W.post){const f=sc.cf,dw=r.dof!=null?r.dof:f<=17?.95:f<=24?.6:f<=30?.25:0;W.post.dof=damp(W.post.dof||0,dw,cut?40:4,dt);W.post.fr=f<=17?.16:.24;W.post.fl=.4;const sl=sc.ts(sc.t);W.post.mb=sl<.75?.6*(1-sl):0}
  const hh=(r.hh??.02),q=sc.rt;const n=(a,b,c)=>Math.sin(q*a+b)*.6+Math.sin(q*a*2.13+c)*.3+Math.sin(q*a*4.7+b+c)*.1;
  cam.position.set(sc.cp[0]+n(.9,.3,1.1)*hh,sc.cp[1]+n(1.1,2.1,.4)*hh*.8,sc.cp[2]+n(.8,4.2,2.7)*hh);LK.x=sc.cl[0]+n(.7,1.7,.9)*hh*.6;LK.y=sc.cl[1]+n(.95,.2,3.3)*hh*.5;LK.z=sc.cl[2]+n(.6,3.1,.5)*hh*.6;cam.lookAt(LK.x,LK.y,LK.z);
  /* the lens is given as a 16:9 frame; a tall phone screen keeps most of that width */
  const asp=w/h,f=sc.cf*Math.pow(Math.max(1,(16/9)/asp),.55);cam.aspect=asp;cam.clearViewOffset();cam.fov=Math.min(75,f);cam.updateProjectionMatrix()}
 /* ---------- scene setup ---------- */
 function scOverlay(sc,cap){const el=document.createElement('div');el.className='scx';el.innerHTML=`<i class="lb t"></i><i class="lb b"></i><i class="fd"></i>${cap?`<b class="cap">${cap}</b>`:''}<span class="sk">Tap to skip</span>`;host.append(el);host.classList.add('cine');requestAnimationFrame(()=>el.classList.add('on'));sc.ov=el;return el}
 function scene(kind,o){return new Promise(res=>{try{if(!R||!host||!R.domElement.isConnected||!W||!ctx){res(false);return}}catch(e){res(false);return}
  if(SC)SC.end(false);const T=T_(),tm=TEAMS[o.team],op=TEAMS[o.opp]||tm,home=o.team===ctx.o.home,sd=home?-1:1,A=[],extra=[],undo=[],ev=[];
  const sc={kind,t:0,rt:0,last:performance.now(),A,extra,undo,ev,shots:[],dur:8,ts:()=>1,upd:null,o,sd,
   end(v){if(SC!==sc)return;SC=null;for(const m of extra)m.parent&&m.parent.remove(m);for(const f of undo)try{f()}catch(e){}for(const a of A){a.f.userData.mo=null;a.lift=0;if(a.f.userData.sl){a.f.userData.sl.scene=0;const s=a.f.userData.sl;s.x=a.x}}host&&host.removeEventListener('pointerdown',skip);LK.cs=0;
    if(W&&W.post&&sc.post){Object.assign(W.post,sc.post);W.post.dof=W.post.fl=W.post.mb=0}const ov=sc.ov;if(ov){ov.classList.add('out');setTimeout(()=>{ov.remove()},700)}host&&host.classList.remove('cine');res(v)}};
  const skip=()=>sc.end(true);const at=(t,fn)=>ev.push({t,fn});sc.at=at;
  for(let i=0;i<figs.length;i++)figs[i].visible=false;
  /* the field markings of the game (scrimmage line, first-down line, rings, ball) stay out of the film */
  for(const m of[los,fdl,ring,cring,ball])if(m){const v=m.visible;m.visible=false;undo.push(()=>{m.visible=v})}
  const hcOf=id=>SL.f.find(f=>f.userData.sl.id===id&&f.userData.sl.role==='hc'),ocOf=id=>SL.f.find(f=>f.userData.sl.id===id&&f.userData.sl.role==='oc');
  const useSL=(f,x,z,ry)=>{const s=f.userData.sl;s.scene=1;{const hs=f.userData.ath&&f.userData.ath.kit.headset;if(hs&&hs.visible&&/shake|bath|press|trophy|locker/.test(kind)){hs.visible=false;undo.push(()=>{hs.visible=true})}const sh=f.userData.ath&&f.userData.ath.kit.shades;if(sh&&sh.visible&&/press|locker/.test(kind)){sh.visible=false;undo.push(()=>{sh.visible=true})}}const kx=f.userData.kitX;if(kx&&kx.cb){kx.cb.visible=false;undo.push(()=>{kx.cb.visible=true})}const a=scActor(f,{x,z,ry});A.push(a);return a};
  const add=(f,x,z,ry,o2)=>{const a=scActor(f,{x,z,ry,...o2});A.push(a);return a};
  const mob=VG.mob,cheer=(k,v)=>{try{VG.fans&&VG.fans.cheer(k,v)}catch(e){}},hype=v=>{try{VG.fans&&VG.fans.hype(v)}catch(e){}};
  /* each scene's sound and crowd cues */
  const hs_=home?'home':'away',SN={runout:[[.12,'sting'],[2.3,'swell'],[2.36,'boom'],[2.45,'$',()=>{hype(1);cheer(hs_,1);scPhones(sc,1)}],[5.7,'swell'],[9.4,'$',()=>{cheer(hs_,1);Snd.play('swell')}]],
   half:[[.12,'soft'],[.4,'crowd']],shake:[[.12,'soft'],[.7,'crowd'],[1,'$',()=>scPhones(sc,.45)]],bath:[[.12,'sting'],[2.9,'slosh'],[4.1,'slosh'],[5.3,'slosh'],[6.4,'slosh'],[1,'$',()=>scPhones(sc,.6)]],
   trophy:[[.1,'sting'],[.5,'swell'],[.6,'$',()=>{hype(1);cheer(hs_,1);scPhones(sc,1)}],[1.2,'boom'],[4.5,'swell'],[8,'swell']],press:[[.1,'click'],[.5,'click']],locker:[[.1,'soft']],flag:[[.1,'soft'],[1.7,'whoosh'],[3.6,'whistle']],argue:[[.1,'whistle'],[.5,'crowd']],tout:[[.1,'whistle'],[.6,'crowd']]};sc.snd=(SN[kind]||[]).map(x=>[...x]);
  const SZ=26.65,side=z=>sd*z;
  /* ===== the run out of the tunnel ===== */
  if(kind==='runout'){sc.dur=11.8;const HX=-30,HZ=side(SZ-5.2);const roles=['LB','QB','RB','WR','WR','TE','LB','CB','CB','S','DL','OL'],N=mob?8:12,TX=-63.2,TZ=side(19);
   for(let i=0;i<N;i++){const f=scFig(i,tm,home,roles[i]),row=Math.floor(i/4),col=i%4,x0=TX-row*1.1-(i?0:-1.4),z0=TZ+(col-1.5)*1.05+(row%2)*.4,ph=i*1.7;
    const a=add(f,x0,z0,0,{acc:9,rate:18});a.idle=1;
    a.pose=(t,tt,sp,a)=>{if(a.idle){const e=tt*6.5+ph,b=Math.max(0,Math.sin(e));a.lift=b*.11;t.lean=-.32;t.kl=t.kr=-.75+b*.35;t.hl=t.hr=.55-b*.2;t.sl=.5+Math.sin(e+1)*.35;t.sr=.5-Math.sin(e+1)*.35;t.el=t.er=1.6;if(i%3===1&&Math.sin(tt*1.3+ph)>.5){t.sr=2.7;t.er=.5+Math.sin(tt*9)*.3;t.xr=.2}}
     else if(a.gather){const e=tt*6.2+ph*.2,b=Math.max(0,Math.sin(e));a.lift=b*.22;t.kl=t.kr=-.5-(1-b)*.4;t.hl=t.hr=.35;t.sl=t.sr=2.6+b*.3;t.el=t.er=.4;t.xl=t.xr=.25;t.lean=-.1}
     else{a.lift=damp(a.lift,0,10,1/60);if(a.gat&&a.route&&a.ri>=a.route.length-1&&Math.hypot(a.x-a.gat[0],a.z-a.gat[1])<.35&&sp<1.2){a.gather=1;a.face=scA(HX-a.x,HZ-a.z)}}
     if(i===0&&sc.flag){const P=sc.flagP;if(P){scReach(a,1,P[0].x,P[0].y,P[0].z,t);scReach(a,0,P[1].x,P[1].y,P[1].z,t)}}};
    const lane=(col-1.5)*1.6,rel=2.35+(i?.25+i*.11+(i%3)*.06:0),ang=i/N*Math.PI*2+.3,gx=HX+Math.cos(ang)*(1.5+(i%2)*.45),gz=HZ+Math.sin(ang)*(1.3+(i%2)*.4);
    at(rel,()=>{a.idle=0;a.lift=0;a.gat=[gx,gz];scRoute(a,[[-51,TZ-side(3.5)+lane*1.1,8.2],[-40,side(15)+lane*.8,7.8],[gx,gz,4.2]],8.5)});
    }
   /* the flag */
   const fl=new T.Group(),pole=new T.Mesh(new T.CylinderGeometry(.022,.022,3.0,6),new T.MeshStandardMaterial({color:0xd8d8d8,metalness:.7,roughness:.3}));pole.position.y=1.5;fl.add(pole);
   const cg=new T.PlaneGeometry(1.9,1.2,14,6);cg.translate(.95,0,0);const cloth=new T.Mesh(cg,new T.MeshStandardMaterial({color:tm.p,side:T.DoubleSide,roughness:.75,emissive:tm.p,emissiveIntensity:.12}));cloth.position.y=2.4;fl.add(cloth);
   const cg2=new T.PlaneGeometry(1.9,.18,14,1);cg2.translate(.95,0,0);const st_=new T.Mesh(cg2,new T.MeshStandardMaterial({color:tm.s||'#ffffff',side:T.DoubleSide,roughness:.75}));st_.position.set(0,2.62,.006);fl.add(st_);fl.userData={cloth,st_};W.scene.add(fl);extra.push(fl);sc.flag=fl;sc.flagP=null;
   /* fog machines fill the tunnel mouth, then the team bursts through it */
   const smk=[],NS=mob?22:40;for(let k=0;k<NS;k++){const tint=k%5===0?new T.Color(tm.p).lerp(new T.Color(0xffffff),.55):new T.Color(0xe4e7ec);const sp=new T.Sprite(new T.SpriteMaterial({map:SMK(),color:tint,transparent:true,opacity:0,depthWrite:false,rotation:Math.random()*6}));
    sp.position.set(TX-2.6+Math.random()*3.6,.2+Math.random()*2.2,TZ+(Math.random()-.5)*6);const s=2.5+Math.random()*3;sp.scale.set(s,s,1);sp.userData={s,vx:(Math.random()-.3)*.4,vy:.05+Math.random()*.12,vz:(Math.random()-.5)*.3,born:Math.random()*1.6,spin:(Math.random()-.5)*.2};W.scene.add(sp);extra.push(sp);smk.push(sp)}
   const jets=[];if(STG!=='hs')for(const jz of[TZ-5,TZ+4])for(let k=0;k<(mob?8:14);k++){const sp=new T.Sprite(new T.SpriteMaterial({map:SMK(),color:STG==='pro'&&k%3===0?0xffb060:0xf4f6f8,transparent:true,opacity:0,depthWrite:false,blending:STG==='pro'&&k%3===0?T.AdditiveBlending:T.NormalBlending}));sp.position.set(TX+3,0,jz);sp.userData={jz,k,b:2.35+(k%7)*.05+(k>6?.75:0)};W.scene.add(sp);extra.push(sp);jets.push(sp)}
   const hc=hcOf(o.team);let ca=null;if(hc){ca=useSL(hc,TX-1.3,TZ,0);ca.rate=16;at(5.6,()=>scRoute(ca,[[-52,TZ,1.7],[HX+2,HZ+side(2.6),1.7]],2.5));
    ca.pose=(t,tt,sp,a)=>{if(sp>.3&&tt>6.4&&tt<8.8){const e=Math.max(0,Math.sin(tt*7));const h=scHead(a),fw=scFwd(a),rt=scRt(a);const px=h.x+fw[0]*.24,pz=h.z+fw[1]*.24,py=h.y-.5;scReach(a,1,px+rt[0]*(.04+e*.1),py,pz+rt[1]*(.04+e*.1),t);scReach(a,0,px-rt[0]*(.04+e*.1),py,pz-rt[1]*(.04+e*.1),t)}else if(tt>=9.4){t.sr=2.75;t.xr=.15;t.er=.35}}}
   sc.upd=(t,dt)=>{const L=A[0];
    /* the flag rides in the leader's hands and streams behind him */
    if(L){const fw=scFwd(L),rt=scRt(L),sp=L.sp_||0,bx=L.x+fw[0]*.28+rt[0]*.32,bz=L.z+fw[1]*.28+rt[1]*.32;fl.position.set(bx,.6+L.lift*.6,bz);fl.rotation.set(0,L.ry+Math.PI,0);fl.rotateZ(Math.min(.32,sp*.04));fl.updateMatrixWorld(true);
     sc.flagP=[pole.localToWorld(scV().set(0,-.55,0)),pole.localToWorld(scV().set(0,-1.05,0))];
     const amp=.06+Math.min(1,sp/7)*.22,fr=4+Math.min(1,sp/7)*7;for(const m of[cloth,st_]){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,Math.sin(x*2.9-t*fr+y*.8)*amp*(x/1.9)+Math.sin(x*5.3-t*fr*1.6)*.03*(x/1.9));p.setY(i,y)}p.needsUpdate=true;m.geometry.computeVertexNormals()}}
    for(const m of smk){const u=m.userData,e=t-u.born;if(e<0)continue;let op=Math.min(.42,e*.32);if(t>2.4)op*=Math.max(0,1-(t-2.4)/5.5);
     for(const a of A){const dx=m.position.x-a.x,dz=m.position.z-a.z,d=Math.hypot(dx,dz);if(d<1.8&&(a.sp_||0)>2){const k=(1.8-d)/1.8*dt*a.sp_*.55;u.vx+=dx/(d||1)*k+.12*k;u.vz+=dz/(d||1)*k;u.vy+=k*.3}}
     u.vx*=1-dt*.4;u.vz*=1-dt*.4;m.position.x+=u.vx*dt;m.position.y+=u.vy*dt;m.position.z+=u.vz*dt;const s=u.s*(1+Math.max(0,t-2.4)*.18);m.scale.set(s,s,1);m.material.rotation+=u.spin*dt;m.material.opacity=op}
    for(const m of jets){const u=m.userData,e=t-u.b;if(e<0||e>1.3){m.material.opacity=0;continue}const k=e/1.3;m.position.set(TX+3+Math.sin(u.k)*.2,e*9*(1-k*.45),u.jz+Math.cos(u.k*1.7)*.2);const s=.6+k*3.2;m.scale.set(s,s,1);m.material.opacity=(1-k)*.8}};
   at(.05,()=>hype(.75));at(2.35,()=>{cheer(home?'home':'away',1);hype(1);try{Snd.play('crowd')}catch(e){}});
   sc.ts=t=>t<2.45?1:t<2.75?1-(t-2.45)/.3*.58:t<3.75?.42:t<4.35?.42+(t-3.75)/.6*.58:1;
   const cen=()=>{let x=0,z=0,n=0;for(const a of A)if(a.f!==hc){x+=a.x;z+=a.z;n++}return[x/n,z/n]};
   sc.shots=[{t:0,f:lt=>({p:[-52.8-lt*.9,.8,TZ-side(4.5)],l:[TX,1.35,TZ],fov:26,hh:.018})},
    {t:2.45,f:(lt)=>{const L=A[0];return{p:[L.x+5+lt*1.1,.85,L.z-side(1.5)],l:[L.x,1.45,L.z],fov:30,hh:.035}}},
    {t:4.7,f:(lt)=>{const c=cen();return{p:[-36+lt*2.4,13-lt*1.4,side(-7)],l:[c[0]+3,0,c[1]],fov:36,k:3,hh:.015}}},
    {t:7.3,f:(lt)=>{const a=ca||A[0];return{p:[a.x+3.5,1.6,a.z-side(9.5)],l:[a.x,1.55,a.z],fov:15,k:4,hh:.03}}},
    {t:9.5,f:(lt)=>{const an=lt*.16-.3;return{p:[HX+Math.sin(an)*5,1.25,HZ-side(Math.cos(an)*5)],l:[HX,1.45,HZ],fov:30,k:3,hh:.03}}}]}
  /* ===== halftime: off the field and up the tunnel ===== */
  else if(kind==='half'){sc.dur=9.4;const TX=-62.6,TZ=side(19.5);const roles=['QB','RB','WR','TE','LB','CB','S','DL','OL','WR'],N=mob?7:10;
   for(let i=0;i<N;i++){const f=scFig(i,tm,home,roles[i]),x0=-54+i*4.4+((i*37)%5),z0=side(9+((i*13)%9)),a=add(f,x0,z0,Math.PI,{acc:2.5,rate:15});const spd=1.25+((i*7)%5)*.12;
    scGo(a,TX+(i%3)*.8,TZ+(i%3-1)*1.1,spd);a.pose=(t,tt,sp,a)=>{t.hdz-=.18;if(a.mate){const m=a.mate,mh=scHead(m),rt=scRt(m),s=a.mside;scReach(a,s,mh.x-rt[0]*.22*(s?-1:1),mh.y-.33,mh.z-rt[1]*.22*(s?-1:1),t)}}}
   for(let i=0;i+1<A.length;i+=3){const a=A[i],b=A[i+1];b.x=a.x+.2;b.z=a.z+.75*(i%2?1:-1);b.tx=a.tx;b.tz=a.tz+.75*(i%2?1:-1);b.sp=a.sp;b.acc=a.acc;a.mate=b;const c=Math.cos(Math.PI),s=Math.sin(Math.PI),lz=(b.x-a.x)*s+(b.z-a.z)*c;a.mside=lz>0?1:0}
   const op_=[];for(let i=0;i<(mob?3:6);i++){const f=scFig(N+i,op,!home,roles[i]),a=add(f,8+i*5,side(-3-i*2),0,{acc:2.5,rate:15});scGo(a,62.6,side(-19.5),1.4+i*.08);op_.push(a)}
   const hc=hcOf(o.team),oc=ocOf(o.team);let ha=null,oa=null;
   if(hc){ha=useSL(hc,-30,side(15),Math.PI);scGo(ha,TX,TZ-side(.6),1.55,2);ha.look=()=>oa?scHead(oa):null;ha.expr=tt=>Math.sin(tt*.9)>-.2?{open:Math.max(0,Math.sin(tt*10.3)*.45+Math.sin(tt*6.1)*.25+.05)}:{squint:.3};ha.pose=(t,tt,sp,a)=>{const e=tt*2.3;if(Math.sin(tt*.9)>-.2){t.sr=.9+Math.sin(e)*.15;t.xr=.45;t.er=1.35+Math.sin(e*1.7)*.35}}}
   if(oc){oa=useSL(oc,-29.4,side(16.1),Math.PI);scGo(oa,TX,TZ+side(.5),1.55,2);oa.expr=tt=>Math.sin(tt*.9)<=-.2?{open:Math.max(0,Math.sin(tt*9.7)*.4+Math.sin(tt*5.3)*.25+.05)}:{smile:.15};oa.pose=(t,tt)=>{t.sl=.55;t.xl=.25;t.el=1.95;t.hdz=-.1}}
   at(.05,()=>{hype(.35)});
   sc.shots=[{t:0,f:lt=>({p:[-8-lt*1.6,15.5,side(-30)],l:[-30-lt*1.8,0,side(11)],fov:30,hh:.012})},
    {t:2.9,f:lt=>{const a=ha||A[0];return{p:[a.x-5.2,1.62,a.z-side(7.2)],l:[a.x-.2,1.5,a.z+side(.55)],fov:17,k:4,hh:.028}}},
    {t:6.1,f:lt=>({p:[-44-lt*.6,1.7,side(10.5)],l:[TX,1.45,TZ],fov:24,hh:.022})}]}
  /* ===== the handshake at midfield ===== */
  else if(kind==='shake'){sc.dur=12.8;const H=[hcOf(o.team),hcOf(o.opp)];if(!H[0]||!H[1]){SC=null;res(false);return}
   const won=o.won,za=sd,M={x:.4,z:side(-1.2)},G=.37,ra=[za,0];/* A comes from his sideline (z sign sd), B from the other */
   const A1=useSL(H[0],M.x-.18*za-1.6,M.z+za*10.2,scA(0,-za)),B1=useSL(H[1],M.x+.18*za+1.2,M.z-za*9.8,scA(0,za));
   {const wA=won?A1:B1,lA=won?B1:A1;wA.expr=tt=>{const e=sc.met!=null?tt-sc.met:-1;return e<0?{smile:.35}:e<4.2?{smile:.9,open:e<1.6?Math.max(0,Math.sin(tt*9)*.4+.1):Math.max(0,Math.sin(tt*7)*.5+.15),squint:.5}:{smile:.7,squint:.4}};lA.expr=tt=>{const e=sc.met!=null?tt-sc.met:-1;return e<0?{}:e<4.2?{smile:.35,open:e>.4&&e<2.2?Math.max(0,Math.sin(tt*8.5)*.35):0}:{smile:.15}}}
   /* their marks: square to each other, offset so the right hands line up */
   const mA={x:M.x-.15*za,z:M.z+za*G},mB={x:M.x+.15*za,z:M.z-za*G},P=()=>({x:M.x,y:1.13,z:M.z});
   at(.35,()=>scGo(A1,mA.x,mA.z,1.7,1.6));at(.55,()=>scGo(B1,mB.x,mB.z,1.65,1.6));A1.face=scA(0,-za);B1.face=scA(0,za);
   const W_=won?A1:B1,L_=won?B1:A1;sc.met=null;
   const shake=(me,other,mine)=>(t,tt,sp,a)=>{const m=sc.met,d=Math.hypot(me.x-other.x,me.z-other.z);
    if(m==null){if(d<3.2){const w=Math.max(0,Math.min(1,(3.2-d)/2.2)),p=P();scReach(a,1,p.x,p.y-.08*(1-w),p.z,t,w*.85)}return}
    const e=tt-m,p=P(),rt=scRt(a),fw=scFwd(a);
    if(e<1.5){const pump=Math.sin(e*Math.PI*2*1.9)*.045*Math.max(0,1-e/1.5);scReach(a,1,p.x,p.y+pump,p.z,t);if(mine&&e>.35){scReach(a,0,p.x-rt[0]*.12+fw[0]*.02,p.y+.06,p.z-rt[1]*.12+fw[1]*.02,t,Math.min(1,(e-.35)*3))}t.hdz=.04}
    else if(e<3.3){const k=Math.min(1,(e-1.5)*2.5)*Math.min(1,(3.3-e)*3),oh=scHead(other),ofw=scFwd(other),pat=Math.max(0,Math.sin((e-1.7)*Math.PI*2*2.1))*.07*(e>1.8&&e<2.9?1:0);
     scReach(a,1,(p.x+oh.x)/2*0+p.x,p.y+.12*k,p.z,t);scReach(a,0,oh.x-ofw[0]*(.16+pat)-rt[0]*.12,oh.y-.42,oh.z-ofw[1]*(.16+pat)-rt[1]*.12,t,k);t.lean=-.03-.14*k;t.hdy=(mine?.35:-.35)*k;t.hdz=-.12*k}
    else if(e<4.1){const k=Math.max(0,1-(e-3.3)/.8);scReach(a,1,p.x,p.y,p.z,t,k*.9);if(mine){t.sr=Math.max(t.sr,1.1*(1-k));}}
    else if(mine&&e<5){t.sr=1.15;t.xr=.1;t.er=.15}};
   A1.pose=shake(A1,B1,won);B1.pose=shake(B1,A1,!won);A1.look=()=>scHead(B1);B1.look=()=>scHead(A1);A1.rate=B1.rate=19;
   /* after: the winner heads for his players, the photographers trail him; the other coach walks off */
   const crew=[],NC=mob?2:4;for(let i=0;i<NC;i++){const f=scFig(i,tm,home,'WR');scCrew(f,['#202226','#3a3f47','#15171a','#2b2f36'][i],'#2a2d33',(i*2+1)%5,sc);const ang=(i/NC-.5)*1.6,a=add(f,W_.x+Math.sin(ang)*5,W_.z-(won?za:-za)*-1*Math.cos(ang)*5+(won?-za:za)*0,0,{acc:3,rate:16});a.crew=1;a.ang=ang;a.flashT=1+i*.37;
    a.look=()=>{const h=scHead(W_);return h};a.pose=(t,tt,sp,a)=>{const h=scHead(a),fw=scFwd(a),rt=scRt(a);scReach(a,1,h.x+fw[0]*.2-rt[0]*.02,h.y-.04,h.z+fw[1]*.2-rt[1]*.02,t);scReach(a,0,h.x+fw[0]*.3+rt[0]*.06,h.y-.1,h.z+fw[1]*.3+rt[1]*.06,t);t.hdz=Math.min(t.hdz,.05)};crew.push(a)}
   /* players come together: handshakes, a hug, and a few kneel for the prayer at midfield */
   const ps=[],NP=mob?6:12;for(let i=0;i<NP;i++){const mine=i%2===0,f=scFig(NC+i,mine?tm:op,mine?home:!home,['QB','WR','LB','CB','RB','S','TE','DL','OL','LB','WR','CB'][i]);let a;
    if(i>=NP-4){const ang=(i-(NP-4))/4*Math.PI*2+.4,cx=-9,cz=side(-4);a=add(f,cx+Math.cos(ang)*.95,cz+Math.sin(ang)*.95,scA(-Math.cos(ang),-Math.sin(ang)),{rate:14});a.pose=t=>{Object.assign(t,KNEES);t.sl=t.sr=.35;t.el=t.er=1.9;t.xl=t.xr=.5;t.hdz=-.45;t.lean=-.35}}
    else{const pr=i>>1,px=-15+pr*7+((pr*3)%2),pz=side(1+((pr*5)%3)*2.4),off=mine?-1:1;a=add(f,px+off*7,pz+off*za*3,0,{rate:17,acc:3});const meet={x:px+off*.4,z:pz+off*.09*za};a.meet=meet;at(.2+pr*.3,()=>scGo(a,meet.x,meet.z,1.55+pr*.05,2));a.pp=pr}
    if(i>=NP-4||i%3===0){scBare(f,1);undo.push(()=>scBare(f,0))}a.expr=()=>({smile:i>=NP-4?0:.6});ps.push(a)}
   for(let i=0;i+1<NP-4;i+=2){const a=ps[i],b=ps[i+1];a.face=scA(b.meet.x-a.meet.x,b.meet.z-a.meet.z);b.face=scA(a.meet.x-b.meet.x,a.meet.z-b.meet.z);const hug=(i>>1)%2===1;
    const mk=(me,ot,lead)=>(t,tt,sp,x)=>{const d=Math.hypot(me.x-ot.x,me.z-ot.z);if(d>1.4)return;const k=Math.max(0,Math.min(1,(1.4-d)/.5)),m={x:(me.x+ot.x)/2,z:(me.z+ot.z)/2};
     if(!me.metT&&d<.98)me.metT=tt;const e=me.metT?tt-me.metT:0;if(e>3.4)return;const rt=scRt(me);
     if(hug&&e>.8){const oh=scHead(ot),ofw=scFwd(ot),kk=Math.min(1,(e-.8)*3)*Math.min(1,(3.2-e)*3);scReach(me,0,oh.x-ofw[0]*.17-rt[0]*.1,oh.y-.45,oh.z-ofw[1]*.17-rt[1]*.1,t,Math.max(0,kk));scReach(me,1,oh.x-ofw[0]*.15+rt[0]*.12,oh.y-.5,oh.z-ofw[1]*.15+rt[1]*.12,t,Math.max(0,kk));t.lean=-.12*kk}
     else{const pump=e<1.4?Math.sin(e*12)*.04:0;scReach(me,1,m.x+rt[0]*.17*0,1.02+pump,m.z,t,k*(e<1.8?1:Math.max(0,1-(e-1.8)*2)))}
     if(me.metT&&e>3.0&&!me.gone){me.gone=1;const fw=scFwd(me);scGo(me,me.x-fw[0]*-3+rt[0]*2*(lead?1:-1),me.z-fw[1]*-3+rt[1]*2*(lead?1:-1),1.4,1.5);me.face=null}};
    a.pose=mk(a,b,1);b.pose=mk(b,a,0);a.look=()=>scHead(b);b.look=()=>scHead(a)}
   /* the moment they meet starts the clock on the grip */
   sc.upd=(t,dt)=>{if(sc.met==null&&Math.hypot(A1.x-mA.x,A1.z-mA.z)<.12&&Math.hypot(B1.x-mB.x,B1.z-mB.z)<.12)sc.met=t;
    if(sc.met!=null){const e=t-sc.met;/* they pull each other in for the hug, then ease back */if(e>1.45&&e<3.25&&!sc.in_){sc.in_=1;scGo(A1,mA.x,mA.z-za*.16,.6,2.5);scGo(B1,mB.x,mB.z+za*.16,.6,2.5)}if(e>=3.25&&sc.in_===1){sc.in_=2;scGo(A1,mA.x,mA.z,.6,2.5);scGo(B1,mB.x,mB.z,.6,2.5)}if(e>4.1&&!sc.sep){sc.sep=1;A1.face=null;B1.face=null;const fwW=scFwd(W_);scGo(W_,W_.x+(W_===A1?1:-1)*0+(-10),W_.z+(W_===A1?za:-za)*3.5,1.75,1.8);scGo(L_,L_.x+9,L_.z+(L_===A1?za:-za)*6,1.6,1.6);try{cheer(won?(home?'home':'away'):(home?'away':'home'),.8)}catch(e){}}}
    for(const c of crew){const fw=scFwd(W_),wr=W_.sp_>.4,tx=W_.x+(wr?fw[0]*3.6:0)+Math.sin(c.ang)*2.7,tz=W_.z+(wr?fw[1]*3.6:0)+Math.cos(c.ang)*2.7*(W_===A1?-za:za);if(Math.hypot(tx-c.x,tz-c.z)>.8)scGo(c,tx,tz,2.2,3);else{c.tx=null}const h=scHead(W_);c.face=scA(h.x-c.x,h.z-c.z);
     c.flashT-=dt;if(c.flashT<=0){c.flashT=.45+Math.random()*1.1;c.fl=.07;if(!sc.hold)try{Snd.play('click')}catch(e){}}if(c.fl>0){c.fl-=dt;if(!c.fsp){c.fsp=new T.Sprite(new T.SpriteMaterial({map:SMK(),color:0xffffff,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));W.scene.add(c.fsp);extra.push(c.fsp)}const hd=scHead(c),fw2=scFwd(c);c.fsp.position.set(hd.x+fw2[0]*.4,hd.y+.06,hd.z+fw2[1]*.4);c.fsp.scale.set(.9,.9,1);c.fsp.material.opacity=Math.min(1,c.fl/.035);c.fsp.visible=true}else if(c.fsp)c.fsp.visible=false}};
   sc.ts=t=>{const m=sc.met;if(m==null)return 1;const e=t-m;return e<-.1?1:e<.15?1-(e+.1)/.25*.38:e<1.3?.62:e<1.8?.62+(e-1.3)/.5*.38:1};
   const mid=()=>({x:(A1.x+B1.x)/2,z:(A1.z+B1.z)/2});
   sc.shots=[{t:0,f:lt=>{const m=mid();return{p:[m.x-15+lt*1.2,8.5-lt*.6,side(-18)],l:[m.x,.6,m.z],fov:30,hh:.012}}},
    {t:3.3,f:lt=>{const h=scHead(L_),fw=scFwd(L_),rt=scRt(L_),wh=scHead(W_);return{p:[h.x-fw[0]*2.3+rt[0]*.55,1.78,h.z-fw[1]*2.3+rt[1]*.55],l:[wh.x,wh.y-.05,wh.z],fov:12,k:5,hh:.022}}},
    {t:5.9,f:lt=>{const m=mid(),an=-.12+lt*.035;return{p:[m.x+Math.cos(an)*4.3*za*0+Math.cos(an)*4.3,1.52,m.z+Math.sin(an)*4.3],l:[m.x,1.28,m.z],fov:23,k:4,hh:.02}}},
    {t:10,f:lt=>{const h=scHead(W_),fw=scFwd(W_),rt=scRt(W_);return{p:[h.x+fw[0]*4.4+rt[0]*1.3,1.6,h.z+fw[1]*4.4+rt[1]*1.3],l:[h.x,h.y-.1,h.z],fov:21,k:3,hh:.035}}}]}
  /* ===== the bucket dump ===== */
  else if(kind==='bath'){sc.dur=13.6;const hc=hcOf(o.team);if(!hc){SC=null;res(false);return}const s0=hc.userData.sl,cx=Math.max(-12,Math.min(12,s0.x)),cz=s0.z,sg=Math.sign(cz)||1,nz=-sg;/* n: toward the field */
   const C=useSL(hc,cx,cz,scA(0,nz));C.face=scA(0,nz);C.rate=17;C.expr=tt=>{const f=flinch.t;if(f==null)return{smile:.15};const e=tt-f;return e<.25?{open:.85,squint:1,blink:e<.12}:e<1.15?{open:.55,squint:1,smile:.3}:e<3.1?{open:.35+Math.max(0,Math.sin(tt*13))*.55,smile:1,squint:.8}:{smile:.9,squint:.5,open:Math.max(0,Math.sin(tt*9)*.35)}};
   /* the cooler: orange, white lid and handles, the liquid inside */
   const cg=new T.Group(),pr=[];for(let i=0;i<=10;i++){const y=i/10*.5;pr.push(new T.Vector2(.205+.02*(i/10)+(i===0?-.03:0),y))}pr.unshift(new T.Vector2(0,0));
   const body=new T.Mesh(new T.LatheGeometry(pr,26),new T.MeshStandardMaterial({color:0xf26b1d,roughness:.42,metalness:.02,side:T.DoubleSide}));body.position.y=-.25;body.castShadow=true;cg.add(body);
   const inner=new T.Mesh(new T.CylinderGeometry(.215,.2,.46,22,1,true),new T.MeshStandardMaterial({color:0x7a2e08,roughness:.9,side:T.BackSide}));inner.position.y=.0;cg.add(inner);
   const wm=new T.MeshStandardMaterial({color:0xf3f2ee,roughness:.35});const rim=new T.Mesh(new T.TorusGeometry(.222,.016,8,26),wm);rim.rotation.x=Math.PI/2;rim.position.y=.25;cg.add(rim);
   for(const s of[-1,1]){const hd=new T.Mesh(new T.TorusGeometry(.06,.014,6,12,Math.PI),wm);hd.position.set(s*.23,.13,0);hd.rotation.set(0,s>0?-Math.PI/2:Math.PI/2,0);cg.add(hd)}
   const spig=new T.Mesh(new T.CylinderGeometry(.022,.022,.07,10),wm);spig.rotation.x=Math.PI/2;spig.position.set(0,-.18,.22);cg.add(spig);
   const surf=new T.Mesh(new T.CircleGeometry(.205,24),new T.MeshStandardMaterial({color:0xff8a1c,roughness:.12,emissive:0x7a3000,emissiveIntensity:.4}));surf.rotation.x=-Math.PI/2;surf.position.y=.17;cg.add(surf);
   W.scene.add(cg);extra.push(cg);const lid=new T.Mesh(new T.CylinderGeometry(.23,.23,.05,22),wm);lid.position.set(cx+2.9,.025,cz-nz*2.1);W.scene.add(lid);extra.push(lid);
   const kx=cx+2.5,kz=cz-nz*2.6;/* where it sits: behind him and to the side, by the bench */
   /* two linemen; they face the coach's back while they carry it between them */
   const L1=add(scFig(0,tm,home,'OL'),kx-.62,kz-nz*.3,scA(0,nz),{rate:18,acc:2.2}),L2=add(scFig(1,tm,home,'DL'),kx+.62,kz-nz*.3,scA(0,nz),{rate:18,acc:2.2});L1.face=L2.face=scA(0,nz);
   const carry={ph:'rest',y:.25};sc.cool=carry;
   const bx=cx,bz=cz-nz*.98;/* behind his back */
   at(.6,()=>{carry.ph='crouch'});at(2.0,()=>{carry.ph='lift'});at(2.65,()=>{carry.ph='carry';scGo(L1,bx-.62,bz,.95,1.4);scGo(L2,bx+.62,bz,.95,1.4)});
   at(6.0,()=>{carry.ph='up'});at(6.75,()=>{carry.ph='tip'});at(8.3,()=>{carry.ph='down'});at(9.1,()=>{carry.ph='drop'});
   /* teammates in on it */
   const mates=[];for(let i=0;i<(mob?2:4);i++){const f=scFig(2+i,tm,home,['WR','LB','RB','CB'][i]),a=add(f,cx+4.2+i*1.3,cz-nz*(1.2+(i%2)*1.4),scA(cx-(cx+4.2+i*1.3),0),{rate:16});a.face=scA(bx-a.x,bz-a.z);a.look=()=>sc.cg?{x:cg.position.x,y:cg.position.y,z:cg.position.z}:null;
    a.pose=(t,tt,sp,a)=>{if(i===0&&tt>3.4&&tt<5.6){const h=scHead(a),fw=scFwd(a);scReach(a,1,h.x+fw[0]*.13,h.y-.08,h.z+fw[1]*.13,t);t.hdy=-.5}else if(tt>7.1){const b=Math.max(0,Math.sin(tt*7+i));a.lift=b*.15;t.sl=t.sr=2.7;t.el=t.er=.4;t.xl=t.xr=.3}else a.lift=0;if(i===1&&tt>2.8&&tt<6.5){t.sr=1.4;t.er=.25;t.xr=.6}};mates.push(a)}
   sc.cg=1;
   /* the coach: watching the field, arms folded; then the hit, the flinch, the laugh, the hug */
   const flinch={t:null};C.look=()=>flinch.t==null?{x:cx+3*Math.sin(sc.t*.25),y:1.4,z:cz+nz*25}:null;
   C.pose=(t,tt,sp,a)=>{const f=flinch.t;if(f==null){t.sl=t.sr=.15;t.xl=t.xr=.8;t.el=t.er=1.75;if(tt>3&&tt<4.2){t.sr=.9;t.er=2.2;t.xr=.6;}return}
    const e=tt-f,h=scHead(a),fw=scFwd(a),rt=scRt(a);
    if(e<1.15){const k=Math.min(1,e*7);t.sl=t.sr=1.0+.4*k;t.xl=t.xr=1.1*k+.2;t.el=t.er=.7;t.lean=-.38*k;t.hdz=-.45*k;t.kl=t.kr=-.35*k;t.hl=t.hr=.25*k}
    else if(e<2.3){/* turns around: hands on his head, head back laughing */const k=Math.min(1,(e-1.15)*3.5);scReach(a,1,h.x+rt[0]*.13,h.y+.12,h.z+rt[1]*.13,t,k);scReach(a,0,h.x-rt[0]*.13,h.y+.12,h.z-rt[1]*.13,t,k);t.hdz=.35*k+Math.sin(e*14)*.04;t.lean=.04}
    else if(e<3.1){/* wipes his face */const w=Math.sin((e-2.3)*7)*.06;scReach(a,1,h.x+fw[0]*.14+rt[0]*w,h.y-.04,h.z+fw[1]*.14+rt[1]*w,t);t.hdz=-.15}
    else{/* the wet hug */const o_=L1,oh=scHead(o_),ofw=scFwd(o_),dd=Math.hypot(a.x-o_.x,a.z-o_.z),k=Math.max(0,Math.min(1,(1.5-dd)*2.2));if(k>0){scReach(a,1,oh.x-ofw[0]*.17+rt[0]*.1,oh.y-.46,oh.z-ofw[1]*.17+rt[1]*.1,t,k);scReach(a,0,oh.x-ofw[0]*.17-rt[0]*.1,oh.y-.46,oh.z-ofw[1]*.17-rt[1]*.1,t,k);t.lean=-.12*k;t.hdz=-.1}}};
   const hand=(a,side,P,t,w)=>scReach(a,side,P.x,P.y,P.z,t,w);
   const Q=new T.Quaternion(),AX=new T.Vector3(),UP=new T.Vector3(0,1,0),FW=new T.Vector3(0,0,nz);AX.crossVectors(UP,FW).normalize();
   carry.tip=0;carry.yv=0;carry.drop=null;
   const handles=()=>{const l=[];for(const s of[-1,1]){l.push(cg.localToWorld(scV().set(s*.25,.12,0)))}return l},bottom=s=>cg.localToWorld(scV().set(s*.1,-.24,0));
   const carrierPose=(me,s)=>(t,tt,sp,a)=>{const ph=carry.ph;if(ph==='rest'&&tt<.6){t.sl=.2;t.sr=.2;return}if(ph==='drop'){const dC=Math.hypot(C.x-a.x,C.z-a.z);if(me===L1&&dC<1.5){/* he takes the coach's wet hug and hugs back */const k=Math.min(1,(1.5-dC)*2.2),ch=scHead(C),cf=scFwd(C),cr=scRt(C);a.lift=0;scReach(a,1,ch.x-cf[0]*.17-cr[0]*.1,ch.y-.4,ch.z-cf[1]*.17-cr[1]*.1,t,k);scReach(a,0,ch.x-cf[0]*.17+cr[0]*.1,ch.y-.4,ch.z-cf[1]*.17+cr[1]*.1,t,k);t.lean=-.1*k;a.face=scA(C.x-a.x,C.z-a.z);return}if(tt>9.6){const b=Math.max(0,Math.sin(tt*6.5+s));a.lift=b*.14;t.sl=t.sr=2.6;t.el=t.er=.35}return}
    const H=handles(),near=s<0?H[0]:H[1],far=bottom(s<0?-1:1),c=Math.cos(a.ry),sn=Math.sin(a.ry),lz=(cg.position.x-a.x)*sn+(cg.position.z-a.z)*c,ns=lz>0?1:0;
    hand(a,ns,near,t,1);hand(a,1-ns,ph==='up'||ph==='tip'?far:scV().set((near.x+far.x)/2,near.y-.05,(near.z+far.z)/2),t,ph==='crouch'?Math.min(1,(tt-.6)*2):1);
    if(ph==='crouch'){const k=Math.min(1,(tt-.6)*1.6);t.lean=-.55*k;t.kl=t.kr=-1.05*k;t.hl=t.hr=.75*k}else if(ph==='lift'){const k=Math.max(0,1-(tt-2)/.65);t.lean=-.55*k+.06*(1-k);t.kl=t.kr=-1.05*k-.25*(1-k);t.hl=t.hr=.75*k+.15}
    else if(ph==='carry'){t.lean=.07;if(sp<.1){t.kl=t.kr=-.3;t.hl=t.hr=.18}else{t.kl-=.22;t.kr-=.22}t.hdy=-.15*s}else if(ph==='up'||ph==='tip'){t.lean=.16;t.kl=t.kr=-.3;t.hl=t.hr=.2;t.hdz=.35}else if(ph==='down'){t.lean=.05}};
   L1.pose=carrierPose(L1,-1);L2.pose=carrierPose(L2,1);L1.look=()=>scHead(C);L2.look=()=>scHead(C);
   /* the liquid: drops leave the cooler's mouth, run over his head and shoulders, splash and pool on the turf */
   const N=mob?650:1300,pg=new T.BufferGeometry(),pa=new Float32Array(N*3),pc=new Float32Array(N*3);for(let i=0;i<N;i++){pa[i*3+1]=-50;const k=Math.random();pc[i*3]=1;pc[i*3+1]=.42+k*.22;pc[i*3+2]=.05+k*.12;if(Math.random()<.06){pc[i*3+1]=.85;pc[i*3+2]=.6}}
   pg.setAttribute('position',new T.BufferAttribute(pa,3));pg.setAttribute('color',new T.BufferAttribute(pc,3));const pts=new T.Points(pg,new T.PointsMaterial({map:DROP(),size:mob?.075:.06,vertexColors:true,transparent:true,opacity:.92,depthWrite:false,sizeAttenuation:true}));pts.frustumCulled=false;W.scene.add(pts);extra.push(pts);
   const pv=new Float32Array(N*3),pl=new Float32Array(N),D={n:0,emit:0,hit:0};for(let i=0;i<N;i++)pl[i]=-1;
   const mist=[];for(let k=0;k<(mob?10:22);k++){const sp=new T.Sprite(new T.SpriteMaterial({map:SMK(),color:0xffe0bd,transparent:true,opacity:0,depthWrite:false}));sp.userData={b:-1};W.scene.add(sp);extra.push(sp);mist.push(sp)}
   const ice=new T.InstancedMesh(new T.BoxGeometry(.05,.045,.05),new T.MeshStandardMaterial({color:0xeef8ff,roughness:.08,transparent:true,opacity:.78}),mob?14:26);ice.frustumCulled=false;W.scene.add(ice);extra.push(ice);const IC=[];const M4=new T.Matrix4(),QI=new T.Quaternion(),EI=new T.Euler();for(let i=0;i<ice.count;i++){IC.push({p:scV().set(0,-50,0),v:scV(),r:scV().set(Math.random()*6,Math.random()*6,0),w:scV().set((Math.random()-.5)*14,(Math.random()-.5)*14,(Math.random()-.5)*14),on:0});M4.makeTranslation(0,-50,0);ice.setMatrixAt(i,M4)}
   const pud=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:0x2a1604,transparent:true,opacity:0,depthWrite:false}));pud.rotation.x=-Math.PI/2;pud.position.set(cx,.013,cz);pud.scale.set(.01,.01,1);W.scene.add(pud);extra.push(pud);
   let wet=0;
   sc.upd=(t,dt)=>{const ph=carry.ph,mx=(L1.x+L2.x)/2,mz=(L1.z+L2.z)/2;
    /* where the cooler is */
    let ty=carry.y,tip=carry.tip;if(ph==='rest'){ty=.25}else if(ph==='crouch'){ty=.25}else if(ph==='lift'){ty=.25+Math.min(1,(t-2)/.6)*.68}else if(ph==='carry'){ty=.93+Math.sin(t*5.5)*.012}else if(ph==='up'){const k=Math.min(1,(t-6)/.7),e=k*k*(3-2*k);ty=.93+e*1.27}else if(ph==='tip'){ty=2.2+Math.min(1,(t-6.75)/.5)*.08;const k=Math.min(1,(t-6.75)/.75);tip=(k*k*(3-2*k))*2.25}else if(ph==='down'){const k=Math.min(1,(t-8.3)/.7);ty=2.28-k*1.35;tip=2.25*(1-k)}
    if(ph==='drop'){if(!carry.drop){carry.drop={p:cg.position.clone(),v:scV().set(.8,1.2,-nz*.9),w:4.5,r:carry.tip}}const d=carry.drop;d.v.y-=9.8*dt;d.p.addScaledVector(d.v,dt);if(d.p.y<.23){d.p.y=.23;d.v.y=Math.abs(d.v.y)*.3;d.v.x*=.6;d.v.z*=.6;d.w*=.6}d.r+=d.w*dt;cg.position.copy(d.p);Q.setFromAxisAngle(AX,d.r);cg.quaternion.copy(Q)}
    else{carry.y=ty;carry.tip=tip;const sx=ph==='rest'||ph==='crouch'||ph==='lift'?kx:mx,szz=ph==='rest'||ph==='crouch'||ph==='lift'?kz:mz;cg.position.set(sx,ty,szz+(ph==='up'||ph==='tip'?nz*.22*Math.min(1,(t-6)/.6):0));Q.setFromAxisAngle(AX,tip);cg.quaternion.copy(Q)}
    cg.updateMatrixWorld(true);surf.visible=tip<.5&&D.emit<.5;
    /* pour */
    const mouth=cg.localToWorld(scV().set(0,.25,0)),axis=scV().set(0,1,0).applyQuaternion(cg.quaternion);
    if(tip>.95&&D.emit<1){const rate=(mob?560:1100)*Math.min(1,(tip-.95)*2.4);let n=Math.floor(rate*dt+Math.random());D.emit+=dt/1.05;while(n-->0){const i=D.n%N;D.n++;const r=Math.sqrt(Math.random())*.2,a_=Math.random()*6.283;const lip=scV().set(Math.cos(a_)*r,0,Math.sin(a_)*r).applyQuaternion(cg.quaternion);
      pa[i*3]=mouth.x+lip.x;pa[i*3+1]=mouth.y+lip.y-.02;pa[i*3+2]=mouth.z+lip.z;const sp=.9+Math.random()*.9;pv[i*3]=axis.x*sp+(Math.random()-.5)*.35;pv[i*3+1]=axis.y*sp+(Math.random()-.5)*.2;pv[i*3+2]=axis.z*sp+(Math.random()-.5)*.35;pl[i]=0}
     for(const c of IC)if(!c.on&&Math.random()<dt*14&&D.emit<.5){c.on=1;c.p.copy(mouth).add(scV().set((Math.random()-.5)*.2,0,(Math.random()-.5)*.2));c.v.copy(axis).multiplyScalar(1+Math.random()*.8).add(scV().set((Math.random()-.5)*.5,0,(Math.random()-.5)*.5))}}
    /* the body he's standing in: a head and a torso to run over */
    const H=scHead(C),hx=H.x,hy=H.y+.02,hz=H.z,tx=C.x,tzz=C.z,g=9.8;
    for(let i=0;i<N;i++){if(pl[i]<0)continue;pl[i]+=dt;let x=pa[i*3],y=pa[i*3+1],z=pa[i*3+2];pv[i*3+1]-=g*dt;x+=pv[i*3]*dt;y+=pv[i*3+1]*dt;z+=pv[i*3+2]*dt;
     let dx=x-hx,dy=y-hy,dz=z-hz,d=Math.hypot(dx,dy,dz);if(d<.19&&y>.3){const nx=dx/d,ny=dy/d,nz_=dz/d;x=hx+nx*.19;y=hy+ny*.19;z=hz+nz_*.19;const vn=pv[i*3]*nx+pv[i*3+1]*ny+pv[i*3+2]*nz_;if(vn<0){pv[i*3]-=vn*nx*1.25;pv[i*3+1]-=vn*ny*1.25;pv[i*3+2]-=vn*nz_*1.25}pv[i*3]*=.8;pv[i*3+2]*=.8;D.hit++}
     else{const rx=x-tx,rz=z-tzz,rr=Math.hypot(rx,rz),top=hy-.28;if(y<top&&y>.85&&rr<.27){x=tx+rx/(rr||1)*.27;z=tzz+rz/(rr||1)*.27;pv[i*3]=rx/(rr||1)*.25+pv[i*3]*.3;pv[i*3+2]=rz/(rr||1)*.25+pv[i*3+2]*.3;pv[i*3+1]=Math.min(pv[i*3+1],-.6);D.hit++}
      else if(y<top+.06&&y>top-.08&&rr<.33&&pv[i*3+1]<0){/* over the shoulders */y=top+.06;pv[i*3+1]*=-.15;pv[i*3]+=rx/(rr||1)*.9;pv[i*3+2]+=rz/(rr||1)*.9;D.hit++}}
     if(y<.015){y=.015;if(Math.abs(pv[i*3+1])>1.2&&Math.random()<.35){pv[i*3+1]=Math.abs(pv[i*3+1])*.18;pv[i*3]*=.6;pv[i*3+2]*=.6}else{pv[i*3+1]=0;pv[i*3]*=.5;pv[i*3+2]*=.5}}
     if(pl[i]>2.6&&y<.02){y=-50;pl[i]=-1}pa[i*3]=x;pa[i*3+1]=y;pa[i*3+2]=z}
    pg.attributes.position.needsUpdate=true;
    if(D.hit>40&&flinch.t==null){flinch.t=sc.t;try{cheer(home?'home':'away',1);Snd.play('splash');Snd.play('swell')}catch(e){}
     for(const m of mist){m.userData.b=sc.t+Math.random()*.3;m.userData.o=[(Math.random()-.5)*.8,Math.random()*.4,(Math.random()-.5)*.8]}
     at(sc.t+.12,()=>{scGo(C,cx+0,cz+nz*.55,1.6,5)});at(sc.t+1.1,()=>{C.face=scA(L1.x-C.x,L1.z-C.z)});at(sc.t+2.6,()=>{scGo(C,L1.x,L1.z+nz*.56,1.25,3);C.face=null;L1.face=scA(C.x-L1.x,C.z-L1.z)})}
    if(flinch.t!=null){const e=sc.t-flinch.t;if(!wet&&e>.25){wet=1;try{const u=C.f.userData;if(u.ath){const T2=TEAMS[o.team];ATH.dress(u.ath,{...(u.ath._o||{}),jer:vgShade(T2.p,-.32),wet:1,headset:0});const k=u.ath.kit;for(const n of['pads','numF','numB'])if(k[n])k[n].visible=false}}catch(e){}}
     /* drips: off the brim, the chin and the elbows for a few seconds */
     if(wet){const D_=sc.dr||(sc.dr={p:new Float32Array(240*3),v:new Float32Array(240*3),n:0,pts:null,acc:0});if(!D_.pts){const T=T_(),gq=new T.BufferGeometry();gq.setAttribute('position',new T.BufferAttribute(D_.p,3));D_.pts=new T.Points(gq,new T.PointsMaterial({map:DROP(),color:0xffe9cf,size:.035,transparent:true,opacity:.85,depthWrite:false}));D_.pts.frustumCulled=false;W.scene.add(D_.pts);extra.push(D_.pts);D_.p.fill(-99)}
      D_.acc+=dt*(e<2.5?60:e<5?28:e<7?10:0);const h=scHead(C),fw=scFwd(C),rt=scRt(C);while(D_.acc>=1){D_.acc--;const i=D_.n++%240,w=Math.random(),src=w<.45?[h.x+fw[0]*.15+rt[0]*(Math.random()-.5)*.16,h.y+.02,h.z+fw[1]*.15+rt[1]*(Math.random()-.5)*.16]:w<.75?[h.x+fw[0]*.08,h.y-.17,h.z+fw[1]*.08]:[C.x+rt[0]*(Math.random()<.5?-.3:.3),1.05,C.z+rt[1]*(Math.random()<.5?-.3:.3)];D_.p[i*3]=src[0];D_.p[i*3+1]=src[1];D_.p[i*3+2]=src[2];D_.v[i*3]=C.vx*.8;D_.v[i*3+1]=-.3;D_.v[i*3+2]=C.vz*.8}
      for(let i=0;i<240;i++){if(D_.p[i*3+1]<-50)continue;D_.v[i*3+1]-=9.8*dt;D_.p[i*3]+=D_.v[i*3]*dt;D_.p[i*3+1]+=D_.v[i*3+1]*dt;D_.p[i*3+2]+=D_.v[i*3+2]*dt;if(D_.p[i*3+1]<.01)D_.p[i*3+1]=-99}D_.pts.geometry.attributes.position.needsUpdate=true}
     const k=Math.min(1,e/1.8);pud.material.opacity=.42*k;pud.scale.set(.25+.9*k,.25+.75*k,1);pud.position.set(C.x*.5+cx*.5,.013,C.z*.5+cz*.5)}
    for(const m of mist){const u=m.userData;if(u.b<0)continue;const e=sc.t-u.b;if(e<0)continue;const k=Math.min(1,e/1.4);m.position.set(hx+u.o[0]*(.5+k),hy-.2+u.o[1]*k,hz+u.o[2]*(.5+k));const s=.4+k*1.3;m.scale.set(s,s,1);m.material.opacity=.14*(1-k)*Math.min(1,e*4)}
    for(let i=0;i<IC.length;i++){const c=IC[i];if(!c.on)continue;c.v.y-=g*dt;c.p.addScaledVector(c.v,dt);const d=c.p.distanceTo(scV().set(hx,hy,hz));if(d<.2){const n=c.p.clone().sub(scV().set(hx,hy,hz)).normalize();c.p.copy(scV().set(hx,hy,hz)).addScaledVector(n,.2);c.v.reflect(n).multiplyScalar(.35);c.v.y+=.3}
     if(c.p.y<.025){c.p.y=.025;if(Math.abs(c.v.y)>.6){c.v.y=Math.abs(c.v.y)*.3;c.v.x*=.6;c.v.z*=.6}else{c.v.set(c.v.x*.85,0,c.v.z*.85);c.w.multiplyScalar(.9)}}c.r.addScaledVector(c.w,dt);QI.setFromEuler(EI.set(c.r.x,c.r.y,c.r.z));M4.compose(c.p,QI,scV().set(1,1,1));ice.setMatrixAt(i,M4)}ice.instanceMatrix.needsUpdate=true};
   sc.ts=t=>t<6.8?1:t<7.05?1-(t-6.8)/.25*.7:t<8.15?.3:t<8.75?.3+(t-8.15)/.6*.7:1;
   const Ct=()=>({x:C.x,z:C.z});
   sc.shots=[{t:0,f:lt=>({p:[cx+1.6+lt*.15,1.62,cz+nz*7.2],l:[cx+.75,1.55,cz],fov:15,hh:.02})},
    {t:2.7,f:lt=>({p:[cx-6.6+lt*.35,.95,cz-nz*1.2],l:[(cx+mx_())/2,1.15,(cz+mz_())/2],fov:25,k:3,hh:.025})},
    {t:4.25,f:lt=>{const a=mates[0]||L1,h=scHead(a),fw=scFwd(a);return{p:[h.x+fw[0]*1.6-.4,1.7,h.z+fw[1]*1.6],l:[h.x,h.y-.05,h.z],fov:20,hh:.03}}},
    {t:5.05,f:lt=>({p:[mx_()-nz*0+.9,2.05,mz_()-nz*2.6],l:[cx,1.6,cz],fov:24,k:3,hh:.03})},
    {t:6.65,f:lt=>({p:[cx+2.1,.55,cz+nz*3.3-nz*lt*.25],l:[cx+.15,1.85,cz-nz*.25],fov:31,hh:.015})},
    {t:8.75,f:lt=>{const c=Ct();return{p:[c.x-1.6,1.6,c.z+nz*2.7],l:[c.x,1.6,c.z],fov:25,k:4,hh:.035}}},
    {t:10.55,f:lt=>{const c=Ct(),an=lt*.2+.6;return{p:[c.x+Math.cos(an)*5,1.9,c.z+nz*Math.abs(Math.sin(an))*5],l:[c.x,1.35,c.z-nz*.3],fov:30,k:3,hh:.03}}}];
   const mx_=()=>(L1.x+L2.x)/2,mz_=()=>(L1.z+L2.z)/2}
  else if(kind==='locker'||kind==='press'){const LK=kind==='locker',OX=LK?0:60,OZ=1500,RW=LK?14:11,RD=LK?10:9,RH=3.3,ui=!!o.ui;sc.dur=ui?900:(o.dur||7.5);
   /* a closed room far outside the stadium: floor, walls, ceiling light panels */
   const mat=(c,r=.85,e)=>new T.MeshStandardMaterial({color:c,roughness:r,...(e?{emissive:e,emissiveIntensity:1.6}:{})}),box=(w,h,d,m,x,y,z,ry=0)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(OX+x,y,OZ+z);b.rotation.y=ry;W.scene.add(b);extra.push(b);return b};
   const shell=new T.Mesh(new T.BoxGeometry(RW,RH,RD),mat(LK?0x8d9096:0x2a2d33,.9));shell.material.side=T.BackSide;shell.position.set(OX,RH/2,OZ);W.scene.add(shell);extra.push(shell);
   const fc=document.createElement('canvas');fc.width=fc.height=512;{const x=fc.getContext('2d');x.fillStyle=vgShade(tm.p,-.45);x.fillRect(0,0,512,512);for(let i=0;i<4000;i++){x.fillStyle=`rgba(255,255,255,${Math.random()*.03})`;x.fillRect(Math.random()*512,Math.random()*512,2,2)}if(LK){x.translate(256,256);x.beginPath();x.arc(0,0,150,0,7);x.fillStyle=tm.p;x.fill();x.lineWidth=14;x.strokeStyle=tm.s;x.stroke();x.fillStyle=tm.s;x.font='900 190px "Barlow Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(tm.ab||tm.name||'?')[0].toUpperCase(),0,10)}}
   const ftx=new T.CanvasTexture(fc);ftx.colorSpace=T.SRGBColorSpace;const fl_=new T.Mesh(new T.PlaneGeometry(RW-.02,RD-.02),new T.MeshStandardMaterial({map:ftx,roughness:.95}));fl_.rotation.x=-Math.PI/2;fl_.position.set(OX,.012,OZ);W.scene.add(fl_);extra.push(fl_);
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j+=2)box(2.2,.04,.5,mat(0xffffff,.5,0xfff4e0),i*4,RH-.03,j*2.2);
   if(LK){/* lockers on three walls with a bench in front, a name plate on each */
    const lm=mat(vgShade(tm.p,-.2),.6),im=mat(0x1b1c1f,.9),pm=mat(0xf2f0ea,.5),bm=mat(0x8a6a48,.7);
    const row=(n,x0,z0,dx,dz,ry)=>{for(let i=0;i<n;i++){const x=x0+dx*i,z=z0+dz*i;box(.92,2.3,.62,lm,x,1.15,z,ry);const fw=[Math.sin(ry),Math.cos(ry)];box(.78,1.5,.05,im,x+fw[0]*.3,1.3,z+fw[1]*.3,ry);box(.5,.12,.03,pm,x+fw[0]*.33,2.15,z+fw[1]*.33,ry)}};
    row(13,-5.5,-4.65,.92,0,0);row(8,-6.65,-3.4,0,.92,Math.PI/2);row(8,6.65,-3.4,0,.92,-Math.PI/2);box(11,.42,.45,bm,0,.21,-3.75);box(.45,.42,6,bm,-5.75,.21,-.2);box(.45,.42,6,bm,5.75,.21,-.2);
    /* the team on the benches, helmets off */
    const seats=[];for(let i=0;i<(mob?5:7);i++)seats.push([-4.2+i*(8.4/((mob?5:7)-1)),-3.72,scA(0,1)]);for(let i=0;i<(mob?2:3);i++){seats.push([-5.72,-1.8+i*1.5,scA(1,0)]);seats.push([5.72,-1.8+i*1.5,scA(-1,0)])}
    const roles=['QB','RB','WR','TE','LB','CB','S','DL','OL','WR','LB','CB','DL'];const ps=[];seats.forEach(([x,z,ry],i)=>{const f=scFig(i,tm,home,roles[i%roles.length]);scBare(f,1);undo.push(()=>scBare(f,0));const a=add(f,OX+x,OZ+z,ry,{rate:12});a.noMo=1;a.ph=i*.7;a.sitL=-.07;
     a.pose=(t,tt,sp,a)=>{const rx=sc.rx,e=rx?tt-sc.rxT:-1;if(rx==='up'&&e>.15+i*.04){const b=Math.max(0,Math.sin(tt*6+i));a.lift=b*.2;t.kl=t.kr=-.45-(1-b)*.35;t.hl=t.hr=.3;t.sl=t.sr=2.5+b*.3;t.el=t.er=.4;t.lean=-.1;t.hdz=.25;return}
      a.lift=a.sitL;t.hl=t.hr=1.5;t.kl=t.kr=-1.5;t.lean=-.18;t.sl=t.sr=.5;t.el=t.er=1.65;t.xl=t.xr=.35;t.hdz=rx==='down'&&e>0?-.55:-.05;if(rx==='down'&&e>0)t.lean=-.42};
     a.look=()=>sc.coach?scHead(sc.coach):null;a.expr=tt=>sc.rx==='up'&&tt-sc.rxT>.2?{open:.7,smile:.8,squint:.5}:sc.rx==='down'?{}:{};ps.push(a)});
    const hc=hcOf(o.team);if(hc){const c=useSL(hc,OX,OZ-.4,scA(0,-1));c.talk=1;c.rate=15;sc.coach=c;let side_=1,nxt=1.5;c.look=()=>{const p=ps[Math.floor((sc.t*.25)%ps.length)];return p?scHead(p):null};
     c.pose=(t,tt)=>{const e=tt*1.7;if(Math.sin(tt*.8)>0){t.sr=1.1+Math.sin(e)*.35;t.xr=.35;t.er=1.2+Math.sin(e*1.3)*.4}if(Math.sin(tt*.55+1)>.4){t.sl=.9+Math.sin(e+1)*.3;t.xl=.3;t.el=1.3}if(sc.rx==='up'&&tt-sc.rxT>0){t.sr=t.sl=2.6;t.er=t.el=.5}};
     c.expr=tt=>sc.rx==='up'&&tt-sc.rxT>0?{open:.6,smile:.9}:{};
     sc.upd=(t,dt)=>{if(t>nxt&&!sc.rx){side_=-side_;scGo(c,OX+side_*1.4,OZ-.4+Math.sin(t)*.4,.7,1.5);nxt=t+3.5+Math.random()*2}}}
    sc.cue=k=>{sc.rx=k;sc.rxT=sc.t;try{Snd.play(k==='up'?'crowd':'thump')}catch(e){}};
    const Cc=()=>sc.coach||{x:OX,z:OZ};const shots=[];const L=[
     lt=>({p:[OX+5.6-lt*.15,2.3,OZ+4.2],l:[OX,1.1,OZ-2.2],fov:34,hh:.02}),
     lt=>{const c=Cc(),h=c.f?scHead(c):{x:OX,y:1.7,z:OZ};return{p:[OX+1.4,1.25,OZ-3.2],l:[h.x,h.y-.05,h.z],fov:20,k:3,hh:.03}},
     lt=>({p:[OX-3.2+lt*.25,.95,OZ-2.2],l:[OX+2,1,OZ-3.7],fov:26,hh:.03}),
     lt=>{const c=Cc(),h=c.f?scHead(c):{x:OX,y:1.7,z:OZ};return{p:[h.x+2.4*Math.sin(lt*.15),1.75,h.z+2.6],l:[h.x,h.y-.15,h.z],fov:24,k:3,hh:.03}}];
    for(let i=0;i<220;i++)shots.push({t:i*4.2,f:L[i%L.length]});sc.shots=shots;
    if(typeof GM3_CUE==='string'){const k=GM3_CUE;GM3_CUE=null;at(.3,()=>sc.cue(k))}}
   else{/* the press room: a backdrop, the podium, reporters, TV cameras */
    const bc=document.createElement('canvas');bc.width=1024;bc.height=512;{const x=bc.getContext('2d');x.fillStyle='#f4f3ef';x.fillRect(0,0,1024,512);const L_=String(tm.ab||tm.name||'?').slice(0,3).toUpperCase();for(let r=0;r<5;r++)for(let k=0;k<7;k++){const cx=k*150+(r%2?75:0),cy=r*110+55;x.fillStyle=(r+k)%2?tm.p:tm.s;x.beginPath();x.arc(cx,cy,30,0,7);x.fill();x.fillStyle='#fff';x.font='900 30px "Barlow Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(L_[0],cx,cy+2);x.fillStyle='#333';x.font='700 15px "Barlow Condensed",sans-serif';x.fillText(String(tm.name||'').toUpperCase(),cx,cy+44)}}
    const btx=new T.CanvasTexture(bc);btx.colorSpace=T.SRGBColorSpace;const bd=new T.Mesh(new T.PlaneGeometry(6.4,3.1),new T.MeshStandardMaterial({map:btx,roughness:.8}));bd.position.set(OX,1.55,OZ-3.9);W.scene.add(bd);extra.push(bd);
    const pdm=mat(vgShade(tm.p,-.25),.5),pd=box(.78,1.12,.5,pdm,0,.56,-2.35);box(.84,.05,.56,mat(0x16171a,.4),0,1.14,-2.35);
    const pc=document.createElement('canvas');pc.width=256;pc.height=256;{const x=pc.getContext('2d');x.fillStyle=tm.s;x.beginPath();x.arc(128,128,96,0,7);x.fill();x.fillStyle=tm.p;x.font='900 140px "Barlow Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(tm.ab||tm.name||'?')[0].toUpperCase(),128,136)}
    const ptx=new T.CanvasTexture(pc);ptx.colorSpace=T.SRGBColorSpace;const lg=new T.Mesh(new T.PlaneGeometry(.42,.42),new T.MeshStandardMaterial({map:ptx,transparent:true,roughness:.6}));lg.position.set(OX,.72,OZ-2.35+.252);W.scene.add(lg);extra.push(lg);
    const mm=mat(0x111214,.4);for(let i=-2;i<=2;i++){const m=new T.Mesh(new T.CylinderGeometry(.006,.006,.32,6),mm);m.position.set(OX+i*.06,1.3,OZ-2.2);m.rotation.x=.5+i*.05;W.scene.add(m);extra.push(m);const hd=new T.Mesh(new T.SphereGeometry(.022,10,8),mat([0x2a2a2a,0xc0392b,0x1f5fbf,0xdddddd,0x2a2a2a][i+2],.5));hd.position.set(OX+i*.06,1.43,OZ-2.12);W.scene.add(hd);extra.push(hd)}
    const cm=mat(0x202226,.5);for(const x of[-2.6,0,2.6]){box(.36,.26,.5,cm,x,1.7,3.6);for(let k=0;k<3;k++){const l=new T.Mesh(new T.CylinderGeometry(.015,.015,1.6,6),cm);const an=k/3*Math.PI*2;l.position.set(OX+x+Math.cos(an)*.22,.78,OZ+3.6+Math.sin(an)*.22);l.rotation.z=Math.cos(an)*.14;l.rotation.x=-Math.sin(an)*.14;W.scene.add(l);extra.push(l)}}
    const chm=mat(0x2c2f36,.7),rep=[];let ri=0;for(let r=0;r<3;r++)for(let k=0;k<(mob?3:4);k++){const x=-2.1+k*(4.2/((mob?3:4)-1))+(r%2?.3:0),z=-.4+r*1.25;box(.5,.45,.5,chm,x,.225,z+.08);box(.5,.5,.06,chm,x,.7,z+.32);
     const f=scFig(ri,tm,home,'WR');scCrew(f,['#3a3f47','#5b4a3a','#1f2a3a','#4a4a4a','#2b3a2b','#5a2f2f'][ri%6],['#2a2d33','#3b3b3b','#1d1f24'][ri%3],(ri*3+1)%5,sc);const a=add(f,OX+x,OZ+z,scA(0,-1),{rate:12});a.noMo=1;const j=ri;a.ph=j;a.sitL=-.04;
     a.pose=(t,tt,sp,a)=>{a.lift=a.sitL;t.hl=t.hr=1.5;t.kl=t.kr=-1.5;t.lean=-.05;t.sl=t.sr=.4;t.el=t.er=1.5;t.xl=t.xr=.3;if((Math.floor(tt/3.1)+j)%5===0){t.sr=2.8;t.er=.3}else if(j%3===0){const h=scHead(a),fw=scFwd(a);scReach(a,1,h.x+fw[0]*.32,h.y-.1,h.z+fw[1]*.32,t)}};
     a.look=()=>sc.coach?scHead(sc.coach):null;a.flashT=1+Math.random()*3;rep.push(a);ri++}
    const hc=hcOf(o.team);if(hc){const c=useSL(hc,OX,OZ-2.85,scA(0,1));c.rate=15;sc.coach=c;c.noMo=0;
     c.pose=(t,tt)=>{const pz=OZ-2.35+.22;scReach(c,1,OX+.24,1.17,pz-.05,t,.9);scReach(c,0,OX-.24,1.17,pz-.05,t,Math.sin(tt*.6)>.3?0:.9);t.lean=-.06};
     c.look=()=>{const p=rep[Math.floor((sc.t*.18)%rep.length)];return p?scHead(p):null};
     c.expr=tt=>{const ph=tt%7;return ph<1.6?{smile:o.won?.25:0}:{open:Math.max(0,Math.sin(tt*10.4)*.42+Math.sin(tt*6.2)*.25+.05),smile:o.won?.35:0,squint:o.won?0:.25}}}
    const fsp=[];sc.upd=(t,dt)=>{for(const a of rep){a.flashT-=dt;if(a.flashT<=0){a.flashT=.6+Math.random()*3.5;const h=scHead(a),fw=scFwd(a);const s=new T.Sprite(new T.SpriteMaterial({map:SMK(),color:0xffffff,transparent:true,opacity:1,depthWrite:false,blending:T.AdditiveBlending}));s.position.set(h.x+fw[0]*.3,h.y-.05,h.z+fw[1]*.3);s.scale.setScalar(.6);s.userData.l=.09;W.scene.add(s);extra.push(s);fsp.push(s);if(!sc.hold)try{Snd.play('click')}catch(e){}}}for(const s of fsp){if(s.userData.l<=0)continue;s.userData.l-=dt;s.material.opacity=Math.max(0,s.userData.l/.09);if(s.userData.l<=0)s.visible=false}};
    const Cc=()=>sc.coach;const shots=[],L=[
     lt=>({p:[OX+1.2-lt*.1,1.7,OZ+3.1],l:[OX,1.35,OZ-2.6],fov:28,hh:.02}),
     lt=>{const c=Cc(),h=c?scHead(c):{x:OX,y:1.7,z:OZ-2.8};return{p:[OX+.5,1.55,OZ+.2],l:[h.x,h.y-.05,h.z],fov:15,k:3,hh:.025}},
     lt=>{const c=Cc(),h=c?scHead(c):{x:OX,y:1.7,z:OZ-2.8};return{p:[OX-1.9,1.25,OZ-.8],l:[h.x,h.y-.1,h.z],fov:20,k:3,hh:.03}},
     lt=>({p:[OX+2.9,1.4,OZ-2.2],l:[OX,1.0,OZ+1],fov:30,hh:.03})];
    for(let i=0;i<220;i++)shots.push({t:i*4.6,f:L[i%L.length]});sc.shots=shots}}
  else if(kind==='trophy'){sc.dur=12.5;const S0={x:0,z:0},za=-sd;
   /* a stage at midfield, a silver trophy, the team around it, confetti */
   const st=new T.Mesh(new T.BoxGeometry(7,.7,4.4),new T.MeshStandardMaterial({color:0x1a1b1f,roughness:.6}));st.position.set(S0.x,.35,S0.z);st.castShadow=st.receiveShadow=true;W.scene.add(st);extra.push(st);
   const sk=new T.Mesh(new T.BoxGeometry(7.04,.5,4.44),new T.MeshStandardMaterial({color:tm.p,roughness:.7}));sk.position.set(S0.x,.27,S0.z);W.scene.add(sk);extra.push(sk);
   const steps=new T.Mesh(new T.BoxGeometry(1.6,.35,.8),new T.MeshStandardMaterial({color:0x26282d,roughness:.7}));steps.position.set(S0.x+2.4,.17,S0.z+za*2.6);W.scene.add(steps);extra.push(steps);
   const tg=new T.Group(),sm=new T.MeshStandardMaterial({color:0xdfe3e8,metalness:.92,roughness:.18}),pr=[[0,0],[.13,0],[.13,.05],[.09,.07],[.05,.1],[.035,.28],[.05,.31],[.12,.36],[.17,.48],[.185,.6],[.175,.64],[.16,.645],[.165,.6],[.15,.49],[.1,.38],[0,.37]].map(p=>new T.Vector2(p[0],p[1]));
   const cup=new T.Mesh(new T.LatheGeometry(pr,32),sm);cup.material.side=T.DoubleSide;cup.position.y=.08;tg.add(cup);const base=new T.Mesh(new T.BoxGeometry(.24,.1,.24),new T.MeshStandardMaterial({color:0x111111,roughness:.3}));base.position.y=.05;tg.add(base);
   for(const s of[-1,1]){const h=new T.Mesh(new T.TorusGeometry(.065,.012,8,20,Math.PI*1.3),sm);h.position.set(s*.19,.58,0);h.rotation.z=s>0?-.75:Math.PI+.75;tg.add(h)}tg.traverse(m=>{if(m.isMesh)m.castShadow=true});W.scene.add(tg);extra.push(tg);
   const hc=hcOf(o.team);let c=null;if(hc){c=useSL(hc,S0.x,S0.z,scA(0,za));c.lift=.7;c.rate=15;sc.coach=c;c.expr=tt=>tt>2.8?{open:.4+Math.max(0,Math.sin(tt*9))*.4,smile:1,squint:.6}:{smile:.8,squint:.3};
    c.pose=(t,tt)=>{a_lift(c);const h=scHead(c),fw=scFwd(c),rt=scRt(c),up=Math.max(0,Math.min(1,(tt-2.8)/.9)),ease=up*up*(3-2*up),y=h.y-.66+ease*.98+Math.sin(tt*2.2)*.03*ease,d=.3-ease*.2;tg.position.set(h.x+fw[0]*d,y,h.z+fw[1]*d);tg.rotation.y=c.ry+Math.PI/2;
     for(const s of[1,0]){const sg=s?1:-1;scReach(c,s,tg.position.x+rt[0]*sg*.135,y+.1,tg.position.z+rt[1]*sg*.135,t)}t.hdz=.25*ease+.05;t.lean=.06*ease}}
   function a_lift(c){c.lift=.7}
   const NP=mob?10:16,ps=[];for(let i=0;i<NP;i++){const f=scFig(i,tm,home,['QB','RB','WR','TE','LB','CB','S','DL','OL','WR','LB','CB','DL','OL','RB','S'][i]);scBare(f,1);undo.push(()=>scBare(f,0));const an=(i/NP)*Math.PI*1.6+Math.PI*.2,r=4.4+(i%3)*.7,x=S0.x+Math.cos(an)*r*1.25,z=S0.z-za*Math.sin(an)*r*.95;
    const a=add(f,x,z,scA(S0.x-x,S0.z-z),{rate:14});a.ph=i;a.pose=(t,tt,sp,a)=>{const b=Math.max(0,Math.sin(tt*5.8+i*.9));a.lift=b*.24;t.kl=t.kr=-.45-(1-b)*.35;t.hl=t.hr=.3;t.sl=t.sr=2.5+b*.35;t.el=t.er=.35;t.xl=t.xr=.25;t.lean=-.08;t.hdz=.35};a.expr=tt=>({open:.5+Math.max(0,Math.sin(tt*7+i))*.4,smile:.9,squint:.5});a.look=()=>c?scHead(c):null;ps.push(a)}
   const crew=[];for(let i=0;i<(mob?2:4);i++){const f=scFig(NP+i,tm,home,'WR');scCrew(f,['#202226','#3a3f47','#15171a','#2b2f36'][i],'#2a2d33',(i*2+1)%5,sc);const a=add(f,S0.x-2+i*1.3,S0.z+za*3.3,scA(0,-za),{rate:14});a.noMo=0;a.flashT=.5+i*.3;a.pose=(t,tt,sp,a)=>{const h=scHead(a),fw=scFwd(a);scReach(a,1,h.x+fw[0]*.2,h.y-.04,h.z+fw[1]*.2,t);scReach(a,0,h.x+fw[0]*.3,h.y-.1,h.z+fw[1]*.3,t)};a.look=()=>c?scHead(c):null;crew.push(a)}
   /* confetti: thousands of paper squares in the team colors, fluttering down and settling */
   const NC=mob?700:1800,cg=new T.PlaneGeometry(.11,.07),cm=new T.MeshBasicMaterial({side:T.DoubleSide}),cf=new T.InstancedMesh(cg,cm,NC),cols=[tm.p,tm.s,'#ffffff','#d4af37'].map(x=>new T.Color(x)),C=[];cf.frustumCulled=false;
   for(let i=0;i<NC;i++){C.push({x:0,y:-50,z:0,vy:0,ph:Math.random()*6.28,sp:2+Math.random()*4,rx:Math.random()*6,ry:Math.random()*6,b:1.1+Math.random()*2.2+(i>NC*.7?Math.random()*6:0),gnd:false});cf.setColorAt(i,cols[i%4])}W.scene.add(cf);extra.push(cf);
   const m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),one=new T.Vector3(1,1,1),pv=new T.Vector3();
   const fsp=[];sc.upd=(t,dt)=>{for(let i=0;i<NC;i++){const p=C[i];if(t<p.b){continue}if(p.y<-40){p.x=S0.x+(Math.random()-.5)*34;p.z=S0.z+(Math.random()-.5)*26;p.y=10+Math.random()*14;p.vy=-(.7+Math.random()*.8)}if(!p.gnd){p.ph+=dt*p.sp;p.y+=p.vy*dt;p.x+=Math.sin(p.ph)*dt*.5+dt*.25;p.z+=Math.cos(p.ph*.7)*dt*.4;p.rx+=dt*p.sp;p.ry+=dt*p.sp*.6;const onSt=Math.abs(p.x-S0.x)<3.5&&Math.abs(p.z-S0.z)<2.2,gy=onSt?.71:.01;if(p.y<=gy){p.y=gy;p.gnd=true;p.rx=Math.PI/2;p.ry=Math.random()*6}}
     e.set(p.rx,p.ry,0);q.setFromEuler(e);m4.compose(pv.set(p.x,p.y,p.z),q,one);cf.setMatrixAt(i,m4)}cf.instanceMatrix.needsUpdate=true;
    for(const a of crew){a.flashT-=dt;if(a.flashT<=0){a.flashT=.35+Math.random()*.9;const h=scHead(a),fw=scFwd(a);const s=new T.Sprite(new T.SpriteMaterial({map:SMK(),color:0xffffff,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.position.set(h.x+fw[0]*.3,h.y,h.z+fw[1]*.3);s.scale.setScalar(.9);s.userData.l=.08;W.scene.add(s);extra.push(s);fsp.push(s);if(!sc.hold)try{Snd.play('click')}catch(x){}}}
    for(const s of fsp){if(s.userData.l<=0)continue;s.userData.l-=dt;s.material.opacity=Math.max(0,s.userData.l/.08);if(s.userData.l<=0)s.visible=false}};
   sc.ts=t=>t>3.1&&t<4.3?.45:1;
   const Ch=()=>c?scHead(c):{x:S0.x,y:2.4,z:S0.z};
   sc.shots=[{t:0,f:lt=>({p:[S0.x-11+lt*.9,6.5-lt*.3,S0.z+za*15],l:[S0.x,1.6,S0.z],fov:30,k:2,hh:.02})},
    {t:2.5,f:lt=>{const h=Ch();return{p:[h.x+1.4,1.0,h.z+za*3.1],l:[h.x,h.y+.15,h.z],fov:22,k:3,hh:.03}}},
    {t:5.4,f:lt=>{const a=ps[2]||ps[0],h=scHead(a);return{p:[h.x+2.2,1.5,h.z+za*1.8],l:[h.x,h.y,h.z],fov:24,k:3,hh:.04}}},
    {t:7.4,f:lt=>{const an=lt*.22+.4;return{p:[S0.x+Math.cos(an)*12,4.2,S0.z+za*Math.abs(Math.sin(an))*12],l:[S0.x,2,S0.z],fov:30,k:3,hh:.02}}},
    {t:10.2,f:lt=>({p:[S0.x+.5,15-lt*.6,S0.z+za*9],l:[S0.x,1,S0.z],fov:34,hh:.015})}]}
  else if(kind==='flag'||kind==='argue'||kind==='tout'){const hc=hcOf(o.team);if(!hc){SC=null;res(false);return}
   /* short sideline moments: the timeout huddle, the red challenge flag, a word with the referee */
   sc.dur=kind==='tout'?5.6:kind==='flag'?5.4:6.4;const s0=hc.userData.sl,X=Math.max(-32,Math.min(32,s0.x||0)),Z=sd*(slz()-.4),IN=-sd;
   const c=useSL(hc,X,Z,scA(0,IN));c.rate=15;sc.coach=c;const ref=(i,x,z,ry)=>{const f=scFig(i,tm,home,'WR');scCrew(f,'#f4f4f1','#f1f1ee',(i*3+2)%5,sc);scStripes(f,undo);return add(f,x,z,ry,{rate:13})};
   if(kind==='tout'){const ps=[];c.pose=(t,tt)=>{const h=scHead(c),fw=scFwd(c),rt=scRt(c);if(tt<2.2){scReach(c,1,h.x+fw[0]*.42,h.y-.08,h.z+fw[1]*.42,t);scReach(c,0,h.x+fw[0]*.42+rt[0]*.02,h.y+.12,h.z+fw[1]*.42+rt[1]*.02,t)}else{const e=Math.sin(tt*3.2);scReach(c,1,h.x+fw[0]*(.36+e*.06)+rt[0]*.14,h.y-.42+e*.05,h.z+fw[1]*(.36+e*.06)+rt[1]*.14,t);scReach(c,0,h.x+fw[0]*.32-rt[0]*.14,h.y-.48,h.z+fw[1]*.32-rt[1]*.14,t)}};c.talk=0;c.expr=tt=>tt>2.4?{open:Math.max(0,Math.sin(tt*10))*.45}:{squint:.3};
    const rl=['QB','RB','WR','TE','OL','OL','WR','OL'];for(let i=0;i<(mob?5:8);i++){const f=scFig(i,tm,home,rl[i]);const sx=X+(i-3.5)*2.6+Math.sin(i)*2,sz=Z+IN*(8+(i%3)*2.2),an=(i/(mob?5:8))*Math.PI-Math.PI/2,ex=X+Math.sin(an)*1.35,ez=Z+IN*(1.1+Math.cos(an)*.9);
     const a=add(f,sx,sz,scA(X-sx,Z-sz),{rate:14});a.ph=i;at(.3+i*.06,()=>scGo(a,ex,ez,4.6+Math.random()*.8,3));a.look=()=>scHead(c);a.pose=(t,tt,sp)=>{if(sp<.3&&tt>2.6){t.lean=-.3;t.hl=t.hr=.45;t.kl=t.kr=-.5;t.sl=t.sr=.45;t.el=t.er=1.2;t.xl=t.xr=.2}};ps.push(a)}
    at(2.4,()=>{c.talk=1;scGo(c,X,Z+IN*.35,.8,1.5)});
    const H=()=>scHead(c);sc.shots=[{t:0,f:lt=>{const h=H();return{p:[h.x+1.6,1.5,h.z+IN*3.2],l:[h.x,h.y,h.z],fov:20,k:3,hh:.03}}},
     {t:1.7,f:lt=>({p:[X-9+lt*.6,2.2,Z+IN*6],l:[X,1.2,Z+IN*9],fov:30,k:2,hh:.03})},
     {t:3.6,f:lt=>{const h=H();return{p:[h.x+3.2,5.4,h.z+IN*6],l:[h.x,.9,h.z+IN*1.1],fov:36,k:3,hh:.02}}}]}
   else if(kind==='flag'){const fl=new T.Mesh(new T.BoxGeometry(.26,.014,.18),new T.MeshStandardMaterial({color:0xe0281c,roughness:.8,emissive:0x400800}));fl.castShadow=true;W.scene.add(fl);extra.push(fl);let thrown=-1,fp={x:0,y:0,z:0,vx:0,vy:0,vz:0};
    const rf=ref(0,X+4,Z+IN*9,scA(-1,0));rf.look=()=>scHead(c);rf.pose=(t,tt)=>{if(tt>3.4){t.sr=t.sl=1.4;t.xr=t.xl=1.1;t.er=t.el=1.6}};
    c.pose=(t,tt)=>{const h=scHead(c),fw=scFwd(c),rt=scRt(c);if(thrown<0){if(tt<1.1){scReach(c,1,h.x+rt[0]*.2+fw[0]*.05,h.y-.85,h.z+rt[1]*.2+fw[1]*.05,t)}else{const k=Math.min(1,(tt-1.1)/.5);scReach(c,1,h.x+rt[0]*.25-fw[0]*.2*(1-k)+fw[0]*.6*k,h.y+.15+k*.2,h.z+rt[1]*.25-fw[1]*.2*(1-k)+fw[1]*.6*k,t)}
      const w=c.f.userData.ath,hb=w&&w.bones&&(w.bones['DEF-hand.R']||w.bones['hand.R']);if(hb){const v=new T.Vector3();hb.getWorldPosition(v);fl.position.copy(v)}else fl.position.set(h.x+rt[0]*.25,h.y-.6,h.z+rt[1]*.25)}else if(tt-thrown<.8){const k=Math.min(1,(tt-thrown)/.25);scReach(c,1,h.x+rt[0]*.22+fw[0]*(.6+.1*k),h.y+.35-k*.55,h.z+rt[1]*.22+fw[1]*(.6+.1*k),t);t.lean=.12*k}else{t.sr=.5;t.er=.4;t.lean=.05}};
    c.expr=tt=>tt>1.2&&tt<2.2?{open:.6,squint:.5}:{squint:.25};at(1.6,()=>{thrown=sc.t;fp={x:fl.position.x,y:fl.position.y,z:fl.position.z,vx:.6,vy:4.2,vz:IN*7.5};try{Snd.play('whoosh')}catch(e){}});
    sc.upd=(t,dt)=>{if(thrown>=0&&fp.y>.1){fp.vy-=9.8*dt;fp.x+=fp.vx*dt;fp.y+=fp.vy*dt;fp.z+=fp.vz*dt;fl.rotation.x+=dt*9;fl.rotation.z+=dt*5;if(fp.y<=.1){fp.y=.1;fl.rotation.set(0,1,0)}fl.position.set(fp.x,fp.y,fp.z)}};
    at(2.6,()=>scGo(rf,X+1.5,Z+IN*6.2,2.6,2));sc.ts=t=>t>1.45&&t<2.1?.4:1;
    const H=()=>scHead(c);sc.shots=[{t:0,f:lt=>{const h=H();return{p:[h.x-1.3,1.1,h.z+IN*1.9],l:[h.x+.2,h.y-.55,h.z],fov:24,k:3,hh:.03}}},
     {t:1.3,f:lt=>{const h=H();return{p:[h.x+2.2,1.3,h.z+IN*3.4],l:[h.x,h.y-.1,h.z+IN*.6],fov:26,k:4,hh:.03}}},
     {t:2.5,f:lt=>({p:[X+5,1.1,Z+IN*3],l:[fl.position.x,fl.position.y+.3,fl.position.z],fov:30,k:3,hh:.03})},
     {t:3.9,f:lt=>({p:[X-2,1.8,Z+IN*11],l:[X+1,1.2,Z+IN*4],fov:32,hh:.02})}]}
   else{const rf=ref(0,X+2.5,Z+IN*6,scA(X-(X+2.5),Z-(Z+IN*6)));at(.2,()=>scGo(rf,X+.45,Z+IN*1.5,1.3,1.5));rf.look=()=>scHead(c);
    rf.pose=(t,tt)=>{if(tt>2&&tt<4.4){t.sr=t.sl=.6;t.xr=t.xl=.9;t.er=t.el=2.1}else if(tt>=4.4){const h=scHead(rf),fw=scFwd(rf);scReach(rf,1,h.x+fw[0]*.45,h.y-.1,h.z+fw[1]*.45,t)}};rf.expr=tt=>tt>4.4?{open:Math.max(0,Math.sin(tt*9))*.35}:{};
    c.talk=1;c.look=()=>scHead(rf);c.pose=(t,tt)=>{const e=tt*3.1;if(tt<4.4){t.sr=1.2+Math.sin(e)*.5;t.xr=.5+Math.sin(e*.7)*.3;t.er=.6+Math.sin(e*1.3)*.4;t.sl=.8+Math.sin(e+2)*.4;t.xl=.6;t.el=.5;t.lean=.08+Math.sin(e*.5)*.04}else{t.sl=t.sr=.4;t.el=t.er=.8;t.xl=t.xr=.6}};
    c.expr=tt=>tt<4.4?{open:.25+Math.max(0,Math.sin(tt*11))*.5,squint:.8}:{squint:.4};
    const H=()=>scHead(c),HR=()=>scHead(rf);sc.shots=[{t:0,f:lt=>({p:[X+4,1.6,Z+IN*8],l:[X+1,1.4,Z+IN*2],fov:30,k:2,hh:.03})},
     {t:1.8,f:lt=>{const a=HR(),b=H();return{p:[a.x+(a.x-b.x)*.9+.35,a.y+.05,a.z+(a.z-b.z)*.9],l:[b.x,b.y-.02,b.z],fov:18,k:4,hh:.03}}},
     {t:3.3,f:lt=>{const a=H(),b=HR();return{p:[a.x+(a.x-b.x)*.9-.35,a.y+.05,a.z+(a.z-b.z)*.9],l:[b.x,b.y-.02,b.z],fov:18,k:4,hh:.03}}},
     {t:4.6,f:lt=>{const a=H(),b=HR();return{p:[(a.x+b.x)/2+3.4,1.5,(a.z+b.z)/2+IN*.4],l:[(a.x+b.x)/2,1.5,(a.z+b.z)/2],fov:26,k:3,hh:.03}}}]}}
  if(W.post){sc.post={...W.post};W.post.vig=Math.max(W.post.vig||.3,.58);W.post.bloom=(W.post.bloom??.4)*1.2;W.post.warm=(W.post.warm||0)+.25}
  if(o.ui){SC=sc;if(!raf)raf=requestAnimationFrame(idle)}else{scOverlay(sc,o.cap);SC=sc;host.addEventListener('pointerdown',skip);if(!raf)raf=requestAnimationFrame(idle)}})}
 function scStep(now,dt){const sc=SC;if(!sc)return;const ts=Math.max(.05,sc.ts(sc.t)),sdt=dt*ts;sc.t+=sdt;sc.rt+=dt;const t=sc.t;
  if((wxNow()==='snow'||scCold())&&sc.A.length){const B_=sc.br||(sc.br={l:[],k:0});B_.k-=dt;if(B_.k<0){B_.k=.35;const a=sc.A[Math.floor(Math.random()*Math.min(sc.A.length,10))];if(a&&a.f.userData.hd&&a.f.position.z<1000){const T=T_(),h=scHead(a),fw=scFwd(a),s=new T.Sprite(new T.SpriteMaterial({map:SMK(),color:0xeef2f6,transparent:true,opacity:.0,depthWrite:false}));s.position.set(h.x+fw[0]*.18,h.y-.08,h.z+fw[1]*.18);s.scale.setScalar(.12);s.userData={l:0,vx:fw[0]*.35,vz:fw[1]*.35};W.scene.add(s);sc.extra.push(s);B_.l.push(s)}}for(const s of B_.l){const u=s.userData;if(u.l>1.4)continue;u.l+=dt;s.position.x+=u.vx*dt;s.position.z+=u.vz*dt;s.position.y+=.12*dt;s.scale.setScalar(.12+u.l*.45);s.material.opacity=Math.max(0,.32*Math.sin(Math.min(1,u.l/1.4)*Math.PI));if(u.l>1.4)s.visible=false}}
  if(sc.snd)for(const s of sc.snd)if(!s.d&&t>=s[0]){s.d=1;try{if(s[1]==='$')s[2]();else if(!sc.hold)Snd.play(s[1])}catch(e){}}if(sc.ph)try{sc.ph(dt)}catch(e){}
  if(t>sc.dur){sc.end(true);return}if(sc.ov){const f=sc.ov.querySelector('.fd');if(f)f.style.opacity=t<.45?String(1-t/.45):t>sc.dur-.5?String((t-(sc.dur-.5))/.5):'0'}
  for(const e of sc.ev)if(!e.done&&t>=e.t){e.done=1;try{e.fn()}catch(x){console.warn('scene',x)}}
  for(const a of sc.A)scActorStep(a,t,sdt);if(sc.upd)sc.upd(t,sdt);const[w,h]=size();scShoot(sc,t,dt,w,h)}
 /* a part dressed with a material that does not exist would crash three.js the moment it shows: give it a hidden one */
 {let NILM=null;const nil=f=>{f.traverse(o=>{if((o.isMesh||o.isSprite)&&!o.material)o.material=NILM||(NILM=new (T_().MeshBasicMaterial)({visible:false}))})};const d0=dress,s0=slKit;dress=function(f,...r){const v=d0.call(this,f,...r);nil(f);return v};slKit=function(f,...r){const v=s0.call(this,f,...r);nil(f);return v}}
 function stage(board,o){STG=(TEAMS[o.home]||{}).stage||'hs';if(!window.THREE||fail||typeof vgWorld!=='function'||!renderer())return false;try{world(o.home,o.tod)}catch(e){console.error(e);fail=true;return false}
  if(host!==board||!R.domElement.isConnected){host=board;board.prepend(R.domElement)}board.classList.add('g3');if(!raf)raf=requestAnimationFrame(idle);return true}
 return{
  todFor,
  /* called when the game screen opens, so the stadium is already there before the first snap */
  prestage(board){try{if(typeof G==='undefined'||!G||!G.opp||!window.THREE)return;stage(board,{home:G.home?S.team:G.opp,tod:todFor(G.opp)})}catch(e){}},
  attach(el,o){const board=el.closest('.board');if(!board||!stage(board,o))return null;try{if(VG.fans){VG.fans.colors(TEAMS[o.home],TEAMS[o.off===o.home?o.def:o.off]);VG.fans.hype(.3+(G&&G.q===4?.12:0)+(G&&G.big?.1:0))}}catch(e){}
   ctx={lb:null,throwT:0,thr:null,lc:null,endT:0,tk:null,cel:null,miss:null,o,losX:50-o.left,offT:TEAMS[o.off],defT:TEAMS[o.def],col:o.col,me:null,cam:null};ring.material.color.set(o.col||'#fff');los.position.x=ctx.losX;fdl.visible=o.togo<o.left;fdl.position.x=ctx.losX+o.togo;
   ctx.at=performance.now()-(calmMotion()||o.quick?6e4:0);ctx.pre=null;ctx.ready=0;for(const f of figs){const u=f.userData;u.s0=f.visible&&u.x!=null?{x:u.x,z:u.z}:null;u.bl=null;u.th0=null;u.keepArms=0;u.cutT=0;u.down=0;u.swimT=0;u.lastEng=null;u.swimSd=undefined;u.center=0}try{slBuild()}catch(e){console.warn('sideline',e)}return ctx},
  frame(sim,focus,now,el){if(!ctx||!R||!host)return;liveAt=now;if(VG.fans&&sim.live&&!sim.over){const cr=sim.car&&sim.car!==sim.qb?sim.car:null;VG.fans.hype(Math.min(.95,.42+(cr?Math.max(0,cr.d)/22:0)+(sim.ball?.15:0)))}const {losX,o}=ctx,dt=Math.max(0,Math.min(.05,(now-(last||now))/1000));last=now;ctx.me=sim.u;
   const [w,h]=size(),port=h>w*1.05;ctx.w=w;ctx.h=h;if(el){const cr=R.domElement.getBoundingClientRect(),er=el.getBoundingClientRect();ctx.ox=cr.left-er.left;ctx.oy=cr.top-er.top}
   if(!V3){const T=T_();V3=new T.Vector3();V4=new T.Vector3()}
   while(figs.length<sim.A.length){const f=fig();figs.push(f);W.scene.add(f)}figs.forEach((f,i)=>f.visible=i<sim.A.length);
   /* follow the snap, the handoff, the throw and the end of the play */
   if(sim.live&&!ctx.snapT){ctx.snapT=now;if(ctx.pre&&(now-ctx.at)/1000<ctx.pre.TS)for(const f of figs){const u=f.userData;if(f.visible&&u.x!=null)u.bl={x:u.x,z:u.z,t:0,on:true}}}
   /* before the snap the players huddle, break with a clap, walk up to the line and get set */
   if(!ctx.pre&&!sim.live&&!sim.over){const Pp={},hx=losX-7.2,dxH=losX+6.4,idx=sim.A.map((a,i)=>[a,i]),off=idx.filter(p=>p[0].s!=='D'),def=idx.filter(p=>p[0].s==='D'),qb=sim.qb;
    const rest=off.filter(p=>p[0]!==qb),back=rest.filter(p=>p[0].role==='OL'),front=rest.filter(p=>p[0].role!=='OL');
    const row=(arr,x,pose)=>{arr.sort((a,b)=>a[0].x-b[0].x);arr.forEach((p,k)=>{Pp[p[1]]={x,z:(k-(arr.length-1)/2)*.82,face:0,pose}})};row(front,hx,'knees');row(back,hx-.95,'tall');const qi=sim.A.indexOf(qb);if(qi>=0)Pp[qi]={x:hx+1.45,z:0,face:Math.PI,pose:'call'};
    const cap=def.find(p=>p[0].role==='LB')||def[0];if(cap){Pp[cap[1]]={x:dxH-1.35,z:0,face:0,pose:'call'};const ot=def.filter(p=>p!==cap).sort((a,b)=>a[0].x-b[0].x);ot.forEach((p,k)=>{const th=(-1+2*k/Math.max(1,ot.length-1))*1.2,x=dxH+Math.cos(th)*1.3,z=Math.sin(th)*1.85;Pp[p[1]]={x,z,face:Math.atan2(z,dxH-1.35-x),pose:k%2?'knees':'hips'}})}
    let TS=0,far=0;for(const k in Pp){const h=Pp[k],u=figs[k]&&figs[k].userData,s0=u&&u.s0,d=s0?Math.hypot(s0.x-h.x,s0.z-h.z):0;const kk=s0&&d>14?14/d:1;h.s0=s0?{x:h.x+(s0.x-h.x)*kk,z:h.z+(s0.z-h.z)*kk}:{x:h.x,z:h.z};far=Math.max(far,Math.min(d,14))}const T1=Math.max(.9,Math.min(2.2,far/6.5)),T2=T1+(calmMotion()?1:2.3);for(const k in Pp){const h=Pp[k],a=sim.A[k];
     const sx=losX+a.d,sz=a.x*ZS,dist=Math.hypot(sx-h.x,sz-h.z),big=a.role==='OL'||a.role==='DL';h.lv=T2+(big?0:.12+(k%4)*.07);h.dur=Math.max(.8,Math.min(1.8,dist/(big?2.5:3.8)));TS=Math.max(TS,h.lv+h.dur)}
    ctx.pre={P:Pp,T1,T2,TS:TS+.45}}
   ctx.ready=!ctx.pre||sim.live||sim.over?1:Math.max(0,Math.min(1,((now-ctx.at)/1000-ctx.pre.TS+1)/.8));
   if(sim.ball&&sim.ball!==ctx.lb){ctx.lb=sim.ball;ctx.throwT=now;ctx.thr=sim.qb;ctx.tgtA=Math.atan2(-(sim.ball.x-sim.ball.x0)*ZS,sim.ball.d-sim.ball.d0)}
   if(sim.car&&sim.car!==ctx.lc){if(ctx.lc===sim.qb&&sim.car===sim.rb&&!sim.ball)ctx.hoT=now;if(ctx.lb&&sim.car===ctx.lb.r)ctx.catchT=now;}
   if(sim.car&&sim.live)ctx.lc=sim.car;
   const mkTk=c=>{const cu=figs[sim.A.indexOf(c)].userData,near=sim.A.filter(a=>a.s!==c.s&&a!==c).map(a=>[hy(a.x-c.x,a.d-c.d),a]).sort((p,q)=>p[0]-q[0]);
     const b=near[0]&&near[0][0]<4.5?near[0][1]:null;if(b){const bu=figs[sim.A.indexOf(b)].userData,dir=Math.atan2(-(cu.z-bu.z+cu.vz2*.08),cu.x-bu.x+cu.vx2*.08+.001),cs=Math.hypot(cu.vx2,cu.vz2),hc=cs>1?Math.atan2(-cu.vz2,cu.vx2):dir,df=Math.abs(Math.atan2(Math.sin(dir-hc),Math.cos(dir-hc))),kind=cs<1.6||df>2.2?'head':df<.95?'behind':'side',fwd=kind==='head'&&cs>4.5&&Math.random()<.55,low=kind!=='head'&&cs>3&&Math.random()<.32;
     ctx.tk={c,b,dir,kind,fwd,low,push:kind==='behind'||fwd?hc:dir,amt:kind==='side'?.85:fwd?.3:.55,cf:kind==='behind'||fwd?hc:dir,tf:fwd?dir+Math.PI:kind==='behind'?hc:dir,gap:kind==='behind'?.78:.5,t0:now,gang:near.slice(1,4).filter(p=>p[0]<4.2).map((p,k)=>({a:p[1],d:.14+k*.12}))}}else ctx.tk={c,b:null,dir:cu.ry,kind:'none',push:cu.ry,amt:0,cf:cu.ry,tf:cu.ry,gap:.5,t0:now,gang:[]}};
   if(sim.over&&!ctx.endT){ctx.endT=now;const ty=sim.over.type,c=ctx.lc;ctx.endType=ty;if(VG.fans){const y=sim.over.y||0,gn=['gain','run'].includes(ty),offGood=ty==='td'?1:gn&&y>=10?.75:gn&&y>=4?.38:0,defGood=['int','fum','sack'].includes(ty)?.95:ty==='stuff'||gn&&y<=0?.6:ty==='inc'?.35:0,offHome=o.off===o.home;if(offGood)VG.fans.cheer(offHome?'home':'away',offGood);if(defGood)VG.fans.cheer(offHome?'away':'home',defGood);if(ty==='td')VG.fans.hype(.75)}
    if(c&&['gain','sack','stuff','run','fum'].includes(ty))mkTk(c);
    try{const y=sim.over.y||0;if(ty==='td'){slReact(o.off,'td');slReact(o.def,'bad');SL.cut={id:o.off,t0:now+1900,t1:now+4400}}else if(ty==='int'||ty==='fum'){slReact(o.def,'td');slReact(o.off,'bad');SL.cut={id:o.def,t0:now+2700,t1:now+5100}}else if(ty==='sack'){slReact(o.def,'good');slReact(o.off,'argue',1.8)}else if(['gain','run'].includes(ty)&&y>=15){slReact(o.off,'good');slReact(o.def,'bad',1.6)}else if(ty==='inc'&&Math.random()<.25)slReact(o.off,'argue',1.6)}catch(e){}
    if(ty==='inc'&&ctx.lb)ctx.miss=ctx.lb.r;if(ty==='td')ctx.cel=c;
    if(['gain','sack','stuff','run','tfl'].includes(ty)&&ctx.tk&&ctx.tk.b)sim.stopT=Math.max(sim.stopT,1.35);
    /* interception: the defender catches it where it comes down and brings it back; the offense chases, his teammates escort */
    if(ty==='int'&&ctx.lb){const L=ctx.lb,D_=sim.A.filter(a=>a.s==='D').sort((p,q)=>hy(p.x-L.x,p.d-L.d)-hy(q.x-L.x,q.d-L.d)),car=D_[0];
     if(car){const O_=sim.A.filter(a=>a.s!=='D').sort((p,q)=>hy(p.x-L.x,p.d-L.d)-hy(q.x-L.x,q.d-L.d)),seed=pgH(String(L.d)+L.x)%1000/1000;
      ctx.ev={k:'int',t0:now,car,s:{d:car.d,x:car.x},c0:{d:L.d,x:L.x},dur:1.5+seed*.9,sd:seed<.5?-1:1,ch:O_.slice(0,3).map((a,k)=>({a,v:6.6-k*.35,d0:a.d,x0:a.x})),es:D_.slice(1,3).map((a,k)=>({a,ox:(k?1:-1)*1.3,od:-1.4-k*.6})),ph:'catch'};
      ctx.lc=car;for(const a of sim.A){a.vx=0;a.vd=0}sim.stopT=Math.max(sim.stopT,ctx.ev.dur+1.6)}}
    /* fumble: the hit pops it loose; it hops around on the turf; both sides go after it and a defender falls on it */
    if(ty==='fum'&&c){const cf=figs[sim.A.indexOf(c)];const hp=new (T_().Vector3)();if(cf){cf.updateMatrixWorld(true);hand(cf,cf.userData.tuck>=0?cf.userData.tuck:1,hp)}else hp.set(losX+c.d,1,c.x*ZS);
     const seed=pgH(String(c.d)+c.x)%1000/1000,a0=(ctx.tk?ctx.tk.push:0)+(seed-.5)*2.4,sp0=3.2+seed*2.2;
     const near=sim.A.filter(a=>a!==c&&!(ctx.tk&&a===ctx.tk.b)).sort((p,q)=>hy(p.x-c.x,p.d-c.d)-hy(q.x-c.x,q.d-c.d)).slice(0,5);
     ctx.ev={k:'fum',t0:now,bp:hp.clone(),bv:new (T_().Vector3)(Math.cos(a0)*sp0,3.2+seed*1.5,-Math.sin(a0)*sp0),pop:.14,sc:near.map((a,k)=>({a,v:5.2+((k*37)%10)*.12,dv:0,dn:0})),rec:null,spin:[0,0,0]};
     ev_rec:{const D2=near.filter(a=>a.s==='D');ctx.ev.rec=D2[0]||near[0]}
     for(const a of sim.A){a.vx=0;a.vd=0}sim.stopT=Math.max(sim.stopT,3.2)}}
   if(sim.over&&ctx.ev){const E=ctx.ev,et=(now-E.t0)/1000,ed=Math.min(.05,dt);
    if(E.k==='int'&&E.ph!=='done'){const c=E.car;
     if(et<.28){c.d=E.c0.d;c.x=E.c0.x}
     else if(E.ph!=='tk'){E.ph='run';const v=Math.min(7.2,1.5+(et-.28)*9);c.d-=v*ed;c.x+=E.sd*Math.sin((et-.28)*1.6)*1.4*ed;
      for(const e of E.es){const tg={d:c.d+e.od,x:c.x+e.ox};const dd=tg.d-e.a.d,dx=tg.x-e.a.x,m=Math.hypot(dd,dx)||1,s=Math.min(6.8,m*3);e.a.d+=dd/m*s*ed;e.a.x+=dx/m*s*ed}
      let best=null,bm=9;for(const h of E.ch){const lead=.35,tg={d:c.d-v*lead,x:c.x},dd=tg.d-h.a.d,dx=tg.x-h.a.x,m=Math.hypot(dd,dx)||1,s=Math.min(h.v,(et-.2)*8,m*4);h.a.d+=dd/m*s*ed;h.a.x+=dx/m*s*ed;const md=hy(h.a.d-c.d,h.a.x-c.x);if(md<bm){bm=md;best=h}}
      if((bm<1.3&&et>1)||et>E.dur){if(best&&bm>1.3){const dd=best.a.d-c.d,dx=best.a.x-c.x,m=Math.hypot(dd,dx)||1;best.a.d=c.d+dd/m*1.2;best.a.x=c.x+dx/m*1.2}E.ph='tk';mkTk(c)}}}
    if(E.k==='fum'){const V=T_().Vector3;if(et>E.pop){E.bv.y-=9.8*ed;E.bp.addScaledVector(E.bv,ed);E.spin[0]+=ed*(8+E.bv.length()*2);E.spin[2]+=ed*5;
      if(E.bp.y<.12){E.bp.y=.12;if(Math.abs(E.bv.y)>.6){E.bv.y=-E.bv.y*.5;const a=Math.atan2(-E.bv.z,E.bv.x)+(Math.random()-.5)*1.8,h=Math.hypot(E.bv.x,E.bv.z)*.62;E.bv.x=Math.cos(a)*h;E.bv.z=-Math.sin(a)*h}else{E.bv.y=0;E.bv.x*=1-ed*3;E.bv.z*=1-ed*3}}}
      if(E.held){const f=figs[sim.A.indexOf(E.rec)];if(f){f.updateMatrixWorld(true);const hp=new V();f.getWorldPosition(hp);const fd=f.userData.fdir||0;hp.x+=Math.cos(fd)*.35;hp.z-=Math.sin(fd)*.35;hp.y=.2;E.bp.lerp(hp,.25);E.spin[0]*=.9}}
      const bd=E.bp.x-losX,bx=E.bp.z/ZS;
      for(const s of E.sc){if(s.dn)continue;const a=s.a,dd=bd-a.d,dx=bx-a.x,m=Math.hypot(dd,dx)||1,sp=Math.min(s.v,Math.max(0,et-.15)*9,m*3.5);a.d+=dd/m*sp*ed;a.x+=dx/m*sp*ed;
       const u=figs[sim.A.indexOf(a)].userData;if(m<1.5&&et>.55&&(a===E.rec?!E.held:E.held||et>1.4)){s.dn=1;u.down=1;u.upAt=0;u.fv=1.5;u.fdir=Math.atan2(-(E.bp.z-u.z),E.bp.x-u.x);u.keepArms=1;if(a===E.rec){E.held=1;E.bv.set(0,0,0)}}}}}
   const tk=ctx.tk,te=tk?(now-tk.t0)/1000:0,B=sim.ball,bq=B?Math.min(1,B.t/B.T):0,bw=B?[losX+B.d0+(B.d-B.d0)*bq,(B.x0+(B.x-B.x0)*bq)*ZS]:null,cr=ctx.lc,crW=cr?[losX+cr.d,cr.x*ZS]:[losX,0];
   const tkDir=tk?[Math.cos(tk.dir),-Math.sin(tk.dir)]:[1,0],pv=tk?[Math.cos(tk.push),-Math.sin(tk.push)]:[1,0],drive=tk&&tk.b?ease(Math.min(1,te/.42))*tk.amt+ease(Math.max(0,Math.min(1,(te-.3)/.5)))*.3:0,qbW=[losX+sim.qb.d,sim.qb.x*ZS];
   sim.A.forEach((q,i)=>{const f=figs[i],u=f.userData,isO=q.s!=='D',tm=isO?ctx.offT:ctx.defT,home=isO?o.offHome:!o.offHome,num=numFor(q,i),dk=tm.p+home+num;if(u.dk!==dk){dress(f,tm,home,num,pgH(num+tm.p)%5,q.role,q===ctx.me?S.name:q.mt&&(q.mt.name||q.mt.nm));u.dk=dk}
    const live=sim.live&&!sim.over,eng=live&&q.eng,isQB=q===sim.qb,gangI=tk?tk.gang.findIndex(g=>g.a===q):-1;
    /* where he is: the sim's spot, smoothed; locked to his man in a block; bound to the ball carrier in a tackle */
    let x=losX+q.d,z=q.x*ZS;if(u.bl&&u.bl.on){u.bl.t+=dt/.55;const e=ease(Math.min(1,u.bl.t));x=u.bl.x+(x-u.bl.x)*e;z=u.bl.z+(z-u.bl.z)*e;if(u.bl.t>=1)u.bl=null}else u.bl=null;
    let pre=null,clap=0;if(!sim.live&&!sim.over&&ctx.pre&&ctx.pre.P[i]){const C=ctx.pre,h=C.P[i],pt=(now-ctx.at)/1000,s0=h.s0;let ph;
     if(pt<C.T1){const e=ease(pt/C.T1);x=s0.x+(h.x-s0.x)*e;z=s0.z+(h.z-s0.z)*e;ph='go'}else if(pt<h.lv){x=h.x;z=h.z;ph='hud'}else if(pt<h.lv+h.dur){const e=ease((pt-h.lv)/h.dur);x=h.x+(x-h.x)*e;z=h.z+(z-h.z)*e;ph='walk'}else ph=pt<C.TS?'line':'set';
     const st=pt-C.TS,ramp=Math.max(0,Math.min(1,st));if(ph==='set'){if(q.role==='LB')z+=Math.sin(st*.7+i)*.45*ramp;else if(q.role==='S')z+=Math.sin(st*.4+i)*.95*ramp;else if(q.role==='CB')x+=Math.sin(st*.5+i)*.45*ramp}
     if(pt>C.T2-.3&&pt<C.T2-.04)clap=1;pre={ph,pt,h,st}}
    if(eng){const ex=losX+q.eng.d,ez=q.eng.x*ZS,mx=(x+ex)/2,mz=(z+ez)/2,dd=Math.hypot(x-ex,z-ez)||1;x=mx+(x-ex)/dd*.48;z=mz+(z-ez)/dd*.48}
    let rate=16;
    if(tk&&q===tk.c){x=crW[0]+pv[0]*drive;z=crW[1]+pv[1]*drive}
    if(gangI>=0){const gg=tk.gang[gangI],k=ease(Math.max(0,Math.min(1,(te-gg.d+.2)/.45))),ax=x-crW[0],az=z-crW[1],am=Math.hypot(ax,az)||1;x+=(crW[0]+pv[0]*drive+ax/am*.55-x)*k;z+=(crW[1]+pv[1]*drive+az/am*.55-z)*k}
    if(tk&&q===tk.b){const k=ease(Math.min(1,te/.28));x+=(crW[0]+pv[0]*drive-tkDir[0]*tk.gap-x)*k;z+=(crW[1]+pv[1]*drive-tkDir[1]*tk.gap-z)*k}
    if(gangI>=0){const g=tk.gang[gangI],k=ease(Math.max(0,Math.min(1,(te-g.d)/.35))),dx=x-crW[0],dz=z-crW[1],dd=Math.hypot(dx,dz)||1;x+=(crW[0]+pv[0]*drive+dx/dd*.75-x)*k;z+=(crW[1]+pv[1]*drive+dz/dd*.75-z)*k}
    const bound=tk&&(q===tk.b||q===tk.c||gangI>=0);
    const pv2=u.pv||(u.pv={});if(u.x==null||!sim.live&&!sim.over&&!u.bl){if(u.x!=null&&dt>0){pv2.x=(x-u.x)/dt;pv2.z=(z-u.z)/dt}u.x=x;u.z=z;u.P={x,z}}else{const k=bound?19:eng?22:u.bl?34:13,st=1.0/k,P=u.P||(u.P={x:u.x,z:u.z});P.x=u.x;P.z=u.z;spr(P,pv2,'x',x,st,dt);spr(P,pv2,'z',z,st,dt);u.x=P.x;u.z=P.z}
    const vx=dt>0&&u.px!=null?(u.x-u.px)/dt:0,vz=dt>0&&u.px!=null?(u.z-u.pz)/dt:0;u.px=u.x;u.pz=u.z;u.vx2=damp(u.vx2||0,vx,14,dt);u.vz2=damp(u.vz2||0,vz,14,dt);const sp=Math.hypot(u.vx2,u.vz2),acc=(sp-(u.sp||0))/Math.max(dt,1e-3);u.sp=sp;
    const t={...J0},carNow=q===cr&&(live||!!(ctx.ev&&ctx.ev.k==='int'&&ctx.ev.car===q&&(now-ctx.ev.t0)/1000>.3&&!u.down)),holding=isQB&&live&&!sim.thrown&&!sim.scr&&sim.car===q,toAng=(px,pz)=>Math.atan2(-(pz-u.z),px-u.x),faceBall=bw?toAng(bw[0],bw[1]):toAng(crW[0],crW[1]);
    const near=cr&&cr!==q?hy(cr.x-q.x,cr.d-q.d):99,pursuit=live&&!isO===(cr?cr.s==='O':true)&&cr&&!(cr===sim.qb&&!sim.scr&&!sim.thrown)&&!eng;
    /* which way he faces */
    let face=null;
    if(pre&&pre.ph!=='walk'&&!(pre.ph==='go'&&sp>1.2))face=pre.ph==='hud'||pre.ph==='go'?pre.h.face:isO?0:Math.PI;
    else if(tk&&q===tk.b)face=tk.dir;else if(tk&&gangI>=0)face=toAng(crW[0],crW[1]);
    else if(eng)face=toAng(losX+q.eng.d,q.eng.x*ZS);
    else if(holding){face=ctx.throwT?ctx.tgtA:sp>1&&u.vx2<0?-.5:-.2+Math.sin(now/650)*.35}
    else if(ctx.thr===q&&ctx.throwT&&now-ctx.throwT<500)face=ctx.tgtA;
    else if(live&&!isO&&(q.role==='CB'||q.role==='S'||q.role==='LB')&&!sim.thrown&&(!cr||cr===sim.qb)&&u.vx2>-.5&&sp<6.8)face=toAng(qbW[0],qbW[1]);
    else if(live&&!isO&&q.role==='DL'&&(!cr||cr===sim.qb))face=toAng(qbW[0],qbW[1]);
    else if(live&&isO&&q.role==='OL'&&!sim.run&&sp<4)face=0;
    else if(sp>1.2)face=Math.atan2(-u.vz2,u.vx2);
    else if(live||sim.over)face=isO&&!sim.over?0:faceBall;
    else face=isO?0:Math.PI;
    if(face!=null)turn(u,face,bound?12:sp>4?7:6,dt);
    /* footwork: run, backpedal, side shuffle or choppy drive steps, picked from how he's moving relative to where he faces */
    const vF=u.vx2*Math.cos(u.ry)-u.vz2*Math.sin(u.ry),vS=u.vx2*Math.sin(u.ry)+u.vz2*Math.cos(u.ry);
    let mrun=0,idl=null,armsOwn=0;if(pre&&pre.ph!=='set'){if(sp>.5){gait(t,u,sp,dt,'run');mrun=1}else if(pre.ph==='hud'){const ps=pre.h.pose;
      /* front row: hands on knees, breathing, eyes on the quarterback; back row stands on the captured idle, some with hands on hips; the play caller talks */
      if(ps==='knees'){Object.assign(t,KNEES);const br=Math.sin(now/620+i*1.3);t.lean+=br*.03;t.hdz+=.08+br*.04;t.kl+=Math.sin(i)*.12;t.kr-=Math.sin(i)*.1}
      else if(ps==='hips'||ps==='tall'){idl='Idle_Loop';if(ps==='hips'||i%2){t.sl=t.sr=.15;t.xl=t.xr=.8;t.el=t.er=1.75;armsOwn=1}}
      else if(ps==='call'){idl='Idle_Talking_Loop';t.hdy=Math.sin(now/700)*.45}}
     else if(pre.ph==='line'){if(q.role==='OL'||q.role==='DL')Object.assign(t,KNEES);else if(isO&&!isQB){Object.assign(t,STN.two);t.lean*=.4}else if(isQB)t.hdy=Math.sin(now/450)*.7}
     t.lean+=Math.sin(now/650+i)*.02}
    else if(!sim.live&&!sim.over){Object.assign(t,STN[stanceOf(q,isO)]);const st=pre?pre.st:9,cy=st%4.2;
     /* set: the quarterback reads the defense, points out the middle linebacker, lifts his leg for the snap count; the defense bounces and points */
     if(isQB){t.hdy=Math.sin(st*1.4)*.85;if(cy>1&&cy<1.8){t.sr=1.45;t.er=.12;t.xr=.15;t.hdy=0}if(cy>2.6&&cy<2.95){t.hl+=.45;t.kl-=.5}}
     else if(q.role==='LB'){t.kl+=Math.sin(now/170+i)*.07;t.kr+=Math.sin(now/170+i+1)*.07;const o2=(i%3)*.5;if(cy>.6+o2&&cy<1.3+o2){t.sl=1.5;t.el=.1;t.xl=.25}}
     else if(q.role==='CB'||q.role==='S'){t.kl+=Math.sin(now/140+i)*.08;t.kr+=Math.sin(now/140+i)*.08;t.hdy=Math.sin(st*.6+i)*.4}
     else if(isO&&q.role==='WR'){if(cy>2&&cy<3.2)t.hdy=Math.sign(q.x||1)*1.0}
     else if(q.role==='RB'){t.hdy=Math.sin(st*.9)*.5}
     t.lean+=Math.sin(now/700+i)*.02;const sn=stanceOf(q,isO);if(sn==='three'||sn==='four')plant(t,sn==='four')}
    else if(eng)gait(t,u,Math.max(.8,sp),dt,'chop');
    else if(sp>.12){gaitMix(t,u,sp,dt,vF,vS);mrun=u.gw?Math.max(0,1-u.gw.b*1.6-u.gw.s*1.6):1}
    else if(live)Object.assign(t,STN[isO&&q.role==='OL'?'pp':isQB?'qb':'ready']);
    u.acc=damp(u.acc||0,Math.max(-30,Math.min(30,acc)),6,dt);t.lean+=Math.max(-.18,Math.min(.16,-u.acc*.017));if(u.acc<-6&&sp>1){const k=Math.min(1,(-u.acc-6)/14);t.kl-=.35*k;t.kr-=.35*k}
    if(live&&sp<.9&&!eng&&!u.down&&q.stun<=0&&(holding&&!ctx.throwT||!isO&&(q.role==='CB'||q.role==='S'||q.role==='LB')||isO&&q.role==='OL'&&!sim.run)){const w=now/(holding?88:110)+i*1.7;for(let k2=0;k2<2;k2++){const L=k2?'r':'l',a=Math.max(0,Math.sin(w+(k2?Math.PI:0)));t['h'+L]+=.24*a;t['k'+L]-=.46*a;t['a'+L]=(t['a'+L]||0)-.3*a}}
    if(live&&sp>3.6&&Math.abs(u.yr||0)>2.4&&now-(u.cutT||0)>700){u.cutT=now;u.cutS=Math.sign(u.yr)}if(u.cutT&&now-u.cutT<280){const k=Math.sin(Math.PI*(now-u.cutT)/280);t.kl-=.4*k;t.kr-=.4*k;t.lean-=.15*k;if(u.cutS>0)t.xr+=.5*k;else t.xl+=.5*k}
    /* the snap: the center's hand goes back between his legs */
    if(isO&&q.role==='OL'&&Math.abs(q.x)<1.1&&sim.live&&sim.t<.22){t.sr=-.7;t.er=.1;t.lean=-.95}
    if(!sim.live&&!sim.over&&isO&&q.role==='OL'&&Math.abs(q.x)<1.1)u.center=1;
    f.position.set(u.x,0,u.z);applyBody(f,t,0,rate);f.rotation.set(0,u.ry,0);u.bank=damp(u.bank||0,Math.max(-.42,Math.min(.42,(u.yr||0)*sp*-.03)),8,dt);f.updateMatrixWorld(true);
    /* ---- the hands ---- */
    CURJ=u.j;let arate=18;if(clap){reach(0,V3.set(.44,.64,-.02),t);reach(1,V3.set(.44,.64,.02),t);arate=20}const R2=(side,wx,wy,wz,w=1)=>reach(side,inUp(f,wx,wy,wz),t,w);
    /* blocking: hands inside on his chest, elbows in; the defender fights the hands */
    if(eng){const e=q.eng,ex=losX+e.d,ez=e.x*ZS,dx=ex-u.x,dz=ez-u.z,dd=Math.hypot(dx,dz)||1,px=-dz/dd,pz=dx/dd,fight=!isO?Math.sin(now/85+i)*.09:0;
     if(u.lastEng!==e)u.engT=now;const pe=(now-(u.engT||now))/1000,pw=Math.min(1,.3+pe/.12*.7),fw=Math.max(-1,Math.min(1,(isO?u.vx2:-u.vx2)/2.2));
     R2(0,ex-dx/dd*.24-px*.16,1.22+fight,ez-dz/dd*.24-pz*.16,pw);R2(1,ex-dx/dd*.24+px*.16,1.22-fight,ez-dz/dd*.24+pz*.16,pw);
     if(isO&&!sim.run){t.lean=-.3-.3*Math.max(0,fw)+.1*Math.max(0,-fw);t.kl=t.kr=-1.0-.3*Math.max(0,-fw)}else t.lean=-.62-.25*Math.max(0,fw)+.32*Math.max(0,-fw);
     t.hdz=.25;if(pe<.25){const k=Math.sin(Math.PI*pe/.25);t.lean+=(fw<0?.22:.08)*k;t.hdz-=.25*k}arate=pe<.15?36:24;u.lastEng=e}
    /* shedding the block: a swim move over the top */
    if(!isO&&live&&!eng&&u.lastEng&&!u.swimT){u.swimT=now}if(u.swimT&&now-u.swimT<450){const p=(now-u.swimT)/450,sd=u.swimSd??(u.swimSd=Math.random()<.5?0:1);t['s'+(sd?'r':'l')]=.4+2.6*Math.sin(Math.PI*Math.min(1,p*1.2));t['e'+(sd?'r':'l')]=.3;t['x'+(sd?'r':'l')]=.25;t.tw=(sd?-1:1)*.45*Math.sin(Math.PI*p);t.lean=-.7;arate=26}
    if(u.swimT&&now-u.swimT>=450&&!eng){u.lastEng=null}
    /* beaten blocker: lunges and grabs at air */
    if(isO&&live&&q.stun>0&&q.stun<=.95&&u.lastEng){const e=u.lastEng;R2(0,losX+e.d,1.1,e.x*ZS-.2,.8);R2(1,losX+e.d,1.1,e.x*ZS+.2,.8);t.lean=-.4}
    /* the quarterback: ball at the chest on the drop, up by the ear when he sets, then the throw */
    if(holding&&!ctx.throwT){u.qset=sp<1?1:sp>1.9?0:(u.qset||0);const set=u.qset;if(set){reach(1,V3.set(-.05,.8,.2),t);reach(0,V3.set(.1,.72,.08),t)}else{reach(1,V3.set(.28,.42,.07),t);reach(0,V3.set(.28,.4,-.07),t)}t.hdy=Math.sin(now/600)*.6}
    if(ctx.thr===q&&ctx.throwT){const p=(now-ctx.throwT)/1000;if(p<.6){const e1=ease(Math.min(1,p/.12)),e2=ease(Math.max(0,Math.min(1,(p-.12)/.28)));
      /* keyframed: cock it back by the ear, whip it over the top, follow through across the body; the glove arm points at the target and then pulls down */
      if(!u.th0)u.th0={sr:u.j.sr,xr:u.j.xr,er:u.j.er,sl:u.j.sl,xl:u.j.xl,el:u.j.el};const T0=u.th0,kf=(K,p)=>{let a=K[0],b=K[0];for(let k=1;k<K.length;k++){b=K[k];if(p<=b[0])break;a=b}const e=b===a||b[0]===a[0]?1:ease(Math.max(0,Math.min(1,(p-a[0])/(b[0]-a[0]))));return[a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e,a[3]+(b[3]-a[3])*e]};
      const R_=kf([[0,T0.sr,T0.xr,T0.er],[.1,1.2,1.4,2.05],[.21,2.4,.95,.35],[.42,.6,-.35,.45],[.6,.4,-.1,.7]],p),L_=kf([[0,T0.sl,T0.xl,T0.el],[.1,1.45,.25,.25],[.26,.6,-.15,1.35],[.6,.45,.1,1.2]],p);
      t.sr=R_[0];t.xr=R_[1];t.er=R_[2];t.sl=L_[0];t.xl=L_[1];t.el=L_[2];t.hy=-.4+.75*ease(Math.max(0,Math.min(1,(p-.03)/.15)));t.tw=-.65+1.2*ease(Math.max(0,Math.min(1,(p-.08)/.18)));if(p>.3){const f2=ease(Math.min(1,(p-.3)/.25));t.hr=t.hr+(.35-t.hr)*f2;t.kr=t.kr+(-1.1-t.kr)*f2}t.lean=-.12-.38*ease(Math.min(1,p/.3));
      const lg=ease(Math.min(1,p/.18));t.hl=t.hl+(.5-t.hl)*lg;t.kl=t.kl+(-.25-t.kl)*lg;t.hr=t.hr+(-.3-t.hr)*lg;t.kr=t.kr+(-.75-t.kr)*lg;arate=26}}
    /* the handoff: the quarterback reaches the ball into the back's belly; the back makes a pocket */
    if(ctx.hoT&&now-ctx.hoT<380&&(isQB||q===sim.rb)){if(isQB){const r=sim.rb;R2(0,losX+r.d,1.05,r.x*ZS,1);R2(1,losX+r.d,1.1,r.x*ZS+.1,1)}else{reach(1,V3.set(.24,.52,.12),t);reach(0,V3.set(.24,.2,.1),t)}arate=24}
    /* carrying: ball high and tight on the outside; the free arm pumps, or stiff-arms a man in his face */
    u.tuck=-1;if(carNow&&(!isQB||sim.scr||sim.thrown)&&!(ctx.hoT&&now-ctx.hoT<380&&q===sim.rb)){const sd=q.x>0?1:0;u.tuck=sd;reach(sd,V3.set(.2,.36,sd?.17:-.17),t);
     let best=null,bm=2.3;for(const a of sim.A)if(a.s!==q.s&&a.stun<=0){const m=hy(a.x-q.x,a.d-q.d);if(m<bm&&a.d>q.d-1){bm=m;best=a}}if(best&&q===sim.u){R2(sd?0:1,losX+best.d,1.35,best.x*ZS,.9);arate=22}}
    /* the catch: eyes and hands to the ball, thumbs together; a defender in the area plays the ball */
    if(B&&live&&B.T-B.t<.6&&(q===B.r||!isO&&hy(B.x-q.x,B.d-q.d)<2.4)){const by=Math.sin(bq*Math.PI)*B.L*.16+1.95-bq*.6,w=Math.min(1,1-(B.T-B.t-.1)/.5);const low=by<1.15,hy2=low?by-.07:by;if(q===B.r){R2(0,bw[0],hy2,bw[1]-(low?.11:.08),w);R2(1,bw[0],hy2,bw[1]+(low?.11:.08),w);
      const left=B.T-B.t;if(by>2.0&&left<.32){const k=Math.sin(Math.PI*Math.min(1,(.32-left)/.42));t.bob=Math.min(.38,(by-1.9)*.55)*k;t.kl-=.5*k;t.kr-=.9*k;t.hl+=.25*k;t.hr+=.6*k}
      if(low){const k=Math.min(1,(1.15-by)/.5);t.kl-=.75*k;t.kr-=.75*k;t.hl+=.45*k;t.hr+=.45*k;t.lean-=.35*k}}else R2(1,bw[0],by,bw[1],w*.9);t.hdz=.35+(by>2?.25:0)-(by<1.15?.2:0);arate=24}
    if(ctx.catchT&&q===ctx.lb?.r&&now-ctx.catchT<260){reach(0,V3.set(.24,.4,-.05),t,.8);reach(1,V3.set(.24,.42,.05),t,.8)}
    if(ctx.ev&&ctx.ev.k==='int'&&ctx.ev.car===q){const et=(now-ctx.ev.t0)/1000;if(et<.3){const k=Math.sin(Math.PI*Math.min(1,et/.3));reach(0,V3.set(.45,.95+.4*k,-.08),t);reach(1,V3.set(.45,.95+.4*k,.08),t);t.bob=.22*k;t.hdz=.45;arate=30}}
    /* scramble for a loose ball: low, reaching; the man who gets there falls on it and curls around it */
    if(ctx.ev&&ctx.ev.k==='fum'){const s=ctx.ev.sc.find(s=>s.a===q);if(s){t.lean=Math.min(t.lean,-.75);t.kl-=.3;t.kr-=.3;reach(0,V3.set(.6,.25,-.15),t);reach(1,V3.set(.6,.25,.15),t);arate=24;if(u.down&&q===ctx.ev.rec){reach(0,V3.set(.25,.35,-.05),t);reach(1,V3.set(.25,.35,.05),t);t.hl=t.hr=1.3;t.kl=t.kr=-1.6}}}
    /* closing on the ball carrier: break down, hips low, arms ready to wrap */
    if(pursuit&&near<3.4&&!bound&&q.stun<=0){const k=1-near/3.4;t.lean=Math.min(t.lean,-.3-.35*k);t.kl-=.3*k;t.kr-=.3*k;reach(0,V3.set(.42,.48,-.2),t,k);reach(1,V3.set(.42,.48,.2),t,k)}
    /* knocked down, or a missed tackle: he dives at where the runner was */
    const hit=live&&q.stun>0;if(hit&&q.stun>.95&&!u.down){u.down=1;u.upAt=0;u.fv=.8;u.fdir=cr&&near<4?toAng(crW[0],crW[1]):Math.atan2(u.vz2,-u.vx2+.01)}
    if(hit&&q.stun<=.95&&!u.lastEng){t.lean=.16;t.sl=.75;t.sr=.35;t.xl=.5;t.xr=.38;t.el=t.er=.7;t.kl-=.35;t.kr-=.25;t.hdz=-.15}
    if(u.down&&live&&q.stun<=0)u.down=0;
    /* ---- the end of the play ---- */
    if(sim.over){const ty=ctx.endType;
     if(tk&&q===tk.b){const cx=crW[0]+pv[0]*drive,cz=crW[1]+pv[1]*drive,px=-tkDir[1],pz=tkDir[0],K=tk.kind;t.hdy=(i%2?.55:-.55);
      if(tk.low&&K!=='behind'){R2(0,cx-px*.16,.38,cz-pz*.16);R2(1,cx+px*.16,.34,cz+pz*.16);t.lean=-1.45;t.hl=t.hr=.05;t.kl=-.3;t.kr=-.6;t.hdz=.95;arate=32;u.keepArms=1;if(te>.08&&!u.down){u.down=1;u.fdir=tk.dir;u.fv=2.6}}
      else if(K==='behind'){R2(0,cx-px*.14,.32,cz-pz*.14);R2(1,cx+px*.14,.32,cz+pz*.14);t.lean=-1.5;t.hl=t.hr=-.15;t.kl=-.25;t.kr=-.5;t.hdz=.9;arate=30;u.keepArms=1;if(te>.1&&!u.down){u.down=1;u.fdir=tk.tf;u.fv=2.4}}
      else if(K==='side'){R2(0,cx+tkDir[0]*.2-px*.22,1.05,cz+tkDir[1]*.2-pz*.22);R2(1,cx+tkDir[0]*.25+px*.15,.95,cz+tkDir[1]*.25+pz*.15);gait(t,u,3,dt,'chop');t.lean=-.95;t.tw=.35;t.hdz=.4;arate=30;if(te>.24&&!u.down){u.down=1;u.fdir=tk.tf;u.fv=1.8}}
      else{R2(0,cx+tkDir[0]*.22-px*.2,1.0,cz+tkDir[1]*.22-pz*.2);R2(1,cx+tkDir[0]*.22+px*.2,1.0,cz+tkDir[1]*.22+pz*.2);gait(t,u,2.2,dt,'chop');t.lean=-1.05;t.hdz=.5;arate=28;if(te>(tk.fwd?.2:.26)&&!u.down){u.down=1;u.fdir=tk.tf;u.fv=tk.fwd?1.1:1.5}}}
     else if(tk&&q===tk.c){reach(0,V3.set(.2,.38,-.1),t);reach(1,V3.set(.2,.4,.1),t);const K=tk.kind,kc=Math.min(1,te/.28);if(tk.low){t.kl=-.1;t.kr=-.2;t.hl=-.2;t.hr=.1;t.lean=-.4-.6*kc}
      /* falling forward, he stretches the ball out for the extra yard */
      if((tk.fwd||K==='behind'||tk.low)&&te>.12&&u.tuck>=0){reach(u.tuck,V3.set(.7,.75,u.tuck?.12:-.12),t,Math.min(1,(te-.12)/.2));arate=26}t.kl-=.6*kc;t.kr-=.42*kc;t.hl+=.3*kc;t.hr+=.18*kc;if(!tk.fwd&&K!=='behind'&&K!=='side'&&te<.22)t.hdz-=.45*Math.sin(Math.PI*te/.22);
      if(tk.low){if(te>.1&&!u.down){u.down=1;u.fdir=Math.atan2(Math.sin(tk.push),Math.cos(tk.push));u.fv=2.4}}
      else if(K==='behind'){t.lean=-.7;t.hdz=.3;reach(q.x>0?0:1,V3.set(.55,.05,q.x>0?-.25:.25),t);if(te>.16&&!u.down){u.down=1;u.fdir=tk.cf;u.fv=2.0}}
      else if(K==='side'){if(te<.14){t.tw=-.45;t.hdz=-.35;t.lean=.15}if(te>.12&&!u.down){u.down=1;u.fdir=tk.cf;u.fv=2.3}}
      else if(tk.fwd){t.lean=-.55;t.hdz=.25;if(te>.18&&!u.down){u.down=1;u.fdir=tk.cf;u.fv=1.6}}
      else{if(te<.18&&tk.b){t.lean=.3;t.hdz=-.3}if(te>(tk.b?.22:.04)&&!u.down){u.down=1;u.fdir=tk.cf;u.fv=tk.b?1.7:.7}}}
     else if(gangI>=0){const g=tk.gang[gangI];if(te>g.d){t.lean=-1.1;reach(0,V3.set(.62,.25,-.15),t);reach(1,V3.set(.62,.25,.15),t);if(te>g.d+.2&&!u.down){u.down=1;u.fdir=toAng(crW[0],crW[1]);u.fv=1.2}}}
     else if(ctx.cel===q){t.sr=3.0;t.er=.15;t.xr=.2;t.sl=-.3;t.el=1.4}
     else if(ty==='td'&&!isO&&sp<2.5){t.sl=t.sr=.15;t.xl=t.xr=.8;t.el=t.er=1.75;t.lean=.05;t.hdz=-.25}
     else if(ty==='inc'&&q===ctx.miss){const e=(now-ctx.endT)/1000;if(ctx.dive===undefined)ctx.dive=!!ctx.land&&Math.hypot(ctx.land[0]-u.x,ctx.land[1]-u.z)<3.4&&Math.random()<.6;
      if(ctx.dive&&e<1.6){t.sl=t.sr=2.75;t.el=t.er=.15;t.xl=t.xr=.12;t.hdz=.4;u.keepArms=1;if(!u.down){u.down=1;u.fdir=toAng(ctx.land[0],ctx.land[1]);u.fv=1.6}}else if(e<2.2){t.sl=t.sr=2.7;t.el=t.er=2.25;t.xl=t.xr=.55;t.hdz=.25}else{t.sl=t.sr=.15;t.xl=t.xr=.8;t.el=t.er=1.75}}
     else if(ty==='sack'&&!isO&&!u.down&&near<6&&(now-ctx.endT)>500){t.sl=t.sr=1.55;t.xl=t.xr=1.25;t.el=t.er=2.1;t.lean=.08;t.hdz=-.2}
     else if(ty==='td'&&isO&&sp<3){t.sl=t.sr=2.9;t.el=t.er=.25;t.xl=t.xr=.35}}
    if(sim.over&&sp<.5&&!u.down&&!bound&&!idl){idl='Idle_Loop';if(t.sl!==J0.sl||t.sr!==J0.sr)armsOwn=1}
    /* going down: knees and hips give; a free arm reaches out to break the fall */
    if(u.down){t.hl=t.hr=.6;t.kl=-1.05;t.kr=-.65;t.lean=-.35;if(!u.keepArms&&!(tk&&(q===tk.b||q===tk.c))){if(u.tuck!==0){t.sl=1.7;t.el=.35;t.xl=.3}if(u.tuck!==1){t.sr=1.7;t.er=.35;t.xr=.3}}}
    /* head: eyes on the ball */
    if((sim.live||sim.over)&&!holding){let d=faceBall-u.ry;d=Math.atan2(Math.sin(d),Math.cos(d));t.hdy=Math.max(-1.1,Math.min(1.1,d))}
    /* captured stride: on for plain running (not blocking, falling, tackling, throwing); each arm only when it is not doing a job */
    {const busy=eng||u.down||u.tilt.quaternion.w<.999||(tk&&(q===tk.b||q===tk.c||gangI>=0))||(ctx.thr===q&&ctx.throwT&&now-ctx.throwT<700)||bound||(B&&live&&q===B.r&&B.T-B.t<.45)||(ctx.catchT&&q===ctx.lb?.r&&now-ctx.catchT<260),cl=v=>Math.max(0,Math.min(1,v));
     const m=u.mo||(u.mo={wL:0,wA:[0,0],ph:0,sp:0,it:i*.37,idle:null}),useI=!busy&&idl&&sp<.5?idl:null;if(useI!==m.idle){m.idle=useI;m.wL=0;m.wA[0]=m.wA[1]=0}m.it+=dt;
     const wt=busy?0:useI?1:mrun*cl((sp-.35)/.9);m.wL=damp(m.wL,wt,9,dt);
     const pz=pursuit&&near<3.4;for(let s2=0;s2<2;s2++)m.wA[s2]=damp(m.wA[s2],arate===18&&u.tuck!==s2&&!clap&&!pz&&!holding&&!armsOwn?wt:0,12,dt);
     m.sp=sp;if(window.ATH&&ATH.cycle)m.ph+=dt*sp/ATH.cycle(sp)}
    applyBody(f,t,dt,u.down?10:bound?22:rate);applyArms(f,t,dt,arate)});
   /* the ball: under center, snapped, in his hands, out of the hand into a spiral, or on the turf */
   const qf=figs[sim.A.indexOf(sim.qb)];
   if(B){const bx=B.x0+(B.x-B.x0)*bq,bd=B.d0+(B.d-B.d0)*bq,hh=Math.sin(bq*Math.PI)*B.L*.16+1.95-bq*.6;ball.position.set(losX+bd,hh,bx*ZS);const k=Math.min(1,B.t/.16);
    if(k<1&&qf){qf.userData.parts.glove[1].getWorldPosition(V3);ball.position.lerp(V3,1-ease(k))}ball.rotation.set(now/40,Math.atan2(-(B.x-B.x0)*ZS,B.d-B.d0),(.5-bq)*.7,'YZX');ctx.land=[losX+B.d,B.x*ZS]}
   else if(sim.over&&ctx.ev&&ctx.ev.k==='fum'&&(now-ctx.ev.t0)/1000>ctx.ev.pop){const E=ctx.ev;ball.position.copy(E.bp);ball.rotation.set(E.spin[0],E.spin[1],E.spin[2])}
   else if(sim.over&&ctx.endType==='inc'&&ctx.land){const t=(now-ctx.endT)/1000;ball.position.set(ctx.land[0]+Math.min(t,.6)*1.2,.16+Math.abs(Math.sin(t*9))*Math.exp(-t*4)*.5,ctx.land[1]);ball.rotation.set(t*6,0,1.2)}
   else{const c=sim.car||(sim.live?sim.qb:null)||(sim.over&&(!['inc','int'].includes(ctx.endType)||ctx.ev&&ctx.ev.k==='int')?ctx.lc:null);const f=c&&figs[sim.A.indexOf(c)];
    if(f&&!(sim.live&&ctx.snapT&&now-ctx.snapT<230&&c===sim.qb)){f.updateMatrixWorld(true);const u=f.userData,G_=u.parts.glove;if(u.tuck>=0)hand(f,u.tuck,ball.position);else{hand(f,0,ball.position);hand(f,1,V3);ball.position.add(V3).multiplyScalar(.5)}ball.rotation.set(0,u.ry,.5)}
    else if(sim.live&&ctx.snapT&&qf){const k=ease(Math.min(1,(now-ctx.snapT)/230));hand(qf,0,V3);ball.position.set(losX+.05,.25,0).lerp(V3,k);ball.rotation.set(now/30,0,0)}
    else{ball.position.set(losX+.05,.16,0);ball.rotation.set(0,0,0)}}
   const me=sim.u;ring.visible=!!me;if(me){{const mf=figs[sim.A.indexOf(me)];ring.position.set(mf?mf.position.x:losX+me.d,.11,mf?mf.position.z:me.x*ZS)};ring.material.opacity=.75+Math.sin(now/260)*.2}const car=sim.car&&sim.live&&sim.car!==me?sim.car:null;cring.visible=!!car;if(car)cring.position.set(losX+car.d,.11,car.x*ZS);
   /* broadcast camera: eases in from wherever it was, follows the ball, and pushes in when the play is over */
   ctx.fx=focus.d;if(o.cam==='side'){/* the sideline camera: low on the home side, a long lens tracking the ball */frameCam(w,h,port?30:24);const fx2=losX+Math.max(-8,Math.min(45,focus.d)),lz=focus.x*ZS;if(!ctx.cam)ctx.cam={lx:fx2,lz:0};cam.position.set(damp(cam.position.x,fx2-3,1.6,dt),damp(cam.position.y,3.4,2,dt),damp(cam.position.z,-31.2,2,dt));ctx.cam.lx=damp(ctx.cam.lx,fx2,3.2,dt);ctx.cam.lz=damp(ctx.cam.lz,lz*.6,3,dt);cam.lookAt(ctx.cam.lx,.9,ctx.cam.lz);cam.updateMatrixWorld();if(W.post)W.post.dof=ctx.o&&ctx.o.slow?.35:0;draw(now,dt);return}if(o.cam==='all22'){frameCam(w,h,port?50:42);const fd=Math.max(-6,Math.min(28,focus.d)),cx=losX+fd*.6;if(!ctx.cam)ctx.cam={lx:cx,lz:0};cam.position.set(damp(cam.position.x,cx-(port?24:20),2.2,dt),damp(cam.position.y,port?36:27,2.2,dt),damp(cam.position.z,0,2.2,dt));ctx.cam.lx=damp(ctx.cam.lx,cx+(port?(!sim.live&&!sim.over?-6:9):8),2.6,dt);ctx.cam.lz=damp(ctx.cam.lz,0,2.6,dt);cam.lookAt(ctx.cam.lx,0,ctx.cam.lz);cam.updateMatrixWorld();draw(now,dt);return}
   frameCam(w,h,port?50:40);const end=sim.over?Math.min(1,(1-Math.max(0,sim.stopT))*1.2):0,fx=losX+focus.d,want=(me?focus.x*.4+me.x*.6:focus.x)*ZS*(port?.8:.62);
   const back=(port?23:17)-end*(port?5:4),up=(port?14:9.5)-end*(port?3:2.5),k=sim.live?3.2:2.2;
   if(!ctx.cam)ctx.cam={lx:cam.position.x+14,lz:0};cam.position.set(damp(cam.position.x,fx-back,k,dt),damp(cam.position.y,up,k,dt),damp(cam.position.z,want*.8,k,dt));
   ctx.cam.lx=damp(ctx.cam.lx,fx+(port?10:7),k*1.3,dt);ctx.cam.lz=damp(ctx.cam.lz,want,k*1.3,dt);cam.lookAt(ctx.cam.lx,0,ctx.cam.lz);cam.updateMatrixWorld();
   draw(now,dt)},
  /* screen position, relative to the element given, of a spot on the field (x across, d downfield, y up) */
  proj(x,d,y){if(!ctx)return[0,0];const v=new (T_().Vector3)(ctx.losX+d,y||0,x*ZS).project(cam);return[(v.x+1)/2*ctx.w+(ctx.ox||0),(1-v.y)/2*ctx.h+(ctx.oy||0),v.z<1]},
  scene,sceneEnd(){if(SC)SC.end(true)},cue(k){if(SC&&SC.cue)SC.cue(k);else GM3_CUE=k},react:slReact,cut(id,ms){const n=performance.now();SL.cut={id,t0:n,t1:n+ms}},setCam(m){if(ctx)ctx.o.cam=m},stage(board,o){return stage(board,o)},get busy(){return!!SC},
  get on(){return!!(R&&host&&R.domElement.isConnected)},get dbg(){return{figs,ctx,R,SL,W,cam,PP,SC,scStep}},get ready(){return ctx&&ctx.pre?ctx.ready:1}}})();
/* the stadium goes up as soon as a game screen opens */
{const _b=board;board=function(...a){try{vgLoad().catch(()=>{})}catch(e){}const r=_b.apply(this,a);try{const b=$('.board');if(b&&window.THREE)GM3.prestage(b)}catch(e){}return r}}
