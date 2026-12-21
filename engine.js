/* The backdrop: a close-up of a game jersey in the current team's colours, with a stitched name and number.
   art/cloth.jpg = light on the knit mesh, art/twill.jpg = light on the number material, art/fold.png = how the folds bend it. */
const Engine=(()=>{
const E={ok:false};let dw=0,dh=0;const vw=()=>Math.round(cv.clientWidth||innerWidth),vh=()=>Math.round(cv.clientHeight||innerHeight);let cv,L=null,last='',timer=0,cur=null;
const lin=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2),lum=h=>{const c=lin(h);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
async function px(n){const b=await(await fetch('art/'+n)).blob();const i=await createImageBitmap(b),c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);return{w:i.width,h:i.height,d:g.getImageData(0,0,i.width,i.height).data}}
E.init=async prog=>{cv=document.getElementById('jersey');let n=0;const t=p=>p.then(v=>{prog&&prog(++n/3);return v});const[a,b,f]=await Promise.all([t(px('cloth.jpg')),t(px('twill.jpg')),t(px('fold.png'))]);L={a,b,f};E.ok=true;/* the panel can open, close or change shape without a resize event reaching us, so watch the canvas itself */
 const chk=()=>{if(cur&&document.visibilityState!=='hidden'&&(vw()!==dw||vh()!==dh))E.set(cur)};addEventListener('resize',chk);for(const e of['visibilitychange','focus','pageshow','pointerdown'])addEventListener(e,chk);if(window.ResizeObserver)new ResizeObserver(chk).observe(cv);setInterval(chk,700);return true};
/* o: {p, s, name, num, at:'right'|'left'|'none'} */
E.set=o=>{cur=o;if(!E.ok)return;clearTimeout(timer);timer=setTimeout(draw,last?90:0)};
const T=new Float32Array(256).map((_,i)=>(i/255)**2*1.5),gam=new Uint8ClampedArray(4096).map((_,i)=>Math.pow(i/4095,1/2.2)*255),col=p=>lin(lum(p)<.006?'#1b1c20':p);
const LN=new Float32Array(256).map((_,i)=>(i/255)**2.2);
/* twill colours that read on a given cloth: [face, border] */
E.pal=(p,s)=>{const lp=lum(p),ls=lum(s),d=Math.abs(ls-lp),f=d<.05||ls<.02&&lp<.2?'#f1f1ee':s,lf=lum(f);return[f,lp<.03?(lf>.7?'#8f959e':'#f1f1ee'):lf>.6?'#15171b':lp>.3?'#f6f6f3':d>.4?'#15171b':'#f1f1ee']};
/* light the cloth. o.p = colour, o.p2 = second jersey lying underneath, M = {o: sewn-on colours, s: their shadow}, off = where on the cloth to start */
/* bilinear sample of one channel; kept outside paint() so the per-pixel loop makes no closures */
const bil=(d,i,s,tx,ty)=>(d[i]*(1-tx)+d[i+4]*tx)*(1-ty)+(d[i+s]*(1-tx)+d[i+s+4]*tx)*ty;
const lnmix=(D,m,s,c,a0,a1,a2,a3)=>LN[D[m+c]]*a0+LN[D[m+4+c]]*a1+LN[D[m+s+c]]*a2+LN[D[m+s+4+c]]*a3;
function paint(cv,W,H,o,M,scale,offy=0){cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H),out=im.data,P=col(o.p),Q2=o.p2?col(o.p2):null,hem=lin(o.s||'#ffffff'); const a=L.a,b=L.b,f=L.f,k2=scale||Math.max(W/a.w,H/a.h),ox=(a.w-W/k2)/2,oy=offy,bend=6*(W/1800+.3),nar=W<H*.95,sh=nar?H*.05:W*.045;
 const ad=a.d,bd=b.d,fd=f.d,aw4=a.w*4,fw4=f.w*4,W4=W*4,P0=P[0],P1=P[1],P2=P[2],e1=(nar?H:W)*.0075,e2=(nar?H:W)*.0095,needF=!!(Q2||M),Mo=M&&M.o,Ms=M&&M.s,yt=o.title?.262:.405;
 /* everything that depends only on the column, worked out once */
 const CI=new Int32Array(W),CT=new Float32Array(W),FI=new Int32Array(W),FU=new Float32Array(W);
 for(let x=0;x<W;x++){const sx=Math.max(0,Math.min(a.w-2.01,x/k2+ox)),ix=sx|0,fx=Math.min(f.w-1.01,sx/a.w*f.w);CI[x]=ix*4;CT[x]=sx-ix;FI[x]=(fx|0)*4;FU[x]=fx%1}
 for(let y=0;y<H;y++){const sy=Math.min(a.h-2.01,y/k2+oy),iy=sy|0,ty=sy-iy,rowA=iy*aw4,fy=Math.min(f.h-1.01,sy/a.h*f.h),rowF=(fy|0)*fw4,v=fy%1;let j=y*W4;
  for(let x=0;x<W;x++,j+=4){const tx=CT[x],i=rowA+CI[x];let l=T[bil(ad,i,aw4,tx,ty)|0],r=P0,G=P1,B=P2,under=false,eU=0,F0=0,F1=0;
  if(needF){const q=rowF+FI[x],u=FU[x];F0=bil(fd,q,fw4,u,v);F1=bil(fd,q+1,fw4,u,v)}
  if(Q2){const wob=((nar?F1:F0)-128)/150*bend*1.6,e=nar?H*yt+(x/W-.5)*H*.06+wob-y:x-(W*.585-(y/H-.3)*W*.17+wob);if(e<0){under=true;eU=e;r=Q2[0];G=Q2[1];B=Q2[2];l*=1-.72*Math.exp(e/sh)}else if(e<e1){l=T[bil(bd,i,aw4,tx,ty)|0]*1.05;r=hem[0];G=hem[1];B=hem[2]}else if(e<e2)l*=.6}
  if(M){const X_=Math.max(0,Math.min(W-1.01,x+(F0-128)/150*bend)),Y_=Math.max(0,Math.min(H-1.01,y+(F1-128)/150*bend)),m=((Y_|0)*W+(X_|0))*4,sd=Ms[m];if(sd)l*=1-sd/255*.6;
   const a3_=Mo[m+3],a7=Mo[m+7],aW3=Mo[m+W4+3],aW7=Mo[m+W4+7];if(a3_|a7|aW3|aW7){const cu=X_%1,cv_=Y_%1,a0=a3_*(1-cu)*(1-cv_),a1=a7*cu*(1-cv_),a2=aW3*(1-cu)*cv_,a3=aW7*cu*cv_,al=(a0+a1+a2+a3)/255;
   if(al>.003){const k_=1/(al*255),t=T[bil(bd,i,aw4,tx,ty)|0]*(under?1-.72*Math.exp(eU/sh):1);l=l*(1-al)+t*al;r=r*(1-al)+lnmix(Mo,m,W4,0,a0,a1,a2,a3)*k_*al;G=G*(1-al)+lnmix(Mo,m,W4,1,a0,a1,a2,a3)*k_*al;B=B*(1-al)+lnmix(Mo,m,W4,2,a0,a1,a2,a3)*k_*al}}}
  const s=l*l*l*.035,lk=l*1.25;out[j]=gam[Math.min(4095,(r*lk+s)*4095|0)];out[j+1]=gam[Math.min(4095,(G*lk+s)*4095|0)];out[j+2]=gam[Math.min(4095,(B*lk+s)*4095|0)];out[j+3]=255}}
 g.putImageData(im,0,0)}
/* a strip of a team's cloth for scoreboards */
E.swatch=(cv,t,seed=0)=>{if(!E.ok||!cv||!cv.clientWidth)return;const D=Math.min(devicePixelRatio||1,1.5);paint(cv,Math.round(cv.clientWidth*D),Math.round(cv.clientHeight*D),{p:t.p,s:t.s},null,.62*D,120+seed*330)};
const cl_=new Map();E.cloth=(t,w,h,seed=0)=>{if(!E.ok)return null;const k=t.p+w+'x'+h+seed;let c=cl_.get(k);if(!c){c=document.createElement('canvas');paint(c,Math.round(w*.8),Math.round(h*.8),{p:t.p,s:t.s},null,.72,60+seed*260);if(cl_.size>7)cl_.delete(cl_.keys().next().value);cl_.set(k,c)}return c};
const cvs=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d',{willReadFrequently:true})};
/* two lines when the name is long and has a space to break on */
const split=t=>{if(t.length<11||!t.includes(' '))return[t];const w=t.split(' ');let b=1,m=99;for(let i=1;i<w.length;i++){const d=Math.abs(w.slice(0,i).join(' ').length-w.slice(i).join(' ').length);if(d<m){m=d;b=i}}return[w.slice(0,b).join(' '),w.slice(b).join(' ')]};
/* where the opponent's wordmark sits, so the page can leave room for it */
E.mark=()=>{const W=vw(),H=vh(),nar=W<H*.95;return nar?{y:.512*H,w:.84*W,h:.125*H,x:.5*W}:{y:Math.min(.375*H,.375*860),w:.475*W,h:Math.min(.3*H,240),x:Math.max(24,W*.03,(W-1320)/2+W*.03)+.2375*W}};
function draw(){const o=cur,k=[o.p,o.s,o.p2,o.s2,o.w2,o.own,o.title,o.name,o.num,o.at,o.tag&&o.tag.join(),vw(),vh()].join('|');if(k===last)return;last=k;dw=vw();dh=vh();const D=Math.min(devicePixelRatio||1,1.6),sc=Math.min(1,1800/(dw*D)),W=Math.round(dw*D*sc),H=Math.round(dh*D*sc),q=W/dw;if(!W||!H)return;
 let M=null;if(o.at!=='none'&&(o.num!==''||o.w2)){const big=o.title;const g=cvs(W,H),sh=cvs(W,H),nar=W<H*.95,left=o.at==='left';sh.fillStyle='#000';sh.fillRect(0,0,W,H);const[f,e]=E.pal(o.p,o.s||'#ffffff'),put=(t,h,x,y,mx,k={})=>{t=Block.clean(t);const c=k.f||f,d=k.e||e;if(!Block.ok(t)){g.font=`900 ${h*1.25}px "Big Shoulders Display",Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';const w=g.measureText(t).width,z=Math.min(1,mx/w);g.save();g.translate(x,y);g.scale(z,1);g.lineJoin='round';g.lineWidth=h*.12;g.strokeStyle=d;g.strokeText(t,0,0);g.fillStyle=c;g.fillText(t,0,0);g.restore();return}const w=Block.width(t)*h/10.1*.92,z=Math.min(1,mx/w);Block.sew(g,sh,t,x,y,h*Math.max(z,.55),c,d,{...k,sx:.92*Math.min(1,z/Math.max(z,.55))})};
  const nm=nar?(left?H*.17:H*.185):left?H*.42:Math.min(H*.44,W*.27),X=nar?W*.5:left?W*.235:W*.795,Y=nar?(left?H*.2:H*.262):left?H*.54:H*.425;
  if(o.num!=='')put(String(o.num),nm,X,Y,nar?W*.6:W*(left?.34:.29),{w:2.1,b:1});if(o.name)put(o.name,nm*.17,X,Y-nm*.7,nar?W*.7:W*(left?.36:.27),{w:2.1,b:.8});
  /* the title: half on each jersey */
  if(big){const h=nar?W*.8*10.1/35.7/.92:W*.345*10.1/35.7/.92,[f2,e2]=E.pal(o.p2,o.s2),K={w:2.2,b:1};if(nar){put(o.w2,h,W*.5,H*.155,W*.82,K);put(o.own,h,W*.5,H*.36,W*.82,{...K,f:f2,e:e2})}else{const av=dw<=940?H*.45:H-345*q,z=Math.min(h,av*.6),cy=Math.min(H*.3,av*.53+6*q);put(o.w2,z*1.18,W*.3,cy,W*.46,{...K,f:f2,e:e2});put(o.own,z*1.02,W*.795,cy,W*.35,K)}}
  else if(o.w2){const m=E.mark(),l=split(Block.clean(o.w2)),[f2,e2]=E.pal(o.p2,o.s2||'#ffffff'),n=l.length,h=m.h*q*(n>1?.46:.86);l.forEach((t,i)=>put(t,h,m.x*q,(m.y+(i-(n-1)/2)*m.h*(n>1?.62:0))*q,m.w*q,{f:f2,e:e2,w:2.1,b:1}))}
  if(o.own&&!big){const l=split(Block.clean(o.own)),n=l.length,h=(nar?H*.1:Math.min(H*.17,W*.1))*(n>1?.8:1),y=nar?H*.25:H*.375;l.forEach((t,i)=>put(t,h,X,y+(i-(n-1)/2)*h*1.32,nar?W*.8:W*.29,{w:2.1,b:1}))}
  /* the woven tag at the hem */
  if(o.tag&&!nar){const w=W*.082,h=w*1.16,x=W*.948-w/2,y=Math.min(H*.76,W*.485),z=w/100;for(const c of[g,sh]){c.save();c.translate(x,y);c.rotate(.035)}sh.filter=`blur(${3*z}px)`;sh.fillStyle='#fff';sh.fillRect(-49*z,-55*z,102*z,117*z);g.fillStyle='#ecebe5';g.fillRect(-50*z,-58*z,100*z,116*z);g.fillStyle=lum(o.p)<.5?o.p:'#15171b';g.fillRect(-50*z,-58*z,100*z,23*z);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=`800 ${17*z}px "Big Shoulders Display",Impact,sans-serif`;g.fillText(o.tag[0],0,-46*z,92*z);
   g.fillStyle='#15171b';g.restore();sh.restore();const s_=cvs(4,4);Block.sew(g,s_,String(o.tag[1]),x,y-4*z,47*z,'#15171b','#15171b',{b:0,w:1.7});g.save();g.translate(x,y);g.rotate(.035);g.fillStyle='#15171b';g.textAlign='center';g.textBaseline='middle';g.font=`700 ${15*z}px "Big Shoulders Display",Impact,sans-serif`;g.fillText(o.tag[2],0,38*z,90*z);g.strokeStyle='rgba(20,22,26,.75)';g.lineWidth=1.3*z;g.setLineDash([4*z,2.6*z]);g.strokeRect(-46.5*z,-54.5*z,93*z,109*z);g.restore()}
  M={o:g.getImageData(0,0,W,H).data,s:sh.getImageData(0,0,W,H).data}}
 paint(cv,W,H,o,M);if(o.title)worn(cv.getContext('2d'),W,H)}
/* it's been played in: grass, dirt and scuffs, laid in along the slide */
function worn(g,W,H){let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,nar=W<H*.95;g.save();g.globalCompositeOperation='multiply';for(const[x,y,w,h,a,c,n]of nar?[[.14,.3,.5,.05,-.2,'84,122,30',700],[.85,.42,.5,.05,-.25,'128,98,58',420]]:[[.13,.47,.3,.13,-.2,'84,122,30',1500],[.44,.13,.26,.1,-.12,'128,98,58',700],[.93,.52,.16,.12,-.3,'104,120,50',600],[.42,.52,.2,.09,-.3,'128,98,58',650]])for(let i=0;i<n;i++){const q=(r()+r()+r())/3-.5,s=(r()+r()+r())/3-.5,cx=(x+q*w*1.3)*W,cy=(y+s*h*1.5)*H,l=(.008+r()*.03)*(nar?W*2.4:W)*(1-Math.abs(q)),t=a+(r()-.5)*.35;g.strokeStyle=`rgba(${c},${(.04+r()*.1).toFixed(3)})`;g.lineWidth=(.8+r()*r()*11)*(nar?1:W/1400);g.lineCap='round';g.beginPath();g.moveTo(cx,cy);g.quadraticCurveTo(cx+Math.cos(t)*l*.5+(r()-.5)*4,cy+Math.sin(t)*l*.5+(r()-.5)*4,cx+Math.cos(t)*l,cy+Math.sin(t)*l);g.stroke()}g.restore()}
return E})();
