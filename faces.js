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
const desat=c=>{const g=(c[0]*.3+c[1]*.59+c[2]*.11);return c.map(v=>Math.round(v+(g-v)*.14))};
const pick=(r,o)=>{let t=0;for(const k in o)t+=o[k];let x=r()*t;for(const k in o){x-=o[k];if(x<=0)return k}return Object.keys(o)[0]};

/* everything about a face, decided up front from the seed. Your own chosen look wins over what the seed picked */
function traits(seed,o){const f=traits0(seed,o),L=o.look;if(L){if(L.tone!=null){f.tone=L.tone;f.sk=desat(SKIN[L.tone])}if(L.hs)f.hs=L.hs;if(L.hc)f.hc=HAIR[L.hc];if(L.beard)f.beard=L.beard;if(L.iris)f.iris=IRIS[L.iris];if(L.eb!=null)f.eyeBlack=!!L.eb;if(L.gl!=null)f.glasses=!!L.gl;if(L.g==='f'){const q=rng(hashS(seed+'|f'));f.fem=1;f.beard='none';const st=f.tex==='coily'?['braids','puff','bun','long']:f.tex==='wavy'?['long','pony','bun','braids']:['long','pony','bun','pony'];f.hs=L.fs||st[Math.floor(q()*st.length)];f.jw*=.88;f.chw*=.78;f.bth*=.68;f.brow*=.75;f.ul*=1.18;f.ll*=1.15;f.bulk*=.9;f.nw*=.88;f.recede=0}}return f}
function traits0(seed,o){const r=rng(hashS(seed)),R=(a,b)=>a+r()*(b-a);const age=o.age||R(17,30),old=Math.max(0,(age-38)/28);
 const tone=o.tone!=null?o.tone:Math.floor(r()*SKIN.length),sk=desat(mix(SKIN[tone],[r()*255,r()*190,r()*150],.05));
 const tex=tone>=5?pick(r,{coily:.9,wavy:.1}):tone>=4?pick(r,{coily:.7,wavy:.3}):tone>=3?pick(r,{coily:.25,wavy:.45,straight:.3}):pick(r,{wavy:.4,straight:.6});
 let hc=tone>=4?pick(r,{black:.8,dkbrown:.2}):tone>=2?pick(r,{black:.4,dkbrown:.45,brown:.15}):pick(r,{dkbrown:.3,brown:.3,ltbrown:.18,blond:.15,red:.07});
 const gray=old>0?Math.min(1,old*R(.6,1.5)):0;
 const styles=tex==='coily'?{buzz:3,fade:4,hightop:1.5,waves:2.5,locs:2,twists:1.5,bald:old?2:.3}:tex==='wavy'?{crop:3,fade:3,buzz:2,messy:2,slick:old?3:1,bald:old?1.5:.2}:{crop:3,part:3,buzz:2,messy:2,slick:old?3:1,bald:old?1.5:.2};
 const hs=pick(r,styles),iris=tone>=4?pick(r,{dkbrown:.85,brown:.15}):tone>=2?pick(r,{dkbrown:.4,brown:.4,hazel:.15,green:.05}):pick(r,{brown:.35,hazel:.15,blue:.3,green:.12,gray:.08});
 const beard=pick(r,age<19?{none:6,stubble:1}:age<26?{none:4,stubble:3,goatee:1.2,full:1,mus:.4}:{none:3,stubble:3,goatee:1.5,full:2.2,mus:1});
 const hw=R(34.5,39.5);return{r,R,age,old,tone,sk,tex,hc:HAIR[hc],gray,hs,iris:IRIS[iris],beard,
  hw,cw:hw*R(1.02,1.09),jw:hw*R(.8,.93),chw:R(9,13.5),top:R(33,39),chin:R(160,167),
  ey:R(97,102),es:R(17,20),ew:R(9.5,11.8),eh:R(3.3,4.5),tilt:R(-.05,.08),
  by:R(-1,2),bth:R(2.7,4.3),barc:R(2,5),nw:R(12,18),nl:R(122,129),nb:R(.7,1.3),mw:R(14.5,20),ml:R(3,5.5),ul:R(3.1,4.4),ll:R(3.9,5.8),smile:R(-.6,1.8),
  ear:R(.9,1.12),neck:R(.84,1),bulk:o.coach?R(.85,1):R(1,1.18),glasses:o.coach&&r()<.3,eyeBlack:!o.coach&&r()<.16,recede:old*R(0,14),
  vol:R(.6,1.4),wrinkle:old,lean:o.coach?R(0,.6):R(.4,1.2),brow:R(.7,1.3),chinA:R(.7,1.4),cheekA:R(.6,1.4)}}

function headPath(x,f,k=1){const c=100,{hw,cw,jw,chw,top,chin,ey}=f;const L=[[c,top],[c+hw*.56*k,top],[c+hw*.95*k,top+11],[c+hw*k,top+31],[c+hw*.99*k,top+44],[c+cw*k,ey-6],[c+cw*k,ey+8],[c+cw*.99*k,ey+23],[c+(jw+4)*k,ey+33],[c+jw*k,ey+42],[c+(jw-5)*k,ey+51],[c+(chw+10)*k,chin-5],[c+chw*k,chin-1.5]];
 x.beginPath();x.moveTo(L[0][0],L[0][1]);for(let i=1;i<L.length;i+=3)x.bezierCurveTo(L[i][0],L[i][1],L[i+1][0],L[i+1][1],L[i+2][0],L[i+2][1]);x.bezierCurveTo(c+chw*.45*k,chin+.6,c-chw*.45*k,chin+.6,c-chw*k,chin-1.5);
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

/* ---- hair, built from thousands of strands that follow the way each style grows, lit by the same key light ---- */
const hcol=(hair,k,a=1)=>rgb(k>1?mix(mul(hair,1+(k-1)*.6),[236,226,212],Math.min(hair[0]<70?.16:.4,(k-1)*.45)):mul(hair,Math.max(.12,k)),a);
function HAIRK(x,f,hair,sk){const c=100,{r,R}=f,T=f.top,hw=f.hw,ey=f.ey,v=f.vol,hl=T+18+f.recede,B=new Map();
 const bk=(k,a,w)=>{const kk=Math.round(k*14)/14,aa=Math.round(a*8)/8,ww=Math.round(w*6)/6,key=kk+'|'+aa+'|'+ww;let p=B.get(key);if(!p){p=new Path2D();B.set(key,p)}return p};
 const flush=()=>{x.lineCap='round';x.lineJoin='round';for(const[key,p]of B){const[kk,aa,ww]=key.split('|').map(Number);x.strokeStyle=hcol(hair,kk,aa);x.lineWidth=ww;x.stroke(p)}B.clear()};
 /* how lit a point on the hair is: key light from the upper left, a sheen band across the crown, darker low and right */
 const lit=(px,py,band=1)=>{const dx=(px-c)/hw,b=Math.exp(-((py-(T+8+dx*dx*16))**2)/(2*6*6))*(dx<.35?1:.45);return .78-dx*.2-(py-(T+20))/110+b*.55*band};
 const cap=(up,side=0,hlY=hl,low=90)=>{x.beginPath();x.moveTo(c-hw-1-side,low);x.bezierCurveTo(c-hw-3-side,T-up*.7,c-hw*.5,T-up,c,T-up);x.bezierCurveTo(c+hw*.5,T-up,c+hw+3+side,T-up*.7,c+hw+1+side,low);
  x.lineTo(c+hw-1.5,low-4);x.quadraticCurveTo(c+hw-2.5,hlY+16,c+hw*.8,hlY+4);x.quadraticCurveTo(c+hw*.62,hlY-4-f.recede*.25,c+hw*.36,hlY-1);x.bezierCurveTo(c+hw*.15,hlY+2.5+f.recede*.3,c-hw*.15,hlY+2.5+f.recede*.3,c-hw*.36,hlY-1);x.quadraticCurveTo(c-hw*.62,hlY-4-f.recede*.25,c-hw*.8,hlY+4);x.quadraticCurveTo(c-hw+2.5,hlY+16,c-hw+1.5,low-4);x.closePath()};
 /* one strand: a short walk along the flow, from (px,py) */
 const strand=(px,py,flow,len,w,a,kk=1,band=1,jit=.1)=>{let [dx,dy]=flow(px,py);const st=Math.max(2,Math.round(len/2.2)),P=bk(lit(px,py,band)*kk*R(.78,1.16),a,w);P.moveTo(px,py);
  for(let s=0;s<st;s++){const [fx,fy]=flow(px,py);dx=dx*.45+fx*.55+R(-jit,jit);dy=dy*.45+fy*.55+R(-jit,jit);const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;px+=dx*2.2;py+=dy*2.2;P.lineTo(px,py)}};
 const nrm=(a,b)=>{const m=Math.hypot(a,b)||1;return[a/m,b/m]};
 const inBox=(x0,x1,y0,y1)=>()=>[R(x0,x1),R(y0,y1)];
 const base=(fn,k=.5,bl=.9)=>{soft(x,bl,()=>{fn();x.fillStyle=rgb(mul(hair,k));x.fill()})};
 const clip=(fn,body)=>{x.save();fn();x.clip();body();flush();x.restore()};
 const shade=(fn,top,bot)=>clip(fn,()=>{x.fillStyle=lin(x,c-hw,0,c+hw+8,0,[[0,'rgba(0,0,0,0)'],[.6,'rgba(0,0,0,.08)'],[1,'rgba(0,0,0,.42)']]);x.fillRect(0,0,200,200);x.fillStyle=lin(x,0,top,0,bot,[[0,'rgba(0,0,0,0)'],[.75,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.35)']]);x.fillRect(0,0,200,200)});
 /* coily texture: tight little curls, lit */
 const curls=(n,area,rr=[.7,1.7],kk=1)=>{for(let i=0;i<n;i++){const [px,py]=area(),rad_=R(rr[0],rr[1]),a0=R(0,6.3),P=bk(lit(px,py,.6)*kk*R(.7,1.2),R(.45,.9),R(.45,.9));P.moveTo(px+Math.cos(a0)*rad_,py+Math.sin(a0)*rad_);P.arc(px,py,rad_,a0,a0+R(2.2,4.6))}flush()};
 /* a rope: locs, twists and braids */
 const rope=(pts,w,kind)=>{x.lineCap='round';x.lineJoin='round';const path=()=>{x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1])};
  path();x.strokeStyle=rgb(mul(hair,.38));x.lineWidth=w+.8;x.stroke();path();x.strokeStyle=rgb(mul(hair,.75));x.lineWidth=w;x.stroke();
  x.save();x.translate(-w*.18,-w*.12);path();x.strokeStyle=hcol(hair,lit(pts[0][0],pts[0][1])*1.08,.55);x.lineWidth=w*.42;x.stroke();x.restore();
  let acc=0;for(let i=1;i<pts.length;i++){const [ax,ay]=pts[i-1],[bx,by]=pts[i],L=Math.hypot(bx-ax,by-ay);acc+=L;const step=kind==='braid'?w*.8:kind==='twist'?w*.9:w*.7;while(acc>step){acc-=step;const t=1-acc/L,px=ax+(bx-ax)*t,py=ay+(by-ay)*t,[nx,ny]=nrm(-(by-ay),bx-ax);
   x.lineWidth=kind==='loc'?.5:.8;x.strokeStyle=rgb(mul(hair,.3),kind==='loc'?.35:.6);x.beginPath();if(kind==='braid'){x.moveTo(px-nx*w*.5,py-ny*w*.5);x.lineTo(px+(bx-ax)/L*w*.5,py+(by-ay)/L*w*.5);x.lineTo(px+nx*w*.5,py+ny*w*.5)}else if(kind==='twist'){x.moveTo(px-nx*w*.5-(bx-ax)/L*w*.35,py-ny*w*.5-(by-ay)/L*w*.35);x.lineTo(px+nx*w*.5+(bx-ax)/L*w*.35,py+ny*w*.5+(by-ay)/L*w*.35)}else{x.moveTo(px-nx*w*.45,py-ny*w*.45+R(-.4,.4));x.lineTo(px+nx*w*.45,py+ny*w*.45+R(-.4,.4))}x.stroke()}}
  if(kind!=='braid')for(let i=0;i<pts.length*2;i++){const p=pts[Math.floor(r()*pts.length)];x.strokeStyle=hcol(hair,R(.6,1.1),.4);x.lineWidth=.35;x.beginPath();x.moveTo(p[0]+R(-w,w)*.5,p[1]);x.lineTo(p[0]+R(-w,w)*.7,p[1]+R(-2,2));x.stroke()}};
 const ropePts=(x0,y0,x1,y1,bend,n=10)=>{const p=[];for(let i=0;i<=n;i++){const t=i/n;p.push([x0+(x1-x0)*t+Math.sin(t*Math.PI)*bend,y0+(y1-y0)*t])}return p};
 return{lit,cap,strand,nrm,inBox,base,clip,shade,curls,rope,ropePts,flush,hl,T,hw,ey,v,c};}

/* hair that hangs behind the head and shoulders */
function hairBack(x,f,hair,sk){const H=HAIRK(x,f,hair,sk),{c,T,hw,ey}=H,{R,r}=f,hs=f.hs;
 if(f.fem&&hs==='long'){const sh=()=>{x.beginPath();x.moveTo(c-hw-4,70);x.bezierCurveTo(c-hw-20,110,c-hw-22,160,c-hw-16,190);x.lineTo(c+hw+16,190);x.bezierCurveTo(c+hw+22,160,c+hw+20,110,c+hw+4,70);x.bezierCurveTo(c+hw,28,c-hw,28,c-hw-4,70);x.closePath()};
  H.base(sh,.42,1.2);H.clip(sh,()=>{for(let i=0;i<1300;i++){const px=R(c-hw-24,c+hw+24),py=R(56,180);H.strand(px,py,(a,b)=>H.nrm((a-c)*.04,1),R(10,26),R(.4,.9),R(.3,.65),.82,.4,.05)}});H.shade(sh,60,195)}
 if(f.fem&&hs==='pony'){const s=c+hw-4,tail=()=>{x.beginPath();x.moveTo(s-4,64);x.bezierCurveTo(s+24,80,s+24,130,s+12,182);x.quadraticCurveTo(s+6,186,s+2,178);x.bezierCurveTo(s+10,132,s+8,96,s-8,78);x.closePath()};
  H.base(tail,.45,1);H.clip(tail,()=>{for(let i=0;i<500;i++){const py=R(64,182),px=R(s-4,s+22);H.strand(px,py,(a,b)=>H.nrm(.25-(b-64)/260,1),R(10,24),R(.4,.8),R(.35,.7),.85,.4,.05)}});H.shade(tail,64,186)}
 if(f.fem&&hs==='braids')for(const q of[-1,1])for(let j=0;j<3;j++){const x0=c+q*(hw-6+j*5);H.rope(H.ropePts(x0,78+j*3,x0+q*(6+j*3),178,q*(2+j)),5.2,'braid')}
 if(!f.fem&&(hs==='locs'))for(let i=0;i<22;i++){const t=i/21,q=t<.5?-1:1,x0=c+q*(hw*(.55+Math.abs(t-.5)*.9)),y0=T+30+Math.abs(t-.5)*20;H.rope(H.ropePts(x0,y0,x0+q*R(8,20),R(150,182),q*R(2,6)),R(4.2,5.6),'loc')}
}

/* hair on top of the head, and anything that falls in front */
function hairFront(x,f,hair,sk){const H=HAIRK(x,f,hair,sk),{c,T,hw,ey,v,hl}=H,{R,r}=f,hs=f.hs;let bald=false;
 const scalp=mix(hair,mul(sk,.78),.42);
 /* close cuts: the scalp shows through tiny hairs */
 const close=(up,fade,lineup=1)=>{const cp=()=>H.cap(up,0,hl,fade?92:92);soft(x,lineup?.35:.8,()=>{cp();x.fillStyle=rgb(scalp,.95);x.fill()});
  H.clip(cp,()=>{for(let i=0;i<3600;i++){const px=R(c-hw-4,c+hw+4),py=R(T-up-2,94);H.strand(px,py,(a,b)=>H.nrm(a-c,b-(T-10)),R(.8,1.6),R(.45,.75),R(.45,.9),R(.75,1.1),.5,.3)}});
  if(fade){x.save();x.globalCompositeOperation='destination-out';for(const q of[-1,1]){x.fillStyle=rad(x,c+q*(hw+3),ey-2,3,30,[[0,'rgba(0,0,0,.95)'],[.55,'rgba(0,0,0,.7)'],[1,'rgba(0,0,0,0)']]);x.fillRect(0,0,200,200)}x.restore()}
  H.shade(cp,T-up,96)};
 if(hs==='bald'){bald=true;if(f.old>.2){for(const q of[-1,1]){const sd=()=>{x.beginPath();x.ellipse(c+q*(hw-1),ey-6,5,14,0,0,7)};H.clip(sd,()=>{for(let i=0;i<300;i++){x.fillStyle=hcol(hair,R(.7,1.1),R(.4,.8));x.fillRect(c+q*(hw-1)+R(-5,5),ey-6+R(-14,14),.6,.7)}})}}}
 else if(hs==='buzz')close(2.2,0,0);
 else if(hs==='fade')close(5*v,1);
 else if(hs==='waves'){close(2.6,1);const cp=()=>H.cap(2.6);H.clip(cp,()=>{for(let k=0;k<11;k++){const rr=12+k*5.2;soft(x,.9,()=>{x.strokeStyle=hcol(hair,1.35,.32);x.lineWidth=1.6;x.beginPath();x.arc(c-2,T+52,rr,Math.PI*1.08,Math.PI*1.92);x.stroke()});x.strokeStyle=rgb(mul(hair,.35),.35);x.lineWidth=1;x.beginPath();x.arc(c-2,T+52,rr+2.4,Math.PI*1.08,Math.PI*1.92);x.stroke()}})}
 else if(hs==='hightop'||hs==='puff'){
  if(hs==='puff'){const pf=()=>{x.beginPath();x.ellipse(c+2,T-14*v,hw*.72,17*v,0,0,7)};H.base(pf,.45,1.2);H.curls(1500,()=>{const a=R(0,6.3),d=Math.sqrt(r());return[c+2+Math.cos(a)*hw*.74*d,T-14*v+Math.sin(a)*17*v*d]});H.shade(pf,T-32*v,T+4)
   /* the rest is pulled back smooth */
   const cp=()=>H.cap(3,0);H.base(cp,.48,.6);H.clip(cp,()=>{for(let i=0;i<900;i++){const px=R(c-hw,c+hw),py=R(T-4,hl+8);H.strand(px,py,(a,b)=>H.nrm((c-a)*.6,-(b-(T-20))),R(6,14),R(.35,.65),R(.35,.7),.9,.6,.04)}});H.shade(cp,T,96)}
  else{const up=22*v,hb=()=>{x.beginPath();x.moveTo(c-hw-1,ey-12);x.lineTo(c-hw-2,T-up+10);x.quadraticCurveTo(c-hw-1,T-up,c-hw+12,T-up);x.lineTo(c+hw-12,T-up);x.quadraticCurveTo(c+hw+1,T-up,c+hw+2,T-up+10);x.lineTo(c+hw+1,ey-12);x.lineTo(c+hw-3,hl+4);x.quadraticCurveTo(c,hl-3,c-hw+3,hl+4);x.closePath()};
   H.base(hb,.45,.8);H.clip(hb,()=>H.curls(2600,H.inBox(c-hw-3,c+hw+3,T-up-1,ey-10)));H.curls(160,()=>[R(c-hw,c+hw),T-up+R(-1.5,1.5)]);H.shade(hb,T-up,ey);
   x.save();x.globalCompositeOperation='destination-out';for(const q of[-1,1]){x.fillStyle=lin(x,0,ey-34,0,ey-10,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.9)']]);x.fillRect(q<0?c-hw-6:c+hw*.55,ey-34,hw*.45+6,30)}x.restore()}}
 else if(hs==='locs'||hs==='twists'){const up=(hs==='locs'?10:12)*v,cp=()=>H.cap(up,2);H.base(cp,.4,.8);
  H.clip(cp,()=>{for(let i=0;i<34;i++){const a=Math.PI*(1.05+r()*.9),x0=c+Math.cos(a)*hw*R(.2,.9),y0=T+28+Math.sin(a)*30;H.rope(H.ropePts(x0,y0,x0+(x0-c)*.35+R(-4,4),Math.max(y0+6,hl+R(2,8)),R(-3,3),5),hs==='locs'?R(3.6,4.6):R(3.4,4.4),hs==='locs'?'loc':'twist')}});
  for(let i=0;i<14;i++){const q=i<7?-1:1,j=i%7,x0=c+q*(hw*.45+j*3.2),y0=T+2+j*2;const yb=hs==='locs'?R(118,140):R(ey-6,ey+6),pts=H.ropePts(x0,y0,c+q*(hw+R(1,6)),yb,q*R(5,9),12);H.rope(pts,hs==='locs'?R(4,5.2):R(3.8,4.8),hs==='locs'?'loc':'twist')}
  for(let i=0;i<8;i++){const x0=c+R(-hw*.6,hw*.6);H.rope(H.ropePts(x0,T-up+4,x0+R(-5,5),hl+R(4,12)+(hs==='locs'?R(4,12):0),R(-3,3),6),hs==='locs'?4.4:4.2,hs==='locs'?'loc':'twist')}H.shade(cp,T-up,96)}
 else if(hs==='braids'){const cp=()=>H.cap(4,0);soft(x,.6,()=>{cp();x.fillStyle=rgb(scalp);x.fill()});
  H.clip(cp,()=>{const n=9;for(let i=0;i<n;i++){const t=(i+.5)/n,sx=c-hw*.92+t*hw*1.84,sy=hl+2-Math.sin(t*Math.PI)*4+Math.abs(t-.5)*14;const pts=[];for(let k=0;k<=12;k++){const u=k/12;pts.push([sx+(c+(t-.5)*hw*.9-sx)*u,sy+(T-2-sy)*u])}H.rope(pts,4.4,'braid')}});H.shade(cp,T,96)}
 else{/* straight and wavy cuts, and pulled-back hair */
  const fem=f.fem,up=(hs==='messy'?11:hs==='slick'||hs==='pony'||hs==='bun'?6:hs==='long'?9:hs==='part'?9:8)*v;
  if(hs==='bun'){const bn=()=>{x.beginPath();x.ellipse(c+2,T-up-9,15,12,0,0,7)};H.base(bn,.5,.8);H.clip(bn,()=>{for(let i=0;i<500;i++){const a=R(0,6.3),d=R(2,14);H.strand(c+2+Math.cos(a)*d,T-up-9+Math.sin(a)*d*.8,(p,q)=>H.nrm(-(q-(T-up-9)),(p-c-2)*.8),R(5,12),R(.35,.7),R(.4,.75),1,.5,.05)}});H.shade(bn,T-up-21,T-up+3)}
  const cp=()=>H.cap(up,1);H.base(cp,.5,.9);
  const px0=hs==='part'?c-hw*.38:hs==='long'?c-hw*.22:c;
  const flow=hs==='slick'||hs==='pony'||hs==='bun'?(a,b)=>H.nrm((c-a)*.5,-(b-(T-30))):
   hs==='part'?(a,b)=>a<px0?H.nrm(-1,.55+(b-T)/40):H.nrm(1,.12+(b-T)/70+Math.abs(a-px0)/180):
   hs==='long'?(a,b)=>a<px0?H.nrm(-1,.5+(b-T)/30):H.nrm(1,.35+(b-T)/30):
   hs==='messy'?(a,b)=>H.nrm((a-c)+Math.sin(b*.35+a*.2)*16,(b-(T-6))+Math.cos(a*.3)*12):
   (a,b)=>H.nrm(a-c,b-(T-4));
  const len=hs==='messy'?[5,12]:hs==='slick'?[10,20]:[7,15];
  H.clip(cp,()=>{for(let i=0;i<1700;i++){const px=R(c-hw-4,c+hw+4),py=R(T-up-2,96);H.strand(px,py,flow,R(len[0],len[1]),R(.35,.85),R(.35,.8),1,hs==='slick'?1.3:1,hs==='messy'?.25:.08)}
   for(let i=0;i<260;i++){const px=R(c-hw*.9,c+hw*.3),py=R(T-up,T+18);H.strand(px,py,flow,R(6,14),R(.3,.6),R(.25,.5),1.25,1.4,.06)}});
  /* a few loose hairs past the edge, so it doesn't look painted on */
  for(let i=0;i<300;i++){const a=Math.PI*(1.02+r()*.96),px=c+Math.cos(a)*(hw+R(-1,2)),py=T+22+Math.sin(a)*(26+up)+R(-1,2);H.strand(px,py,(p,q)=>{const[fx,fy]=flow(p,q);return H.nrm(fx+(p-c)*.02,fy-.35)},R(2.5,7),R(.25,.55),R(.18,.5),1,.6,.25)}H.flush();
  if(!fem&&(hs==='crop'||hs==='messy'))for(let i=0;i<90;i++){const t=R(-1,1),px=c+t*hw*.55,py=hl+(t*t)*5-1;H.strand(px,py,flow,R(2,5),R(.3,.6),R(.3,.6),.9,.5,.15)}H.flush();
  if(hs==='part'){x.strokeStyle=rgb(mix(mul(sk,.7),hair,.4),.6);x.lineWidth=.8;x.beginPath();x.moveTo(px0,hl+1);x.quadraticCurveTo(px0-1,T+2,px0+1,T-up+6);x.stroke()}
  H.shade(cp,T-up,96);
  /* long hair: curtains that frame the face and fall past the shoulders */
  if(hs==='long')for(const q of[-1,1]){const w0=q<0?12:9,cu=()=>{x.beginPath();x.moveTo(px0+q*2,T-up+4);x.bezierCurveTo(c+q*(hw+10),T+4,c+q*(hw+8),ey,c+q*(hw+14),186);x.lineTo(c+q*(hw-4),186);x.bezierCurveTo(c+q*(hw-6),150,c+q*(hw-w0),ey+16,c+q*(hw-w0+2),ey-6);x.bezierCurveTo(c+q*(hw-w0-2),hl+8,c+q*hw*.4,hl-1,px0+q*4,T+6);x.closePath()};
   H.base(cu,.5,.9);H.clip(cu,()=>{for(let i=0;i<900;i++){const px=R(c+q*(hw*.2),c+q*(hw+16)),py=R(T-up,186);H.strand(px,py,(a,b)=>b<ey-6?H.nrm(q*(1.1-(b-T)/60),.4+(b-T)/24):H.nrm(q*.06,1),R(10,24),R(.35,.8),R(.35,.75),q<0?1.02:.86,.8,.05)}});H.shade(cu,T,190)}
 }
 return bald}

function paintC(seed,o){const f=traits(seed,o),{r,R}=f,cv=canv();let x=cv.getContext('2d');const c=100,s=K*Z;
 const P=hex(o.p),Sc=hex(o.s),sk=f.sk,dk=mul(sk,.6),hair=mix(f.hc,HAIR.gray,f.gray*.85),fh=mix(hair,[0,0,0],.12);
 const lip=f.tone>=5?mix(mul(sk,.62),[92,36,46],.55):f.tone>=3?mix(mul(sk,.72),[158,62,68],.58):mix(mul(sk,.82),[200,88,94],.66);
 const my=f.nl+10+f.ml,mw=f.mw,sm=f.smile,ny=f.nl,nw=f.nw;
 /* backdrop: a studio sweep in the team color */
 x.setTransform(K,0,0,K,0,0);x.fillStyle=rad(x,70,60,10,190,[[0,rgb(mix(P,[255,255,255],.22))],[.55,rgb(mul(P,.5))],[1,rgb(mul(P,.16))]]);x.fillRect(0,0,200,200);
 x.fillStyle=rad(x,c,110,20,120,[[0,'rgba(255,255,255,.08)'],[1,'rgba(0,0,0,0)']]);x.fillRect(0,0,200,200);faceT(x);
 /* hair that falls behind the head */
 hairBack(x,f,hair,sk);
 /* shoulders: jersey and pads for players, a team polo for coaches */
 const sw=o.coach?78:90*f.bulk;x.save();x.beginPath();x.moveTo(c-sw-30,210);x.lineTo(c-sw-20,182);x.quadraticCurveTo(c-sw+10,o.coach?160:150,c-26*f.neck,156);x.lineTo(c+26*f.neck,156);x.quadraticCurveTo(c+sw-10,o.coach?160:150,c+sw+20,182);x.lineTo(c+sw+30,210);x.closePath();
 x.fillStyle=lin(x,0,150,0,200,[[0,rgb(mix(P,[255,255,255],.14))],[1,rgb(mul(P,.45))]]);x.fill();x.clip();
 x.fillStyle=lin(x,c-sw,0,c+sw,0,[[0,'rgba(255,255,255,.12)'],[.45,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.45)']]);x.fillRect(0,140,200,70);
 x.globalCompositeOperation='overlay';x.globalAlpha=.18;x.drawImage(noise(),0,140,200,70);x.globalAlpha=1;x.globalCompositeOperation='source-over';
 soft(x,2.2,()=>{x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=2.4;for(const q of[-1,1]){x.beginPath();x.moveTo(c+q*(sw-6),190);x.quadraticCurveTo(c+q*(sw-20),176,c+q*(sw-36),170);x.stroke();x.beginPath();x.moveTo(c+q*30,200);x.quadraticCurveTo(c+q*34,186,c+q*42,178);x.stroke()}});
 if(!o.coach){x.strokeStyle=rgb(mix(Sc,P,.3),.7);x.lineWidth=4.5;x.beginPath();x.moveTo(c-sw+2,174);x.quadraticCurveTo(c-sw+14,160,c-sw+30,156);x.moveTo(c+sw-2,174);x.quadraticCurveTo(c+sw-14,160,c+sw-30,156);x.stroke()}
 x.restore();
 /* neck, in the head's shadow */
 const nkw=f.cw*f.neck*(o.coach?.66:.8*Math.min(1.12,f.bulk));x.beginPath();x.moveTo(c-nkw+2,128);x.quadraticCurveTo(c-nkw,150,c-nkw-(o.coach?4:12),166);x.quadraticCurveTo(c,178,c+nkw+(o.coach?4:12),166);x.quadraticCurveTo(c+nkw,150,c+nkw-2,128);x.closePath();x.fillStyle=lin(x,c-nkw,0,c+nkw,0,[[0,rgb(mix(mul(sk,.7),[150,70,50],.08))],[.55,rgb(mix(mul(sk,.56),[140,60,45],.1))],[1,rgb(mix(mul(sk,.36),[90,40,30],.12))]]);x.fill();
 soft(x,2.5,()=>{x.strokeStyle=rgb(mul(sk,.42),.35);x.lineWidth=2.2;for(const q of[-1,1]){x.beginPath();x.moveTo(c+q*(nkw-5),132);x.quadraticCurveTo(c+q*(nkw*.55),152,c+q*5,166);x.stroke()}});
 x.save();x.clip();x.fillStyle=lin(x,0,f.chin-6,0,f.chin+20,[[0,rgb(mul(sk,.32),.9)],[1,rgb(mul(sk,.32),0)]]);x.fillRect(0,0,200,200);x.restore();
 x.lineWidth=o.coach?6:6;x.strokeStyle=o.coach?rgb(mix(P,[255,255,255],.1)):rgb(mix(mix(Sc,P,.45),[0,0,0],.15));x.beginPath();x.moveTo(c-nkw-6,163);x.quadraticCurveTo(c,o.coach?184:180,c+nkw+6,163);x.stroke();
 if(o.coach){x.fillStyle=rgb(mix(P,[255,255,255],.12));for(const q of[-1,1]){x.beginPath();x.moveTo(c+q*(nkw+8),158);x.lineTo(c+q*4,182);x.lineTo(c+q*(nkw+22),176);x.closePath();x.fill()}}
 /* ears */
 for(const q of[-1,1]){const ex=c+q*(f.cw+1.2),ey=f.ey+7;ell(x,ex,ey,5.4*f.ear,12*f.ear,q*.12);x.fillStyle=rad(x,ex-q*2,ey-5,1,14*f.ear,[[0,rgb(mix(mul(sk,q<0?.97:.74),[205,90,80],.14))],[1,rgb(mul(sk,q<0?.7:.48))]]);x.fill();soft(x,.6,()=>{x.beginPath();x.ellipse(ex+q*.8,ey-1,5*f.ear,11.6*f.ear,q*.15,q<0?Math.PI*.9:-Math.PI*.6,q<0?Math.PI*1.6:Math.PI*.1);x.strokeStyle=rgb(mix(sk,[255,235,220],.12),q<0?.45:.18);x.lineWidth=1.1;x.stroke()});
  soft(x,1.2,()=>{ell(x,ex+q*1.4,ey+1,3*f.ear,8.5*f.ear,q*.15);x.fillStyle=rgb(mul(sk,.35),.55);x.fill()})}

 /* ---- the sculpted, lit head ---- */
 const N=SZ*SZ,mC=canv(),m=mC.getContext('2d');faceT(m);headPath(m,f);m.fillStyle='#fff';m.fill();const M=alphaOf(mC);
 /* lips and beard masks */
 const lC=canv(),l=lC.getContext('2d');faceT(l);l.filter='blur(.5px)';l.fillStyle='#fff';
 l.beginPath();l.moveTo(c-mw,my-sm*.4);l.bezierCurveTo(c-mw*.6,my-f.ul*1.05,c-mw*.25,my-f.ul*1.35,c,my-f.ul*.8);l.bezierCurveTo(c+mw*.25,my-f.ul*1.35,c+mw*.6,my-f.ul*1.05,c+mw,my-sm*.4);l.quadraticCurveTo(c,my+.6,c-mw,my-sm*.4);l.fill();
 l.beginPath();l.moveTo(c-mw*.9,my-sm*.35);l.bezierCurveTo(c-mw*.6,my+f.ll*1.1,c+mw*.6,my+f.ll*1.1,c+mw*.9,my-sm*.35);l.quadraticCurveTo(c,my+.6,c-mw*.9,my-sm*.35);l.fill();const LP=alphaOf(lC);
 const bC=canv(),bb=bC.getContext('2d');faceT(bb);bb.filter='blur(1.6px)';bb.fillStyle='#fff';const bt=f.beard;
 const beardShape=(g,full)=>{g.beginPath();g.moveTo(c-f.hw-2,f.ey+15);g.quadraticCurveTo(c-f.cw*.8,ny+6,c-nw*.75,ny+3);g.quadraticCurveTo(c,ny+(full?4:1),c+nw*.75,ny+3);g.quadraticCurveTo(c+f.cw*.8,ny+6,c+f.hw+2,f.ey+15);g.lineTo(c+f.hw+10,200);g.lineTo(c-f.hw-10,200);g.closePath()};
 if(bt==='goatee'){ell(bb,c,f.chin-10,mw*.85,14);bb.fill();bb.beginPath();bb.moveTo(c-mw-3,my+1);bb.quadraticCurveTo(c-mw*.5,ny+3,c,ny+4);bb.quadraticCurveTo(c+mw*.5,ny+3,c+mw+3,my+1);bb.quadraticCurveTo(c,my-1,c-mw-3,my+1);bb.fill()}
 else if(bt==='mus'){bb.beginPath();bb.moveTo(c-mw-3,my+1);bb.quadraticCurveTo(c-mw*.5,ny+2,c,ny+4);bb.quadraticCurveTo(c+mw*.5,ny+2,c+mw+3,my+1);bb.quadraticCurveTo(c,my-1,c-mw-3,my+1);bb.fill()}
 else{beardShape(bb,bt==='full');bb.fill()}
 const BD=alphaOf(bC);
 /* height: a rounded dome that follows the silhouette, plus the features */
 const Mb=blurF(M,Math.round(10*s)),Ms=blurF(blurF(M,Math.round(16*s)),Math.round(10*s)),H=new Float32Array(N);const midY=(f.top+f.chin)/2,hh=(f.chin-f.top)/2;
 const toX=fx=>K*(Z*fx+100*(1-Z)),toY=fy=>K*(Z*fy+104*(1-Z)),fromX=X=>(X/K-100*(1-Z))/Z,fromY=Y=>(Y/K-104*(1-Z))/Z;
 for(let y=0;y<SZ;y++)for(let X=0;X<SZ;X++){const i=y*SZ+X;if(M[i]<=0)continue;const dx=(fromX(X)-c)/(f.cw+3),dy=(fromY(y)-midY)/hh;H[i]=s*(15*Math.sqrt(Ms[i])+17*Math.sqrt(Math.max(0,1-dx*dx*.95))+9*Math.max(0,1-dx*dx-dy*dy*.8)-3*dx*dx*dx*dx)}
 const bump=(fx,fy,sx,sy,amp,arr=H)=>{const X0=toX(fx),Y0=toY(fy),SX=sx*s,SY=sy*s,A=amp*s,x0=Math.max(0,Math.floor(X0-3*SX)),x1=Math.min(SZ-1,Math.ceil(X0+3*SX)),y0=Math.max(0,Math.floor(Y0-3*SY)),y1=Math.min(SZ-1,Math.ceil(Y0+3*SY));
  for(let y=y0;y<=y1;y++){const ey=(y-Y0)*(y-Y0)/(2*SY*SY);for(let X=x0;X<=x1;X++){const i=y*SZ+X;if(M[i]<=0)continue;arr[i]+=A*Math.exp(-((X-X0)*(X-X0)/(2*SX*SX)+ey))}}};
 const ey=f.ey,es=f.es,ew=f.ew,eh=f.eh;
 bump(c,f.top+24,f.hw*.7,13,2.2);bump(c,ey-9,es*1.7,4.2,3*f.brow);for(const q of[-1,1]){bump(c+q*es*1.05,ey-8,ew*.9,3,1.2*f.brow);bump(c+q*es,ey+.5,ew*1.15,eh*1.9,-6.2);bump(c+q*es,ey,ew*.78,eh*1.05,2.6);
  bump(c+q*f.cw*.62,ey+13,9,6,3.6*f.cheekA);bump(c+q*f.cw*.72,ey+31,7,8,-2.6*f.lean);bump(c+q*f.hw*.88,ey-15,6,10,-2.4);bump(c+q*nw*.4,ny-1,3.2,3,4.2);bump(c+q*nw*.22,ny+1.2,1.6,1,-2.6);bump(c+q*(mw+.5),my-sm*.4,2,2,-1.8);
  bump(c+q*es,ey+eh*2.6,ew*.9,1.8,-.6);
  for(let k=0;k<5;k++){const t=k/4;bump(c+q*(nw*.68+t*(mw*1.05-nw*.68+1)),ny-4+t*(my-ny+9),2,2.8,-1.1*(.3+f.wrinkle*1.4+(f.lean>.9?.25:0)))}}
 for(let k=0;k<7;k++){const t=k/6;bump(c,ey+2+t*(ny-7-ey),3.8+t*2.6*f.nb,4.6,(1+t*3.1)*f.nb)}
 bump(c,ny-4,nw*.36,4.8,4*f.nb);bump(c,ny+3.2,nw*.42,1.8,-.9);bump(c,ny+5,1.3,3,-.8);
 bump(c,my-f.ul*.55,mw*.42,f.ul*.75,2.4);bump(c,my+f.ll*.6,mw*.38,f.ll*.85,2.1);bump(c,my,mw*.44,.75,-2.2);bump(c,my+f.ll*1.4+3,mw*.45,2.6,-.7);for(const q of[-1,1]){bump(c+q*1.7,(ny+my)/2,.9,3.2,.7);bump(c+q*(f.jw-4),141,6,9,1.4);bump(c+q*mw*1.08,my+2,2.2,4,-.8)}bump(c,(ny+my)/2+.5,1,3,-.5);bump(c,f.chin-10,f.chw*.9+4,7,4.2*f.chinA);for(const q of[-1,1]){bump(c+q*(f.jw-1),ey+40,4.5,6,2.2);bump(c+q*(f.jw-6),ey+48,7,4,1.2);bump(c+q*(f.jw-9),ey+55,8,4,-1.6)}bump(c,f.chin-3,f.chw*.8,2.6,1.1);
 if(bt==='full'||bt==='goatee'||bt==='mus')for(let i=0;i<N;i++)if(BD[i]>0)H[i]+=BD[i]*2.2*s*(bt==='full'?1:.6);
 /* skin color that shifts across the face */
 const Rr=new Float32Array(N),Gg=new Float32Array(N),Bb=new Float32Array(N);for(let i=0;i<N;i++){Rr[i]=sk[0];Gg[i]=sk[1];Bb[i]=sk[2]}
 const tint=(fx,fy,sx,sy,mr,mg,mb,k)=>{const X0=toX(fx),Y0=toY(fy),SX=sx*s,SY=sy*s,x0=Math.max(0,Math.floor(X0-3*SX)),x1=Math.min(SZ-1,Math.ceil(X0+3*SX)),y0=Math.max(0,Math.floor(Y0-3*SY)),y1=Math.min(SZ-1,Math.ceil(Y0+3*SY));
  for(let y=y0;y<=y1;y++)for(let X=x0;X<=x1;X++){const i=y*SZ+X,g=k*Math.exp(-((X-X0)*(X-X0)/(2*SX*SX)+(y-Y0)*(y-Y0)/(2*SY*SY)));Rr[i]*=1+(mr-1)*g;Gg[i]*=1+(mg-1)*g;Bb[i]*=1+(mb-1)*g}};
 const red=f.tone>=5?.2:f.tone>=3?.3:.38;tint(c,my+6,mw*1.4,12,.97,1,1.03,.5);for(const q of[-1,1]){tint(c+q*f.cw*.55,ey+19,11,9,1.08,.9,.88,red);tint(c+q*es,ey+eh*3,ew*1.1,2.6,.92,.9,.94,.6);tint(c+q*es,ey+eh*2.4,ew,3,.9,.88,.9,.8)}tint(c,ny-3,nw*.4,5,1.05,.9,.88,red*.9);for(const q of[-1,1]){tint(c+q*es,ey-2,ew*1.05,eh*1.8,.9,.87,.9,.8);tint(c+q*(es+ew*.95),ey,ew*.5,eh*1.6,.93,.91,.93,.6)}tint(c,my+f.ll+4,mw*.7,3,.9,.88,.9,.5);tint(c,f.top+20,f.hw*.6,10,1.02,1.0,.94,.6);
 const shave=(bt==='none'||bt==='stubble')&&f.age>=19,stb=mix(mul(sk,.55),fh,.25);
 for(let i=0;i<N;i++){if(M[i]<=0)continue;const n=1+(r()-.5)*.03;Rr[i]*=n;Gg[i]*=n;Bb[i]*=n;
  if(LP[i]>0){const a=LP[i];Rr[i]+=(lip[0]-Rr[i])*a;Gg[i]+=(lip[1]-Gg[i])*a;Bb[i]+=(lip[2]-Bb[i])*a}
  if(BD[i]>0){const a=BD[i]*(bt==='stubble'?.2+r()*.22:shave&&bt==='none'?0:.78+r()*.2)*(bt==='none'?0:1),bc_=bt==='stubble'?stb:mix(mul(fh,.62),mul(sk,.5),.25);Rr[i]+=(bc_[0]-Rr[i])*a;Gg[i]+=(bc_[1]-Gg[i])*a;Bb[i]+=(bc_[2]-Bb[i])*a;if(shave){const k=BD[i]*.04;Rr[i]*=1-k;Gg[i]*=1-k*.8;Bb[i]*=1-k*.5}}}
 for(let i=0;i<N;i++)if(M[i]>0)H[i]+=(r()-.5)*.15*(BD[i]>.3&&bt!=='none'&&bt!=='stubble'?2.5:1);
 /* light it */
 const Hb=blurF(H,Math.round(4*s)),Lx=-.62,Ly=-.5,Lz=.58,Ll=Math.hypot(Lx,Ly,Lz),lx=Lx/Ll,ly=Ly/Ll,lz=Lz/Ll,hx=lx,hy=ly,hz=lz+1,hL=Math.hypot(hx,hy,hz),dl=Math.hypot(Lx,Ly),dx2=Lx/dl,dy2=Ly/dl,tanE=Lz/dl;
 const oil=(X,Y)=>{const fx=fromX(X),fy=fromY(Y);if(fy>ey+30)return 0;return .55*Math.exp(-((fx-c)**2/(2*14*14)+(fy-(f.top+24))**2/(2*12*12)))+.42*Math.exp(-((fx-c)**2/(2*4*4)+(fy-(ny-6))**2/(2*9*9)))+.3*Math.exp(-((Math.abs(fx-c)-f.cw*.6)**2/(2*7*7)+(fy-(ey+13))**2/(2*5*5)))};
 const hd=x.createImageData(SZ,SZ),D=hd.data,SH=new Float32Array(N);
 for(let y=0;y<SZ;y++)for(let X=0;X<SZ;X++){const i=y*SZ+X;if(M[i]<=0)continue;let sh=0;for(const d of[2,4,7,11,16]){const dd=d*s/1.3,sx=Math.round(X+dx2*dd),sy=Math.round(y+dy2*dd);if(sx<0||sy<0||sx>=SZ||sy>=SZ)break;const j=sy*SZ+sx;if(M[j]<=0)continue;const over=(H[j]-H[i]-dd*tanE)/(3*s);if(over>sh)sh=over}SH[i]=Math.min(1,sh)}
 const SHb=blurF(SH,Math.round(1.6*s));
 for(let y=1;y<SZ-1;y++)for(let X=1;X<SZ-1;X++){const i=y*SZ+X;if(M[i]<=0)continue;
  let nx=-(H[i+1]-H[i-1])*.5,ny_=-(H[i+SZ]-H[i-SZ])*.5,nz=1;const nl_=Math.hypot(nx,ny_,nz);nx/=nl_;ny_/=nl_;nz/=nl_;
  const ndl=nx*lx+ny_*ly+nz*lz,sh=SHb[i];
  let d=Math.max(0,(ndl+.32)/1.32)*(1-.4*sh);const cav=Math.min(1,Math.max(0,(Hb[i]-H[i])/(2.1*s))),ao=1-.72*cav;
  const edg=.6+.4*Math.min(1,Math.sqrt(Mb[i])*1.2),sss=d*(1-d)*4,amb=.24+.04*(f.tone/7),lit=(amb+.9*d)*ao*edg,wm=Math.max(0,1-lit);let R_=Rr[i]*lit*(1+.03*wm)+sss*14*(1-sh),G_=Gg[i]*lit*(1-.09*wm)+sss*3,B_=Bb[i]*lit*(1-.2*wm);
  const sp=Math.pow(Math.max(0,(nx*hx+ny_*hy+nz*hz)/hL),18)*(.18+oil(X,y))*(1-sh)*(1-.85*BD[i]*(bt==='none'?0:1))*58*(1+(1-f.tone/7)*.2);R_+=sp;G_+=sp;B_+=sp*.95;
  const rim=Math.pow(1-Math.max(0,nz),2.4)*Math.max(0,nx)*.55;R_+=rim*(P[0]*.6+90);G_+=rim*(P[1]*.6+90);B_+=rim*(P[2]*.6+100);
  const k=i*4;D[k]=R_;D[k+1]=G_;D[k+2]=B_;D[k+3]=M[i]*255}
 const hC=canv(),hx_=hC.getContext('2d');hx_.putImageData(hd,0,0);{const msk=canv(),mk=msk.getContext('2d');mk.drawImage(hC,0,0);hx_.save();hx_.globalCompositeOperation='overlay';hx_.globalAlpha=.22;hx_.filter='blur(1.6px)';hx_.drawImage(noise(),R(-60,0),R(-60,0),SZ*1.8,SZ*1.8);hx_.filter='none';hx_.globalAlpha=.1;hx_.drawImage(noise(),0,0);hx_.globalAlpha=1;hx_.globalCompositeOperation='destination-in';hx_.drawImage(msk,0,0);hx_.restore()}x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(hC,0,0);x.restore();
 /* beards and mustaches: real hairs on top, growing down and out from the middle */
 if(bt!=='none'&&bt!=='stubble'){const Bk=new Map(),bkt=(k,al,w)=>{const key=(Math.round(k*10)/10)+'|'+(Math.round(al*6)/6)+'|'+(Math.round(w*5)/5);let p=Bk.get(key);if(!p){p=new Path2D();Bk.set(key,p)}return p};
  const n=bt==='full'?3400:1500;for(let i=0;i<n;i++){const fx=R(c-f.hw-4,c+f.hw+4),fy=R(ny-3,f.chin+2),X=Math.round(toX(fx)),Y=Math.round(toY(fy));if(X<0||Y<0||X>=SZ||Y>=SZ)continue;const al=BD[Y*SZ+X];if(al<.5)continue;
   const dx=(fx-c)/f.hw,mus=fy<my-1,ang=mus?Math.PI/2-(dx>0?-1:1)*-.75+R(-.25,.25):Math.PI/2-dx*.55+R(-.35,.35),len=mus?R(1.6,3):R(1.8,3.8),k=.95-dx*.3-(fy-ny)/80+R(-.25,.3);
   const P=bkt(k,R(.45,.9)*Math.min(1,al*1.2),R(.35,.75));P.moveTo(fx,fy);P.quadraticCurveTo(fx+Math.cos(ang)*len*.5+R(-.4,.4),fy+Math.sin(ang)*len*.5,fx+Math.cos(ang)*len,fy+Math.sin(ang)*len)}
  x.lineCap='round';for(const[key,P]of Bk){const[k,al,w]=key.split('|').map(Number);x.strokeStyle=rgb(k>1?mix(fh,[232,222,206],Math.min(.35,(k-1)*.5)):mul(fh,Math.max(.25,k)),al);x.lineWidth=w;x.stroke(P)}}
 /* age lines */
 if(f.wrinkle>.1)soft(x,.7,()=>{x.strokeStyle=rgb(mul(sk,.42),.2+f.wrinkle*.3);x.lineWidth=.9;for(let i=0;i<3;i++){x.beginPath();x.moveTo(c-17,f.top+21+i*5);x.quadraticCurveTo(c,f.top+18+i*5,c+17,f.top+21+i*5);x.stroke()}
  for(const q of[-1,1])for(let i=0;i<3;i++){x.beginPath();x.moveTo(c+q*(es+ew+1),ey-3+i*3);x.lineTo(c+q*(es+ew+6),ey-5+i*4);x.stroke()}});
 if(f.eyeBlack)for(const q of[-1,1]){const ex=c+q*es;soft(x,.6,()=>{x.fillStyle='rgba(14,14,16,.86)';x.beginPath();x.moveTo(ex-ew*.8,ey+eh*2.6);x.lineTo(ex+ew*.8,ey+eh*2.45);x.lineTo(ex+ew*.7,ey+eh*3.9);x.lineTo(ex-ew*.7,ey+eh*4.05);x.closePath();x.fill()})}
 /* eyes: almond, set in the socket, mostly lid */
 for(const q of[-1,1]){const ex=c+q*es,w=ew,h=eh,t=f.tilt*q;x.save();x.translate(ex,ey);x.rotate(-t);
  const eye=()=>{x.beginPath();x.moveTo(-w,.3);x.bezierCurveTo(-w*.45,-h*1.45,w*.45,-h*1.55,w,-h*.2);x.bezierCurveTo(w*.5,h*1.0,-w*.45,h*1.05,-w,.3);x.closePath()};
  soft(x,.35,()=>{eye();x.fillStyle=rgb(mix(mul(sk,.72),[214,204,196],.48));x.fill()});x.save();eye();x.clip();
  x.fillStyle=lin(x,-w,0,w,0,[[0,'rgba(110,70,60,.45)'],[.35,'rgba(0,0,0,0)'],[.7,'rgba(0,0,0,0)'],[1,'rgba(90,60,50,.5)']]);x.fillRect(-w,-h*2,w*2,h*4);
  const ir=h*1.32,ix=q*-.5+R(-.3,.3),iy=-h*.22;ell(x,ix,iy,ir,ir);x.fillStyle=rad(x,ix,iy,ir*.15,ir,[[0,rgb(mix(f.iris,[255,255,255],.18))],[.62,rgb(f.iris)],[.92,rgb(mul(f.iris,.5))],[1,rgb(mul(f.iris,.3))]]);x.fill();
  ell(x,ix,iy,ir*.4,ir*.4);x.fillStyle='#070605';x.fill();
  x.fillStyle=lin(x,0,-h*1.6,0,h*.5,[[0,'rgba(0,0,0,.8)'],[.55,'rgba(0,0,0,.28)'],[1,'rgba(0,0,0,0)']]);x.fillRect(-w,-h*2,w*2,h*2.6);
  /* the upper lid: skin that covers the top of the iris */
  x.beginPath();x.moveTo(-w-1,.3);x.bezierCurveTo(-w*.45,-h*1.5,w*.45,-h*1.6,w+1,-h*.2);x.bezierCurveTo(w*.45,-h*1.05,-w*.45,-h*.95,-w-1,.3);x.closePath();x.fillStyle=lin(x,0,-h*1.6,0,-h*.4,[[0,rgb(mul(sk,.62))],[1,rgb(mul(sk,.48))]]);x.fill();
  ell(x,ix-ir*.38,iy-ir*.3,ir*.17,ir*.15);x.fillStyle='rgba(255,255,255,.85)';x.fill();x.restore();
  soft(x,.45,()=>{x.beginPath();x.moveTo(-w-.6,.3);x.bezierCurveTo(-w*.45,-h*1.5,w*.45,-h*1.62,w+.6,-h*.2);x.lineWidth=1.35;x.strokeStyle='rgba(22,14,12,.78)';x.stroke();
   x.beginPath();x.moveTo(-w*.85,-h*1.25);x.bezierCurveTo(-w*.3,-h*2.5,w*.4,-h*2.55,w*.95,-h*1.15);x.lineWidth=1;x.strokeStyle=rgb(mul(sk,.45),.5);x.stroke();
   x.beginPath();x.moveTo(-w*.85,h*.45);x.bezierCurveTo(-w*.4,h*1.2,w*.45,h*1.15,w*.95,h*.05);x.lineWidth=.8;x.strokeStyle=rgb(mix(sk,[255,220,210],.3),.45);x.stroke();
   ell(x,q<0?w*.92:-w*.92,.4,1.2,.9);x.fillStyle='rgba(210,120,120,.55)';x.fill()});
  x.restore()}
 /* brows */
 for(const q of[-1,1]){const bx=c+q*es,by=ey-eh*2.4-6+f.by,bw=ew*1.4,bc=mix(mix(hair,[0,0,0],.15),mul(sk,.55),.28);
  soft(x,1.3,()=>{x.beginPath();for(let k=0;k<=12;k++){const t=k/12,px=bx+q*(-bw*.85+t*bw*1.9),py=by-Math.sin(t*Math.PI*.9)*f.barc*.7+t*1.5;k?x.lineTo(px,py-f.bth*(1-t*.55)*.6):x.moveTo(px,py)}for(let k=12;k>=0;k--){const t=k/12,px=bx+q*(-bw*.85+t*bw*1.9),py=by-Math.sin(t*Math.PI*.9)*f.barc*.7+t*1.5;x.lineTo(px,py+f.bth*(1-t*.6)*.5)}x.closePath();x.fillStyle=rgb(bc,.3);x.fill()});
  x.lineCap='round';for(let i=0;i<170;i++){const t=r(),px=bx+q*(-bw*.85+t*bw*1.9),py=by-Math.sin(t*Math.PI*.9)*f.barc*.7+t*1.5,th=f.bth*(1-t*.55);x.strokeStyle=rgb(bc,R(.22,.6));x.lineWidth=R(.35,.72);x.beginPath();x.moveTo(px,py+R(-th,th)*.45);x.lineTo(px+q*R(1.8,3.6),py-R(.3,th*.8));x.stroke()}}
 /* mouth line and nostril depth */
 soft(x,.9,()=>{x.beginPath();x.moveTo(c-mw-.5,my-sm*.45);x.quadraticCurveTo(c,my+1.1,c+mw+.5,my-sm*.45);x.lineWidth=.95;x.strokeStyle=rgb(mul(lip,.32),.55);x.stroke();for(const q of[-1,1]){ell(x,c+q*(mw+.6),my-sm*.45+.3,1.6,1.2);x.fillStyle=rgb(mul(sk,.3),.28);x.fill()}ell(x,c-2,my+f.ll*.55,mw*.38,f.ll*.28);x.fillStyle='rgba(255,240,235,.13)';x.fill();
  x.beginPath();x.moveTo(c-mw*.9,my-sm*.4);x.bezierCurveTo(c-mw*.5,my-f.ul*1.1,c+mw*.5,my-f.ul*1.1,c+mw*.9,my-sm*.4);x.quadraticCurveTo(c,my+.4,c-mw*.9,my-sm*.4);x.fillStyle=rgb(mul(lip,.55),.35);x.fill();
  ell(x,c,my+f.ll*1.35+1.5,mw*.55,1.6);x.fillStyle=rgb(mul(sk,.35),.3);x.fill();for(const q of[-1,1]){x.beginPath();x.moveTo(c+q*1.6,ny+3.5);x.lineTo(c+q*2.2,my-f.ul*1.1);x.lineWidth=.6;x.strokeStyle=rgb(mul(sk,.6),.12);x.stroke()}
  for(const q of[-1,1]){ell(x,c+q*nw*.23,ny+1.4,nw*.1,1,q*.35);x.fillStyle=rgb(mul(sk,.34),.22);x.fill()}});
 if(f.fem){x.save();x.strokeStyle='rgba(14,9,7,.7)';x.lineWidth=.95;x.lineCap='round';for(const q of[-1,1]){x.save();x.translate(c+q*f.es,f.ey);x.rotate(-f.tilt*q);for(let i=0;i<5;i++){const t=.25+i*.17,px=q*f.ew*t,py=-f.eh*1.45*(1-t*t)+.3-.6;x.beginPath();x.moveTo(px,py);x.lineTo(px+q*(1.6+t*1.6),py-2.4-t*.8);x.stroke()}x.restore()}x.restore()}
 /* hair on top, painted on its own layer so it can be lit and cast a shadow */
 const hc2=canv(),X0=x;x=hc2.getContext('2d');faceT(x);
 const bald=hairFront(x,f,hair,sk);
 /* light the hair: sheen from the key light, darker away from it */
 x.save();x.globalCompositeOperation='source-atop';x.fillStyle=rad(x,c-14,f.top-2,2,34,[[0,'rgba(255,250,240,.08)'],[1,'rgba(255,250,240,0)']]);x.fillRect(0,0,200,200);x.fillStyle=lin(x,c-f.hw,0,c+f.hw+6,0,[[0,'rgba(0,0,0,0)'],[.55,'rgba(0,0,0,.03)'],[1,'rgba(0,0,0,.22)']]);x.fillRect(0,0,200,200);x.restore();
 x=X0;x.save();x.setTransform(1,0,0,1,0,0);if(!bald){x.save();faceT(x);headPath(x,f);x.clip();x.setTransform(1,0,0,1,0,0);x.filter='blur(3px)';x.globalAlpha=.55;x.globalCompositeOperation='multiply';x.drawImage(hc2,2,4);x.restore();
  x.filter='blur(.7px)';x.drawImage(hc2,0,0);x.filter='none';x.globalAlpha=.85}x.drawImage(hc2,0,0);x.restore();
 /* glasses */
 faceT(x);if(f.glasses){x.strokeStyle='rgba(25,22,20,.9)';x.lineWidth=1.8;for(const q of[-1,1]){x.beginPath();x.roundRect(c+q*es-ew*1.4,ey-eh*2.1,ew*2.8,eh*4.1,4);x.stroke();x.fillStyle='rgba(255,255,255,.05)';x.fill()}x.beginPath();x.moveTo(c-es+ew*1.4,ey-2);x.quadraticCurveTo(c,ey-5,c+es-ew*1.4,ey-2);x.stroke()}
 /* film grade: soften edges, vignette, grain */
 x.setTransform(1,0,0,1,0,0);{const id=x.getImageData(0,0,SZ,SZ),d=id.data,t=canv(),tc=t.getContext('2d');tc.filter='blur(1.2px)';tc.drawImage(cv,0,0);const b=tc.getImageData(0,0,SZ,SZ).data;for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++){const v=d[i+k]+(d[i+k]-b[i+k])*.22;d[i+k]=v<0?0:v>255?255:v}x.putImageData(id,0,0)}
 x.save();x.globalCompositeOperation='soft-light';x.fillStyle='rgba(255,170,110,.14)';x.fillRect(0,0,SZ,SZ);x.restore();
 x.setTransform(K,0,0,K,0,0);x.fillStyle=rad(x,c,100,60,150,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.42)']]);x.fillRect(0,0,200,200);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='soft-light';x.globalAlpha=.16;x.drawImage(noise(),0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';
 return cv}
const paint=(seed,o)=>paintC(seed,o).toDataURL('image/jpeg',.9);window._paintC=(s,o)=>paintC(s,o);

const keyOf=(seed,o)=>seed+'|'+(o.p||'')+(o.coach?'c':'')+Math.round(o.age||0)+(o.look?JSON.stringify(o.look):''),ids=new Map(),queue=new Map();let busyQ=0;
window.faceURL=(seed,o={})=>{const k=keyOf(seed,o);let u=cache.get(k);if(!u){u=paint(seed,o);cache.set(k,u)}return u};
/* a face that is not painted yet gets a blank tile now; a few are painted at a time and swapped in */
function later(seed,o){const k=keyOf(seed,o);if(cache.get(k))return{u:cache.get(k)};if(!ids.has(k))ids.set(k,ids.size+1);const id=ids.get(k);queue.set(k,[seed,o,id]);if(!busyQ){busyQ=1;setTimeout(run,0)}return{u:'',id}}
function run(){const t0=performance.now();for(const[k,[seed,o,id]]of queue){queue.delete(k);const cv=paintC(seed,o);cv.toBlob(b=>{const u=URL.createObjectURL(b);cache.set(k,u);document.querySelectorAll('image[data-fk="'+id+'"]').forEach(e=>{e.setAttribute('href',u);e.removeAttribute('data-fk')})},'image/jpeg',.9);cache.set(k,cache.get(k)||null);if(performance.now()-t0>14)break}if(queue.size)setTimeout(run,8);else busyQ=0}
let fid=0;
/* ---- life: where this face's eyes and mouth are, in tile units, so lids can blink and the mouth can talk ---- */
const LIVE=new Map();
function live(seed,o){const k=keyOf(seed,o);let v=LIVE.get(k);if(v)return v;if(LIVE.size>3000)LIVE.clear();
 const f=traits(seed,o),q=rng(hashS(seed+'|live')),U=fx=>-2+K*(Z*fx+100*(1-Z))*52/SZ,D=l=>l*K*Z*52/SZ,sk=f.sk,c=100;
 const lids=[-1,1].map(sd=>{const cx=U(c+sd*f.es),cy=U(f.ey-f.eh*.25),rx=D(f.ew*1.12),ry=D(f.eh*1.45),col=rgb(mul(sk,sd<0?.8:.62));
  return '<g class="fcL'+(sd<0?' fcL0':'')+'" style="transform-origin:'+cx.toFixed(2)+'px '+(cy-ry).toFixed(2)+'px"><ellipse cx="'+cx.toFixed(2)+'" cy="'+cy.toFixed(2)+'" rx="'+rx.toFixed(2)+'" ry="'+ry.toFixed(2)+'" fill="'+col+'"/><path d="M'+(cx-rx).toFixed(2)+' '+cy.toFixed(2)+'Q'+cx.toFixed(2)+' '+(cy+ry*1.1).toFixed(2)+' '+(cx+rx).toFixed(2)+' '+cy.toFixed(2)+'" fill="none" stroke="rgba(20,12,10,.7)" stroke-width="'+(f.fem?.42:.3)+'" stroke-linecap="round"/></g>'}).join('');
 const my=f.nl+10+f.ml,mx=U(c),mY=U(my-f.smile*.2-.2),mr=D(f.mw*.62),mh=D(f.ul+f.ll)*.62;
 const mouth='<g class="fcM" style="transform-origin:'+mx.toFixed(2)+'px '+mY.toFixed(2)+'px"><ellipse cx="'+mx.toFixed(2)+'" cy="'+(mY+mh*.5).toFixed(2)+'" rx="'+mr.toFixed(2)+'" ry="'+mh.toFixed(2)+'" fill="rgba(42,14,16,.9)"/><ellipse cx="'+mx.toFixed(2)+'" cy="'+(mY+mh*.08).toFixed(2)+'" rx="'+(mr*.72).toFixed(2)+'" ry="'+(mh*.26).toFixed(2)+'" fill="rgba(236,228,218,.85)"/></g>';
 const st='--bd:'+(3.8+q()*1.8).toFixed(2)+'s;--bdl:-'+(q()*5).toFixed(2)+'s;--bk:'+(3.4+q()*4).toFixed(2)+'s;--bkd:-'+(q()*7).toFixed(2)+'s;--tl:'+((q()<.5?-1:1)*(.4+q()*.7)).toFixed(2)+'deg';
 v={svg:lids+mouth,st};LIVE.set(k,v);return v}
if(!document.getElementById('fcCSS')){const css=document.createElement('style');css.id='fcCSS';css.textContent=`
.jr.fc .fcA{transform-box:view-box;transform-origin:24px 46px;animation:fcBr var(--bd,4.6s) ease-in-out var(--bdl,0s) infinite}
@keyframes fcBr{0%,100%{transform:translateY(0) rotate(0) scale(1)}35%{transform:translateY(-.35px) rotate(var(--tl,.6deg)) scale(1.012)}70%{transform:translateY(.1px) rotate(calc(var(--tl,.6deg) * -.4)) scale(1.004)}}
.jr.fc .fcL{transform-box:view-box;transform:scaleY(0);animation:fcBl var(--bk,5s) linear var(--bkd,0s) infinite}
@keyframes fcBl{0%,94%,100%{transform:scaleY(0)}96.2%{transform:scaleY(1)}98.4%{transform:scaleY(0)}}
.jr.fc .fcM{transform-box:view-box;transform:scaleY(0)}
.jr.fc{transition:transform .35s cubic-bezier(.2,1.5,.4,1),filter .3s}
.jr.fc:hover{transform:translateY(-1px) scale(1.04);filter:drop-shadow(0 3px 8px rgba(0,0,0,.45))}
.jr.fc.fcHit{animation:fcPop .42s cubic-bezier(.2,1.6,.4,1)}
@keyframes fcPop{0%{transform:scale(1)}35%{transform:scale(1.16) rotate(-3deg)}70%{transform:scale(.97) rotate(1deg)}100%{transform:scale(1)}}
.jr.fc.fcHit .fcL{animation:fcBl1 .3s ease-in-out}
@keyframes fcBl1{0%,100%{transform:scaleY(0)}50%{transform:scaleY(1)}}
.dlg .jr.fc.fcBig{animation:fcIn .7s cubic-bezier(.2,1.4,.4,1) both;transition:transform .18s ease-out;cursor:pointer;will-change:transform}
@keyframes fcIn{0%{opacity:0;transform:scale(.55) rotate(-8deg)}60%{opacity:1}100%{opacity:1;transform:scale(1) rotate(0)}}
.dlg .jr.fc.fcBig .fcA{animation-duration:3.6s}
.jr.fc.fcNod .fcA{animation:fcNd .9s ease-in-out}
@keyframes fcNd{0%,100%{transform:rotate(0) translateY(0)}20%{transform:rotate(.6deg) translateY(1.2px) scaleY(.985)}45%{transform:translateY(-.4px)}65%{transform:rotate(-.4deg) translateY(.9px) scaleY(.99)}}
.jr.fc.fcShake .fcA{animation:fcSh .8s ease-in-out}
@keyframes fcSh{0%,100%{transform:rotate(0)}20%{transform:rotate(-2.4deg) translateX(-.6px)}45%{transform:rotate(2deg) translateX(.5px)}70%{transform:rotate(-1.2deg)}}
.jr.fc.fcLaugh .fcA{animation:fcLa .9s ease-in-out}
@keyframes fcLa{0%,100%{transform:translateY(0)}15%,45%,75%{transform:translateY(-1.1px) rotate(-.8deg) scale(1.02)}30%,60%,90%{transform:translateY(.3px) rotate(.4deg)}}
.jr.fc.fcTalk .fcM{animation:fcTk .26s ease-in-out 5 alternate}
@keyframes fcTk{0%{transform:scaleY(0)}100%{transform:scaleY(1)}}
.jr.fc.fcGrin .fcM{animation:fcGr 1.1s ease-in-out}
@keyframes fcGr{0%,100%{transform:scaleY(0)}20%,80%{transform:scaleY(.75) scaleX(1.15)}}
.jr.fc.fcWink .fcL0{animation:fcBl1 .55s ease-in-out}
@media (prefers-reduced-motion:reduce){.jr.fc .fcA,.jr.fc .fcL,.jr.fc.fcHit,.dlg .jr.fc.fcBig{animation:none!important}.jr.fc{transition:none}}`;document.head.append(css)}
/* reactions: a nod and a few words, a laugh, a head shake, a wink, a grin */
const REACT=[['fcNod','fcTalk'],['fcLaugh','fcGrin'],['fcShake','fcTalk'],['fcWink','fcGrin'],['fcNod','fcGrin']];
const react=(el,i)=>{if(!el||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const r_=REACT[i!=null?i:Math.floor(Math.random()*REACT.length)],all=REACT.flat();el.classList.remove(...all);void el.getBoundingClientRect();el.classList.add(...r_);clearTimeout(el._rt);el._rt=setTimeout(()=>el.classList.remove(...r_),1400)};
window.FACE_REACT=react;
/* the big portrait in a profile: pops in, says hello, turns toward the mouse, reacts when clicked */
const bigOf=m=>m&&m.querySelector('.dlg .bioh svg.jr.fc, .dlg .row svg.jr.fc');
new MutationObserver(()=>{const b=bigOf(document.getElementById('modal'));if(b&&!b.classList.contains('fcBig')){b.classList.add('fcBig');setTimeout(()=>react(b,0),720)}}).observe(document.getElementById('modal')||document.body,{childList:true,subtree:true});
document.addEventListener('pointermove',e=>{const b=e.target.closest&&e.target.closest('svg.fcBig');document.querySelectorAll('svg.fcBig').forEach(el=>{if(el!==b){el.style.transform='';return}const r_=el.getBoundingClientRect(),dx=(e.clientX-r_.left)/r_.width-.5,dy=(e.clientY-r_.top)/r_.height-.5;el.style.transform='perspective(500px) rotateY('+(dx*16).toFixed(1)+'deg) rotateX('+(-dy*12).toFixed(1)+'deg) scale(1.03)'})},{passive:true});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('svg.fcBig');if(!b)return;react(b);if(typeof Snd!=='undefined')try{Snd.play('tap')}catch(x){}});

/* who each face belongs to, so a click can open their profile */
const REG=new Map();let rid=0;const reg=(t,n,who)=>{if(REG.size>4000)REG.clear();REG.set(++rid,{t,n,who:who||{n:t.name}});return rid};
window.FACE={REG,SKIN,HAIR,IRIS,rnd:sd=>rng(hashS(sd)),url:(seed,o)=>faceURL(seed,o),meSeed:()=>S.name+'|me'+(S.look&&S.look.v||''),tr:(seed,o)=>{const t=traits(seed,o);return{tone:t.tone,hs:t.hs,hc:Object.keys(HAIR).find(k=>HAIR[k]===t.hc),iris:Object.keys(IRIS).find(k=>IRIS[k]===t.iris)}}};
/* who: a player {n,i,a,y}, a coach {n,age,k}, or {me:1}. tag: the badge text, normally the jersey number */
window.faceSVG=(t,n,w=46,who)=>{const me=who&&who.me,nm=me?S.name:who&&who.n||(t.name+'#'+n),seed=nm+'|'+(me?'me'+(S.look&&S.look.v||''):who&&who.i||''),cm=me&&S.mode==='coach',coach=!!(who&&who.k)||cm,st=t.stage,
  age=cm?(S.age||40)+(S.hc&&S.hc.yrs||0):coach?who.age:who&&who.a?who.a:me&&S.age?S.age:st==='hs'?16:st==='col'?20:26,tag=cm?(S.asst&&S.asst.lv<2?(S.asst.lv===1?(POS[S.asst.pos]&&POS[S.asst.pos].side==='D'?'DC':'OC'):String(S.asst.pos||'')):'HC'):coach?who.k.toUpperCase():(n||n===0)?String(n):'',id='fc'+(++fid),
  fg=typeof con==='function'&&con(t.p,'#ffffff')>2.6?'#fff':'#111318',oo={p:t.p,s:t.s,age,coach,look:me&&S.look||(who&&(who.g==='f'||S&&S.nem&&S.nem.fem&&who.n===S.nem.n)?{g:'f'}:null)},L=later(seed,oo),pf=reg(t,n,who),lv=live(seed,oo);
 const vw=tag?60:48;return`<svg class="jr fc" data-pf="${pf}" width="${w}" height="${Math.round(w*48/vw)}" viewBox="0 0 ${vw} 48" aria-hidden="true"><defs><clipPath id="${id}"><rect width="48" height="48" rx="7"/></clipPath></defs><rect width="48" height="48" rx="7" fill="${t.p}" opacity=".55"/><g clip-path="url(#${id})"><g class="fcA" style="${lv.st}"><image href="${L.u}" ${L.id?`data-fk="${L.id}"`:''} x="-2" y="-2" width="52" height="52" preserveAspectRatio="xMidYMid slice"/>${lv.svg}</g></g><rect width="47" height="47" x=".5" y=".5" rx="6.5" fill="none" stroke="rgba(255,255,255,.18)"/>${tag?`<rect x="43" y="22" width="16.5" height="24" rx="3.5" fill="${t.p}" stroke="${t.s}" stroke-width="1.4"/><text x="51.25" y="${tag.length>2?37.5:38.5}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="${tag.length>2?8:tag.length>1?11:13}" fill="${fg}">${tag}</text>`:''}</svg>`};
})();

const SKIN_=[[250,221,196],[240,197,165],[226,176,138],[205,147,106],[178,120,82],[146,92,60],[113,69,44],[86,52,34]],HAIR_={black:[22,18,16],dkbrown:[48,32,22],brown:[86,58,36],ltbrown:[130,94,60],blond:[196,158,98],red:[140,62,30],gray:[150,148,144],white:[214,210,204]};
