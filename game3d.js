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
 function draw(now,dt){quality(now);R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=!(QL.sf=(QL.sf||0)+1&1);for(const f of figs)if(f.visible&&f.userData.ath)athDrive(f);try{slStep(now,dt)}catch(e){if(!SL.err){SL.err=1;console.warn('sideline',e)}}W.tick(now,dt*1000);if(PP)PP.render(W.scene,cam,W.post);else R.render(W.scene,cam)}
 /* between snaps: the players stand around, the camera drifts slowly over the field */
 function idle(now){raf=0;if(!R||!host||!R.domElement.isConnected){host=null;return}raf=requestAnimationFrame(idle);if(SC&&!document.hidden){const dt=Math.max(0,Math.min(.05,(now-(last||now))/1000));last=now;scStep(now,dt);draw(now,dt);return}if(document.hidden||now-liveAt<700)return;if(VG.fans&&now-liveAt>2500)VG.fans.hype(.3);const dt=Math.max(0,Math.min(.05,(now-(last||now))/1000));last=now;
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
  if(u.ath){ATH.dress(u.ath,{jer:ofc?'#f2f2ef':tm.p,pan:ofc?'#2b2d33':'#b9a982',sock:ofc?'#2b2d33':'#b9a982',skin:sk,cleat:'#1b1c1f',glove:sk,arm:sk,helm:ofc?tm.p:vgShade(tm.p,-.15),mask:'#cccccc',stripe:tm.s,cap:1,letter:String(tm.ab||tm.name||'?')[0].toUpperCase(),abbr:'',team:tm.name||'',tp:tm.p,ts:tm.s,name:'',num:'',numC:'#ffffff',numOut:'#000000'});const k=u.ath.kit;for(const n of['pads','numF','numB'])if(k[n])k[n].visible=false}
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
 /* ---------- cinematic moments: the run out of the tunnel, halftime, the handshake, the bucket dump ---------- */
 function scFig(i,tm,home,role){while(figs.length<=i){const f=fig();figs.push(f);W.scene.add(f)}const f=figs[i],u=f.userData;f.visible=true;const num=String(1+pgH(tm.p+i+role)%89);dress(f,tm,home,num,pgH(num+tm.p)%5,role,'');u.dk=null;return f}
 const SMK=(()=>{let tx=null;return()=>{if(tx)return tx;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);tx=new (T_().CanvasTexture)(c);return tx}})();
 function scActor(f,keys,o={}){return{f,keys,ph:Math.random()*6,pose:o.pose||null,lx:keys[0][1],lz:keys[0][2],ry:o.ry??0}}
 /* keys: [[t, x, z], ...] seconds and field spots; the actor walks or runs between them and picks his gait from the speed */
 function scMove(a,t,dt,now){const K=a.keys;let i=0;while(i<K.length-1&&t>K[i+1][0])i++;const A=K[i],B=K[Math.min(i+1,K.length-1)],q=B[0]>A[0]?Math.max(0,Math.min(1,(t-A[0])/(B[0]-A[0]))):1,x=A[1]+(B[1]-A[1])*q,z=A[2]+(B[2]-A[2])*q,
   vx=(x-a.lx)/Math.max(dt,1e-3),vz=(z-a.lz)/Math.max(dt,1e-3),sp=Math.hypot(vx,vz);a.lx=x;a.lz=z;a.ph+=dt*(sp>2.6?9.5:6.2)*(sp>.15?1:0);const u=a.f.userData;
   const want=sp>.4?Math.atan2(-vz,vx):a.face!=null?a.face:a.ry;let d=want-a.ry;d=Math.atan2(Math.sin(d),Math.cos(d));a.ry+=d*Math.min(1,dt*7);
   const tp=sp>.15?gaitPose(Math.min(sp,9),a.ph):{...J0,lean:-.04};if(a.pose)a.pose(tp,t,sp);a.f.position.set(x,(sp>2.6?Math.abs(Math.cos(a.ph))*.07:0)+(u.hop||0),z);apply(a.f,tp,dt,10);a.f.rotation.set(0,a.ry,0);a.f.updateMatrixWorld(true);if(u.ath)athDrive(a.f)}
 function scCam(p,l,dt,k){cam.position.set(slEase(cam.position.x,p[0],k,dt),slEase(cam.position.y,p[1],k,dt),slEase(cam.position.z,p[2],k,dt));LK.x=slEase(LK.x??l[0],l[0],k*1.2,dt);LK.y=slEase(LK.y??l[1],l[1],k*1.2,dt);LK.z=slEase(LK.z??l[2],l[2],k*1.2,dt);cam.lookAt(LK.x,LK.y,LK.z)}
 function scene(kind,o){return new Promise(res=>{try{if(!R||!host||!R.domElement.isConnected||!W||!ctx){res(false);return}}catch(e){res(false);return}
  if(SC)SC.end(false);const T=T_(),tm=TEAMS[o.team],op=TEAMS[o.opp]||tm,home=o.team===ctx.o.home,sd=home?-1:1,A=[],extra=[];let dur=6,cam0=null;
  const sc={kind,t0:performance.now(),A,extra,dur,end(v){if(SC!==sc)return;SC=null;for(const m of extra)m.parent&&m.parent.remove(m);for(const a of A){a.f.userData.hop=0;if(a.f.userData.sl)a.f.userData.sl.scene=0}host&&host.removeEventListener('pointerdown',skip);LK.cs=0;res(v)}};
  const skip=()=>sc.end(true);
  for(let i=0;i<figs.length;i++)figs[i].visible=false;
  if(kind==='runout'){const roles=['QB','RB','WR','WR','TE','LB','LB','CB','CB','S','DL'];dur=7.6;
   for(let i=0;i<11;i++){const f=scFig(i,tm,home,roles[i]),st=.25+i*.16+(i%3)*.05,lane=(i%5-2)*1.1,ex=-16+i*3.2+(i%2)*.8;A.push(scActor(f,[[0,-63-(i%4)*.9,lane],[st,-63-(i%4)*.9,lane],[st+1.6,-47,lane*1.6],[st+3.6,ex*.55-12,sd*16],[st+4.8,ex,sd*(slz()+(STG==='hs'?.5:1.2))],[dur+1,ex,sd*(slz()+(STG==='hs'?.5:1.2))]],{pose:i===0?(t,tt)=>{t.sr=2.6;t.xr=.3;t.er=.4}:null}))}
   const fl=new T.Group(),pole=new T.Mesh(new T.CylinderGeometry(.025,.025,3.4,6),new T.MeshStandardMaterial({color:0xdddddd,metalness:.6,roughness:.3}));pole.position.y=1.7;fl.add(pole);
   const cg=new T.PlaneGeometry(2.1,1.35,10,4);cg.translate(1.05,0,0);const cloth=new T.Mesh(cg,new T.MeshStandardMaterial({color:tm.p,side:T.DoubleSide,roughness:.7,emissive:tm.p,emissiveIntensity:.15}));cloth.position.y=2.75;fl.add(cloth);fl.userData.cloth=cloth;W.scene.add(fl);extra.push(fl);sc.flag=fl;
   for(let k=0;k<14;k++){const sp=new T.Sprite(new T.SpriteMaterial({map:SMK(),color:0xdfe3e8,transparent:true,opacity:0,depthWrite:false}));sp.position.set(-62+Math.random()*3,1,(Math.random()-.5)*5);sp.userData={d:Math.random()*1.5,v:.6+Math.random()*1.2};W.scene.add(sp);extra.push(sp)}
   const hc=SL.f.find(f=>f.userData.sl.id===o.team&&f.userData.sl.role==='hc');if(hc){hc.userData.sl.scene=1;const s=hc.userData.sl;A.push(scActor(hc,[[0,-64,0],[2.6,-64,0],[6.4,-40,sd*12],[dur+.5,s.x,s.z]]))}
   try{VG.fans&&VG.fans.hype(.95);VG.fans&&VG.fans.cheer(home?'home':'away',1)}catch(e){}cam0=1}
  else if(kind==='half'){dur=4.6;const roles=['QB','RB','WR','LB','CB','S','DL','OL'];for(let i=0;i<8;i++){const f=scFig(i,i<4?tm:op,i<4?home:!home,roles[i]),x0=-6+(i%4)*4,z0=(i<4?sd:-sd)*(6+i%3*3);A.push(scActor(f,[[0,x0,z0],[.3+i*.12,x0,z0],[dur+.4,-62,(i%3-1)*2]]))}}
  else if(kind==='shake'){dur=7.2;const H=SL.f.filter(f=>f.userData.sl.role==='hc');const a=H.find(f=>f.userData.sl.id===o.team),b=H.find(f=>f.userData.sl.id!==o.team);
   for(const[f,z1]of[[a,sd*1.05],[b,-sd*1.05]]){if(!f)continue;const s=f.userData.sl;s.scene=1;const ac=scActor(f,[[0,s.x,s.z],[3.1,1.2,z1*1.5],[3.9,.9,z1],[dur+1,.9,z1]],{pose:(t,tt,sp)=>{if(sp>.2||tt<3.8)return;const e=tt-3.8;t.sr=1.25;t.xr=-.05;t.er=.35+Math.sin(e*14)*.12*(e<1.4?1:0);if(e>1.2){t.sl=1.7;t.xl=-.2;t.el=1.1}}});ac.face=z1>0?Math.PI/2:-Math.PI/2;A.push(ac)}
   for(let i=0;i<8;i++){const mine=i%2===0,f=scFig(i,mine?tm:op,mine?home:!home,['QB','WR','LB','CB','RB','S','TE','DL'][i]),px=-12+(i>>1)*6.5,pz=(i%2?-1:1)*.55*sd+(i>>1)%2*4-2;A.push(scActor(f,[[0,px+(mine?-3:3),pz+(mine?sd:-sd)*4],[2.4+i*.1,px,pz],[dur+1,px,pz]],{pose:(t,tt,sp)=>{if(sp<.2&&tt>2.6){t.sr=1.2;t.er=.45+Math.sin(tt*12)*.1;t.sl=1.6;t.el=1.3}}}))}
   try{VG.fans&&VG.fans.cheer(o.won?(home?'home':'away'):(home?'away':'home'),.7)}catch(e){}}
  else if(kind==='bath'){dur=6.4;const hc=SL.f.find(f=>f.userData.sl.id===o.team&&f.userData.sl.role==='hc');if(!hc){res(false);SC=null;return}const s=hc.userData.sl;s.scene=1;const cx=Math.max(-14,Math.min(14,s.x)),cz=s.z;
   A.push(Object.assign(scActor(hc,[[0,s.x,cz],[1.2,cx,cz],[dur+1,cx,cz]],{pose:(t,tt)=>{if(tt>2.95&&tt<4.2){t.sl=t.sr=2.3;t.xl=t.xr=1.1;t.el=t.er=2.1;t.lean=.25}else if(tt>=4.2){t.sl=t.sr=1.1;t.xl=t.xr=1.2;t.el=t.er=.5;u_hop(hc,tt)}else{t.sl=t.sr=.15;t.xl=t.xr=.8;t.el=t.er=1.75}}}),{face:cz<0?-Math.PI/2:Math.PI/2}));
   const tub=new T.Group(),tb=new T.Mesh(new T.CylinderGeometry(.34,.28,.62,18,1,true),new T.MeshStandardMaterial({color:0xff7a1a,roughness:.5,side:T.DoubleSide}));tub.add(tb);const lid=new T.Mesh(new T.CircleGeometry(.3,18),new T.MeshStandardMaterial({color:0xffa04a,roughness:.3,emissive:0x552200}));lid.rotation.x=-Math.PI/2;lid.position.y=.22;tub.add(lid);W.scene.add(tub);extra.push(tub);sc.tub=tub;
   const bz=cz+(cz<0?-2.4:2.4);for(let i=0;i<2;i++){const f=scFig(i,tm,home,i?'DL':'OL'),ox=i?.55:-.55;const ac=scActor(f,[[0,cx+ox-5,bz+(cz<0?-1:1)*1.5],[2.1,cx+ox,bz],[dur+1,cx+ox,bz]],{pose:(t,tt)=>{const up=tt<2.2?0:Math.min(1,(tt-2.2)/.6);t.sl=t.sr=1.35+up*1.45;t.xl=t.xr=i?.35:-.05;t.el=t.er=.5-up*.3;t.lean=-.1+up*.1}});ac.face=cz<0?-Math.PI/2:Math.PI/2;A.push(ac)}
   const N=160,pg=new T.BufferGeometry(),pa=new Float32Array(N*3);pg.setAttribute('position',new T.BufferAttribute(pa,3));const pts=new T.Points(pg,new T.PointsMaterial({color:0xffa53a,size:.07,transparent:true,opacity:.9,depthWrite:false}));pts.visible=false;pts.frustumCulled=false;W.scene.add(pts);extra.push(pts);sc.drops={pts,pa,v:new Float32Array(N*3),N,on:0,cx,cz,bz};
   const ice=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(24*3),3)),new T.PointsMaterial({color:0xe8f6ff,size:.12,transparent:true,opacity:.95,depthWrite:false}));ice.visible=false;ice.frustumCulled=false;W.scene.add(ice);extra.push(ice);sc.ice=ice;
   try{VG.fans&&VG.fans.cheer(home?'home':'away',.9)}catch(e){}}
  sc.dur=dur;sc.o=o;sc.sd=sd;SC=sc;host.addEventListener('pointerdown',skip);if(!raf)raf=requestAnimationFrame(idle)})}
 function u_hop(f,tt){f.userData.hop=Math.abs(Math.sin(tt*5))*.08}
 function scStep(now,dt){const sc=SC,t=(now-sc.t0)/1000,{A,o,sd}=sc;{const[w,h]=size();frameCam(w,h,h>w*1.05?50:40)}if(t>sc.dur){sc.end(true);return}for(const a of A)scMove(a,t,dt,now);
  if(sc.kind==='runout'){const lead=A[0],f=sc.flag;if(f&&lead){f.position.set(lead.f.position.x+Math.cos(lead.ry)*.15,0,lead.f.position.z-Math.sin(lead.ry)*.15+.3);f.rotation.y=lead.ry+Math.PI;const g=f.userData.cloth.geometry,p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*2.6-t*9)*.18*x/2.1)}p.needsUpdate=true}
   for(const m of sc.extra)if(m.isSprite){const u=m.userData,e=t-u.d;if(e<0)continue;const k=Math.min(1,e/3.2);m.material.opacity=Math.max(0,.55*(1-k))*Math.min(1,e*3);const s=2+k*9;m.scale.set(s,s,1);m.position.y=1+k*3*u.v;m.position.x+=dt*u.v*1.2}
   const lx=lead?lead.f.position.x:-60,lz=lead?lead.f.position.z:0;if(t<2.2)scCam([-46,1.7,5.5],[-62,2,0],dt,3);else scCam([lx+9,3.2,lz+(sd<0?9:-9)],[lx,1.4,lz],dt,1.6)}
  else if(sc.kind==='half'){scCam([-20,14,sd*30],[-35,0,0],dt,1.4)}
  else if(sc.kind==='shake'){const a=Math.PI*.15+t*.12;scCam([Math.cos(a)*5.5+1,2,Math.sin(a)*5.5*-sd],[.9,1.45,0],dt,t<3?1.2:2)}
  else if(sc.kind==='bath'){const d=sc.drops,tub=sc.tub,bk=A[1]&&A[2]?[(A[1].f.position.x+A[2].f.position.x)/2,(A[1].f.position.z+A[2].f.position.z)/2]:[d.cx,d.bz],up=t<2.2?0:Math.min(1,(t-2.2)/.6),tip=t<2.75?0:Math.min(1,(t-2.75)/.35);
   tub.position.set(bk[0],1.25+up*1.15+tip*.25,bk[1]+(d.cz-d.bz)*.25*tip);tub.rotation.set(0,0,0);tub.rotateOnWorldAxis(new (T_().Vector3)(1,0,0),(d.cz<0?1:-1)*tip*2.3);
   if(tip>=1&&!d.on){d.on=1;d.pts.visible=true;sc.ice.visible=true;for(let i=0;i<d.N;i++){d.pa[i*3]=tub.position.x+(Math.random()-.5)*.4;d.pa[i*3+1]=tub.position.y+(Math.random()-.5)*.3;d.pa[i*3+2]=tub.position.z+(Math.random()-.5)*.4;d.v[i*3]=(Math.random()-.5)*1.4;d.v[i*3+1]=Math.random()*1.5-i/d.N*3;d.v[i*3+2]=(d.cz-tub.position.z)*(1.2+Math.random())}
    const ip=sc.ice.geometry.attributes.position;for(let i=0;i<ip.count;i++)ip.setXYZ(i,tub.position.x+(Math.random()-.5)*.3,tub.position.y,tub.position.z);sc.ice.userData.v=[...Array(ip.count)].map(()=>[(Math.random()-.5)*2,Math.random()*1.5,(d.cz-tub.position.z)*(1+Math.random())])}
   if(d.on){for(let i=0;i<d.N;i++){d.v[i*3+1]-=9.8*dt;d.pa[i*3]+=d.v[i*3]*dt;d.pa[i*3+1]=Math.max(.02,d.pa[i*3+1]+d.v[i*3+1]*dt);d.pa[i*3+2]+=d.v[i*3+2]*dt;if(d.pa[i*3+1]<=.02){d.v[i*3]*=.8;d.v[i*3+2]*=.8}}d.pts.geometry.attributes.position.needsUpdate=true;d.pts.material.opacity=Math.max(0,.9-(t-3.1)*.3);
    const ip=sc.ice.geometry.attributes.position,iv=sc.ice.userData.v;for(let i=0;i<ip.count;i++){iv[i][1]-=9.8*dt;ip.setXYZ(i,ip.getX(i)+iv[i][0]*dt,Math.max(.05,ip.getY(i)+iv[i][1]*dt),ip.getZ(i)+iv[i][2]*dt)}ip.needsUpdate=true}
   const c=A[0].f.position;scCam([c.x+2.6,1.85,c.z-(d.cz<0?-1:1)*5.6],[c.x,1.55,c.z+(d.cz<0?-1:1)*.4],dt,2.2)}}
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
   ctx.fx=focus.d;if(o.cam==='all22'){frameCam(w,h,port?50:42);const fd=Math.max(-6,Math.min(28,focus.d)),cx=losX+fd*.6;if(!ctx.cam)ctx.cam={lx:cx,lz:0};cam.position.set(damp(cam.position.x,cx-(port?24:20),2.2,dt),damp(cam.position.y,port?36:27,2.2,dt),damp(cam.position.z,0,2.2,dt));ctx.cam.lx=damp(ctx.cam.lx,cx+(port?(!sim.live&&!sim.over?-6:9):8),2.6,dt);ctx.cam.lz=damp(ctx.cam.lz,0,2.6,dt);cam.lookAt(ctx.cam.lx,0,ctx.cam.lz);cam.updateMatrixWorld();draw(now,dt);return}
   frameCam(w,h,port?50:40);const end=sim.over?Math.min(1,(1-Math.max(0,sim.stopT))*1.2):0,fx=losX+focus.d,want=(me?focus.x*.4+me.x*.6:focus.x)*ZS*(port?.8:.62);
   const back=(port?23:17)-end*(port?5:4),up=(port?14:9.5)-end*(port?3:2.5),k=sim.live?3.2:2.2;
   if(!ctx.cam)ctx.cam={lx:cam.position.x+14,lz:0};cam.position.set(damp(cam.position.x,fx-back,k,dt),damp(cam.position.y,up,k,dt),damp(cam.position.z,want*.8,k,dt));
   ctx.cam.lx=damp(ctx.cam.lx,fx+(port?10:7),k*1.3,dt);ctx.cam.lz=damp(ctx.cam.lz,want,k*1.3,dt);cam.lookAt(ctx.cam.lx,0,ctx.cam.lz);cam.updateMatrixWorld();
   draw(now,dt)},
  /* screen position, relative to the element given, of a spot on the field (x across, d downfield, y up) */
  proj(x,d,y){if(!ctx)return[0,0];const v=new (T_().Vector3)(ctx.losX+d,y||0,x*ZS).project(cam);return[(v.x+1)/2*ctx.w+(ctx.ox||0),(1-v.y)/2*ctx.h+(ctx.oy||0),v.z<1]},
  scene,react:slReact,cut(id,ms){const n=performance.now();SL.cut={id,t0:n,t1:n+ms}},setCam(m){if(ctx)ctx.o.cam=m},stage(board,o){return stage(board,o)},get busy(){return!!SC},
  get on(){return!!(R&&host&&R.domElement.isConnected)},get dbg(){return{figs,ctx,R,SL,W,cam,PP}},get ready(){return ctx&&ctx.pre?ctx.ready:1}}})();
/* the stadium goes up as soon as a game screen opens */
{const _b=board;board=function(...a){try{vgLoad().catch(()=>{})}catch(e){}const r=_b.apply(this,a);try{const b=$('.board');if(b&&window.THREE)GM3.prestage(b)}catch(e){}return r}}
