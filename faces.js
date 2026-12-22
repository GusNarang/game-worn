/* Faces: a painted studio portrait for every player and coach, built from their name so the same person always
   looks the same. Head shape, skin, eyes, nose, mouth, hair, facial hair, age and glasses all vary.
   faceSVG(team, number, width, who) drops in where the little jersey used to be, with the number on a tab at the side. */
(()=>{
const SZ=200,cache=new Map();let noiseC=null;
const hashS=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rng=seed=>{let a=seed;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),rgb=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`,mul=(c,k)=>c.map(v=>Math.max(0,Math.min(255,Math.round(v*k))));
const hex=h=>{const n=parseInt((h||'#444').slice(1),16);return[n>>16,n>>8&255,n&255]};
const SKIN=[[250,221,196],[240,197,165],[226,176,138],[205,147,106],[178,120,82],[146,92,60],[113,69,44],[86,52,34]];
const HAIR={black:[22,18,16],dkbrown:[48,32,22],brown:[86,58,36],ltbrown:[130,94,60],blond:[196,158,98],red:[140,62,30],gray:[150,148,144],white:[214,210,204]};
const IRIS={dkbrown:[52,32,20],brown:[92,58,30],hazel:[118,96,48],green:[80,112,74],blue:[86,124,160],gray:[118,128,136]};
let tmpC=null;const layer=()=>{if(!tmpC){tmpC=document.createElement('canvas');tmpC.width=tmpC.height=SZ}const t=tmpC.getContext('2d');t.setTransform(1,0,0,1,0,0);t.filter='none';t.globalCompositeOperation='source-over';t.clearRect(0,0,SZ,SZ);return t};
/* paint shapes on a scratch layer, blur them, and lay them over the face with a blend mode: soft light and shadow */
function shade(x,blur,mode,alpha,fn){const t=layer();fn(t);x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation=mode;x.globalAlpha=alpha;x.filter='blur('+blur+'px)';x.drawImage(tmpC,0,0);x.restore()}
function noise(){if(noiseC)return noiseC;noiseC=document.createElement('canvas');noiseC.width=noiseC.height=SZ;const x=noiseC.getContext('2d'),d=x.createImageData(SZ,SZ);for(let i=0;i<d.data.length;i+=4){const v=128+(Math.random()-.5)*60;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return noiseC}
const pick=(r,o)=>{let t=0;for(const k in o)t+=o[k];let x=r()*t;for(const k in o){x-=o[k];if(x<=0)return k}return Object.keys(o)[0]};

/* everything about a face, decided up front from the seed */
/* your own chosen look wins over what the seed picked */
function traits(seed,o){const f=traits0(seed,o),L=o.look;if(L){if(L.tone!=null){f.tone=L.tone;f.sk=SKIN[L.tone].slice()}if(L.hs)f.hs=L.hs;if(L.hc)f.hc=HAIR[L.hc];if(L.beard)f.beard=L.beard;if(L.iris)f.iris=IRIS[L.iris];if(L.eb!=null)f.eyeBlack=!!L.eb;if(L.gl!=null)f.glasses=!!L.gl}return f}
function traits0(seed,o){const r=rng(hashS(seed)),R=(a,b)=>a+r()*(b-a);const age=o.age||R(17,30),old=Math.max(0,(age-38)/28);
 const tone=o.tone!=null?o.tone:Math.floor(r()*SKIN.length),sk=mix(SKIN[tone],[r()*255,r()*190,r()*150],.05);
 const tex=tone>=5?pick(r,{coily:.9,wavy:.1}):tone>=4?pick(r,{coily:.7,wavy:.3}):tone>=3?pick(r,{coily:.25,wavy:.45,straight:.3}):pick(r,{wavy:.4,straight:.6});
 let hc=tone>=4?pick(r,{black:.8,dkbrown:.2}):tone>=2?pick(r,{black:.4,dkbrown:.45,brown:.15}):pick(r,{dkbrown:.3,brown:.3,ltbrown:.18,blond:.15,red:.07});
 const gray=old>0?Math.min(1,old*R(.6,1.5)):0;
 const styles=tex==='coily'?{buzz:3,fade:4,hightop:1.5,waves:2.5,locs:2,twists:1.5,bald:old?2:.3}:tex==='wavy'?{crop:3,fade:3,buzz:2,messy:2,slick:old?3:1,bald:old?1.5:.2}:{crop:3,part:3,buzz:2,messy:2,slick:old?3:1,bald:old?1.5:.2};
 const hs=pick(r,styles),iris=tone>=4?pick(r,{dkbrown:.85,brown:.15}):tone>=2?pick(r,{dkbrown:.4,brown:.4,hazel:.15,green:.05}):pick(r,{brown:.35,hazel:.15,blue:.3,green:.12,gray:.08});
 const beard=pick(r,age<19?{none:6,stubble:1}:age<26?{none:4,stubble:3,goatee:1.2,full:1,mus:.4}:{none:3,stubble:3,goatee:1.5,full:2.2,mus:1});
 const hw=R(38,46);return{r,R,age,old,tone,sk,tex,hc:HAIR[hc],gray,hs,iris:IRIS[iris],beard,
  hw,cw:hw*R(.95,1.06),jw:hw*R(.7,.92),chw:R(9,17),top:R(38,48),chin:R(154,163),
  ey:R(96,102),es:R(16.5,20.5),ew:R(10.5,13.5),eh:R(4,5.8),tilt:R(-.06,.08),
  by:R(-1,3),bth:R(2.2,4.4),barc:R(2,6),nw:R(11,19),nl:R(121,129),mw:R(15,22),ml:R(2.5,5),ul:R(3,4.6),smile:R(-1,2.6),
  ear:R(.9,1.15),neck:R(.82,1),bulk:o.coach?R(.85,1):R(1,1.18),glasses:o.coach&&r()<.3,eyeBlack:!o.coach&&r()<.18,recede:old*R(0,14),
  vol:R(.6,1.4),wrinkle:old,ty:R(-3,3)}}

function headPath(x,f,k=1){const c=100,{hw,cw,jw,chw,top,chin}=f;const L=[[c,top],[c+hw*.62*k,top],[c+hw*k,top+22],[c+hw*k,84],[c+hw*k,92],[c+cw*k,98],[c+cw*k,108],[c+cw*k,121],[c+jw*k+3,131],[c+jw*k,139],[c+jw*k-5,148],[c+chw*k+6,chin-2],[c+chw*k,chin-1]];
 x.beginPath();x.moveTo(L[0][0],L[0][1]);for(let i=1;i<L.length;i+=3)x.bezierCurveTo(L[i][0],L[i][1],L[i+1][0],L[i+1][1],L[i+2][0],L[i+2][1]);x.quadraticCurveTo(c,chin+1,c-chw*k,chin-1);
 for(let i=L.length-2;i>0;i-=3)x.bezierCurveTo(2*c-L[i][0],L[i][1],2*c-L[i-1][0],L[i-1][1],2*c-L[i-2][0],L[i-2][1]);x.closePath()}
const ell=(x,cx,cy,rx,ry,rot=0)=>{x.beginPath();x.ellipse(cx,cy,Math.max(.1,rx),Math.max(.1,ry),rot,0,Math.PI*2)};
const rad=(x,cx,cy,r0,r1,stops)=>{const g=x.createRadialGradient(cx,cy,r0,cx,cy,r1);stops.forEach(([o,c])=>g.addColorStop(o,c));return g};
const lin=(x,x0,y0,x1,y1,stops)=>{const g=x.createLinearGradient(x0,y0,x1,y1);stops.forEach(([o,c])=>g.addColorStop(o,c));return g};
const soft=(x,b,fn)=>{x.save();x.filter='blur('+b+'px)';fn();x.restore()};

function paintC(seed,o){const f=traits(seed,o),{r,R}=f,cv=document.createElement('canvas');cv.width=cv.height=SZ;const x=cv.getContext('2d'),c=100;
 const P=hex(o.p),Sc=hex(o.s),sk=f.sk,dk=mul(sk,.62),lip=f.tone>=5?mix(mul(sk,.7),[92,40,46],.4):f.tone>=3?mix(mul(sk,.74),[140,58,62],.42):mix(mul(sk,.8),[190,88,90],.5),hair=mix(f.hc,HAIR.gray,f.gray*.85);
 /* backdrop: a studio sweep in the team color */
 x.fillStyle=rad(x,70,60,10,190,[[0,rgb(mix(P,[255,255,255],.25))],[.55,rgb(mul(P,.55))],[1,rgb(mul(P,.18))]]);x.fillRect(0,0,SZ,SZ);
 x.fillStyle=rad(x,c,110,20,120,[[0,'rgba(255,255,255,.10)'],[1,'rgba(0,0,0,0)']]);x.fillRect(0,0,SZ,SZ);const Z=1.24;x.setTransform(Z,0,0,Z,c-c*Z,104-104*Z);
 /* hair that falls behind the head */
 if(f.hs==='locs'||f.hs==='twists'){x.strokeStyle=rgb(mul(hair,.8));x.lineCap='round';for(let i=0;i<22;i++){const a=-Math.PI*.95+i/21*Math.PI*.9+Math.PI*.0,sx=c+Math.cos(a)*f.hw*.95,sy=f.top+40+Math.sin(a)*30;x.lineWidth=f.hs==='locs'?R(5,7):R(4,5.5);x.beginPath();x.moveTo(sx,sy);x.quadraticCurveTo(sx+(sx<c?-8:8),sy+30,sx+(sx<c?-4:4)+R(-4,4),sy+R(45,70)*(f.hs==='locs'?1:.6));x.stroke()}}
 /* shoulders: jersey and pads for players, a team polo for coaches */
 const sw=o.coach?78:90*f.bulk;x.save();x.beginPath();x.moveTo(c-sw-30,SZ);x.lineTo(c-sw-20,182);x.quadraticCurveTo(c-sw+10,o.coach?160:150,c-26*f.neck,156);x.lineTo(c+26*f.neck,156);x.quadraticCurveTo(c+sw-10,o.coach?160:150,c+sw+20,182);x.lineTo(c+sw+30,SZ);x.closePath();
 x.fillStyle=lin(x,0,150,0,SZ,[[0,rgb(mix(P,[255,255,255],.18))],[1,rgb(mul(P,.55))]]);x.fill();x.clip();
 x.fillStyle=lin(x,c-sw,0,c+sw,0,[[0,'rgba(255,255,255,.10)'],[.5,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.35)']]);x.fillRect(0,140,SZ,60);
 if(!o.coach){x.strokeStyle=rgb(Sc,.9);x.lineWidth=5;x.beginPath();x.moveTo(c-sw+2,174);x.quadraticCurveTo(c-sw+14,160,c-sw+30,156);x.moveTo(c+sw-2,174);x.quadraticCurveTo(c+sw-14,160,c+sw-30,156);x.stroke()}
 x.restore();
 /* neck */
 const nkw=f.jw*f.neck*.88;x.beginPath();x.moveTo(c-nkw,128);x.lineTo(c-nkw-3,168);x.quadraticCurveTo(c,176,c+nkw+3,168);x.lineTo(c+nkw,128);x.closePath();x.fillStyle=rgb(mul(sk,.86));x.fill();
 x.save();x.clip();x.fillStyle=lin(x,0,f.chin-8,0,f.chin+22,[[0,rgb(dk,.85)],[1,rgb(dk,0)]]);x.fillRect(0,0,SZ,SZ);x.fillStyle=lin(x,c-nkw,0,c+nkw,0,[[0,'rgba(0,0,0,0)'],[.6,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.3)']]);x.fillRect(0,0,SZ,SZ);x.restore();
 /* collar */
 x.lineWidth=o.coach?6:7;x.strokeStyle=o.coach?rgb(mix(P,[255,255,255],.1)):rgb(Sc);x.beginPath();x.moveTo(c-nkw-6,163);x.quadraticCurveTo(c,o.coach?184:180,c+nkw+6,163);x.stroke();
 if(o.coach){x.fillStyle=rgb(mix(P,[255,255,255],.15));for(const s of[-1,1]){x.beginPath();x.moveTo(c+s*(nkw+8),158);x.lineTo(c+s*4,182);x.lineTo(c+s*(nkw+22),176);x.closePath();x.fill()}}
 /* ears */
 for(const s of[-1,1]){const ex=c+s*(f.hw+3),ey=f.ey+10;ell(x,ex,ey,7*f.ear,14*f.ear,s*.15);x.fillStyle=rad(x,ex-s*3,ey-4,1,15*f.ear,[[0,rgb(mul(sk,s<0?.92:.78))],[1,rgb(mul(sk,s<0?.68:.55))]]);x.fill();ell(x,ex+s*1.5,ey,3.5*f.ear,9*f.ear,s*.15);x.fillStyle=rgb(dk,.5);x.fill()}
 /* the head, then light and shadow */
 headPath(x,f);x.fillStyle=rgb(sk);x.fill();x.save();headPath(x,f);x.clip();
 const M=x.getTransform();const sh=(b,a,fn)=>shade(x,b,'multiply',a,t=>{t.setTransform(M);t.fillStyle=rgb(mul(sk,.5));fn(t)}),hi=(b,a,fn)=>shade(x,b,'screen',a,t=>{t.setTransform(M);t.fillStyle='rgb(255,236,215)';fn(t)});
 sh(9,.75,t=>{t.beginPath();t.moveTo(c+f.hw*.55,f.top);t.quadraticCurveTo(c+f.hw*1.3,f.ey,c+f.jw*1.1,f.chin);t.lineTo(c+f.hw*1.5,f.chin);t.lineTo(c+f.hw*1.5,f.top);t.fill()});
 sh(6,.6,t=>{for(const s of[-1,1]){ell(t,c+s*f.cw*.72,f.ey+27,5,11,s*-.5);t.fill()}ell(t,c,f.top+8,f.hw,8);t.fill()});
 sh(4,.7,t=>{ell(t,c+f.nw*.42,f.nl-8,2.6,11,.08);t.fill();ell(t,c,f.nl+4,f.nw*.5,2.6);t.fill();ell(t,c,f.nl+f.ml+f.ul*2+16,f.mw*.5,2.6);t.fill()});
 hi(7,.5,t=>{ell(t,c-6,f.top+26,14,9);t.fill();for(const s of[-1,1]){ell(t,c+s*f.cw*.6,f.ey+14,8,4.5,s*.3);t.fill()}ell(t,c-2,f.chin-9,7,4);t.fill()});
 hi(2.5,.32,t=>{ell(t,c-1.5,f.ey+12,1.6,10);t.fill();ell(t,c-1.5,f.nl-4,3.2,3);t.fill()});
 x.fillStyle=rad(x,c-6,f.ey-4,f.hw*.5,f.hw*1.45,[[0,'rgba(0,0,0,0)'],[.75,rgb(dk,.12)],[1,rgb(dk,.55)]]);x.fillRect(0,0,SZ,SZ);
 x.fillStyle=rad(x,c-12,f.top+24,2,30,[[0,'rgba(255,255,255,.16)'],[1,'rgba(255,255,255,0)']]);x.fillRect(0,0,SZ,SZ);
 for(const s of[-1,1]){x.fillStyle=rad(x,c+s*f.cw*.55,f.ey+20,1,16,[[0,rgb([200,80,70],f.tone>=5?.05:.11)],[1,'rgba(200,80,70,0)']]);x.fillRect(0,0,SZ,SZ);
  x.fillStyle=rad(x,c+s*f.cw*.85,f.ey+28,1,18,[[0,rgb(dk,.22)],[1,rgb(dk,0)]]);x.fillRect(0,0,SZ,SZ)}
 soft(x,4,()=>{for(const s of[-1,1]){ell(x,c+s*f.es,f.ey-1,f.ew*1.15,f.eh*2.1);x.fillStyle=rgb(dk,.32);x.fill()}});
 soft(x,3,()=>{x.beginPath();x.moveTo(c-f.jw,f.chin-14);x.quadraticCurveTo(c,f.chin+10,c+f.jw,f.chin-14);x.lineTo(c+f.jw,f.chin+10);x.lineTo(c-f.jw,f.chin+10);x.fillStyle=rgb(dk,.35);x.fill()});
 /* skin texture */
 x.globalCompositeOperation='overlay';x.globalAlpha=.1;x.drawImage(noise(),0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';
 /* age */
 if(f.wrinkle>.1){x.strokeStyle=rgb(dk,.18+f.wrinkle*.22);x.lineWidth=1;for(let i=0;i<3;i++){x.beginPath();x.moveTo(c-18,f.top+20+i*5);x.quadraticCurveTo(c,f.top+17+i*5,c+18,f.top+20+i*5);x.stroke()}
  for(const s of[-1,1]){x.beginPath();x.moveTo(c+s*f.nw*.75,f.nl-6);x.quadraticCurveTo(c+s*(f.mw*.95),f.nl+4,c+s*(f.mw*.9+2),f.nl+20);x.stroke();for(let i=0;i<3;i++){x.beginPath();x.moveTo(c+s*(f.es+f.ew+1),f.ey-3+i*3);x.lineTo(c+s*(f.es+f.ew+6),f.ey-5+i*4);x.stroke()}}}
 /* facial hair */
 const fh=mix(hair,[0,0,0],.15);if(f.beard!=='none'){x.save();x.beginPath();x.moveTo(c-f.hw-2,f.ey+4);x.quadraticCurveTo(c-f.cw*.82,f.nl+2,c-f.mw*.9,f.nl+3);x.quadraticCurveTo(c,f.nl-2,c+f.mw*.9,f.nl+3);x.quadraticCurveTo(c+f.cw*.82,f.nl+2,c+f.hw+2,f.ey+4);x.lineTo(c+f.hw+10,SZ);x.lineTo(c-f.hw-10,SZ);x.closePath();
  if(f.beard==='goatee'){x.beginPath();ell(x,c,f.chin-10,f.mw*.8,15)}if(f.beard==='mus'){x.beginPath();ell(x,c,f.nl+6,f.mw*.95,4)}x.clip();headPath(x,f,1.03);x.clip();
  if(f.beard==='stubble'){x.fillStyle=rgb(fh,.18);x.fillRect(0,0,SZ,SZ);for(let i=0;i<900;i++){x.fillStyle=rgb(fh,R(.15,.4));x.fillRect(R(40,160),R(f.ey,f.chin+4),.9,.9)}}
  else{x.fillStyle=rgb(fh,.9);x.fillRect(0,0,SZ,SZ);x.strokeStyle=rgb(mix(fh,[255,255,255],.12),.5);x.lineWidth=.7;for(let i=0;i<260;i++){const a=R(40,160),b=R(f.ey,f.chin+6);x.beginPath();x.moveTo(a,b);x.lineTo(a+R(-1.5,1.5),b+R(2,4));x.stroke()}}
  x.restore()}
 x.restore();
 /* eyes */
 for(const s of[-1,1]){const ex=c+s*f.es,ey=f.ey,w=f.ew,h=f.eh,t=f.tilt*s;x.save();x.translate(ex,ey);x.rotate(-t);
  const eye=()=>{x.beginPath();x.moveTo(-w,0);x.bezierCurveTo(-w*.45,-h*1.5,w*.5,-h*1.55,w,-h*.15);x.bezierCurveTo(w*.45,h*1.05,-w*.45,h*1.1,-w,0);x.closePath()};
  eye();x.fillStyle=rgb(mix([226,214,204],sk,.22));x.fill();x.save();eye();x.clip();
  x.fillStyle=lin(x,-w,0,w,0,[[0,'rgba(120,90,80,.35)'],[.3,'rgba(0,0,0,0)'],[.7,'rgba(0,0,0,0)'],[1,'rgba(120,90,80,.35)']]);x.fillRect(-w,-h*2,w*2,h*4);
  const ir=h*1.18,ix=s*-.6+R(-.4,.4);ell(x,ix,-h*.1,ir,ir);x.fillStyle=rad(x,ix,-h*.1,ir*.2,ir,[[0,rgb(mix(f.iris,[255,255,255],.25))],[.7,rgb(f.iris)],[1,rgb(mul(f.iris,.45))]]);x.fill();
  ell(x,ix,-h*.1,ir*.42,ir*.42);x.fillStyle='#0b0908';x.fill();
  x.fillStyle=lin(x,0,-h*1.6,0,h*.3,[[0,'rgba(0,0,0,.6)'],[1,'rgba(0,0,0,0)']]);x.fillRect(-w,-h*2,w*2,h*2);
  ell(x,ix-ir*.35,-h*.45,ir*.2,ir*.2);x.fillStyle='rgba(255,255,255,.9)';x.fill();x.restore();
  x.beginPath();x.moveTo(-w-.5,.2);x.bezierCurveTo(-w*.45,-h*1.55,w*.5,-h*1.6,w+.5,-h*.15);x.lineWidth=2.3;x.strokeStyle='rgba(16,10,8,.92)';x.stroke();
  x.beginPath();x.moveTo(-w*.8,-h*1.2);x.bezierCurveTo(-w*.3,-h*2.6,w*.4,-h*2.6,w*.9,-h*1.1);x.lineWidth=1;x.strokeStyle=rgb(dk,.55);x.stroke();
  x.beginPath();x.moveTo(-w*.85,h*.35);x.bezierCurveTo(-w*.4,h*1.25,w*.45,h*1.2,w*.95,0);x.lineWidth=.7;x.strokeStyle=rgb(dk,.5);x.stroke();
  if(f.wrinkle>.2||f.tone<3){x.beginPath();x.moveTo(-w*.7,h*1.6);x.quadraticCurveTo(0,h*2.6,w*.8,h*1.4);x.lineWidth=.8;x.strokeStyle=rgb(dk,.25+f.wrinkle*.2);x.stroke()}
  x.restore();
  if(f.eyeBlack){x.fillStyle='rgba(12,12,14,.88)';x.beginPath();x.moveTo(ex-w*.75,ey+h*2.1);x.lineTo(ex+w*.75,ey+h*2);x.lineTo(ex+w*.65,ey+h*3.2);x.lineTo(ex-w*.65,ey+h*3.3);x.closePath();x.fill()}}
 /* brows, hair by hair */
 for(const s of[-1,1]){const bx=c+s*f.es,by=f.ey-f.eh*2.6-6+f.by,bw=f.ew*1.35;x.lineCap='round';for(let i=0;i<46;i++){const t=i/45,px=bx+s*(-bw*.85+t*bw*1.9),py=by-Math.sin(t*Math.PI*.9)*f.barc*.7+t*2-(s<0?0:0),th=f.bth*(1-t*.55);x.strokeStyle=rgb(mix(hair,[0,0,0],.25),R(.45,.85));x.lineWidth=R(.7,1.3);x.beginPath();x.moveTo(px,py+R(-th,th)*.5);x.lineTo(px+s*R(2,4),py-R(.5,th));x.stroke()}}
 /* nose */
 const ny=f.nl,nw=f.nw;soft(x,2.5,()=>{x.beginPath();x.moveTo(c+3,f.ey+2);x.quadraticCurveTo(c+nw*.35,ny-12,c+nw*.5,ny-3);x.lineTo(c+nw*.2,ny-3);x.quadraticCurveTo(c+2,ny-14,c+1,f.ey+2);x.fillStyle=rgb(dk,.4);x.fill();
  ell(x,c,ny+3,nw*.55,3.5);x.fillStyle=rgb(dk,.45);x.fill()});
 x.fillStyle=lin(x,c-3,0,c+1,0,[[0,'rgba(255,245,235,0)'],[.5,'rgba(255,245,235,.22)'],[1,'rgba(255,245,235,0)']]);x.fillRect(c-3,f.ey+2,4,ny-f.ey-8);
 ell(x,c-1,ny-3,nw*.26,4.2);x.fillStyle=rad(x,c-2,ny-5,.5,6,[[0,'rgba(255,245,235,.28)'],[1,'rgba(255,245,235,0)']]);x.fill();
 for(const s of[-1,1]){x.beginPath();x.moveTo(c+s*nw*.25,ny-1);x.bezierCurveTo(c+s*nw*.62,ny-4,c+s*nw*.66,ny+3,c+s*nw*.4,ny+2.5);x.lineWidth=1.2;x.strokeStyle=rgb(mul(dk,.8),.55);x.stroke();ell(x,c+s*nw*.24,ny+1.6,nw*.12,1.4,s*.3);x.fillStyle=rgb(mul(dk,.45),.85);x.fill()}
 /* mouth */
 const my=ny+11+f.ml+f.ty*.3,mw=f.mw,sm=f.smile;soft(x,2,()=>{ell(x,c,my+f.ul+5,mw*.55,3);x.fillStyle=rgb(dk,.35);x.fill()});
 x.beginPath();x.moveTo(c-mw,my+-sm*.4);x.bezierCurveTo(c-mw*.6,my-f.ul*.9,c-mw*.25,my-f.ul*1.3,c,my-f.ul*.75);x.bezierCurveTo(c+mw*.25,my-f.ul*1.3,c+mw*.6,my-f.ul*.9,c+mw,my-sm*.4);x.quadraticCurveTo(c,my+1,c-mw,my-sm*.4);x.fillStyle=rgb(mul(lip,.85));x.fill();
 x.beginPath();x.moveTo(c-mw*.92,my-sm*.35);x.quadraticCurveTo(c,my+f.ul*1.9+1.5,c+mw*.92,my-sm*.35);x.quadraticCurveTo(c,my+1,c-mw*.92,my-sm*.35);x.fillStyle=lin(x,0,my,0,my+f.ul*2,[[0,rgb(lip)],[1,rgb(mul(lip,.85))]]);x.fill();
 ell(x,c-1,my+f.ul*.75,mw*.32,1.1);x.fillStyle='rgba(255,240,235,.22)';x.fill();
 x.beginPath();x.moveTo(c-mw-.5,my-sm*.45);x.quadraticCurveTo(c,my+1.3,c+mw+.5,my-sm*.45);x.lineWidth=1.3;x.strokeStyle=rgb(mul(dk,.5),.85);x.stroke();
 if(f.beard==='full'||f.beard==='goatee'||f.beard==='mus'){x.save();headPath(x,f);x.clip();x.fillStyle=rgb(fh,.9);x.beginPath();x.moveTo(c-mw-3,my+1);x.quadraticCurveTo(c-mw*.6,ny+3,c,ny+5);x.quadraticCurveTo(c+mw*.6,ny+3,c+mw+3,my+1);x.quadraticCurveTo(c,my-f.ul*.4,c-mw-3,my+1);x.fill();x.restore()}
 /* hair on top */
 const hl=f.top+18+f.recede,v=f.vol;x.save();
 const cap=(up,side=0)=>{x.beginPath();x.moveTo(c-f.hw-1-side,90);x.bezierCurveTo(c-f.hw-3-side,f.top-up*.7,c-f.hw*.5,f.top-up,c,f.top-up);x.bezierCurveTo(c+f.hw*.5,f.top-up,c+f.hw+3+side,f.top-up*.7,c+f.hw+1+side,90);
  x.lineTo(c+f.hw-2,86);x.quadraticCurveTo(c+f.hw-4,hl+6,c+f.hw*.55,hl+1);x.quadraticCurveTo(c,hl-3+f.recede*.3,c-f.hw*.55,hl+1);x.quadraticCurveTo(c-f.hw+4,hl+6,c-f.hw+2,86);x.closePath()};
 const tex=(n,fn)=>{x.save();x.clip();for(let i=0;i<n;i++)fn();x.restore()};
 x.shadowColor=rgb(hair,.9);x.shadowBlur=3;const hs=f.hs;if(hs==='bald'){headPath(x,f);x.clip();x.fillStyle=rad(x,c-10,f.top+12,1,26,[[0,'rgba(255,255,255,.22)'],[1,'rgba(255,255,255,0)']]);x.fillRect(0,0,SZ,SZ);if(f.old>.2){x.fillStyle=rgb(hair,.55);x.fillRect(c-f.hw-4,84,9,22);x.fillRect(c+f.hw-5,84,9,22)}}
 else if(hs==='buzz'||hs==='waves'||hs==='fade'){cap(hs==='fade'?5*v:2.5,0);x.fillStyle=rgb(hair,hs==='buzz'?.78:.92);x.fill();cap(hs==='fade'?5*v:2.5);tex(700,()=>{x.fillStyle=rgb(R(0,1)<.5?mul(hair,.6):mix(hair,[255,255,255],.12),R(.2,.5));x.fillRect(R(50,150),R(f.top-10,92),1,1)});
  if(hs==='waves'){cap(2.5);tex(1,()=>{x.strokeStyle=rgb(mix(hair,[255,255,255],.2),.35);x.lineWidth=1.2;for(let k=0;k<7;k++){x.beginPath();x.arc(c,f.top+70,26+k*5,Math.PI*1.15,Math.PI*1.85);x.stroke()}})}
  if(hs==='fade'){x.shadowBlur=0;x.save();cap(5*v);x.clip();for(const s of[-1,1]){x.fillStyle=rad(x,c+s*(f.hw+4),90,2,26,[[0,rgb(sk,.75)],[1,rgb(sk,0)]]);x.fillRect(0,0,SZ,SZ)}x.restore()}}
 else if(hs==='hightop'||hs==='twists'||hs==='locs'){const up=hs==='hightop'?30*v:12*v;cap(up,2);x.fillStyle=rgb(hair);x.fill();cap(up,2);tex(hs==='hightop'?520:300,()=>{const px=R(48,152),py=R(f.top-up-4,92);ell(x,px,py,R(1.5,3.5),R(1.5,3.5));x.fillStyle=rgb(r()<.5?mul(hair,.55):mix(hair,[255,255,255],.18),R(.3,.7));x.fill()});
  if(hs!=='hightop'){x.strokeStyle=rgb(mul(hair,.75));x.lineCap='round';for(let i=0;i<9;i++){const px=c-f.hw*.8+i*f.hw*.2;x.lineWidth=hs==='locs'?4:3.2;x.strokeStyle=rgb(r()<.5?mul(hair,.7):mix(hair,[255,255,255],.1),.85);x.beginPath();x.moveTo(px,f.top+4);x.quadraticCurveTo(px+R(-4,4),hl+6,px+R(-6,6),hl+R(10,22));x.stroke()}}}
 else{const up=(hs==='messy'?11:hs==='slick'?6:8)*v;cap(up,1);x.fillStyle=lin(x,0,f.top-up,0,92,[[0,rgb(mix(hair,[255,255,255],.12))],[1,rgb(mul(hair,.75))]]);x.fill();cap(up,1);
  const part=hs==='part'?c-f.hw*.35:c;tex(150,()=>{const sx=R(c-f.hw,c+f.hw),sy=R(f.top-up,hl+8);x.strokeStyle=rgb(r()<.5?mul(hair,.55):mix(hair,[255,255,255],.25),R(.25,.6));x.lineWidth=R(.6,1.4);x.beginPath();x.moveTo(sx,sy);
   if(hs==='slick')x.quadraticCurveTo(sx,sy-10,sx+(sx<c?-3:3),sy-24);else if(hs==='messy')x.lineTo(sx+R(-8,8),sy+R(-8,10));else x.quadraticCurveTo(sx+(sx<part?-6:6),sy+4,sx+(sx<part?-14:14),sy+R(4,12));x.stroke()});
  if(hs==='part'){x.strokeStyle=rgb(mul(hair,.4),.7);x.lineWidth=1.2;x.beginPath();x.moveTo(part,hl);x.lineTo(part+2,f.top-up+8);x.stroke()}}
 x.restore();
 /* glasses */
 if(f.glasses){x.strokeStyle='rgba(25,22,20,.9)';x.lineWidth=2;for(const s of[-1,1]){x.beginPath();x.roundRect(c+s*f.es-f.ew*1.35,f.ey-f.eh*1.9,f.ew*2.7,f.eh*3.6,4);x.stroke();x.fillStyle='rgba(255,255,255,.06)';x.fill()}x.beginPath();x.moveTo(c-f.es+f.ew*1.35,f.ey-2);x.quadraticCurveTo(c,f.ey-5,c+f.es-f.ew*1.35,f.ey-2);x.stroke()}
 /* film grade */
 x.setTransform(1,0,0,1,0,0);{const t=layer();t.drawImage(cv,0,0);x.save();x.filter='blur(.6px)';x.globalAlpha=.55;x.drawImage(tmpC,0,0);x.restore()}x.fillStyle=rad(x,c,100,60,150,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.45)']]);x.fillRect(0,0,SZ,SZ);x.globalCompositeOperation='soft-light';x.globalAlpha=.18;x.drawImage(noise(),0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';
 return cv}
const paint=(seed,o)=>paintC(seed,o).toDataURL('image/jpeg',.88);window._paintC=(s,o)=>paintC(s,o);

const keyOf=(seed,o)=>seed+'|'+(o.p||'')+(o.coach?'c':'')+Math.round(o.age||0)+(o.look?JSON.stringify(o.look):''),ids=new Map(),queue=new Map();let busyQ=0;
window.faceURL=(seed,o={})=>{const k=keyOf(seed,o);let u=cache.get(k);if(!u){u=paint(seed,o);cache.set(k,u)}return u};
/* a face that is not painted yet gets a blank tile now; a few are painted per frame and swapped in */
function later(seed,o){const k=keyOf(seed,o);if(cache.get(k))return{u:cache.get(k)};if(!ids.has(k))ids.set(k,ids.size+1);const id=ids.get(k);queue.set(k,[seed,o,id]);if(!busyQ){busyQ=1;setTimeout(run,0)}return{u:'',id}}
function run(){const t0=performance.now();for(const[k,[seed,o,id]]of queue){queue.delete(k);const cv=paintC(seed,o);cv.toBlob(b=>{const u=URL.createObjectURL(b);cache.set(k,u);document.querySelectorAll('image[data-fk="'+id+'"]').forEach(e=>{e.setAttribute('href',u);e.removeAttribute('data-fk')})},'image/jpeg',.88);cache.set(k,cache.get(k)||null);if(performance.now()-t0>14)break}if(queue.size)setTimeout(run,8);else busyQ=0}
let fid=0;
/* who each face belongs to, so a click can open their profile */
const REG=new Map();let rid=0;const reg=(t,n,who)=>{if(REG.size>4000)REG.clear();REG.set(++rid,{t,n,who:who||{n:t.name}});return rid};
window.FACE={REG,SKIN,HAIR,IRIS,rnd:sd=>rng(hashS(sd)),url:(seed,o)=>faceURL(seed,o),meSeed:()=>S.name+'|me'+(S.look&&S.look.v||'')};
/* who: a player {n,i,a,y}, a coach {n,age,k}, or {me:1}. tag: the badge text, normally the jersey number */
window.faceSVG=(t,n,w=46,who)=>{const me=who&&who.me,nm=me?S.name:who&&who.n||(t.name+'#'+n),seed=nm+'|'+(me?'me'+(S.look&&S.look.v||''):who&&who.i||''),cm=me&&S.mode==='coach',coach=!!(who&&who.k)||cm,st=t.stage,
  age=cm?(S.age||40)+(S.hc&&S.hc.yrs||0):coach?who.age:who&&who.a?who.a:me&&S.age?S.age:st==='hs'?16:st==='col'?20:26,tag=cm?'HC':coach?who.k.toUpperCase():(n||n===0)?String(n):'',id='fc'+(++fid),
  fg=typeof con==='function'&&con(t.p,'#ffffff')>2.6?'#fff':'#111318',L=later(seed,{p:t.p,s:t.s,age,coach,look:me&&S.look||null}),pf=reg(t,n,who);
 const vw=tag?60:48;return`<svg class="jr fc" data-pf="${pf}" width="${w}" height="${Math.round(w*48/vw)}" viewBox="0 0 ${vw} 48" aria-hidden="true"><defs><clipPath id="${id}"><rect width="48" height="48" rx="7"/></clipPath></defs><rect width="48" height="48" rx="7" fill="${t.p}" opacity=".55"/><image href="${L.u}" ${L.id?`data-fk="${L.id}"`:''} width="48" height="48" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/><rect width="47" height="47" x=".5" y=".5" rx="6.5" fill="none" stroke="rgba(255,255,255,.18)"/>${tag?`<rect x="43" y="22" width="16.5" height="24" rx="3.5" fill="${t.p}" stroke="${t.s}" stroke-width="1.4"/><text x="51.25" y="${tag.length>2?37.5:38.5}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="${tag.length>2?8:tag.length>1?11:13}" fill="${fg}">${tag}</text>`:''}</svg>`};
})();
