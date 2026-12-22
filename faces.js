/* Faces: a lit studio portrait for every player and coach, built from their name so the same person always looks the same.
   The head is sculpted as a 3D surface (brow, sockets, cheekbones, nose, lips, chin), then lit like a photo: a key light
   from the upper left, soft shadow, light glowing through the skin at shadow edges, shine on the forehead and nose,
   shadows the nose and brow cast, creases, and skin color that shifts across the face. Eyes, brows and hair are painted on top.
   faceSVG(team, number, width, who) drops in where the little jersey used to be, with the number on a tab at the side. */
(()=>{
const SZ=256,K=SZ/200,Z=1.24,cache=new Map();let noiseC=null;
const hashS=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rng=seed=>{let a=seed;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),rgb=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`,mul=(c,k)=>c.map(v=>Math.max(0,Math.min(255,Math.round(v*k))));
const hex=h=>{const n=parseInt((h||'#444').slice(1),16);return[n>>16,n>>8&255,n&255]};
const SKIN=[[250,221,196],[240,197,165],[226,176,138],[205,147,106],[178,120,82],[146,92,60],[113,69,44],[86,52,34]];
const HAIR={black:[22,18,16],dkbrown:[48,32,22],brown:[86,58,36],ltbrown:[130,94,60],blond:[196,158,98],red:[140,62,30],gray:[150,148,144],white:[214,210,204]};
const IRIS={dkbrown:[52,32,20],brown:[92,58,30],hazel:[118,96,48],green:[80,112,74],blue:[86,124,160],gray:[118,128,136]};
const canv=()=>{const c=document.createElement('canvas');c.width=c.height=SZ;return c};
function noise(){if(noiseC)return noiseC;noiseC=canv();const x=noiseC.getContext('2d'),d=x.createImageData(SZ,SZ);for(let i=0;i<d.data.length;i+=4){const v=128+(Math.random()-.5)*60;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return noiseC}
const pick=(r,o)=>{let t=0;for(const k in o)t+=o[k];let x=r()*t;for(const k in o){x-=o[k];if(x<=0)return k}return Object.keys(o)[0]};

/* everything about a face, decided up front from the seed. Your own chosen look wins over what the seed picked */
function traits(seed,o){const f=traits0(seed,o),L=o.look;if(L){if(L.tone!=null){f.tone=L.tone;f.sk=SKIN[L.tone].slice()}if(L.hs)f.hs=L.hs;if(L.hc)f.hc=HAIR[L.hc];if(L.beard)f.beard=L.beard;if(L.iris)f.iris=IRIS[L.iris];if(L.eb!=null)f.eyeBlack=!!L.eb;if(L.gl!=null)f.glasses=!!L.gl;if(L.g==='f'){const q=rng(hashS(seed+'|f'));f.fem=1;f.beard='none';const st=f.tex==='coily'?['braids','puff','bun','long']:f.tex==='wavy'?['long','pony','bun','braids']:['long','pony','bun','pony'];f.hs=L.fs||st[Math.floor(q()*st.length)];f.jw*=.88;f.chw*=.78;f.bth*=.68;f.brow*=.75;f.ul*=1.18;f.ll*=1.15;f.bulk*=.9;f.nw*=.88;f.recede=0}}return f}
function traits0(seed,o){const r=rng(hashS(seed)),R=(a,b)=>a+r()*(b-a);const age=o.age||R(17,30),old=Math.max(0,(age-38)/28);
 const tone=o.tone!=null?o.tone:Math.floor(r()*SKIN.length),sk=mix(SKIN[tone],[r()*255,r()*190,r()*150],.05);
 const tex=tone>=5?pick(r,{coily:.9,wavy:.1}):tone>=4?pick(r,{coily:.7,wavy:.3}):tone>=3?pick(r,{coily:.25,wavy:.45,straight:.3}):pick(r,{wavy:.4,straight:.6});
 let hc=tone>=4?pick(r,{black:.8,dkbrown:.2}):tone>=2?pick(r,{black:.4,dkbrown:.45,brown:.15}):pick(r,{dkbrown:.3,brown:.3,ltbrown:.18,blond:.15,red:.07});
 const gray=old>0?Math.min(1,old*R(.6,1.5)):0;
 const styles=tex==='coily'?{buzz:3,fade:4,hightop:1.5,waves:2.5,locs:2,twists:1.5,bald:old?2:.3}:tex==='wavy'?{crop:3,fade:3,buzz:2,messy:2,slick:old?3:1,bald:old?1.5:.2}:{crop:3,part:3,buzz:2,messy:2,slick:old?3:1,bald:old?1.5:.2};
 const hs=pick(r,styles),iris=tone>=4?pick(r,{dkbrown:.85,brown:.15}):tone>=2?pick(r,{dkbrown:.4,brown:.4,hazel:.15,green:.05}):pick(r,{brown:.35,hazel:.15,blue:.3,green:.12,gray:.08});
 const beard=pick(r,age<19?{none:6,stubble:1}:age<26?{none:4,stubble:3,goatee:1.2,full:1,mus:.4}:{none:3,stubble:3,goatee:1.5,full:2.2,mus:1});
 const hw=R(38,45);return{r,R,age,old,tone,sk,tex,hc:HAIR[hc],gray,hs,iris:IRIS[iris],beard,
  hw,cw:hw*R(.96,1.05),jw:hw*R(.72,.92),chw:R(9,16),top:R(38,46),chin:R(155,163),
  ey:R(97,102),es:R(17,20),ew:R(9.5,11.8),eh:R(3.3,4.5),tilt:R(-.05,.08),
  by:R(-1,2),bth:R(3.4,5.4),barc:R(2,5),nw:R(12,18),nl:R(122,129),nb:R(.7,1.3),mw:R(14.5,20),ml:R(3,5.5),ul:R(2.6,3.8),ll:R(3.2,5),smile:R(-.6,1.8),
  ear:R(.9,1.12),neck:R(.84,1),bulk:o.coach?R(.85,1):R(1,1.18),glasses:o.coach&&r()<.3,eyeBlack:!o.coach&&r()<.16,recede:old*R(0,14),
  vol:R(.6,1.4),wrinkle:old,lean:o.coach?R(0,.6):R(.4,1.2),brow:R(.7,1.3),chinA:R(.7,1.4),cheekA:R(.6,1.4)}}

function headPath(x,f,k=1){const c=100,{hw,cw,jw,chw,top,chin}=f;const L=[[c,top],[c+hw*.62*k,top],[c+hw*k,top+22],[c+hw*k,84],[c+hw*k,92],[c+cw*k,98],[c+cw*k,108],[c+cw*k,121],[c+jw*k+3,131],[c+jw*k,139],[c+jw*k-5,148],[c+chw*k+6,chin-2],[c+chw*k,chin-1]];
 x.beginPath();x.moveTo(L[0][0],L[0][1]);for(let i=1;i<L.length;i+=3)x.bezierCurveTo(L[i][0],L[i][1],L[i+1][0],L[i+1][1],L[i+2][0],L[i+2][1]);x.quadraticCurveTo(c,chin+1,c-chw*k,chin-1);
 for(let i=L.length-2;i>0;i-=3)x.bezierCurveTo(2*c-L[i][0],L[i][1],2*c-L[i-1][0],L[i-1][1],2*c-L[i-2][0],L[i-2][1]);x.closePath()}
const ell=(x,cx,cy,rx,ry,rot=0)=>{x.beginPath();x.ellipse(cx,cy,Math.max(.1,rx),Math.max(.1,ry),rot,0,Math.PI*2)};
const rad=(x,cx,cy,r0,r1,stops)=>{const g=x.createRadialGradient(cx,cy,r0,cx,cy,r1);stops.forEach(([o,c])=>g.addColorStop(o,c));return g};
const lin=(x,x0,y0,x1,y1,stops)=>{const g=x.createLinearGradient(x0,y0,x1,y1);stops.forEach(([o,c])=>g.addColorStop(o,c));return g};
const soft=(x,b,fn)=>{x.save();x.filter='blur('+b+'px)';fn();x.restore()};
const faceT=x=>x.setTransform(K*Z,0,0,K*Z,K*100*(1-Z),K*104*(1-Z));
/* box blur, twice, on a float image */
function blurF(src,r){const w=SZ,h=SZ,a=new Float32Array(w*h),b=new Float32Array(w*h),n=2*r+1;let s=src;for(let pass=0;pass<2;pass++){
 for(let y=0;y<h;y++){let acc=0;const o=y*w;for(let i=-r;i<=r;i++)acc+=i>=0&&i<w?s[o+i]:0;for(let x=0;x<w;x++){a[o+x]=acc/n;const ad=x+r+1,rm=x-r;acc+=(ad<w?s[o+ad]:0)-(rm>=0?s[o+rm]:0)}}
 for(let x=0;x<w;x++){let acc=0;for(let i=-r;i<=r;i++)acc+=i>=0&&i<h?a[i*w+x]:0;for(let y=0;y<h;y++){b[y*w+x]=acc/n;const ad=y+r+1,rm=y-r;acc+=(ad<h?a[ad*w+x]:0)-(rm>=0?a[rm*w+x]:0)}}
 s=b.slice()}return s}
const alphaOf=(cv)=>{const d=cv.getContext('2d').getImageData(0,0,SZ,SZ).data,m=new Float32Array(SZ*SZ);for(let i=0;i<m.length;i++)m[i]=d[i*4+3]/255;return m};

function paintC(seed,o){const f=traits(seed,o),{r,R}=f,cv=canv();let x=cv.getContext('2d');const c=100,s=K*Z;
 const P=hex(o.p),Sc=hex(o.s),sk=f.sk,dk=mul(sk,.6),hair=mix(f.hc,HAIR.gray,f.gray*.85),fh=mix(hair,[0,0,0],.12);
 const lip=f.tone>=5?mix(mul(sk,.66),[96,38,48],.5):f.tone>=3?mix(mul(sk,.74),[156,60,66],.5):mix(mul(sk,.84),[204,92,96],.58);
 const my=f.nl+10+f.ml,mw=f.mw,sm=f.smile,ny=f.nl,nw=f.nw;
 /* backdrop: a studio sweep in the team color */
 x.setTransform(K,0,0,K,0,0);x.fillStyle=rad(x,70,60,10,190,[[0,rgb(mix(P,[255,255,255],.22))],[.55,rgb(mul(P,.5))],[1,rgb(mul(P,.16))]]);x.fillRect(0,0,200,200);
 x.fillStyle=rad(x,c,110,20,120,[[0,'rgba(255,255,255,.08)'],[1,'rgba(0,0,0,0)']]);x.fillRect(0,0,200,200);faceT(x);
 /* hair that falls behind the head */
 if(f.fem&&(f.hs==='long'||f.hs==='pony')){x.save();x.fillStyle=lin(x,0,60,0,185,[[0,rgb(hair)],[1,rgb(mul(hair,.62))]]);x.beginPath();if(f.hs==='long'){x.moveTo(c-f.hw-6,72);x.bezierCurveTo(c-f.hw-17,112,c-f.hw-15,152,c-f.hw-9,186);x.lineTo(c+f.hw+9,186);x.bezierCurveTo(c+f.hw+15,152,c+f.hw+17,112,c+f.hw+6,72);x.bezierCurveTo(c+f.hw,30,c-f.hw,30,c-f.hw-6,72)}else{x.moveTo(c+f.hw-6,66);x.quadraticCurveTo(c+f.hw+26,96,c+f.hw+15,172);x.quadraticCurveTo(c+f.hw+3,124,c+f.hw-8,92)}x.closePath();x.fill();x.strokeStyle=rgb(mul(hair,.5),.35);x.lineWidth=.8;for(let i=0;i<26;i++){const sx=f.hs==='long'?(i<13?c-f.hw-6-R(0,9):c+f.hw+6+R(0,9)):c+f.hw+R(2,16),sy=R(80,120);x.beginPath();x.moveTo(sx,sy);x.quadraticCurveTo(sx+R(-3,3),sy+30,sx+R(-4,4),sy+R(40,62));x.stroke()}x.restore()}
 if(f.fem&&f.hs==='braids'){x.lineCap='round';for(const q of[-1,1])for(let j=0;j<3;j++){const sx=c+q*(f.hw-2+j*4);for(let k=0;k<9;k++){ell(x,sx+q*Math.sin(k)*1.5,92+k*9.5,4.2,5.4);x.fillStyle=rgb(mul(hair,k%2?.7:.9));x.fill()}}}
 if(!f.fem&&(f.hs==='locs'||f.hs==='twists')){x.lineCap='round';for(let i=0;i<24;i++){const a=-Math.PI*.95+i/23*Math.PI*.9,sx=c+Math.cos(a)*f.hw*.95,sy=f.top+40+Math.sin(a)*30;x.strokeStyle=rgb(mul(hair,R(.6,.95)));x.lineWidth=f.hs==='locs'?R(4.5,6.5):R(3.5,5);x.beginPath();x.moveTo(sx,sy);x.quadraticCurveTo(sx+(sx<c?-8:8),sy+30,sx+(sx<c?-4:4)+R(-4,4),sy+R(45,70)*(f.hs==='locs'?1:.6));x.stroke()}}
 /* shoulders: jersey and pads for players, a team polo for coaches */
 const sw=o.coach?78:90*f.bulk;x.save();x.beginPath();x.moveTo(c-sw-30,210);x.lineTo(c-sw-20,182);x.quadraticCurveTo(c-sw+10,o.coach?160:150,c-26*f.neck,156);x.lineTo(c+26*f.neck,156);x.quadraticCurveTo(c+sw-10,o.coach?160:150,c+sw+20,182);x.lineTo(c+sw+30,210);x.closePath();
 x.fillStyle=lin(x,0,150,0,200,[[0,rgb(mix(P,[255,255,255],.14))],[1,rgb(mul(P,.45))]]);x.fill();x.clip();
 x.fillStyle=lin(x,c-sw,0,c+sw,0,[[0,'rgba(255,255,255,.12)'],[.45,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.45)']]);x.fillRect(0,140,200,70);
 x.globalCompositeOperation='overlay';x.globalAlpha=.18;x.drawImage(noise(),0,140,200,70);x.globalAlpha=1;x.globalCompositeOperation='source-over';
 if(!o.coach){x.strokeStyle=rgb(Sc,.9);x.lineWidth=5;x.beginPath();x.moveTo(c-sw+2,174);x.quadraticCurveTo(c-sw+14,160,c-sw+30,156);x.moveTo(c+sw-2,174);x.quadraticCurveTo(c+sw-14,160,c+sw-30,156);x.stroke()}
 x.restore();
 /* neck, in the head's shadow */
 const nkw=f.jw*f.neck*.88;x.beginPath();x.moveTo(c-nkw,128);x.lineTo(c-nkw-3,168);x.quadraticCurveTo(c,176,c+nkw+3,168);x.lineTo(c+nkw,128);x.closePath();x.fillStyle=lin(x,c-nkw,0,c+nkw,0,[[0,rgb(mul(sk,.82))],[1,rgb(mul(sk,.5))]]);x.fill();
 x.save();x.clip();x.fillStyle=lin(x,0,f.chin-6,0,f.chin+20,[[0,rgb(mul(sk,.32),.9)],[1,rgb(mul(sk,.32),0)]]);x.fillRect(0,0,200,200);x.restore();
 x.lineWidth=o.coach?6:7;x.strokeStyle=o.coach?rgb(mix(P,[255,255,255],.1)):rgb(Sc);x.beginPath();x.moveTo(c-nkw-6,163);x.quadraticCurveTo(c,o.coach?184:180,c+nkw+6,163);x.stroke();
 if(o.coach){x.fillStyle=rgb(mix(P,[255,255,255],.12));for(const q of[-1,1]){x.beginPath();x.moveTo(c+q*(nkw+8),158);x.lineTo(c+q*4,182);x.lineTo(c+q*(nkw+22),176);x.closePath();x.fill()}}
 /* ears */
 for(const q of[-1,1]){const ex=c+q*(f.hw+2.5),ey=f.ey+10;ell(x,ex,ey,6.5*f.ear,13.5*f.ear,q*.15);x.fillStyle=rad(x,ex-q*3,ey-5,1,15*f.ear,[[0,rgb(mix(mul(sk,q<0?.95:.7),[200,80,70],.08))],[1,rgb(mul(sk,q<0?.62:.42))]]);x.fill();
  soft(x,1.2,()=>{ell(x,ex+q*1.4,ey+1,3*f.ear,8.5*f.ear,q*.15);x.fillStyle=rgb(mul(sk,.35),.55);x.fill()})}

 /* ---- the sculpted, lit head ---- */
 const N=SZ*SZ,mC=canv(),m=mC.getContext('2d');faceT(m);headPath(m,f);m.fillStyle='#fff';m.fill();const M=alphaOf(mC);
 /* lips and beard masks */
 const lC=canv(),l=lC.getContext('2d');faceT(l);l.filter='blur(.5px)';l.fillStyle='#fff';
 l.beginPath();l.moveTo(c-mw,my-sm*.4);l.bezierCurveTo(c-mw*.6,my-f.ul*1.05,c-mw*.25,my-f.ul*1.35,c,my-f.ul*.8);l.bezierCurveTo(c+mw*.25,my-f.ul*1.35,c+mw*.6,my-f.ul*1.05,c+mw,my-sm*.4);l.quadraticCurveTo(c,my+.6,c-mw,my-sm*.4);l.fill();
 l.beginPath();l.moveTo(c-mw*.9,my-sm*.35);l.bezierCurveTo(c-mw*.6,my+f.ll*1.1,c+mw*.6,my+f.ll*1.1,c+mw*.9,my-sm*.35);l.quadraticCurveTo(c,my+.6,c-mw*.9,my-sm*.35);l.fill();const LP=alphaOf(lC);
 const bC=canv(),bb=bC.getContext('2d');faceT(bb);bb.filter='blur(1.6px)';bb.fillStyle='#fff';const bt=f.beard;
 const beardShape=(g,full)=>{g.beginPath();g.moveTo(c-f.hw-2,f.ey+5);g.quadraticCurveTo(c-f.cw*.8,ny+2,c-nw*.75,ny+1);g.quadraticCurveTo(c,ny+(full?2:-1),c+nw*.75,ny+1);g.quadraticCurveTo(c+f.cw*.8,ny+2,c+f.hw+2,f.ey+5);g.lineTo(c+f.hw+10,200);g.lineTo(c-f.hw-10,200);g.closePath()};
 if(bt==='goatee'){ell(bb,c,f.chin-10,mw*.85,14);bb.fill();bb.beginPath();bb.moveTo(c-mw-3,my+1);bb.quadraticCurveTo(c-mw*.5,ny+3,c,ny+4);bb.quadraticCurveTo(c+mw*.5,ny+3,c+mw+3,my+1);bb.quadraticCurveTo(c,my-1,c-mw-3,my+1);bb.fill()}
 else if(bt==='mus'){bb.beginPath();bb.moveTo(c-mw-3,my+1);bb.quadraticCurveTo(c-mw*.5,ny+2,c,ny+4);bb.quadraticCurveTo(c+mw*.5,ny+2,c+mw+3,my+1);bb.quadraticCurveTo(c,my-1,c-mw-3,my+1);bb.fill()}
 else{beardShape(bb,bt==='full');bb.fill()}
 const BD=alphaOf(bC);
 /* height: a rounded dome that follows the silhouette, plus the features */
 const Mb=blurF(M,Math.round(10*s)),H=new Float32Array(N);const midY=(f.top+f.chin)/2,hh=(f.chin-f.top)/2;
 const toX=fx=>K*(Z*fx+100*(1-Z)),toY=fy=>K*(Z*fy+104*(1-Z)),fromX=X=>(X/K-100*(1-Z))/Z,fromY=Y=>(Y/K-104*(1-Z))/Z;
 for(let y=0;y<SZ;y++)for(let X=0;X<SZ;X++){const i=y*SZ+X;if(M[i]<=0)continue;const dx=(fromX(X)-c)/f.hw,dy=(fromY(y)-midY)/hh;H[i]=s*(24*Math.sqrt(Mb[i])+9*Math.max(0,1-dx*dx-dy*dy*.8))}
 const bump=(fx,fy,sx,sy,amp,arr=H)=>{const X0=toX(fx),Y0=toY(fy),SX=sx*s,SY=sy*s,A=amp*s,x0=Math.max(0,Math.floor(X0-3*SX)),x1=Math.min(SZ-1,Math.ceil(X0+3*SX)),y0=Math.max(0,Math.floor(Y0-3*SY)),y1=Math.min(SZ-1,Math.ceil(Y0+3*SY));
  for(let y=y0;y<=y1;y++){const ey=(y-Y0)*(y-Y0)/(2*SY*SY);for(let X=x0;X<=x1;X++){const i=y*SZ+X;if(M[i]<=0)continue;arr[i]+=A*Math.exp(-((X-X0)*(X-X0)/(2*SX*SX)+ey))}}};
 const ey=f.ey,es=f.es,ew=f.ew,eh=f.eh;
 bump(c,f.top+24,f.hw*.7,13,2.2);bump(c,ey-9,es*1.7,4.2,3*f.brow);for(const q of[-1,1]){bump(c+q*es*1.05,ey-8,ew*.9,3,1.2*f.brow);bump(c+q*es,ey+.5,ew*1.15,eh*1.9,-6.2);bump(c+q*es,ey,ew*.78,eh*1.05,2.6);
  bump(c+q*f.cw*.62,ey+13,9,6,3.6*f.cheekA);bump(c+q*f.cw*.72,ey+31,7,8,-2.6*f.lean);bump(c+q*f.hw*.88,ey-15,6,10,-2.4);bump(c+q*nw*.4,ny-1,3.2,3,4.2);bump(c+q*nw*.22,ny+1.2,1.6,1,-2.6);bump(c+q*(mw+.5),my-sm*.4,2,2,-1.8);
  if(f.wrinkle>.05||f.lean>.9)for(let k=0;k<5;k++){const t=k/4;bump(c+q*(nw*.68+t*(mw*1.05-nw*.68+1)),ny-4+t*(my-ny+9),1.6,2.4,-1.1*(.35+f.wrinkle*1.4))}}
 for(let k=0;k<7;k++){const t=k/6;bump(c,ey+2+t*(ny-7-ey),3.6+t*2.4*f.nb,4.4,(1.3+t*4.2)*f.nb)}
 bump(c,ny-4,nw*.34,4.6,5.2*f.nb);bump(c,ny+3.2,nw*.42,1.8,-.9);bump(c,ny+5,1.3,3,-.8);
 bump(c,my-f.ul*.55,mw*.62,f.ul*.75,2.4);bump(c,my+f.ll*.6,mw*.55,f.ll*.6,3.1);bump(c,my,mw*.78,.75,-2.4);bump(c,my+f.ll*1.4+3,mw*.5,2,-1.6);bump(c,f.chin-10,f.chw*.9+4,7,4.2*f.chinA);
 if(bt==='full'||bt==='goatee'||bt==='mus')for(let i=0;i<N;i++)if(BD[i]>0)H[i]+=BD[i]*2.2*s*(bt==='full'?1:.6);
 /* skin color that shifts across the face */
 const Rr=new Float32Array(N),Gg=new Float32Array(N),Bb=new Float32Array(N);for(let i=0;i<N;i++){Rr[i]=sk[0];Gg[i]=sk[1];Bb[i]=sk[2]}
 const tint=(fx,fy,sx,sy,mr,mg,mb,k)=>{const X0=toX(fx),Y0=toY(fy),SX=sx*s,SY=sy*s,x0=Math.max(0,Math.floor(X0-3*SX)),x1=Math.min(SZ-1,Math.ceil(X0+3*SX)),y0=Math.max(0,Math.floor(Y0-3*SY)),y1=Math.min(SZ-1,Math.ceil(Y0+3*SY));
  for(let y=y0;y<=y1;y++)for(let X=x0;X<=x1;X++){const i=y*SZ+X,g=k*Math.exp(-((X-X0)*(X-X0)/(2*SX*SX)+(y-Y0)*(y-Y0)/(2*SY*SY)));Rr[i]*=1+(mr-1)*g;Gg[i]*=1+(mg-1)*g;Bb[i]*=1+(mb-1)*g}};
 const red=f.tone>=5?.2:f.tone>=3?.35:.5;for(const q of[-1,1]){tint(c+q*f.cw*.55,ey+19,10,8,1.06,.9,.88,red);tint(c+q*es,ey+eh*2.4,ew,3,.9,.88,.9,.8)}tint(c,ny-3,nw*.4,5,1.05,.9,.88,red*.9);tint(c,f.top+20,f.hw*.6,10,1.02,1.0,.94,.6);
 const shave=(bt==='none'||bt==='stubble')&&f.age>=19;
 for(let i=0;i<N;i++){if(M[i]<=0)continue;const n=1+(r()-.5)*.03;Rr[i]*=n;Gg[i]*=n;Bb[i]*=n;
  if(LP[i]>0){const a=LP[i];Rr[i]+=(lip[0]-Rr[i])*a;Gg[i]+=(lip[1]-Gg[i])*a;Bb[i]+=(lip[2]-Bb[i])*a}
  if(BD[i]>0){const a=BD[i]*(bt==='stubble'?.16+r()*.14:shave&&bt==='none'?0:.78+r()*.2)*(bt==='none'?0:1);Rr[i]+=(fh[0]-Rr[i])*a;Gg[i]+=(fh[1]-Gg[i])*a;Bb[i]+=(fh[2]-Bb[i])*a;if(shave){const k=BD[i]*.07;Rr[i]*=1-k;Gg[i]*=1-k*.8;Bb[i]*=1-k*.5}}}
 for(let i=0;i<N;i++)if(M[i]>0)H[i]+=(r()-.5)*.12*(BD[i]>.3&&bt!=='none'&&bt!=='stubble'?3:1);
 /* light it */
 const Hb=blurF(H,Math.round(4*s)),Lx=-.5,Ly=-.55,Lz=.68,Ll=Math.hypot(Lx,Ly,Lz),lx=Lx/Ll,ly=Ly/Ll,lz=Lz/Ll,hx=lx,hy=ly,hz=lz+1,hL=Math.hypot(hx,hy,hz),dl=Math.hypot(Lx,Ly),dx2=Lx/dl,dy2=Ly/dl,tanE=Lz/dl;
 const oil=(X,Y)=>{const fx=fromX(X),fy=fromY(Y);if(fy>ey+30)return 0;return .55*Math.exp(-((fx-c)**2/(2*14*14)+(fy-(f.top+24))**2/(2*12*12)))+.75*Math.exp(-((fx-c)**2/(2*5*5)+(fy-(ny-8))**2/(2*12*12)))+.3*Math.exp(-((Math.abs(fx-c)-f.cw*.6)**2/(2*7*7)+(fy-(ey+13))**2/(2*5*5)))};
 const hd=x.createImageData(SZ,SZ),D=hd.data,SH=new Float32Array(N);
 for(let y=0;y<SZ;y++)for(let X=0;X<SZ;X++){const i=y*SZ+X;if(M[i]<=0)continue;let sh=0;for(const d of[2,4,7,11,16]){const dd=d*s/1.3,sx=Math.round(X+dx2*dd),sy=Math.round(y+dy2*dd);if(sx<0||sy<0||sx>=SZ||sy>=SZ)break;const j=sy*SZ+sx;if(M[j]<=0)continue;const over=(H[j]-H[i]-dd*tanE)/(3*s);if(over>sh)sh=over}SH[i]=Math.min(1,sh)}
 const SHb=blurF(SH,Math.round(1.6*s));
 for(let y=1;y<SZ-1;y++)for(let X=1;X<SZ-1;X++){const i=y*SZ+X;if(M[i]<=0)continue;
  let nx=-(H[i+1]-H[i-1])*.5,ny_=-(H[i+SZ]-H[i-SZ])*.5,nz=1;const nl_=Math.hypot(nx,ny_,nz);nx/=nl_;ny_/=nl_;nz/=nl_;
  const ndl=nx*lx+ny_*ly+nz*lz,sh=SHb[i];
  let d=Math.max(0,(ndl+.32)/1.32)*(1-.4*sh);const cav=Math.min(1,Math.max(0,(Hb[i]-H[i])/(2.6*s))),ao=1-.5*cav;
  const sss=d*(1-d)*4,amb=.26,lit=(amb+.86*d)*ao;let R_=Rr[i]*lit+sss*16*(1-sh),G_=Gg[i]*lit+sss*3,B_=Bb[i]*lit;
  const sp=Math.pow(Math.max(0,(nx*hx+ny_*hy+nz*hz)/hL),26)*(.18+oil(X,y))*(1-sh)*(1-.85*BD[i]*(bt==='none'?0:1))*150*(1+(1-f.tone/7)*.2);R_+=sp;G_+=sp;B_+=sp*.95;
  const rim=Math.pow(1-Math.max(0,nz),2.4)*Math.max(0,nx)*.55;R_+=rim*(P[0]*.6+90);G_+=rim*(P[1]*.6+90);B_+=rim*(P[2]*.6+100);
  const k=i*4;D[k]=R_;D[k+1]=G_;D[k+2]=B_;D[k+3]=M[i]*255}
 const hC=canv();hC.getContext('2d').putImageData(hd,0,0);x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(hC,0,0);x.restore();
 /* age lines */
 if(f.wrinkle>.1)soft(x,.7,()=>{x.strokeStyle=rgb(mul(sk,.42),.2+f.wrinkle*.3);x.lineWidth=.9;for(let i=0;i<3;i++){x.beginPath();x.moveTo(c-17,f.top+21+i*5);x.quadraticCurveTo(c,f.top+18+i*5,c+17,f.top+21+i*5);x.stroke()}
  for(const q of[-1,1])for(let i=0;i<3;i++){x.beginPath();x.moveTo(c+q*(es+ew+1),ey-3+i*3);x.lineTo(c+q*(es+ew+6),ey-5+i*4);x.stroke()}});
 if(f.eyeBlack)for(const q of[-1,1]){const ex=c+q*es;soft(x,.6,()=>{x.fillStyle='rgba(14,14,16,.86)';x.beginPath();x.moveTo(ex-ew*.8,ey+eh*2.6);x.lineTo(ex+ew*.8,ey+eh*2.45);x.lineTo(ex+ew*.7,ey+eh*3.9);x.lineTo(ex-ew*.7,ey+eh*4.05);x.closePath();x.fill()})}
 /* eyes: almond, set in the socket, mostly lid */
 for(const q of[-1,1]){const ex=c+q*es,w=ew,h=eh,t=f.tilt*q;x.save();x.translate(ex,ey);x.rotate(-t);
  const eye=()=>{x.beginPath();x.moveTo(-w,.3);x.bezierCurveTo(-w*.45,-h*1.45,w*.45,-h*1.55,w,-h*.2);x.bezierCurveTo(w*.5,h*1.0,-w*.45,h*1.05,-w,.3);x.closePath()};
  soft(x,.35,()=>{eye();x.fillStyle=rgb(mix(mul(sk,.8),[225,214,204],.62));x.fill()});x.save();eye();x.clip();
  x.fillStyle=lin(x,-w,0,w,0,[[0,'rgba(110,70,60,.45)'],[.35,'rgba(0,0,0,0)'],[.7,'rgba(0,0,0,0)'],[1,'rgba(90,60,50,.5)']]);x.fillRect(-w,-h*2,w*2,h*4);
  const ir=h*1.32,ix=q*-.5+R(-.3,.3),iy=-h*.22;ell(x,ix,iy,ir,ir);x.fillStyle=rad(x,ix,iy,ir*.15,ir,[[0,rgb(mix(f.iris,[255,255,255],.18))],[.62,rgb(f.iris)],[.92,rgb(mul(f.iris,.5))],[1,rgb(mul(f.iris,.3))]]);x.fill();
  ell(x,ix,iy,ir*.4,ir*.4);x.fillStyle='#070605';x.fill();
  x.fillStyle=lin(x,0,-h*1.6,0,h*.35,[[0,'rgba(0,0,0,.72)'],[.6,'rgba(0,0,0,.18)'],[1,'rgba(0,0,0,0)']]);x.fillRect(-w,-h*2,w*2,h*2.4);
  ell(x,ix-ir*.38,iy-ir*.3,ir*.17,ir*.15);x.fillStyle='rgba(255,255,255,.85)';x.fill();x.restore();
  soft(x,.45,()=>{x.beginPath();x.moveTo(-w-.6,.3);x.bezierCurveTo(-w*.45,-h*1.5,w*.45,-h*1.62,w+.6,-h*.2);x.lineWidth=1.9;x.strokeStyle='rgba(20,12,10,.9)';x.stroke();
   x.beginPath();x.moveTo(-w*.85,-h*1.25);x.bezierCurveTo(-w*.3,-h*2.5,w*.4,-h*2.55,w*.95,-h*1.15);x.lineWidth=1;x.strokeStyle=rgb(mul(sk,.45),.5);x.stroke();
   x.beginPath();x.moveTo(-w*.85,h*.45);x.bezierCurveTo(-w*.4,h*1.2,w*.45,h*1.15,w*.95,h*.05);x.lineWidth=.8;x.strokeStyle=rgb(mix(sk,[255,220,210],.3),.45);x.stroke();
   ell(x,q<0?w*.92:-w*.92,.4,1.2,.9);x.fillStyle='rgba(210,120,120,.55)';x.fill()});
  x.restore()}
 /* brows */
 for(const q of[-1,1]){const bx=c+q*es,by=ey-eh*2.4-6+f.by,bw=ew*1.4,bc=mix(hair,[0,0,0],.2);
  soft(x,1.3,()=>{x.beginPath();for(let k=0;k<=12;k++){const t=k/12,px=bx+q*(-bw*.85+t*bw*1.9),py=by-Math.sin(t*Math.PI*.9)*f.barc*.7+t*1.5;k?x.lineTo(px,py-f.bth*(1-t*.55)*.6):x.moveTo(px,py)}for(let k=12;k>=0;k--){const t=k/12,px=bx+q*(-bw*.85+t*bw*1.9),py=by-Math.sin(t*Math.PI*.9)*f.barc*.7+t*1.5;x.lineTo(px,py+f.bth*(1-t*.6)*.5)}x.closePath();x.fillStyle=rgb(bc,.72);x.fill()});
  x.lineCap='round';for(let i=0;i<120;i++){const t=r(),px=bx+q*(-bw*.85+t*bw*1.9),py=by-Math.sin(t*Math.PI*.9)*f.barc*.7+t*1.5,th=f.bth*(1-t*.55);x.strokeStyle=rgb(bc,R(.3,.7));x.lineWidth=R(.45,.9);x.beginPath();x.moveTo(px,py+R(-th,th)*.45);x.lineTo(px+q*R(1.8,3.6),py-R(.3,th*.8));x.stroke()}}
 /* mouth line and nostril depth */
 soft(x,.7,()=>{x.beginPath();x.moveTo(c-mw-.5,my-sm*.45);x.quadraticCurveTo(c,my+1.1,c+mw+.5,my-sm*.45);x.lineWidth=1.1;x.strokeStyle=rgb(mul(lip,.35),.75);x.stroke();
  for(const q of[-1,1]){ell(x,c+q*nw*.23,ny+1.4,nw*.1,1.1,q*.35);x.fillStyle=rgb(mul(sk,.25),.55);x.fill()}});
 if(f.fem){x.save();x.strokeStyle='rgba(14,9,7,.7)';x.lineWidth=.95;x.lineCap='round';for(const q of[-1,1]){x.save();x.translate(c+q*f.es,f.ey);x.rotate(-f.tilt*q);for(let i=0;i<5;i++){const t=.25+i*.17,px=q*f.ew*t,py=-f.eh*1.45*(1-t*t)+.3-.6;x.beginPath();x.moveTo(px,py);x.lineTo(px+q*(1.6+t*1.6),py-2.4-t*.8);x.stroke()}x.restore()}x.restore()}
 /* hair on top, painted on its own layer so it can be lit and cast a shadow */
 const hc2=canv(),X0=x;x=hc2.getContext('2d');faceT(x);
 const hl=f.top+18+f.recede,v=f.vol;
 const cap=(up,side=0)=>{x.beginPath();x.moveTo(c-f.hw-1-side,90);x.bezierCurveTo(c-f.hw-3-side,f.top-up*.7,c-f.hw*.5,f.top-up,c,f.top-up);x.bezierCurveTo(c+f.hw*.5,f.top-up,c+f.hw+3+side,f.top-up*.7,c+f.hw+1+side,90);
  x.lineTo(c+f.hw-2,86);x.quadraticCurveTo(c+f.hw-4,hl+6,c+f.hw*.55,hl+1);x.quadraticCurveTo(c,hl-3+f.recede*.3,c-f.hw*.55,hl+1);x.quadraticCurveTo(c-f.hw+4,hl+6,c-f.hw+2,86);x.closePath()};
 const tex=(n,fn)=>{x.save();x.clip();for(let i=0;i<n;i++)fn();x.restore()};
 const hs=f.hs;let bald=false;
 if(hs==='bald'){bald=true;if(f.old>.2){x.fillStyle=rgb(hair,.5);x.fillRect(c-f.hw-3,84,8,22);x.fillRect(c+f.hw-5,84,8,22)}}
 else if(hs==='buzz'||hs==='waves'||hs==='fade'){const up=hs==='fade'?5*v:2.2;cap(up);x.fillStyle=rgb(hair,hs==='buzz'?.8:.93);x.fill();cap(up);tex(1500,()=>{x.fillStyle=rgb(r()<.5?mul(hair,.55):mix(hair,[255,255,255],.12),R(.2,.55));x.fillRect(R(50,150),R(f.top-10,92),.8,.8)});
  if(hs==='waves'){cap(2.2);tex(1,()=>{x.strokeStyle=rgb(mix(hair,[255,255,255],.22),.28);x.lineWidth=1.1;for(let k=0;k<8;k++){x.beginPath();x.arc(c,f.top+70,24+k*4.6,Math.PI*1.15,Math.PI*1.85);x.stroke()}})}
  if(hs==='fade'){x.save();x.globalCompositeOperation='destination-out';for(const q of[-1,1]){x.fillStyle=rad(x,c+q*(f.hw+5),92,2,24,[[0,'rgba(0,0,0,.8)'],[1,'rgba(0,0,0,0)']]);x.fillRect(0,0,200,200)}x.restore()}}
 else if(hs==='hightop'||hs==='twists'||hs==='locs'||hs==='braids'||hs==='puff'){const up=hs==='hightop'?30*v:hs==='puff'?24*v:12*v;cap(up,2);x.fillStyle=rgb(hair);x.fill();cap(up,2);tex(hs==='hightop'?900:500,()=>{const px=R(48,152),py=R(f.top-up-4,92);ell(x,px,py,R(1.2,3),R(1.2,3));x.fillStyle=rgb(r()<.5?mul(hair,.5):mix(hair,[255,255,255],.16),R(.3,.7));x.fill()});
  if(hs!=='hightop'&&hs!=='puff'&&hs!=='braids'){x.lineCap='round';for(let i=0;i<16;i++){const px=c-f.hw*.88+i*f.hw*.117;x.lineWidth=hs==='locs'?R(2.4,3):R(1.9,2.5);x.strokeStyle=rgb(r()<.5?mul(hair,.7):mix(hair,[255,255,255],.1),.9);x.beginPath();x.moveTo(px,f.top+4);x.quadraticCurveTo(px+R(-4,4),hl+6,px+R(-6,6),hl+R(10,22));x.stroke()}}}
 else{const up=(hs==='messy'?11:hs==='slick'||hs==='pony'||hs==='bun'?6:hs==='long'?9:8)*v;if(hs==='bun'){ell(x,c+2,f.top-up-8,15,12);x.fillStyle=rgb(mul(hair,.82));x.fill()}cap(up,1);x.fillStyle=lin(x,0,f.top-up,0,92,[[0,rgb(mix(hair,[255,255,255],.1))],[1,rgb(mul(hair,.75))]]);x.fill();cap(up,1);
  const part=hs==='part'?c-f.hw*.35:c;tex(320,()=>{const sx=R(c-f.hw,c+f.hw),sy=R(f.top-up,hl+8);x.strokeStyle=rgb(r()<.5?mul(hair,.5):mix(hair,[255,255,255],.25),R(.2,.55));x.lineWidth=R(.4,1.1);x.beginPath();x.moveTo(sx,sy);
   if(hs==='slick')x.quadraticCurveTo(sx,sy-10,sx+(sx<c?-3:3),sy-24);else if(hs==='messy')x.lineTo(sx+R(-8,8),sy+R(-8,10));else x.quadraticCurveTo(sx+(sx<part?-6:6),sy+4,sx+(sx<part?-14:14),sy+R(4,12));x.stroke()});
  if(hs==='part'){x.strokeStyle=rgb(mul(hair,.4),.7);x.lineWidth=1.1;x.beginPath();x.moveTo(part,hl);x.lineTo(part+2,f.top-up+8);x.stroke()}}
 /* light the hair: sheen from the key light, darker away from it */
 x.save();x.globalCompositeOperation='source-atop';x.fillStyle=rad(x,c-14,f.top-2,2,34,[[0,'rgba(255,250,240,.22)'],[1,'rgba(255,250,240,0)']]);x.fillRect(0,0,200,200);x.fillStyle=lin(x,c-f.hw,0,c+f.hw+6,0,[[0,'rgba(0,0,0,0)'],[.55,'rgba(0,0,0,.05)'],[1,'rgba(0,0,0,.5)']]);x.fillRect(0,0,200,200);x.restore();
 x=X0;x.save();x.setTransform(1,0,0,1,0,0);if(!bald){x.save();faceT(x);headPath(x,f);x.clip();x.setTransform(1,0,0,1,0,0);x.filter='blur(3px)';x.globalAlpha=.55;x.globalCompositeOperation='multiply';x.drawImage(hc2,2,4);x.restore();
  x.filter='blur(.7px)';x.drawImage(hc2,0,0);x.filter='none';x.globalAlpha=.85}x.drawImage(hc2,0,0);x.restore();
 /* glasses */
 faceT(x);if(f.glasses){x.strokeStyle='rgba(25,22,20,.9)';x.lineWidth=1.8;for(const q of[-1,1]){x.beginPath();x.roundRect(c+q*es-ew*1.4,ey-eh*2.1,ew*2.8,eh*4.1,4);x.stroke();x.fillStyle='rgba(255,255,255,.05)';x.fill()}x.beginPath();x.moveTo(c-es+ew*1.4,ey-2);x.quadraticCurveTo(c,ey-5,c+es-ew*1.4,ey-2);x.stroke()}
 /* film grade: soften edges, vignette, grain */
 x.setTransform(1,0,0,1,0,0);{const t=canv(),tc=t.getContext('2d');tc.drawImage(cv,0,0);x.save();x.filter='blur(.7px)';x.globalAlpha=.45;x.drawImage(t,0,0);x.restore()}
 x.setTransform(K,0,0,K,0,0);x.fillStyle=rad(x,c,100,60,150,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.5)']]);x.fillRect(0,0,200,200);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='soft-light';x.globalAlpha=.16;x.drawImage(noise(),0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';
 return cv}
const paint=(seed,o)=>paintC(seed,o).toDataURL('image/jpeg',.9);window._paintC=(s,o)=>paintC(s,o);

const keyOf=(seed,o)=>seed+'|'+(o.p||'')+(o.coach?'c':'')+Math.round(o.age||0)+(o.look?JSON.stringify(o.look):''),ids=new Map(),queue=new Map();let busyQ=0;
window.faceURL=(seed,o={})=>{const k=keyOf(seed,o);let u=cache.get(k);if(!u){u=paint(seed,o);cache.set(k,u)}return u};
/* a face that is not painted yet gets a blank tile now; a few are painted at a time and swapped in */
function later(seed,o){const k=keyOf(seed,o);if(cache.get(k))return{u:cache.get(k)};if(!ids.has(k))ids.set(k,ids.size+1);const id=ids.get(k);queue.set(k,[seed,o,id]);if(!busyQ){busyQ=1;setTimeout(run,0)}return{u:'',id}}
function run(){const t0=performance.now();for(const[k,[seed,o,id]]of queue){queue.delete(k);const cv=paintC(seed,o);cv.toBlob(b=>{const u=URL.createObjectURL(b);cache.set(k,u);document.querySelectorAll('image[data-fk="'+id+'"]').forEach(e=>{e.setAttribute('href',u);e.removeAttribute('data-fk')})},'image/jpeg',.9);cache.set(k,cache.get(k)||null);if(performance.now()-t0>14)break}if(queue.size)setTimeout(run,8);else busyQ=0}
let fid=0;
/* who each face belongs to, so a click can open their profile */
const REG=new Map();let rid=0;const reg=(t,n,who)=>{if(REG.size>4000)REG.clear();REG.set(++rid,{t,n,who:who||{n:t.name}});return rid};
window.FACE={REG,SKIN,HAIR,IRIS,rnd:sd=>rng(hashS(sd)),url:(seed,o)=>faceURL(seed,o),meSeed:()=>S.name+'|me'+(S.look&&S.look.v||''),tr:(seed,o)=>{const t=traits(seed,o);return{tone:t.tone,hs:t.hs,hc:Object.keys(HAIR).find(k=>HAIR[k]===t.hc),iris:Object.keys(IRIS).find(k=>IRIS[k]===t.iris)}}};
/* who: a player {n,i,a,y}, a coach {n,age,k}, or {me:1}. tag: the badge text, normally the jersey number */
window.faceSVG=(t,n,w=46,who)=>{const me=who&&who.me,nm=me?S.name:who&&who.n||(t.name+'#'+n),seed=nm+'|'+(me?'me'+(S.look&&S.look.v||''):who&&who.i||''),cm=me&&S.mode==='coach',coach=!!(who&&who.k)||cm,st=t.stage,
  age=cm?(S.age||40)+(S.hc&&S.hc.yrs||0):coach?who.age:who&&who.a?who.a:me&&S.age?S.age:st==='hs'?16:st==='col'?20:26,tag=cm?(S.asst&&S.asst.lv<2?(S.asst.lv===1?(POS[S.asst.pos]&&POS[S.asst.pos].side==='D'?'DC':'OC'):String(S.asst.pos||'')):'HC'):coach?who.k.toUpperCase():(n||n===0)?String(n):'',id='fc'+(++fid),
  fg=typeof con==='function'&&con(t.p,'#ffffff')>2.6?'#fff':'#111318',L=later(seed,{p:t.p,s:t.s,age,coach,look:me&&S.look||(who&&(who.g==='f'||S&&S.nem&&S.nem.fem&&who.n===S.nem.n)?{g:'f'}:null)}),pf=reg(t,n,who);
 const vw=tag?60:48;return`<svg class="jr fc" data-pf="${pf}" width="${w}" height="${Math.round(w*48/vw)}" viewBox="0 0 ${vw} 48" aria-hidden="true"><defs><clipPath id="${id}"><rect width="48" height="48" rx="7"/></clipPath></defs><rect width="48" height="48" rx="7" fill="${t.p}" opacity=".55"/><image href="${L.u}" ${L.id?`data-fk="${L.id}"`:''} width="48" height="48" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/><rect width="47" height="47" x=".5" y=".5" rx="6.5" fill="none" stroke="rgba(255,255,255,.18)"/>${tag?`<rect x="43" y="22" width="16.5" height="24" rx="3.5" fill="${t.p}" stroke="${t.s}" stroke-width="1.4"/><text x="51.25" y="${tag.length>2?37.5:38.5}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="${tag.length>2?8:tag.length>1?11:13}" fill="${fg}">${tag}</text>`:''}</svg>`};
})();

const SKIN_=[[250,221,196],[240,197,165],[226,176,138],[205,147,106],[178,120,82],[146,92,60],[113,69,44],[86,52,34]],HAIR_={black:[22,18,16],dkbrown:[48,32,22],brown:[86,58,36],ltbrown:[130,94,60],blond:[196,158,98],red:[140,62,30],gray:[150,148,144],white:[214,210,204]};
