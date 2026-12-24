/* Stadiums in WebGL: real sunlight and shadow (or floodlit night games), a painted field, a crowd in the seats, suites,
   ribbon boards and video boards, a sky with moving clouds, and the world around the building: parking lots full of cars,
   moving traffic, trees, houses, water, skylines and mountains. Uses the stadium data in venue3d.js.
   three.js (lib/three.min.js, MIT) loads only when a stadium is opened. Without WebGL the older drawing is used. */
let vgFail=0,vgP=null;
const VG={aniso:4,mob:false};
const vgSrc=(()=>{const s=(document.currentScript&&document.currentScript.src)||'',m=/\?v=(\d+)/.exec(s);return'lib/three.min.js'+(m?'?v='+m[1]:'')})();
function vgLoad(){if(window.THREE)return Promise.resolve();if(vgP)return vgP;vgP=new Promise((res,rej)=>{const s=document.createElement('script');s.src=vgSrc;s.onload=()=>window.THREE?res():rej(new Error('no THREE'));s.onerror=rej;document.head.append(s)});return vgP}
{const _vo=vnOpen;vnOpen=function(id){if(window.THREE||vgFail)return _vo(id);toast('Loading the stadium…');vgLoad().then(()=>_vo(id),()=>{vgFail=1;_vo(id)})}}

/* ---------- small helpers ---------- */
const vgCan=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const vgRnd=seed=>{let s=(Math.abs(seed|0)%2147483646)+1;return()=>(s=s*16807%2147483647)/2147483647};
const vgHex=h=>{const a=vnHex(h);return a};
const vgCss=a=>`rgb(${a.map(x=>Math.round(Math.max(0,Math.min(255,x)))).join(',')})`;
const vgShade=(h,k)=>vgCss(vnMix(vgHex(h),k<0?[0,0,0]:[255,255,255],Math.abs(k)));
function vgTex(c,rep,srgb){const T=new THREE.CanvasTexture(c);T.colorSpace=srgb===false?THREE.NoColorSpace:THREE.SRGBColorSpace;T.wrapS=T.wrapT=THREE.RepeatWrapping;if(rep)T.repeat.set(rep[0],rep[1]);T.anisotropy=VG.aniso;return T}
function vgNoise(S,r,lo,hi){const[c,x]=vgCan(S,S),d=x.createImageData(S,S);for(let i=0;i<S*S;i++){const v=lo+(hi-lo)*r();d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0);return c}
/* smooth 2D value noise, for terrain and color variation */
function vgVN(seed){const r=vgRnd(seed),P=[...Array(512)].map(()=>r());const h=(i,j)=>P[((i*57+j*131)%512+512)%512],s=t=>t*t*(3-2*t);
 const n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),fx=s(x-i),fy=s(y-j),a=h(i,j),b=h(i+1,j),c=h(i,j+1),d=h(i+1,j+1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy};
 return(x,y,o=4)=>{let v=0,a=.5,f=1;for(let k=0;k<o;k++){v+=a*n(x*f,y*f);a*=.5;f*=2.03}return v/(1-Math.pow(.5,o))}}
const vgFont=()=>(getComputedStyle(document.body).getPropertyValue('--d')||'').trim()||'Impact, "Arial Black", sans-serif';
function vgFit(x,txt,maxW,px,weight){x.font=`${weight||800} ${px}px ${vgFont()}`;const w=x.measureText(txt).width;if(w>maxW){px*=maxW/w;x.font=`${weight||800} ${px}px ${vgFont()}`}return px}

/* ---------- painted textures ---------- */
function vgFieldTex(v){const t=v.t,hs=t.stage==='hs',f=k=>v.f.includes(k),W=VG.mob?2048:4096,H=Math.round(W*53.333/120),Y=W/120,[c,x]=vgCan(W,H),r=vgRnd(pgH(v.id+'fld'));
 const blue=f('blue'),g1=blue?'#2a5fd0':'#3f8c3b',g2=blue?'#2252bd':'#357d32';
 for(let i=0;i<24;i++){x.fillStyle=i%2?g1:g2;x.fillRect(Math.floor(i*5*Y),0,Math.ceil(5*Y)+1,H)}
 x.globalCompositeOperation='overlay';x.globalAlpha=.35;x.fillStyle=x.createPattern(vgNoise(256,r,60,200),'repeat');x.fillRect(0,0,W,H);x.globalAlpha=1;x.globalCompositeOperation='source-over';
 if(hs&&!blue){const g=x.createRadialGradient(W/2,H/2,0,W/2,H/2,H*.55);g.addColorStop(0,'rgba(150,128,80,.38)');g.addColorStop(1,'rgba(150,128,80,0)');x.fillStyle=g;x.fillRect(W*.25,0,W*.5,H);
  for(const gx of[10.5*Y,109.5*Y]){const g2_=x.createRadialGradient(gx,H/2,0,gx,H/2,7*Y);g2_.addColorStop(0,'rgba(140,118,74,.4)');g2_.addColorStop(1,'rgba(140,118,74,0)');x.fillStyle=g2_;x.fillRect(gx-8*Y,0,16*Y,H)}}
 /* end zones */
 const name=(t.stage==='pro'?(t.nick||t.name):t.name).toUpperCase();
 for(const s of[0,1]){const x0=s?110*Y:0;if(f('check')){for(let i=0;i<2;i++)for(let j=0;j<10;j++){x.fillStyle=(i+j)%2?'#ff8200':'#f5f5f0';x.fillRect(x0+i*5*Y,j*H/10,5*Y+1,H/10+1)}}
  else{x.fillStyle=t.p;x.fillRect(x0,0,10*Y,H);x.globalAlpha=.08;x.fillStyle='#000';for(let i=0;i<10;i+=2)x.fillRect(x0+i*Y,0,Y,H);x.globalAlpha=1}
  x.save();x.translate(x0+5*Y,H/2);x.rotate(s?Math.PI/2:-Math.PI/2);const px=vgFit(x,name,H*.82,6.4*Y,900);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  x.lineWidth=px*.12;x.strokeStyle=f('check')?'#ff8200':t.s;x.strokeText(name,0,0);x.fillStyle='#fff';x.fillText(name,0,0);x.restore()}
 /* lines */
 x.fillStyle='rgba(250,250,246,.95)';const lw=Math.max(3,Y*.13);
 for(let yd=0;yd<=100;yd+=5){const gx=(10+yd)*Y;x.fillRect(gx-(yd%100?lw/2:lw),0,yd%100?lw:lw*2,H)}
 x.fillRect(0,0,W,lw*1.5);x.fillRect(0,H-lw*1.5,W,lw*1.5);x.fillRect(0,0,lw*1.5,H);x.fillRect(W-lw*1.5,0,lw*1.5,H);
 const hd=(hs?17.78:t.stage==='pro'?23.58:20)*Y;
 for(let yd=1;yd<100;yd++){if(yd%5===0)continue;const gx=(10+yd)*Y;for(const hy of[hd,H-hd])x.fillRect(gx-lw/2,hy-.33*Y,lw,.67*Y);x.fillRect(gx-lw/2,Y*.3,lw,.67*Y);x.fillRect(gx-lw/2,H-Y*.97,lw,.67*Y)}
 for(const gx of[12*Y,108*Y])x.fillRect(gx-lw/2,H/2-.5*Y,lw,Y);
 /* numbers and arrows */
 const np=2.7*Y;x.font=`800 ${np}px ${vgFont()}`;x.textAlign='center';x.textBaseline='middle';
 for(let yd=10;yd<=90;yd+=10){const lab=String(yd<=50?yd:100-yd),gx=(10+yd)*Y;
  for(const top of[0,1]){x.save();x.translate(gx,top?8*Y:H-8*Y);if(top)x.rotate(Math.PI);x.fillStyle='rgba(250,250,246,.95)';x.fillText(lab[0],-.95*Y,0);x.fillText(lab[1],.95*Y,0);
   if(yd!==50){const dir=yd<50?-1:1,ax=(top?-dir:dir)*2.35*Y;x.beginPath();x.moveTo(ax+(top?-dir:dir)*.7*Y,-.6*Y);x.lineTo(ax+(top?-dir:dir)*.7*Y+(top?-dir:dir)*0,0);x.moveTo(ax,-.45*Y);x.lineTo(ax+(top?-dir:dir)*.8*Y,0);x.lineTo(ax,.45*Y);x.closePath();x.fill()}x.restore()}}
 /* midfield logo */
 const ab=(t.ab||t.abbr||t.name.split(/\s+/).map(w=>w[0]).join('')).slice(0,4).toUpperCase();
 x.beginPath();x.arc(W/2,H/2,5.2*Y,0,Math.PI*2);x.fillStyle=t.p;x.fill();x.lineWidth=.45*Y;x.strokeStyle=t.s;x.stroke();x.lineWidth=.18*Y;x.strokeStyle='#fff';x.beginPath();x.arc(W/2,H/2,4.5*Y,0,Math.PI*2);x.stroke();
 const lp=vgFit(x,ab,7*Y,4.6*Y,900);x.save();x.translate(W/2,H/2);x.rotate(Math.PI);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(ab,0,lp*.04);x.restore();
 const T=vgTex(c);T.wrapS=T.wrapT=THREE.ClampToEdgeWrapping;{const[rc,rx]=vgCan(480,214);for(let i=0;i<24;i++){rx.fillStyle=i%2?'#a2a2a2':'#e4e4e4';rx.fillRect(i*20,0,21,214)}const RT=vgTex(rc,null,false);RT.wrapS=RT.wrapT=THREE.ClampToEdgeWrapping;T.userData.rough=RT}return T}
function vgCrowdTex(pc,sc,dens,seed,metal){const S=VG.mob?512:1024,[c,x]=vgCan(S,S),r=vgRnd(seed),rows=32,rh=S/rows,n=40,sw=S/n;
 const skin=['#f3d0b0','#e8b996','#d29c6f','#b07a4f','#8a5a3a','#5e3c26'],shirt=()=>{const q=r();return q<.5?pc:q<.64?sc:q<.77?'#f2f2f0':q<.85?vgShade(pc,-.35):q<.93?(r()<.5?'#1b1c20':'#6b6e75'):['#c43','#37a','#da3','#3a5','#839'][Math.floor(r()*5)]};
 x.fillStyle=metal?'#aeb4bc':'#5d6067';x.fillRect(0,0,S,S);
 for(let j=0;j<rows;j++){const y0=j*rh;
  x.fillStyle=metal?'#c9ced5':'#55585e';x.fillRect(0,y0,S,rh*.5);x.fillStyle=metal?'#8b9199':vgShade(pc,-.62);x.fillRect(0,y0+rh*.42,S,rh*.3);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,y0+rh*.86,S,rh*.14);
  for(let k=0;k<n;k++){const cx=k*sw+sw/2;if(k<2){x.fillStyle=metal?'#d6dadf':'#8d9097';x.fillRect(k*sw,y0,sw,rh);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(k*sw,y0+rh*.5,sw,rh*.08);if(k===1){x.fillStyle='#cfd3d8';x.fillRect(k*sw+sw-2,y0,2,rh)}continue}
   if(r()>dens)continue;const st=r()<.12?-rh*.12:0,jx=(r()-.5)*sw*.18;
   x.fillStyle='rgba(0,0,0,.28)';x.fillRect(cx-sw*.36+jx,y0+rh*.5,sw*.72,rh*.36);
   x.fillStyle=shirt();x.beginPath();x.roundRect?x.roundRect(cx-sw*.42+jx,y0+rh*.3+st,sw*.84,rh*.58,sw*.2):x.rect(cx-sw*.42+jx,y0+rh*.3+st,sw*.84,rh*.58);x.fill();
   x.fillStyle=skin[Math.floor(r()*skin.length)];x.beginPath();x.arc(cx+jx,y0+rh*.24+st,sw*.24,0,Math.PI*2);x.fill();
   if(r()<.3){x.fillStyle=r()<.5?pc:'#222';x.beginPath();x.arc(cx+jx,y0+rh*.22+st,sw*.21,Math.PI,0);x.fill()}
   if(r()<.05){x.fillStyle='#fff';x.fillRect(cx+jx-sw*.05,y0+rh*.02+st,sw*.1,rh*.25)}}}
 return vgTex(c)}
function vgFacadeTex(v,night){const S=VG.mob?512:1024,[c,x]=vgCan(S,S/2),[e,y]=vgCan(S,S/2),r=vgRnd(pgH(v.id+'fac')),era=v.open<1950?0:v.open<1992?1:2,pc=v.t.p,k=S/1024;
 y.fillStyle='#000';y.fillRect(0,0,S,S/2);const lit=(a,b,w,h,al)=>{if(!night)return;y.fillStyle=`rgba(255,${200+Math.floor(r()*40)},${130+Math.floor(r()*50)},${al||1})`;y.fillRect(a,b,w,h)};
 if(era===0){const base=r()<.5?'#a65d45':'#bfae8c';x.fillStyle=base;x.fillRect(0,0,S,S/2);x.globalAlpha=.12;for(let j=0;j<S/2;j+=8*k){for(let i=(j/(8*k))%2*12*k;i<S;i+=24*k){x.fillStyle=r()<.5?'#000':'#fff';x.fillRect(i,j,23*k,7*k)}}x.globalAlpha=1;
  for(let i=0;i<4;i++){const ax=i*256*k+40*k,aw=176*k;x.fillStyle='rgba(0,0,0,.16)';x.fillRect(i*256*k,0,22*k,S/2);x.fillStyle='#1c1a1a';x.beginPath();x.moveTo(ax,S/2);x.lineTo(ax,230*k);x.arc(ax+aw/2,230*k,aw/2,Math.PI,0);x.lineTo(ax+aw,S/2);x.fill();
   y.fillStyle='#000';if(night){y.fillStyle='rgba(255,196,120,.9)';y.beginPath();y.moveTo(ax,S/2);y.lineTo(ax,230*k);y.arc(ax+aw/2,230*k,aw/2,Math.PI,0);y.lineTo(ax+aw,S/2);y.fill()}
   for(let w=0;w<3;w++){x.fillStyle='#2a2830';x.fillRect(ax+10*k+w*56*k,40*k,40*k,70*k);lit(ax+10*k+w*56*k,40*k,40*k,70*k,r()<.6?.85:0)}}
  x.fillStyle='rgba(255,255,255,.18)';x.fillRect(0,128*k,S,10*k);x.fillRect(0,0,S,14*k)}
 else if(era===1){x.fillStyle='#a9aaa6';x.fillRect(0,0,S,S/2);x.globalCompositeOperation='multiply';x.fillStyle=x.createPattern(vgNoise(128,r,190,255),'repeat');x.fillRect(0,0,S,S/2);x.globalCompositeOperation='source-over';
  for(let i=0;i<8;i++){x.fillStyle='rgba(30,32,36,.55)';x.fillRect(i*128*k,0,14*k,S/2);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(i*128*k+14*k,0,3*k,S/2);x.strokeStyle='rgba(40,42,48,.5)';x.lineWidth=5*k;x.beginPath();x.moveTo(i*128*k+14*k,S/2);x.lineTo(i*128*k+128*k,S/4);x.moveTo(i*128*k+14*k,S/4);x.lineTo(i*128*k+128*k,0);x.stroke()}
  for(const yy of[90,250,410]){x.fillStyle='#2b2d33';x.fillRect(0,yy*k,S,46*k);for(let i=0;i<8;i++)lit(i*128*k+34*k,yy*k+4*k,86*k,38*k,r()<.4?.7:0)}
  x.fillStyle=pc;x.globalAlpha=.85;x.fillRect(0,0,S,18*k);x.globalAlpha=1}
 else{const g=x.createLinearGradient(0,0,0,S/2);g.addColorStop(0,'#5f7286');g.addColorStop(1,'#2e3b48');x.fillStyle=g;x.fillRect(0,0,S,S/2);
  for(let i=0;i<S;i+=64*k){for(let j=0;j<S/2;j+=48*k){x.fillStyle=`rgba(${150+r()*60},${180+r()*50},${210+r()*40},${.08+r()*.12})`;x.fillRect(i+2*k,j+2*k,60*k,44*k);if(r()<.3)lit(i+2*k,j+2*k,60*k,44*k,.3+r()*.4)}}
  x.fillStyle='#c7ccd2';for(let i=0;i<S;i+=64*k)x.fillRect(i,0,3*k,S/2);for(let j=0;j<S/2;j+=48*k)x.fillRect(0,j,S,2*k);
  x.fillStyle=pc;x.fillRect(0,330*k,S,40*k);x.fillStyle='#dfe3e8';x.fillRect(0,0,S,22*k);x.fillRect(0,470*k,S,42*k)}
 return{map:vgTex(c),em:night?vgTex(e):null}}
function vgSuiteTex(night,r){const[c,x]=vgCan(512,128),[e,y]=vgCan(512,128);x.fillStyle='#1d2630';x.fillRect(0,0,512,128);y.fillStyle='#000';y.fillRect(0,0,512,128);
 for(let i=0;i<16;i++){const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#5a6f86');g.addColorStop(.5,'#26313d');g.addColorStop(1,'#3b4a5a');x.fillStyle=g;x.fillRect(i*32+2,10,28,96);
  if(night&&r()<.8){y.fillStyle=`rgba(255,${210+r()*30|0},${150+r()*60|0},${.55+r()*.45})`;y.fillRect(i*32+2,10,28,96);y.fillStyle='rgba(0,0,0,.6)';for(let p=0;p<2;p++)if(r()<.6){y.beginPath();y.arc(i*32+8+r()*16,70,4,0,7);y.fill();y.fillRect(i*32+4+r()*18,74,9,32)}}}
 x.fillStyle='#d9dde2';x.fillRect(0,0,512,10);x.fillRect(0,106,512,22);return{map:vgTex(c),em:night?vgTex(e):null}}
function vgRibbonTex(v){const[c,x]=vgCan(2048,64),t=v.t,txt=[(t.stage==='pro'?t.name:t.name).toUpperCase(),v.name.toUpperCase(),t.stage==='pro'?'DEFENSE':'LET’S GO '+(t.nick||t.name).toUpperCase()];
 const g=x.createLinearGradient(0,0,2048,0);g.addColorStop(0,t.p);g.addColorStop(.5,vgShade(t.p,-.5));g.addColorStop(1,t.p);x.fillStyle=g;x.fillRect(0,0,2048,64);
 x.font=`800 40px ${vgFont()}`;x.textBaseline='middle';let px=20,i=0;while(px<2048){const s=txt[i++%txt.length];x.fillStyle=i%2?'#fff':t.s;x.fillText(s,px,34);px+=x.measureText(s).width+40;x.fillStyle='rgba(255,255,255,.6)';x.fillText('•',px-28,34)}
 x.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<2048;k+=4)x.fillRect(k,0,1,64);return vgTex(c)}
function vgBoardTex(v){const[c,x]=vgCan(1024,512),t=v.t;const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,vgShade(t.p,-.15));g.addColorStop(1,vgShade(t.p,-.7));x.fillStyle=g;x.fillRect(0,0,1024,512);
 x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(255,255,255,.75)';vgFit(x,'WELCOME TO',800,46,700);x.fillText('WELCOME TO',512,92);
 x.fillStyle='#fff';vgFit(x,v.name.toUpperCase(),940,92,900);x.fillText(v.name.toUpperCase(),512,190);
 x.fillStyle=t.s;x.fillRect(112,262,800,8);x.fillStyle='#000';x.globalAlpha=.35;x.fillRect(80,300,864,170);x.globalAlpha=1;
 x.fillStyle='#fff';vgFit(x,'HOME 0   QTR 1   15:00   GUEST 0',820,64,800);x.fillText('HOME 0   QTR 1   15:00   GUEST 0',512,385);
 x.fillStyle='rgba(0,0,0,.22)';for(let k=0;k<512;k+=3)x.fillRect(0,k,1024,1);return vgTex(c)}
/* plaza pavers: offset rows of stone with joints, a few darker courses and a band in the team color */
function vgPaverTex(r,tc){const[c,x]=vgCan(512,512);x.fillStyle='#a59f95';x.fillRect(0,0,512,512);const ph=32,pw=64;
 for(let j=0;j<512;j+=ph){const off=(j/ph)%2?pw/2:0;for(let i=-pw;i<512;i+=pw){const sh=(r()-.5)*.12+((j/ph)%8===0?-.18:0);x.fillStyle=vgShade('#ddd6c9',sh);x.fillRect(i+off+1,j+1,pw-2,ph-2)}}
  x.globalCompositeOperation='multiply';x.drawImage(vgNoise(256,r,160,255),0,0,512,512);x.globalCompositeOperation='source-over';return vgTex(c)}
/* a tree crown: a few overlapping lumps, pushed in and out so it reads as leaves, not a ball */
function vgCrown(r){const T=THREE,P=[];for(const[a,b,c,s]of[[0,0,0,2.1],[1,.5,.4,1.5],[-.9,.6,-.5,1.5],[.3,1.3,-.2,1.3],[-.2,-.5,.9,1.3]]){const q=new T.IcosahedronGeometry(s,2),p=q.attributes.position,n=q.attributes.normal,o=r()*9;for(let i=0;i<p.count;i++){const X=p.getX(i)/s,Y=p.getY(i)/s,Z=p.getZ(i)/s,k=.84+.3*(.5+.5*Math.sin(X*5.1+Y*3.7+o)*Math.sin(Z*4.3-X*2.9+o*.7));p.setXYZ(i,X*s*k,Y*s*k*1.08,Z*s*k);n.setXYZ(i,X,Y,Z)}P.push([q,a,b,c])}return vgMerge(P)}
/* a person standing: legs, body, arms at the sides, a head; about 1.75 tall */
function vgPerson(){const T=THREE,P=[[new T.CylinderGeometry(.2,.17,.62,7),0,1.2,0],[new T.CylinderGeometry(.09,.075,.8,5),-.1,.42,0],[new T.CylinderGeometry(.09,.075,.8,5),.1,.42,0],[new T.CylinderGeometry(.055,.05,.62,5),-.25,1.18,0],[new T.CylinderGeometry(.055,.05,.62,5),.25,1.18,0],[new T.SphereGeometry(.12,8,6),0,1.64,0]];return vgMerge(P)}
function vgConcTex(r,tone){const[c,x]=vgCan(256,256);x.fillStyle=tone||'#9c9c98';x.fillRect(0,0,256,256);x.globalCompositeOperation='multiply';x.drawImage(vgNoise(256,r,175,255),0,0);x.globalCompositeOperation='source-over';x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,0,256,2);x.fillRect(0,0,2,256);return vgTex(c)}
function vgGrassTex(r){const[c,x]=vgCan(256,256);x.fillStyle='#4e7a38';x.fillRect(0,0,256,256);for(let i=0;i<3500;i++){const q=r();x.fillStyle=q<.4?'#5d8a42':q<.7?'#456d31':q<.85?'#6a8f4a':'#3d5f2b';x.fillRect(r()*256,r()*256,1+r()*2,1+r()*3)}return vgTex(c)}
function vgLotTex(r){const[c,x]=vgCan(512,256);x.fillStyle='#4b4c50';x.fillRect(0,0,512,256);x.globalCompositeOperation='multiply';x.drawImage(vgNoise(256,r,170,255),0,0,512,256);x.globalCompositeOperation='source-over';
 x.fillStyle='rgba(235,235,225,.85)';for(let i=0;i<=16;i++){x.fillRect(i*32,0,2,82);x.fillRect(i*32,174,2,82)}x.fillRect(0,82,512,2);x.fillRect(0,172,512,2);
 x.fillStyle='rgba(0,0,0,.15)';for(let i=0;i<30;i++){x.beginPath();x.ellipse(r()*512,r()*256,4+r()*10,2+r()*5,r()*3,0,7);x.fill()}return vgTex(c)}
function vgRoadTex(r){const[c,x]=vgCan(256,64);x.fillStyle='#34353a';x.fillRect(0,0,256,64);x.globalCompositeOperation='multiply';x.drawImage(vgNoise(64,r,180,255),0,0,256,64);x.globalCompositeOperation='source-over';
 x.fillStyle='#e9e9e1';x.fillRect(0,3,256,2);x.fillRect(0,59,256,2);x.fillStyle='#e0b630';for(let i=0;i<256;i+=64)x.fillRect(i,30,36,3);return vgTex(c)}
function vgWinTex(r,night,tone){const[c,x]=vgCan(256,256),[e,y]=vgCan(256,256);x.fillStyle=tone;x.fillRect(0,0,256,256);y.fillStyle='#000';y.fillRect(0,0,256,256);
 for(let j=0;j<8;j++)for(let i=0;i<4;i++){const g=x.createLinearGradient(0,0,0,32);x.fillStyle=`rgb(${60+r()*40|0},${80+r()*40|0},${100+r()*40|0})`;x.fillRect(i*64+8,j*32+6,48,20);if(night&&r()<.42){y.fillStyle=r()<.8?`rgba(255,${200+r()*40|0},${130+r()*60|0},1)`:'rgba(190,220,255,1)';y.fillRect(i*64+8,j*32+6,48,20)}}
 return{map:vgTex(c),em:night?vgTex(e):null}}
function vgTrackTex(){const[c,x]=vgCan(64,512);x.fillStyle='#a8473a';x.fillRect(0,0,64,512);x.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<=8;i++)x.fillRect(0,i*63,64,3);return vgTex(c)}
function vgGlowTex(){if(VG.glow)return VG.glow;const[c,x]=vgCan(128,128),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,250,230,.75)');g.addColorStop(.5,'rgba(255,240,210,.16)');g.addColorStop(1,'rgba(255,240,210,0)');x.fillStyle=g;x.fillRect(0,0,128,128);const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;return T}
function vgFenceTex(){const[c,x]=vgCan(64,64);x.clearRect(0,0,64,64);x.strokeStyle='rgba(200,205,210,1)';x.lineWidth=2;x.beginPath();x.moveTo(0,0);x.lineTo(64,64);x.moveTo(64,0);x.lineTo(0,64);x.stroke();return vgTex(c)}
function vgMuralTex(){const[c,x]=vgCan(256,384);x.fillStyle='#3b3a52';x.fillRect(0,0,256,384);const r=vgRnd(9);for(let i=0;i<1400;i++){const q=r();x.fillStyle=q<.3?'#d6b25a':q<.5?'#b8463c':q<.7?'#3f6aa8':q<.85?'#e8e2d2':'#5b7d4a';x.fillRect(r()*256|0,r()*384|0,7,7)}
 x.fillStyle='#e9e2cf';x.beginPath();x.arc(128,120,26,0,7);x.fill();x.fillRect(100,146,56,150);x.save();x.translate(128,170);for(const s of[-1,1]){x.save();x.rotate(s*-.75);x.fillRect(s>0?0:-120,-14,120,26);x.restore()}x.restore();x.fillStyle='#d6b25a';x.beginPath();x.arc(128,120,40,0,7);x.lineWidth=6;x.strokeStyle='#d6b25a';x.stroke();return vgTex(c)}

/* ---------- geometry helpers ---------- */
const vgBk=()=>({p:[],u:[]});
function vgQuad(b,P,U,hint){const[a,q,c]=P,ux=q[0]-a[0],uy=q[1]-a[1],uz=q[2]-a[2],wx=c[0]-a[0],wy=c[1]-a[1],wz=c[2]-a[2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;
 const o=(nx*hint[0]+ny*hint[1]+nz*hint[2])<0?[0,3,2,0,2,1]:[0,1,2,0,2,3];for(const i of o){b.p.push(P[i][0],P[i][1],P[i][2]);b.u.push(U[i][0],U[i][1])}}
function vgMesh(b,mat,cast,recv){if(!b.p.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.castShadow=cast!==false;m.receiveShadow=recv!==false;return m}
function vgInst(geo,mat,list,cast){if(!list.length)return null;const m=new THREE.InstancedMesh(geo,mat,list.length),o=new THREE.Object3D(),col=new THREE.Color();
 list.forEach((q,i)=>{o.position.set(q.x,q.y||0,q.z);o.rotation.set(0,q.ry||0,0);o.scale.set(q.sx||1,q.sy||q.sx||1,q.sz||q.sx||1);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(q.c!=null){col.set(q.c);m.setColorAt(i,col)}});
 m.castShadow=!!cast;m.receiveShadow=true;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;return m}
function vgMerge(parts){const pos=[],nor=[];for(const[g,x,y,z]of parts){const q=g.index?g.toNonIndexed():g;q.translate(x,y,z);pos.push(...q.attributes.position.array);nor.push(...q.attributes.normal.array)}const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));m.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return m}
function vgBoxUV(w,h,d,tw,th){const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*dims[f][0]/tw,uv.getY(i)*dims[f][1]/th)}return g}
function vgDispose(o){o.userData.dead=1;o.traverse(n=>{if(n.geometry)n.geometry.dispose();const ms=n.material?(Array.isArray(n.material)?n.material:[n.material]):[];for(const m of ms){for(const k of['map','emissiveMap','alphaMap','roughnessMap','normalMap'])if(m[k]&&m[k]!==VG.glow)m[k].dispose();m.dispose()}})}
const VGTOD={day:{top:'#3b73c4',hor:'#d3e1ef',bot:'#9aa69a',sun:[.5,.55,.62],sunC:'#fff1d6',n:0},dusk:{top:'#2c4581',hor:'#f3a46b',bot:'#5a4a40',sun:[-.8,.17,-.52],sunC:'#ffb46e',n:0},night:{top:'#03050b',hor:'#1d2742',bot:'#07090e',sun:[-.3,.7,-.5],sunC:'#8a9cc8',n:1}};
const vgSkyMat=(tod)=>{const k=VGTOD[tod]||VGTOD.night;return new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{top:{value:new THREE.Color(k.top)},hor:{value:new THREE.Color(k.hor)},bot:{value:new THREE.Color(k.bot)},sunD:{value:new THREE.Vector3(...k.sun)},sunC:{value:new THREE.Color(k.sunC)},night:{value:k.n},dusk:{value:tod==='dusk'?1:0},time:{value:0}},
 vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`uniform vec3 top,hor,bot,sunD,sunC;uniform float night,time,dusk;varying vec3 vD;
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vn(p);p*=2.03;a*=.5;}return v;}
float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453);}
void main(){vec3 d=normalize(vD);float y=d.y;vec3 c=y>0.?mix(hor,top,pow(clamp(y,0.,1.),.5)):mix(hor,bot,pow(clamp(-y,0.,1.),.35));
float s=max(dot(d,normalize(sunD)),0.);c+=sunC*(pow(s,900.)*4.+pow(s,10.)*.16);
if(y>0.){vec2 p=d.xz/(y+.12)*1.3+vec2(time*.004,time*.0015);float n=fbm(p);float cl=smoothstep(.52,.8,n)*smoothstep(0.,.2,y);
vec3 cc=night>.5?vec3(.06,.07,.1):dusk>.5?mix(vec3(.55,.42,.48),vec3(1.,.72,.5),smoothstep(.5,.95,n)+s*.5):mix(vec3(.74,.77,.83),vec3(1.),smoothstep(.55,.92,n))*(.82+.3*s);c=mix(c,cc,cl*(night>.5?.75:.92));
if(night>.5){vec3 q=floor(d*420.);float st=step(.9978,h3(q));c+=vec3(st)*(1.-cl)*smoothstep(0.,.25,y)*(.4+.6*h3(q+3.));}}
gl_FragColor=vec4(pow(max(c,vec3(0.)),vec3(2.2)),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})};

/* ---------- the world ---------- */
/* ---------- the crowd: real people in the seats ----------
   Thousands of fans stand on the actual seat surfaces, drawn as one instanced mesh and animated on the GPU:
   they sit, rise, bounce, throw their arms up and run the wave. Home sections wear the home team's colors,
   the visitors' corner wears the other team's. VG.fans lets the game make them roar. */
function vgFans(scn,ticks,v,seats,dark){const T=THREE;if(!seats||!seats.length)return null;const r=vgRnd(pgH(v.id+'fans'));
 const tris=[];let tot=0;for(const s of seats){const p=s.p;for(let i=0;i+8<p.length;i+=9){const ax=p[i+3]-p[i],ay=p[i+4]-p[i+1],az=p[i+5]-p[i+2],bx=p[i+6]-p[i],by=p[i+7]-p[i+1],bz=p[i+8]-p[i+2],cx=ay*bz-az*by,cy=az*bx-ax*bz,cz=ax*by-ay*bx,a=Math.hypot(cx,cy,cz)/2;
   if(a<.02||Math.abs(cy)/(2*a)<.35)continue;const mx=(p[i]+p[i+3]+p[i+6])/3,mz=(p[i+2]+p[i+5]+p[i+8])/3,dd=Math.hypot(Math.max(0,Math.abs(mx)-60),Math.max(0,Math.abs(mz)-27)),w=1/(1+Math.pow(dd/32,2.2));tot+=a*s.d*w;tris.push({p,i,c:tot,s})}}
 const N=Math.round(Math.min(VG.mob?3800:9500,Math.round(tot/.55))*(VG.game?.7:1));if(N<30)return null;
 /* one fan: torso, seated thighs, two arms that pivot at the shoulder, a head */
 const pos=[],nor=[],prt=[],put=(g,pt)=>{g=g.index?g.toNonIndexed():g;const P=g.attributes.position.array,Nn=g.attributes.normal.array;for(let i=0;i<P.length;i++){pos.push(P[i]);nor.push(Nn[i])}for(let i=0;i<P.length/3;i++)prt.push(typeof pt==='function'?pt(P[i*3],P[i*3+1],P[i*3+2]):pt)};
 const bx=(w,h,d,x,y,z,pt)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);put(g,pt)};
 const cy=(rt,rb,h,x,y,z,pt,sg,open,sx=1,sz=1)=>{const g=new T.CylinderGeometry(rt,rb,h,sg,1,open);g.scale(sx,1,sz);g.translate(x,y,z);put(g,pt)};/* shirt over the chest, the waistband and hips in pants, thighs out over the seat, arms with hands, a head with hair */
 cy(.205,.19,.62,0,.66,0,y=>y<.45?4:0,10,false,1.14,.7);{const g=new T.SphereGeometry(.205,10,3,0,Math.PI*2,0,Math.PI/2);g.scale(1.14,.42,.7);g.translate(0,.97,0);put(g,0)}
 for(const sx of[-.1,.1]){const g=new T.CylinderGeometry(.085,.075,.44,6,1,true);g.rotateX(Math.PI/2);g.translate(sx,.36,.17);put(g,4)}
 cy(.058,.048,.5,-.27,.7,0,1,6,true);cy(.058,.048,.5,.27,.7,0,2,6,true);for(const[sx,pt]of[[-.27,1.3],[.27,2.3]]){const h=new T.IcosahedronGeometry(.052,0);h.translate(sx,.43,.01);put(h,pt)}
 {const h=new T.IcosahedronGeometry(.125,1);h.scale(1,1.14,1.02);h.translate(0,1.12,.01);put(h,(x,y,z)=>y>1.17&&z<.07?5:3)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('aPart',new T.Float32BufferAttribute(prt,1));
 const aP=new Float32Array(N*4),aQ=new Float32Array(N*4),awayAng=[2.45,-2.45,.7,-.7][pgH(v.id+'aw')%4],SK=[[.94,.76,.62],[.8,.58,.42],[.55,.36,.24],[.36,.22,.15],[.25,.16,.11]].map(c=>c.map(x=>Math.pow(x,2.2)));
 const NEU=['#f4f4f2','#202226','#8b9098','#3a4a66','#7a2a2a','#d9d2c0','#2f5d3a'].map(c=>new T.Color(c));
 const mesh=new T.InstancedMesh(g,null,N),m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),sc=new T.Vector3(),ps=new T.Vector3();
 for(let k=0;k<N;k++){const want=r()*tot;let lo=0,hi=tris.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(tris[mid].c<want)lo=mid+1;else hi=mid}const t=tris[lo],p=t.p,i=t.i;let a=r(),b=r();if(a+b>1){a=1-a;b=1-b}
  ps.set(p[i]+(p[i+3]-p[i])*a+(p[i+6]-p[i])*b,p[i+1]+(p[i+4]-p[i+1])*a+(p[i+7]-p[i+1])*b,p[i+2]+(p[i+5]-p[i+2])*a+(p[i+8]-p[i+2])*b);
  const fx=Math.max(-60,Math.min(60,ps.x)),fz=Math.max(-27,Math.min(27,ps.z)),yaw=Math.atan2(fx-ps.x,fz-ps.z)+(r()-.5)*.35,s=.9+r()*.22;
  e.set(0,yaw,0);q.setFromEuler(e);sc.set(s*(.92+r()*.16),s,s);m4.compose(ps,q,sc);mesh.setMatrixAt(k,m4);
  const ang=Math.atan2(ps.z/35,ps.x/64);let dA=ang-awayAng;dA=Math.atan2(Math.sin(dA),Math.cos(dA));const home=t.s.home!==undefined?t.s.home:(Math.abs(dA)<.32?0:1);
  aP.set([r(),r(),home,ang],k*4);const sk=SK[Math.min(4,(r()*5)|0)],ty=r();aQ.set([sk[0],sk[1],sk[2],ty<.58?0:ty<.76?1:2],k*4);mesh.setColorAt(k,NEU[(r()*NEU.length)|0])}
 g.setAttribute('aP',new T.InstancedBufferAttribute(aP,4));g.setAttribute('aQ',new T.InstancedBufferAttribute(aQ,4));
 const U={uTime:{value:0},uHype:{value:.25},uHome:{value:0},uAway:{value:0},uWave:{value:-9},uHP:{value:new T.Color(v.t.p)},uHS:{value:new T.Color(v.t.s)},uAP:{value:new T.Color('#9aa0a8')},uAS:{value:new T.Color('#e8e8e8')}};
 const mat=new T.MeshLambertMaterial({color:0xffffff,emissive:dark?0x181a1f:0x000000});
 mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.vertexShader='attribute float aPart;attribute vec4 aP;attribute vec4 aQ;uniform float uTime,uHype,uHome,uAway,uWave;uniform vec3 uHP,uHS,uAP,uAS;\n'+sh.vertexShader
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    float ex=clamp(uHype*(.45+aP.y)+mix(uAway,uHome,aP.z)*(.55+aP.y*.8),0.,1.7);
    float ph=uTime*(2.+aP.y*1.6)+aP.x*6.2832;
    float dA=aP.w-uWave;dA=atan(sin(dA),cos(dA));float wv=uWave>-5.?exp(-dA*dA*38.):0.;
    float st=clamp(smoothstep(.5,.9,ex)+wv,0.,1.);
    float jmp=st*max(0.,sin(ph*1.7))*.15*clamp(ex-.7,0.,1.);
    float up=max(clamp(ex*1.15-.3,0.,1.)*(.7+.3*sin(ph*2.3+aPart*1.7)),wv);
    if(aPart>.5&&aPart<2.5){float sd=aPart<1.5?-1.:1.;vec3 pv=vec3(sd*.27,.95,0.);vec3 qv=transformed-pv;float th=sd*(up*2.65+sin(ph*3.1+sd)*.28*up)+sd*.06;float c=cos(th),s=sin(th);qv.xy=vec2(c*qv.x-s*qv.y,s*qv.x+c*qv.y);transformed=pv+qv;}
    transformed.y+=st*.34+jmp-.3;transformed.x+=sin(uTime*.55+aP.x*9.)*.025*(1.-st);`)
   .replace('#include <color_vertex>',`#include <color_vertex>
    #ifdef USE_INSTANCING_COLOR
    vec3 tc=aQ.w<.5?mix(uAP,uHP,aP.z):aQ.w<1.5?mix(uAS,uHS,aP.z):instanceColor.rgb;
    float fp=fract(aPart+.001);vec3 hair=fract(aP.y*13.)<.28?tc:mix(vec3(.025,.018,.012),vec3(.22,.14,.07),fract(aP.x*7.));vec3 pants=mix(vec3(.05,.07,.12),mix(vec3(.04),vec3(.42,.37,.28),step(.7,fract(aP.x*3.))),step(.45,fract(aP.x*3.)));
    vColor.rgb=aPart>4.5?hair:aPart>3.5?pants:aPart>2.5?aQ.rgb:fp>.2?aQ.rgb:tc;
    #endif`)};
 mesh.material=mat;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;scn.add(mesh);
 /* what the crowd is doing: a general buzz, the roar for one side, the wave */
 const F={h:.25,ht:.25,home:0,away:0,wave:-9,wt:0,auto:true,next:8000+r()*12000};
 ticks.push((now,dt)=>{U.uTime.value=now/1000;const s=dt/1000;F.h+=(F.ht-F.h)*Math.min(1,s*1.5);F.home*=Math.exp(-s/2.2);F.away*=Math.exp(-s/2.2);
  if(F.auto){F.next-=dt;if(F.next<0){F.next=6000+Math.random()*9000;if(Math.random()<.22&&F.wave<-5){F.wave=-Math.PI;F.wt=0}else F[Math.random()<.8?'home':'away']=Math.max(F.home,.35+Math.random()*.4)}}
  if(F.wave>-5){F.wt+=s;F.wave=-Math.PI+F.wt*.55;if(F.wave>Math.PI*1.1)F.wave=-9}
  U.uHype.value=F.h;U.uHome.value=F.home;U.uAway.value=F.away;U.uWave.value=F.wave});
 VG.fans={cheer(side,a){F[side]=Math.max(F[side],a)},hype(h){F.ht=h},auto(b){F.auto=b},wave(){if(F.wave<-5){F.wave=-Math.PI;F.wt=0}},colors(h,a){U.uHP.value.set(h.p);U.uHS.value.set(h.s);if(a){U.uAP.value.set(a.p);U.uAS.value.set(a.s)}},n:N};
 return mesh}
function vgWorld(v,tod,R){VN_E=.34;const T=THREE,t=v.t,hs=t.stage==='hs',f=k=>v.f.includes(k),r=vgRnd(pgH(v.id+'gl')),scn=new T.Scene(),ticks=[],dark=tod==='night',dusk=tod==='dusk',day=!dark,night=tod!=='day';VG.dark=dark;VG.tod=tod;VG.jbs=[];VG.seats=[];VG.fans=null;
 const M=o=>new T.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0},o));
 /* sky, fog, reflections */
 const skyM=vgSkyMat(tod),sky=new T.Mesh(new T.SphereGeometry(6000,48,24),skyM);sky.frustumCulled=false;sky.renderOrder=-1;scn.add(sky);
 scn.fog=new T.Fog(skyM.uniforms.hor.value.clone(),day?650:420,day?5200:3600);
 {const pm=new T.PMREMGenerator(R),es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(100,32,16),skyM));scn.environment=pm.fromScene(es,0).texture;pm.dispose()}
 R.toneMappingExposure=dark?1.15:dusk?1.05:.95;
 const blocked=[];const isBlocked=(x,z,pad)=>blocked.some(b=>b(x,z,pad||0));
 /* the stadium itself */
 const S=hs?vgHS(v,scn,M,r,night,ticks,blocked):vgBowl(v,scn,M,r,night,ticks,blocked);try{vgFans(scn,ticks,v,VG.seats,dark)}catch(e){console.error(e)}
 const ext=S.ext;
 /* lights */
 const hemi=dusk?new T.HemisphereLight(0x9aa0d0,0x5a4430,.75):new T.HemisphereLight(day?0xc4d8ff:0x2a3658,day?0x5a6444:0x090b10,day?.55:.4);scn.add(hemi);
 const SM=VG.mob||VG.game?2048:4096,spot=(I)=>{const H=380,sp=new T.SpotLight(0xfff5e8,I,0,Math.atan((ext+10)/H),.45,0);sp.position.set(0,H,0);sp.castShadow=true;sp.shadow.mapSize.set(SM,SM);sp.shadow.camera.near=150;sp.shadow.camera.far=520;sp.shadow.bias=-.0003;sp.shadow.normalBias=.4;scn.add(sp,sp.target)};
 if(!dark){const k=VGTOD[tod],sun=new T.DirectionalLight(dusk?0xffb06a:0xfff0d8,dusk?2.3:2.7);sun.position.set(...k.sun).normalize().multiplyScalar(700);const z=ext+(dusk?90:30);Object.assign(sun.shadow.camera,{left:-z,right:z,top:z,bottom:-z,near:100,far:1600});sun.castShadow=true;sun.shadow.mapSize.set(SM,SM);sun.shadow.bias=-.0004;sun.shadow.normalBias=.5;scn.add(sun,sun.target);if(dusk&&!S.dome){const sp2=new T.SpotLight(0xfff5e8,1.1,0,Math.atan((ext+10)/380),.45,0);sp2.position.set(0,380,0);scn.add(sp2,sp2.target)}}
 else{spot(2.6);const moon=new T.DirectionalLight(0x8fa2d6,.28);moon.position.set(-.3,.7,-.5);scn.add(moon);if(S.dome){const pl=new T.PointLight(0xfff4e0,1.1,0,0);pl.position.set(0,S.topMax+10,0);scn.add(pl)}}
 if(day&&S.dome){const pl=new T.PointLight(0xffffff,.8,0,0);pl.position.set(0,S.topMax+10,0);scn.add(pl)}
 /* a blimp over day and sunset games */
 if(!dark){const g=new T.Group(),bm=M({color:0xdadde2,metalness:.35,roughness:.35}),en=new T.Mesh(new T.SphereGeometry(1,40,20),bm);en.scale.set(26,7,7);g.add(en);const gd=new T.Mesh(new T.BoxGeometry(6,2,2.4),M({color:0x2a2d33}));gd.position.set(2,-7.6,0);g.add(gd);
  for(const a of[0,Math.PI/2,Math.PI,3*Math.PI/2]){const fn=new T.Mesh(new T.BoxGeometry(5,.4,4.6),M({color:new T.Color(t.p)}));fn.position.set(-21.5,Math.sin(a)*4.4,Math.cos(a)*4.4);fn.rotation.x=a;g.add(fn)}
  const bd=new T.Mesh(new T.CylinderGeometry(7.05,7.05,6,40,1,true),M({color:new T.Color(t.p),roughness:.5}));bd.rotation.z=Math.PI/2;bd.position.x=4;g.add(bd);g.traverse(o=>{o.castShadow=true});scn.add(g);
  const Rb=Math.max(320,ext*2.4),Hb=hs?140:190;ticks.push(now=>{const a=now*.00003,dx=-Math.sin(a),dz=.8*Math.cos(a);g.position.set(Math.cos(a)*Rb,Hb,Math.sin(a)*Rb*.8);g.rotation.y=Math.atan2(-dz,dx)})}
 /* field, apron, goalposts, players */
 vgField(v,scn,M,r,night,S,ticks);
 /* the neighborhood */
 vgAround(v,scn,M,r,night,ticks,blocked,isBlocked,S);
 const glowT=vgGlowTex();VG.glow=glowT;
 return{scene:scn,tick:(now,dt)=>{skyM.uniforms.time.value=now/1000;for(const k of ticks)k(now,dt)},S,post:{bloom:dark?.6:dusk?.5:.25,vig:.34,warm:dusk?1:dark?-.4:.15}}}

/* lower bowl, suites, upper decks, roofs, facade, boards */
/* How each real stadium is built. 'shape, gap to the first row, how far the bowl is dug in, corners | L | R | A | B'
   shape: how square the bowl is (.22 boxy NFL, .34 classic, .5 rounded, .7 oval). corners: f filled, l lower bowl only, m upper decks thin out, o open.
   Each side lists its decks front to back, in yards of depth: lower / middle (club) / upper. 0 = no stands. L is the press box side, A the scoreboard end. */
const VST={
 ala:'.28,0,0,f|40/30|40/30|38/26|38/26',ark:'.32,0,0,m|36/24|36/22|30/18|32',aub:'.3,0,0,m|34/32|34/30|34/22|32',fla:'.24,0,0,f|34/26|38/20|36/14|34',
 uga:'.32,0,2,m|34/30|34/28|34/20|30',uk:'.3,0,0,l|34/24|34/14|22|22',lsu:'.36,0,0,m|34/28|34/28|34|34/28',msst:'.3,0,0,l|32/22|32/10|30/16|24',
 mizz:'.42,0,8,l|30/20|30/18|26/10|0',ou:'.3,0,0,m|34/26|34/26|32|32/14',miss:'.32,0,0,l|32/22|32/18|28/16|22',scar:'.36,0,0,m|34/28|34/28|32|32',
 tenn:'.28,0,0,f|36/18/24|36/30|36/26|36/26',tex:'.3,0,0,f|36/30|36/30|36/24|34/20',tamu:'.26,0,0,f|36/16/28|36/16/28|36/26|36/26',van:'.24,0,0,o|26|26|14|0',
 ill:'.4,0,0,l|30/22|30/20|26|0',ind:'.36,0,2,l|30/14|30|22|22',iowa:'.22,0,0,f|34/12|34|32/10|32',umd:'.36,0,0,l|30/18|30|22|18',
 mich:'.46,0,20,f|62/6|62/6|58|58',msu:'.34,0,0,m|32/22|32/22|30|30',minn:'.3,0,0,f|32/16|32/10|30|0',neb:'.3,0,0,m|34/24|34/22|30/14|30',
 nw:'.24,0,0,f|26|26|20|20',osu:'.4,0,0,f|34/10/26|34/10/26|34/10/26|26',ore:'.36,0,10,f|30|30/16|26|26',psu:'.3,0,0,f|38/26|38/28|36/24|34',
 pur:'.36,0,6,l|30/16|30|24|14',rut:'.3,0,0,l|28/18|28/14|26|24',ucla:'.7,0,8,f|58/8|58|56|56',usc:'.74,0,10,f|50/10|50|44|48',
 wash:'.34,0,0,l|32/34|32/34|30|14',wis:'.32,0,2,l|32/12|32/22|30|28',bc:'.3,0,0,l|28/12|28|18|18',cal:'.56,0,8,f|40/10|40|36|34',
 clem:'.36,0,0,f|36/28|36/28|32/10|0',duke:'.46,0,4,l|30/12|30|26|14',fsu:'.3,0,0,f|36/26|36/26|34/16|34/16',gt:'.26,0,0,o|30/20|30/20|26|10',
 lou:'.3,0,0,l|32/22|32/14|30|26',mia:'.24,0,0,f|30/14/26|30/14/26|30/24|30/24',ncst:'.32,0,0,l|32/18|32/12|26|14',unc:'.5,0,6,f|34/12|34|30/8|24',
 pitt:'.24,0,0,f|30/12/26|30/12/26|30/22|20',smu:'.28,0,0,l|26/12|26|22|0',stan:'.4,0,4,f|30/10|30|24|24',syr:'.24,0,0,f|30/14|30/14|28|28',
 uva:'.36,0,4,l|30/16|30/12|24|0',vt:'.3,0,0,l|32/22|32/20|26|22',wake:'.3,0,0,o|26/12|26|14|14',
 ariz:'.34,0,0,l|32/18|32/18|26|24',asu:'.46,0,10,f|34/14|34|28|22',bay:'.26,0,0,l|30/18|30/18|28|10',byu:'.5,0,6,f|42/10|42|38|38',
 cin:'.3,0,0,l|24/18|24|20|6',colo:'.36,0,4,l|32/16|32|28|0',hou:'.26,0,0,l|28/14|28/12|24|0',isu:'.32,0,2,f|32/18|32/14|30|28',
 ku:'.3,0,0,l|30/14|30|26|0',ksu:'.3,0,0,l|32/18|32/14|26|26',okst:'.24,0,0,f|32/20|32/20|28|28',tcu:'.28,0,0,l|30/18|30/18|24|20',
 ttu:'.26,0,0,f|32/20|32/20|28|28/12',ucf:'.3,0,0,l|28/10|28|22|18',utah:'.3,0,0,l|30/14|30/18|28/14|26',wvu:'.34,0,4,l|30/14|30|28|22',
 boise:'.28,0,0,o|26/14|26|20|16',csu:'.28,0,0,l|28/14|26|22|0',fres:'.5,0,8,f|30|30|26|26',orst:'.28,0,0,o|28/14|28/12|18|18',
 sdsu:'.26,0,0,l|28/14|26|18|18',txst:'.28,0,0,o|26/12|26|20|0',usu:'.4,0,6,l|26/12|26|20|14',wsu:'.3,0,0,l|26/12|26|18|12',
 army:'.32,0,4,l|28/14|28|18|0',clt:'.26,0,0,o|20|20|14|0',ecu:'.34,0,2,l|30/16|30|26|24',fau:'.26,0,0,l|24/10|24|18|0',
 mem:'.5,0,0,f|32/20|32/20|28|28',navy:'.42,0,2,l|28/10|28|22|18',unt:'.26,0,0,l|26/14|26|18|0',rice:'.44,0,4,f|40|40|32|18',
 usf:'.24,0,0,f|30/12/26|30/12/26|30/22|30/22',tem:'.24,0,0,m|30/12/26|30/12/26|30/22|30/22',tul:'.26,0,0,o|24/10|22|12|0',tlsa:'.3,0,0,l|24/10|24|18|14',
 uab:'.26,0,0,l|28/14|28|20|18',utsa:'.26,0,0,f|30/22|30/22|30/10|30/10',nd:'.46,0,0,f|50/10|50/10|46|46',
 buf:'.24,0,0,f|30/12/22|30/12/22|30/18|30/18',ne:'.26,0,0,m|30/12/24|30/12/24|30/16|22',nyj:'.24,0,0,f|32/14/30|32/14/30|32/14/28|32/14/28',
 bal:'.26,0,0,f|30/12/26|30/12/26|30/22|30/22',cinb:'.26,0,0,m|30/12/24|30/12/24|30/18|30/18',cle:'.26,0,0,f|30/12/26|30/12/26|30/20|30/20',
 houx:'.24,0,0,f|30/14/26|30/14/26|30/22|30/22',indc:'.24,0,0,f|30/14/26|30/14/26|30/22|30/22',jax:'.24,0,0,m|30/12/24|30/12/24|30/16|26',
 ten:'.26,0,0,m|30/12/24|30/12/24|30/18|30/18',den:'.4,0,0,f|30/14/28|30/14/28|30/22|30/22',kc:'.5,0,0,f|34/8/30|34/8/30|32/26|32/26',
 lv:'.26,0,0,f|30/14/26|30/14/26|30/22|30/22',lar:'.3,0,20,f|30/14/28|30/14/28|30/22|30/22',dal:'.24,0,0,f|32/14/32|32/14/32|32/14/26|32/14/26',
 was:'.3,0,0,f|30/14/28|30/14/28|30/22|30/22',chi:'.3,0,0,o|30/14/26|28/18|26|26',det:'.24,0,0,f|30/14/26|30/14/26|30/12|30/12',
 gb:'.3,0,0,f|46/14|46/14|44/22|44',min:'.26,0,0,f|30/14/26|30/14/26|30/22|30/22',atl:'.3,0,0,f|30/14/28|30/14/28|30/22|30/22',
 car:'.26,0,0,f|30/12/26|30/12/26|30/22|30/22',no:'.72,0,0,f|34/10/32|34/10/32|34/10/32|34/10/32',ari:'.26,0,0,f|30/12/24|30/12/24|30/20|30/20',
 sf:'.24,0,0,m|30/20/24|30/24|30/16|30/16',sea:'.26,0,0,m|30/12/26|30/12/26|30/18|20'};
function vgSpec(v){const key=VST[v.id]?v.id:Object.keys(VST).find(k=>typeof VEN!=='undefined'&&VEN[k]&&VEN[k]===VEN[v.id]);
 if(key){const[h,...sides]=VST[key].split('|'),[E,gap,sink,cor]=h.split(','),S={};['L','R','A','B'].forEach((k,n)=>{S[k]=(sides[n]||'0').split('/').map(Number).filter(x=>x>0)});
  if(v.f.includes('hill'))S.B=[];return{E:+E,gap:+gap,sink:+sink,cor,S,hill:v.f.includes('hill')}}
 /* stadiums without a description: built from capacity and which sides have upper decks */
 const D=Math.min(62,12+v.cap/2300),S={};for(const k of['L','R','A','B']){let d=v.up.includes(k)?[D*.62,D*.5]:[D];if((v.shape==='h'||v.f.includes('hill'))&&k==='B')d=[];if(v.shape==='s'&&(k==='A'||k==='B'))d=[];S[k]=d}
 return{E:.34,gap:0,sink:0,cor:'f',S,hill:v.f.includes('hill')}}
/* ---------- the outside of each real stadium ----------
   'ground-level style / upper style, main color, trim color, extras'
   styles: brick (arched brick and limestone), classic (smooth stone or concrete arches and pilasters), stone (rough blocks),
           concrete (raw concrete, open concourses, ramp lines), steel (exposed steel bracing), glass (curtain wall), metal (panels and louvers)
   extras: cols (a colonnade at the gates), ramps (spiral ramp towers), banners (hanging team banners) */
const VXT={
 ala:'brick/brick,#8f3b2c,#ece6d8,cols',ark:'brick/glass,#9a4a35,#e9e4da',aub:'brick/brick,#9b4a36,#e2ddd2',fla:'brick/brick,#a14a34,#e7e2d6',uga:'brick/brick,#9a4632,#e6e0d4',
 uk:'brick/glass,#a5553e,#e3ded3',lsu:'classic/concrete,#cdbf9e,#efe8d6',msst:'brick/brick,#9b4a36,#e6e0d4',mizz:'brick/concrete,#a3593f,#e5dfd2',ou:'brick/brick,#a65a3e,#ece4d2,cols',
 miss:'brick/brick,#9c4a37,#e6e0d4',scar:'concrete/steel,#bdb7ad,#e1ddd5',tenn:'brick/steel,#a0503a,#e8e2d6,ramps',tex:'brick/brick,#b56a46,#eee6d2,cols',tamu:'brick/glass,#8a3f2e,#e6e0d4',
 van:'brick/brick,#a3533b,#e6e0d4',ill:'brick/brick,#9a4a35,#e6dfcf,cols',ind:'brick/glass,#a8563e,#e6e0d4',iowa:'brick/brick,#9c5038,#e6e0d4',umd:'brick/brick,#a5503a,#e6e0d4',
 mich:'brick/brick,#8e4332,#d9cfb8,banners',msu:'brick/glass,#9a4a35,#e6e0d4',minn:'brick/glass,#a15a3f,#e6dccb',neb:'classic/classic,#cbbf9f,#eee8d8,cols',nw:'metal/glass,#3f2a5e,#cfcfd6',
 osu:'classic/classic,#c9bfa8,#ece6d6,cols',ore:'concrete/steel,#a29e96,#dcd8cf',psu:'steel/steel,#9fa3a7,#e3e5e8,ramps,banners',pur:'brick/brick,#a35a3c,#e6e0d4',rut:'brick/glass,#a5553e,#e3ded3',
 ucla:'classic/classic,#d9c7a1,#f1e8d2',usc:'classic/classic,#d6c6a4,#efe6cf',wash:'concrete/glass,#a9a69f,#e1ddd5',wis:'brick/brick,#9b3f2f,#e6dfd0',bc:'brick/brick,#a5583f,#e6e0d4',
 cal:'classic/classic,#cfc3a5,#efe8d6',clem:'brick/concrete,#9e4c36,#e6e0d4',duke:'stone/stone,#b8ab92,#e3dccb',fsu:'brick/brick,#8a3a2a,#e6dccb,cols',gt:'brick/brick,#9c4a35,#e6e0d4',
 lou:'concrete/glass,#b9b5ad,#e6e3dc',mia:'metal/glass,#e9ecef,#f4f6f8',ncst:'brick/concrete,#9a4632,#e1ddd5',unc:'brick/brick,#9c4a35,#e6e0d4',pitt:'metal/glass,#c8cbd0,#e8eaee',
 smu:'brick/brick,#b26a47,#efe8d8,cols',stan:'concrete/concrete,#c0b8a8,#e6e0d4',syr:'concrete/concrete,#c7c3bb,#e6e3dc',uva:'brick/brick,#9c4a35,#f1ece0,cols',vt:'stone/stone,#99948b,#d9d5cc',
 wake:'brick/brick,#a0503a,#e6e0d4',ariz:'brick/concrete,#a8634a,#e6dccb',asu:'concrete/concrete,#b9a58a,#e3d8c4',bay:'metal/glass,#eef0f2,#dfe3e8',byu:'concrete/concrete,#bdb8ae,#e3dfd6',
 cin:'brick/glass,#9a4a35,#e6e0d4',colo:'stone/stone,#c9a27a,#e8dcc6',hou:'glass/glass,#b9c1c9,#e6e9ec',isu:'concrete/glass,#bab6ad,#e3dfd6',ku:'stone/stone,#c4b89c,#ece4d0',
 ksu:'stone/glass,#bfb39a,#e8e0cc',okst:'brick/brick,#a05a3e,#ece4d2,cols',tcu:'brick/glass,#c7a77d,#eee4d0',ttu:'brick/brick,#b07a52,#efe4cf,cols',ucf:'concrete/concrete,#bdb8ae,#e3dfd6',
 utah:'concrete/glass,#b7b2a9,#e3dfd6',wvu:'concrete/concrete,#b8b3a9,#e3dfd6',boise:'concrete/glass,#bab6ad,#e3dfd6',csu:'stone/glass,#a07a5c,#e3d4c0',fres:'concrete/concrete,#b9b4aa,#e3dfd6',
 orst:'brick/glass,#a5553e,#e3ded3',sdsu:'glass/metal,#c3c7cc,#e6e9ec',txst:'concrete/glass,#bab6ad,#e3dfd6',usu:'concrete/concrete,#b5b0a6,#e3dfd6',wsu:'concrete/concrete,#b8b3a9,#e3dfd6',
 army:'stone/stone,#9e9a90,#d8d4ca',clt:'brick/brick,#a3533b,#e6e0d4',ecu:'brick/concrete,#a5553e,#e3ded3',fau:'concrete/glass,#c4c0b8,#e6e3dc',mem:'concrete/concrete,#bcb6ab,#e1ddd5',
 navy:'concrete/concrete,#c9c2b0,#ebe5d6',unt:'concrete/glass,#bab6ad,#e3dfd6',rice:'concrete/concrete,#c2bcb0,#e3dfd6',usf:'concrete/metal,#c4b9a6,#e6e0d4',tem:'metal/glass,#a9adb3,#dfe2e6',
 tul:'brick/brick,#a3533b,#e6e0d4',tlsa:'brick/brick,#a3533b,#e6e0d4',uab:'glass/metal,#c3c7cc,#e6e9ec',utsa:'concrete/concrete,#e4e2dc,#f4f3ef',nd:'brick/brick,#b7834f,#e9dfc8,cols',
 buf:'metal/glass,#eef0f2,#dfe3e8',ne:'concrete/metal,#bfc3c8,#e8eaee',nyj:'metal/metal,#c9ccd0,#e3e6ea',bal:'brick/steel,#8a4a38,#e1ddd5',cinb:'concrete/glass,#bdb8ae,#e3dfd6',
 cle:'concrete/glass,#bdb8ae,#e3dfd6',houx:'metal/glass,#e7e9ec,#f2f3f5',indc:'brick/brick,#9a4a35,#e3ddd0',jax:'concrete/concrete,#c2bcb0,#e3dfd6',ten:'concrete/metal,#bdb8ae,#e3dfd6',
 den:'metal/glass,#b8bdc4,#e3e6ea',kc:'concrete/concrete,#c9c3b8,#e8e3d8,ramps',lv:'metal/glass,#1d2026,#3a3f48',lar:'glass/metal,#d9dde2,#f0f2f4',dal:'glass/glass,#9fb0c0,#dfe5ea',
 was:'concrete/concrete,#c2bcb0,#e3dfd6',chi:'classic/glass,#cfc6b3,#ece6d8,cols',det:'brick/glass,#8e4b36,#e3ddd0',gb:'brick/glass,#7d3a2a,#d9d3c6',min:'metal/glass,#2b3038,#4a515c',
 atl:'metal/glass,#b8bdc4,#e3e6ea',car:'classic/concrete,#c2b6a0,#e6dfcf',no:'metal/metal,#c9a669,#ece0c0',ari:'metal/metal,#b7aa96,#e6ddcc',sf:'glass/metal,#c3c7cc,#e6e9ec',sea:'concrete/steel,#bdb8ae,#e3dfd6'};
function vgExtOf(v){const key=VXT[v.id]?v.id:Object.keys(VXT).find(k=>typeof VEN!=='undefined'&&VEN[k]&&VEN[k]===VEN[v.id]);
 if(key){const[st,main,trim,...ex]=VXT[key].split(','),[b,u]=st.split('/');return{b,u:u||b,main,trim,ex}}
 const era=v.open<1950?0:v.open<1992?1:2;return era===0?{b:'brick',u:'brick',main:'#a65d45',trim:'#e6e0d4',ex:[]}:era===1?{b:'concrete',u:'concrete',main:'#a9aaa6',trim:'#dcd8cf',ex:[]}:{b:'concrete',u:'glass',main:'#b9b5ad',trim:'#e6e3dc',ex:[]}}
/* one 24 x 12 yard panel of wall, drawn at 1024 x 512 */
function vgExtTex(style,part,E,v,night,r){const S=VG.mob?512:1024,k=S/1024,[c,x]=vgCan(S,S/2),[e,y]=vgCan(S,S/2),W=S,H=S/2,base=part==='b';
 y.fillStyle='#000';y.fillRect(0,0,W,H);const[gc,gx]=vgCan(S,S/2);gx.fillStyle=style==='glass'?'#3a3a3a':style==='metal'?'#808080':style==='steel'?'#a0a0a0':'#d6d6d6';gx.fillRect(0,0,W,H);
 const lit=(a,b,w,h,al)=>{if(!night||!al)return;y.fillStyle=`rgba(255,${200+Math.floor(r()*35)},${135+Math.floor(r()*45)},${al})`;y.fillRect(a,b,w,h)};
 const fill=(col)=>{x.fillStyle=col;x.fillRect(0,0,W,H)};
 const grain=(lo,hi,a)=>{x.globalAlpha=a||.35;x.globalCompositeOperation='multiply';x.fillStyle=x.createPattern(vgNoise(128,r,lo,hi),'repeat');x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';x.globalAlpha=1};
 const bricks=(col)=>{fill(col);const bh=7*k,bw=22*k;for(let j=0;j<H;j+=bh){const off=(j/bh)%2?bw/2:0;for(let i=-bw;i<W;i+=bw){x.fillStyle=vgShade(col,(r()-.5)*.16);x.fillRect(i+off+1*k,j+1*k,bw-2*k,bh-1.6*k)}}};
 const blocks=(col)=>{fill(vgShade(col,-.25));const bh=26*k;for(let j=0;j<H;j+=bh){let i=-(r()*40*k);while(i<W){const bw=(34+r()*40)*k;x.fillStyle=vgShade(col,(r()-.5)*.2);x.fillRect(i+2*k,j+2*k,bw-4*k,bh-4*k);i+=bw}}};
 const arch=(ax,top,aw,bot,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(ax,bot);x.lineTo(ax,top+aw/2);x.arc(ax+aw/2,top+aw/2,aw/2,Math.PI,0);x.lineTo(ax+aw,bot);x.fill()};
 const glow=(ax,top,aw,bot)=>{if(!night)return;y.fillStyle='rgba(255,190,115,.85)';y.beginPath();y.moveTo(ax,bot);y.lineTo(ax,top+aw/2);y.arc(ax+aw/2,top+aw/2,aw/2,Math.PI,0);y.lineTo(ax+aw,bot);y.fill()};
 /* what you see through an opening: the concourse ceiling and its lights, a stand's sign on the back wall, people walking past */
 const interior=(ax,top,aw,bot,isArch)=>{x.save();x.beginPath();if(isArch){x.moveTo(ax,bot);x.lineTo(ax,top+aw/2);x.arc(ax+aw/2,top+aw/2,aw/2,Math.PI,0);x.lineTo(ax+aw,bot)}else x.rect(ax,top,aw,bot-top);x.closePath();x.clip();
  const hh=bot-top,gr=x.createLinearGradient(0,top,0,bot);gr.addColorStop(0,'#6a645b');gr.addColorStop(.3,'#3b3732');gr.addColorStop(.62,'#2a2724');gr.addColorStop(1,'#141312');x.fillStyle=gr;x.fillRect(ax,top,aw,hh);
  const ly=top+(isArch?aw*.36:hh*.16);x.fillStyle='rgba(255,240,210,.85)';for(let i=0,n=Math.max(2,Math.round(aw/(60*k)));i<n;i++)x.fillRect(ax+(i+.3)*aw/n,ly,aw/n*.4,3*k);
  const sy=top+(isArch?aw*.5:hh*.3),sh=Math.min(hh*.13,26*k);for(let i=0,n=Math.max(1,Math.round(aw/(170*k)));i<n;i++){const sx=ax+(i+.18)*aw/n,sw=aw/n*.64;x.fillStyle=i%2?'#20252c':v.t.p;x.fillRect(sx,sy,sw,sh);x.fillStyle='rgba(255,255,255,.8)';x.fillRect(sx+sw*.14,sy+sh*.36,sw*.72,sh*.28)}
  x.fillStyle='rgba(0,0,0,.35)';x.fillRect(ax,bot-hh*.05,aw,hh*.05);
  for(let i=0,n=Math.round(aw/(26*k));i<n;i++){const px=ax+r()*aw,ph=Math.min(hh*.36,70*k)*(.8+r()*.35),pw=ph*.27,sh2=r();x.fillStyle=sh2<.35?vgShade(v.t.p,-.35):sh2<.6?'#c9c6bf':'#26221f';x.globalAlpha=.85;x.fillRect(px-pw/2,bot-ph*.86,pw,ph*.62);x.fillStyle='#1d1a18';x.fillRect(px-pw*.38,bot-ph*.3,pw*.76,ph*.3);x.fillStyle='#4a3a30';x.beginPath();x.arc(px,bot-ph*.93,pw*.33,0,7);x.fill();x.globalAlpha=1}
  x.restore();gx.fillStyle='#585858';if(isArch){gx.beginPath();gx.moveTo(ax,bot);gx.lineTo(ax,top+aw/2);gx.arc(ax+aw/2,top+aw/2,aw/2,Math.PI,0);gx.lineTo(ax+aw,bot);gx.fill()}else gx.fillRect(ax,top,aw,bot-top)};
 const win=(a,b,w,h,al)=>{gx.fillStyle='#262626';gx.fillRect(a,b,w,h);x.fillStyle='#232631';x.fillRect(a,b,w,h);x.fillStyle='rgba(140,170,200,.25)';x.fillRect(a,b,w,h*.4);lit(a,b,w,h,r()<.55?al||.8:0)};
 if(style==='brick'){bricks(E.main);
  if(base){for(let i=0;i<4;i++){const ax=i*256*k+44*k,aw=168*k;x.fillStyle=E.trim;x.fillRect(i*256*k,0,26*k,H);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(i*256*k+22*k,0,4*k,H);
    arch(ax-8*k,170*k-8*k,aw+16*k,H,E.trim);interior(ax,170*k,aw,H,1);glow(ax,170*k,aw,H);x.fillStyle=E.trim;x.fillRect(ax+aw/2-10*k,162*k,20*k,26*k);
    for(let w=0;w<2;w++)win(ax+18*k+w*76*k,40*k,56*k,80*k)}x.fillStyle=E.trim;x.fillRect(0,0,W,16*k);x.fillRect(0,140*k,W,10*k)}
  else{for(let i=0;i<8;i++){const px=i*128*k;x.fillStyle=vgShade(E.main,-.12);x.fillRect(px,0,20*k,H);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(px+20*k,0,3*k,H);
    for(const yy of[60,300])win(px+40*k,yy*k,66*k,130*k)}x.fillStyle=E.trim;x.fillRect(0,230*k,W,14*k);x.fillRect(0,0,W,10*k)}}
 else if(style==='classic'){fill(E.main);grain(200,255,.4);
  if(base){for(let i=0;i<4;i++){const ax=i*256*k+56*k,aw=144*k;x.fillStyle=vgShade(E.main,.08);x.fillRect(i*256*k+6*k,0,36*k,H);x.fillStyle='rgba(0,0,0,.15)';x.fillRect(i*256*k+40*k,0,4*k,H);
    arch(ax-10*k,120*k-10*k,aw+20*k,H,vgShade(E.main,-.1));interior(ax,120*k,aw,H,1);glow(ax,120*k,aw,H);x.fillStyle=E.trim;x.fillRect(ax+aw/2-9*k,108*k,18*k,26*k)}
   x.fillStyle=E.trim;x.fillRect(0,0,W,22*k);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,22*k,W,5*k);x.fillStyle=E.trim;x.fillRect(0,86*k,W,12*k)}
  else{for(let i=0;i<8;i++){const px=i*128*k;x.fillStyle=vgShade(E.main,.07);x.fillRect(px+4*k,0,26*k,H);x.fillStyle='rgba(0,0,0,.14)';x.fillRect(px+30*k,0,3*k,H);
    x.fillStyle=vgShade(E.main,-.06);x.fillRect(px+46*k,50*k,66*k,150*k);x.fillRect(px+46*k,290*k,66*k,150*k);win(px+60*k,90*k,38*k,90*k,.6);win(px+60*k,330*k,38*k,90*k,.6)}
   x.fillStyle=E.trim;x.fillRect(0,0,W,14*k);x.fillRect(0,246*k,W,12*k)}}
 else if(style==='stone'){blocks(E.main);
  if(base){for(let i=0;i<3;i++){const ax=i*341*k+90*k,aw=160*k;arch(ax-12*k,150*k-12*k,aw+24*k,H,vgShade(E.main,-.12));interior(ax,150*k,aw,H,1);glow(ax,150*k,aw,H)}x.fillStyle=E.trim;x.fillRect(0,0,W,14*k)}
  else{for(let i=0;i<8;i++){const px=i*128*k;win(px+50*k,70*k,26*k,110*k,.6);win(px+50*k,310*k,26*k,110*k,.6)}x.fillStyle=E.trim;x.fillRect(0,236*k,W,10*k)}}
 else if(style==='concrete'){fill(E.main);grain(180,255,.5);
  if(base){for(let i=0;i<4;i++){const px=i*256*k;x.fillStyle=vgShade(E.main,-.1);x.fillRect(px,0,34*k,H);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(px+34*k,0,3*k,H);interior(px+70*k,250*k,150*k,H,0);lit(px+70*k,250*k,150*k,H-250*k,.75);
    x.fillStyle='#262931';x.fillRect(px+60*k,40*k,170*k,150*k);lit(px+60*k,40*k,170*k,150*k,.35);x.strokeStyle=vgShade(E.main,-.2);x.lineWidth=9*k;x.beginPath();x.moveTo(px+60*k,190*k);x.lineTo(px+230*k,40*k);x.stroke()}
   x.fillStyle=E.trim;x.fillRect(0,0,W,12*k)}
  else{for(const yy of[40,296]){x.fillStyle='#24272d';x.fillRect(0,yy*k,W,120*k);for(let i=0;i<16;i++)lit(i*64*k+4*k,yy*k+8*k,56*k,104*k,r()<.5?.45:0)}
   for(let i=0;i<8;i++){x.fillStyle=vgShade(E.main,-.08);x.fillRect(i*128*k,0,20*k,H);x.strokeStyle=vgShade(E.main,-.25);x.lineWidth=6*k;x.beginPath();x.moveTo(i*128*k+20*k,160*k);x.lineTo(i*128*k+128*k,40*k);x.moveTo(i*128*k+20*k,416*k);x.lineTo(i*128*k+128*k,296*k);x.stroke()}}}
 else if(style==='steel'){fill('#2a2d33');
  if(base){for(let i=0;i<4;i++){const px=i*256*k;x.fillStyle=vgShade(E.main,-.1);x.fillRect(px,0,42*k,H);x.fillRect(px+128*k,0,30*k,H);lit(px+50*k,300*k,70*k,H-300*k,.7);lit(px+166*k,300*k,80*k,H-300*k,.7)}x.fillStyle=E.trim;x.fillRect(0,0,W,14*k)}
  for(let i=0;i<8;i++){const px=i*128*k;x.strokeStyle=E.main;x.lineWidth=10*k;x.beginPath();x.moveTo(px,0);x.lineTo(px,H);x.stroke();x.lineWidth=6*k;x.beginPath();
   if(!base){x.moveTo(px,0);x.lineTo(px+128*k,H/2);x.moveTo(px+128*k,0);x.lineTo(px,H/2);x.moveTo(px,H/2);x.lineTo(px+128*k,H);x.moveTo(px+128*k,H/2);x.lineTo(px,H)}else{x.moveTo(px,40*k);x.lineTo(px+128*k,240*k)}x.stroke()}
  x.fillStyle=E.main;x.fillRect(0,H/2-6*k,W,12*k);x.fillRect(0,0,W,10*k);if(!base)for(let i=0;i<16;i++)lit(i*64*k+10*k,20*k,44*k,H-40*k,r()<.35?.22:0)}
 else if(style==='glass'){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,vgShade(E.main,.15));g.addColorStop(1,vgShade(E.main,-.35));x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<W;i+=64*k)for(let j=0;j<H;j+=48*k){x.fillStyle=`rgba(${170+r()*60},${190+r()*50},${215+r()*40},${.06+r()*.14})`;x.fillRect(i+2*k,j+2*k,60*k,44*k);lit(i+2*k,j+2*k,60*k,44*k,r()<.4?.25+r()*.4:0)}
  x.fillStyle=E.trim;for(let i=0;i<W;i+=64*k)x.fillRect(i,0,3*k,H);for(let j=0;j<H;j+=48*k)x.fillRect(0,j,W,2*k);
  if(base){x.fillStyle=v.t.p;x.fillRect(0,0,W,24*k);interior(0,360*k,W,H,0);lit(0,360*k,W,152*k,.55)}else{x.fillStyle=E.trim;x.fillRect(0,0,W,8*k)}}
 else{/* metal panels and louvers */fill(E.main);for(let i=0;i<W;i+=16*k){x.fillStyle=vgShade(E.main,(i/(16*k))%2?-.1:.06);x.fillRect(i,0,15*k,H);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(i+14*k,0,2*k,H)}
  for(let j=40*k;j<H;j+=128*k){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,j,W,22*k);for(let i=0;i<W;i+=32*k)lit(i,j,30*k,22*k,r()<.5?.6:0)}
  if(base){interior(0,330*k,W,H,0);lit(0,330*k,W,182*k,.6);x.fillStyle=v.t.p;x.fillRect(0,312*k,W,16*k)}}
 /* age: grime collecting low on the wall, rain streaks down from the ledges */
 if(style!=='glass'){const ag=x.createLinearGradient(0,H*.62,0,H);ag.addColorStop(0,'rgba(34,29,22,0)');ag.addColorStop(1,'rgba(34,29,22,.2)');x.fillStyle=ag;x.fillRect(0,0,W,H);
  for(let i=0;i<46;i++){const sx=r()*W,sw=(2+r()*9)*k,sh=(24+r()*150)*k,sy=r()*H*.7,s2=x.createLinearGradient(0,sy,0,sy+sh);s2.addColorStop(0,'rgba(28,24,19,.13)');s2.addColorStop(1,'rgba(28,24,19,0)');x.fillStyle=s2;x.fillRect(sx,sy,sw,sh)}}
 const T=vgTex(c),Em=night?vgTex(e):null;return{map:T,em:Em,nm:vgNormFrom(c,VG.mob?2:3),rm:vgTex(gc,null,false)}}
/* a normal map from a painted texture: darker paint reads as recessed (mortar, joints, window reveals) */
function vgNormFrom(c,s){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,[o,ox]=vgCan(w,h),im=ox.createImageData(w,h),q=im.data,L=new Float32Array(w*h);
 for(let i=0;i<w*h;i++)L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
 for(let y=0;y<h;y++){const yu=Math.max(0,y-1)*w,yd=Math.min(h-1,y+1)*w,yr=y*w;for(let x=0;x<w;x++){const dx=(L[yr+(x+1)%w]-L[yr+(x-1+w)%w])*s,dy=(L[yd+x]-L[yu+x])*s,l=Math.sqrt(dx*dx+dy*dy+1),i=(yr+x)*4;q[i]=(-dx/l*.5+.5)*255;q[i+1]=(dy/l*.5+.5)*255;q[i+2]=(1/l*.5+.5)*255;q[i+3]=255}}
 ox.putImageData(im,0,0);return vgTex(o,null,false)}
/* colonnades, spiral ramp towers, hanging banners and the name over the main gate */
function vgExtras(v,scn,M,r,night,E,G){const T=THREE,{N,P,facD,facH,sm,sink}=G,t=v.t,has=k=>E.ex.includes(k);
 const at=(i,dd,h)=>P(i,(facD[i]||0)+dd,h),seg=[];for(let s=0;s<N;s++)if(sm[s]&&facD[s]!=null&&facD[s+1]!=null)seg.push(s);
 const walk=(step,fn)=>{let acc=step/2;for(const s of seg){const a=at(s,0,0),b=at(s+1,0,0),L=Math.hypot(b[0]-a[0],b[2]-a[2]);while(acc<L){const u=acc/L;fn(s,u,a,b,Math.atan2(-(b[2]-a[2]),b[0]-a[0]));acc+=step}acc-=L}};
 const out=(s,u,dd)=>{const a=at(s,dd,0),b=at(s+1,dd,0);return[a[0]+(b[0]-a[0])*u,a[2]+(b[2]-a[2])*u]};
 const hAt=(s,u)=>(facH[s]||0)*(1-u)+(facH[s+1]||0)*u;
 if(has('cols')&&sink<3){const C=[],L=[];walk(4.6,(s,u,a,b,ry)=>{const h=hAt(s,u);if(h<9)return;const hc=Math.min(10,h-2),[x,z]=out(s,u,1.6);C.push({x,z,sy:hc,c:null});L.push({x,y:hc,z,ry,c:null})});
  const cm=M({color:new T.Color(E.trim),roughness:.6}),cg=new T.CylinderGeometry(.5,.58,1,14);cg.translate(0,.5,0);const a=vgInst(cg,cm,C,true);if(a)scn.add(a);
  const lg=new T.BoxGeometry(4.7,1.2,2.4);lg.translate(0,.6,0);const b=vgInst(lg,cm,L,true);if(b)scn.add(b)}
 if(has('banners')){const[c,x]=vgCan(128,512);x.fillStyle=t.p;x.fillRect(0,0,128,512);x.fillStyle=t.s;x.fillRect(0,0,128,26);x.fillRect(0,486,128,26);x.fillStyle=t.s;x.textAlign='center';x.textBaseline='middle';x.font=`900 104px ${vgFont()}`;x.fillText((t.name||'?')[0].toUpperCase(),64,256);
  const bk=vgBk();walk(17,(s,u,a,b)=>{const h=hAt(s,u);if(h<16)return;const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,tx=dx/l*1.7,tz=dz/l*1.7,[x0,z0]=out(s,u,.35),y0=h*.32,y1=h*.86;
   vgQuad(bk,[[x0-tx,y0,z0-tz],[x0+tx,y0,z0+tz],[x0+tx,y1,z0+tz],[x0-tx,y1,z0-tz]],[[1,0],[0,0],[0,1],[1,1]],[x0,0,z0])});
  const m=vgMesh(bk,M({map:vgTex(c),roughness:.8,side:T.DoubleSide}),true);if(m)scn.add(m)}
 if(has('ramps')){const[c,x]=vgCan(512,256);x.fillStyle=E.main;x.fillRect(0,0,512,256);for(let j=-256;j<512;j+=64){x.fillStyle='#24262b';x.beginPath();x.moveTo(0,j);x.lineTo(512,j+64);x.lineTo(512,j+90);x.lineTo(0,j+26);x.fill()}
  for(const q of[.125,.375,.625,.875]){const i=Math.round(q*N)%N;if(!sm[i]||!facD[i])continue;const h=(facH[i]||20)*.9,p=at(i,9,0),tx=vgTex(c);tx.repeat.set(2,h/14);
   const g=new T.Mesh(new T.CylinderGeometry(7.5,7.5,h,36,1,true),M({map:tx,roughness:.85,side:T.DoubleSide}));g.position.set(p[0],h/2,p[2]);g.castShadow=g.receiveShadow=true;scn.add(g);
   const cap=new T.Mesh(new T.CylinderGeometry(7.9,7.9,.8,36),M({color:new T.Color(E.trim)}));cap.position.set(p[0],h+.4,p[2]);scn.add(cap);
   const core=new T.Mesh(new T.CylinderGeometry(3,3,h,16),M({color:0x2b2d33}));core.position.set(p[0],h/2,p[2]);scn.add(core)}}
 /* the stadium's name over the main gate */
 let gi=0;if(!sm[0]||(facH[0]||0)<9)gi=Math.round(N/4);if(sm[gi]&&(facH[gi]||0)>=7){const nm=v.name.toUpperCase(),[c,x]=vgCan(2048,192);x.clearRect(0,0,2048,192);x.textAlign='center';x.textBaseline='middle';vgFit(x,nm,1960,150,900);
  x.lineWidth=10;x.strokeStyle='rgba(0,0,0,.45)';x.strokeText(nm,1024,100);x.fillStyle=E.b==='glass'||E.b==='metal'?'#f4f5f7':E.trim==='#e6e0d4'?t.p:E.trim;x.fillText(nm,1024,100);
  const w=Math.min(70,18+nm.length*2.6),h=w*192/2048,p=at(gi,1.2,0),y0=Math.min((facH[gi]||10)-h-1,Math.max(7,(facH[gi]||10)*.5));
  const m=new T.Mesh(new T.PlaneGeometry(w,h),M({map:vgTex(c),transparent:true,alphaTest:.3,roughness:.5,emissive:night?0xffffff:0x000000,emissiveIntensity:night?.6:0,emissiveMap:night?vgTex(c):null}));
  m.position.set(p[0],y0+h/2+(sink||0)*.0,p[2]);m.lookAt(p[0]*2,y0+h/2,p[2]*2);scn.add(m)}}
function vgBowl(v,scn,M,r,night,ticks,blocked){const T=THREE,t=v.t,f=k=>v.f.includes(k),shape=v.shape,big=v.cap,D=Math.min(62,12+big/2300),hasUp=s=>v.up.includes(s),roofS=(v.f.find(x=>x.startsWith('roof:'))||'roof:').slice(5);
 const SP=vgSpec(v),rk=[.44,.56,.68],rake=rk[0];VN_E=SP.E;
 const N=VG.mob?128:192,TH=i=>i/N*Math.PI*2,P=(i,d,h)=>{const[x,z]=vnRing(TH(i),VN_A+d,VN_B+d);return[x,h,z]};
 const arcC=new Map(),arc=(i,d)=>{const k=Math.round(d*2)/2;let a=arcC.get(k);if(!a){a=[0];let[px,pz]=vnRing(0,VN_A+k,VN_B+k);for(let j=1;j<=N;j++){const[x,z]=vnRing(TH(j),VN_A+k,VN_B+k);a.push(a[j-1]+Math.hypot(x-px,z-pz));px=x;pz=z}arcC.set(k,a)}return a[i]};
 const sd=[...Array(N)].map((_,i)=>vnSide((i+.5)/N*Math.PI*2));
 /* where the first row must start so the stands clear the field (oval bowls sit farther back), or the track */
 let d0=0;{const e=2/VN_E;while(d0<40&&Math.pow(62/(VN_A+d0),e)+Math.pow(30/(VN_B+d0),e)>1)d0+=.5}d0=Math.max(d0,SP.gap);
 /* each side's decks, faded at the corners the way the real building is */
 const RAW=[[],[],[]];for(let i=0;i<N;i++){const s=sd[i],th=(i+.5)/N*Math.PI*2,[x,z]=vnRing(th,VN_A+d0+15,VN_B+d0+15),cw=Math.max(0,Math.min(1,(Math.abs(x)-58)/8,(Math.abs(z)-27)/6));
  for(let k=0;k<3;k++){let d=(SP.S[s]||[])[k]||0;if(k&&!RAW[k-1][i])d=0;if(cw>.5&&(SP.cor==='o'||(SP.cor==='l'&&k>0)))d=0;if(cw>.5&&SP.cor==='m'&&k)d*=.6;RAW[k][i]=d}}
 const SMT=RAW.map(raw=>raw.map((d,i)=>{if(!d)return 0;let s=0;for(let k=-5;k<=5;k++)s+=raw[(i+k+N)%N];return Math.max(d*.5,s/11)}));
 const VD=SMT.map(a=>[...Array(N+1)].map((_,i)=>{const p=a[(i-1+N)%N],q=a[i%N];return p&&q?(p+q)/2:Math.max(p,q)}));
 const sm=SMT[0],K=sd.map((_,s)=>SMT.filter(x=>x[s]>0).length),dv=VD[0].map(d=>d?d0+d:0),suites=big>42000;
 const prof=(i,Kn)=>{const t1=VD[0][i];if(t1<=.3)return null;const a=[[d0,0],[d0,1.6]],k=['pad'],r1=rk[0];
  if(t1>22){const w1=t1*.42,ww=Math.min(1.8,t1*.1),vh=Math.min(1.3,t1*.06),h1=1.6+w1*r1;a.push([d0+w1,h1],[d0+w1+ww,h1],[d0+w1+ww,h1+vh],[d0+t1,h1+vh+(t1-w1-ww)*r1]);k.push('crowd','walk','vom','crowd')}else{a.push([d0+t1,1.6+t1*r1]);k.push('crowd')}
  let back=d0+t1,top=a[a.length-1][1];const T=[];
  for(let n=1;n<Kn;n++){const tn=VD[n][i];if(tn<=.3)break;const ov=Math.min(9,(n===1?t1:VD[n-1][i])*.3),u0=back-ov,zs=top+(n===1&&suites?4.6:3.2),zb=zs+1.6,dt=u0+tn,t2=zb+tn*rk[n];T.push({u0,zs,zb,dt,top:t2,bk:back,tb:top});back=dt;top=t2}
  return{a,k,top:a[a.length-1][1],d:d0+t1,T,F:T.length?back:back+1.5,H:T.length?top+1.4:top+1.2}};
 const PR=[...Array(N+1)].map((_,i)=>prof(i,1)),up=K.map(k=>k>1),upAt=i=>{const p=prof(i,3);return p&&p.T.length?{u0:p.T[p.T.length-1].u0}:{u0:(p?p.d:d0)*.6}};
 const B={pad:vgBk(),crowd:vgBk(),walk:vgBk(),vom:vgBk(),fac:vgBk(),cap:vgBk(),suite:vgBk(),rib:vgBk(),sof:vgBk(),crowdU:vgBk(),roof:vgBk(),end:vgBk(),lite:vgBk(),berm:vgBk(),fill:vgBk(),facU:vgBk(),corn:vgBk(),glass:vgBk(),ledge:vgBk(),plinth:vgBk()};const FS=[],BM=[];
 const tile={pad:[60,1.6],crowd:[22,29.4],walk:[8,1.8],vom:[22,1.3],crowdU:[22,29.4]},uR=d0+12;
 const inH=(p,k)=>{const l=Math.hypot(p[0],p[2])||1;return[-p[0]/l,k,-p[2]/l]},outH=p=>{const l=Math.hypot(p[0],p[2])||1;return[p[0]/l,0,p[2]/l]};
 const tan=(i)=>{const a=P(i+.01,0,0),b=P(i-.01,0,0),l=Math.hypot(a[0]-b[0],a[2]-b[2])||1;return[(a[0]-b[0])/l,0,(a[2]-b[2])/l]};
 let topMax=0,outMax=0;const facD=[],facH=[];
 /* the ground between the field and the first row: a track where there is one, grass otherwise */
 if(d0>1.5)for(let s=0;s<N;s++)vgQuad(B.fill,[P(s,-1,.03),P(s+1,-1,.03),P(s+1,d0+.4,.03),P(s,d0+.4,.03)],[[0,0],[1,0],[1,1],[0,1]],[0,1,0]);
 for(let s=0;s<N;s++){const i=s,j=s+1;if(!sm[s])continue;const A=prof(i,K[s]),C=prof(j,K[s]);if(!A||!C)continue;
  /* lower bowl, piece by piece along the profile */
  let vA=0,vC=0;for(let k=0;k<A.k.length;k++){const kind=A.k[k],a0=A.a[k],a1=A.a[k+1],c0=C.a[k],c1=C.a[k+1];if(!c1)break;const tl=tile[kind]||[10,10],la=Math.hypot(a1[0]-a0[0],a1[1]-a0[1]),lc=Math.hypot(c1[0]-c0[0],c1[1]-c0[1]);
   const p0=P(i,a0[0],a0[1]),p1=P(j,c0[0],c0[1]),p2=P(j,c1[0],c1[1]),p3=P(i,a1[0],a1[1]),U=[[arc(i,uR)/tl[0],vA/tl[1]],[arc(j,uR)/tl[0],vC/tl[1]],[arc(j,uR)/tl[0],(vC+lc)/tl[1]],[arc(i,uR)/tl[0],(vA+la)/tl[1]]];
   if(kind==='pad'||kind==='vom'){U[0][1]=U[1][1]=0;U[2][1]=U[3][1]=1}vgQuad(B[kind],[p0,p1,p2,p3],U,inH(p0,kind==='walk'||kind==='crowd'?1.4:.1));vA+=la;vC+=lc;
   if(kind==='vom'||kind==='pad'){const g0=kind==='pad'?a1:a1,g1=kind==='pad'?c1:c1,hh=kind==='pad'?.75:1;vgQuad(B.glass,[P(i,g0[0],g0[1]),P(j,g1[0],g1[1]),P(j,g1[0],g1[1]+hh),P(i,g0[0],g0[1]+hh)],[[0,0],[1,0],[1,1],[0,1]],inH(p0,0))}}
  /* each deck above: suite glass, the underside, the fascia ribbon, the seats */
  const nT=Math.min(A.T.length,C.T.length);
  for(let n=0;n<nT;n++){const a=A.T[n],c=C.T[n];
   vgQuad(B.suite,[P(i,a.bk,a.tb),P(j,c.bk,c.tb),P(j,c.bk,c.zs),P(i,a.bk,a.zs)],[[arc(i,a.bk)/16,0],[arc(j,c.bk)/16,0],[arc(j,c.bk)/16,1],[arc(i,a.bk)/16,1]],inH(P(i,a.bk,0),0));
   vgQuad(B.sof,[P(i,a.u0,a.zs),P(j,c.u0,c.zs),P(j,c.bk,c.zs),P(i,a.bk,a.zs)],[[0,0],[1,0],[1,1],[0,1]],[0,-1,0]);
   vgQuad(B.rib,[P(i,a.u0,a.zs),P(j,c.u0,c.zs),P(j,c.u0,c.zb),P(i,a.u0,a.zb)],[[arc(i,a.u0)/60,0],[arc(j,c.u0)/60,0],[arc(j,c.u0)/60,1],[arc(i,a.u0)/60,1]],inH(P(i,a.u0,0),0));
   vgQuad(B.glass,[P(i,a.u0,a.zb),P(j,c.u0,c.zb),P(j,c.u0,c.zb+1),P(i,a.u0,a.zb+1)],[[0,0],[1,0],[1,1],[0,1]],inH(P(i,a.u0,0),0));if(s%2===0)BM.push([P(i,a.u0+.4,a.zs),P(i,a.bk,a.zs)]);
   const la=Math.hypot(a.dt-a.u0,a.top-a.zb);vgQuad(B.crowdU,[P(i,a.u0,a.zb),P(j,c.u0,c.zb),P(j,c.dt,c.top),P(i,a.dt,a.top)],[[arc(i,uR+12*(n+1))/22,0],[arc(j,uR+12*(n+1))/22,0],[arc(j,uR+12*(n+1))/22,la/29.4],[arc(i,uR+12*(n+1))/22,la/29.4]],inH(P(i,a.u0,0),1.4))}
  if(!nT){vgQuad(B.cap,[P(i,A.d,A.top),P(j,C.d,C.top),P(j,C.d+1.5,C.top),P(i,A.d+1.5,A.top)],[[0,0],[1,0],[1,1],[0,1]],[0,1,0]);
   vgQuad(B.cap,[P(i,A.d+1.5,A.top),P(j,C.d+1.5,C.top),P(j,C.d+1.5,C.top+1.2),P(i,A.d+1.5,A.top+1.2)],[[0,0],[1,0],[1,.2],[0,.2]],inH(P(i,A.d,0),0))}
  /* outer facade, and an earth berm where the bowl is dug into the ground */
  const fi=A.F,fj=C.F,hi=A.H,hj=C.H,sk=Math.min(SP.sink,hi-2,hj-2);
  const bi=Math.min(12,hi),bj=Math.min(12,hj),oh=outH(P(i,fi,0));FS.push([i,j,fi,fj,hi,hj]);vgQuad(B.fac,[P(i,fi,0),P(j,fj,0),P(j,fj,bj),P(i,fi,bi)],[[arc(i,fi)/24,0],[arc(j,fj)/24,0],[arc(j,fj)/24,bj/12],[arc(i,fi)/24,bi/12]],oh);
  if(hi>12||hj>12)vgQuad(B.facU,[P(i,fi,bi),P(j,fj,bj),P(j,fj,hj),P(i,fi,hi)],[[arc(i,fi)/24,(bi-12)/12],[arc(j,fj)/24,(bj-12)/12],[arc(j,fj)/24,(hj-12)/12],[arc(i,fi)/24,(hi-12)/12]],oh);
  vgQuad(B.corn,[P(i,fi+.7,hi-1.3),P(j,fj+.7,hj-1.3),P(j,fj+.7,hj+.35),P(i,fi+.7,hi+.35)],[[0,0],[1,0],[1,1],[0,1]],oh);vgQuad(B.corn,[P(i,fi,hi+.35),P(j,fj,hj+.35),P(j,fj+.7,hj+.35),P(i,fi+.7,hi+.35)],[[0,0],[1,0],[1,1],[0,1]],[0,1,0]);vgQuad(B.corn,[P(i,fi,hi-1.3),P(j,fj,hj-1.3),P(j,fj+.7,hj-1.3),P(i,fi+.7,hi-1.3)],[[0,0],[1,0],[1,1],[0,1]],[0,-1,0]);
  if(sk>1)vgQuad(B.berm,[P(i,fi+.05,sk),P(j,fj+.05,sk),P(j,fj+sk*2.4,0),P(i,fi+sk*2.4,0)],[[arc(i,fi)/20,0],[arc(j,fj)/20,0],[arc(j,fj)/20,sk/8],[arc(i,fi)/20,sk/8]],[outH(P(i,fi,0))[0],.6,outH(P(i,fi,0))[2]]);
  facD[i]=Math.max(facD[i]||0,fi);facH[i]=Math.max(facH[i]||0,hi);facD[j]=Math.max(facD[j]||0,fj);facH[j]=Math.max(facH[j]||0,hj);
  topMax=Math.max(topMax,hi,hj);outMax=Math.max(outMax,fi+(sk>1?sk*2.4:0),fj+(sk>1?sk*2.4:0));
  /* roof canopies over the top rows */
  if(roofS.includes(sd[s])){const ri=nT?A.T[nT-1].u0-6:d0+(A.d-d0)*.45,rj=nT?C.T[nT-1].u0-6:d0+(C.d-d0)*.45;vgQuad(B.roof,[P(i,fi,hi+8),P(j,fj,hj+8),P(j,rj,hj+5),P(i,ri,hi+5)],[[0,0],[1,0],[1,1],[0,1]],[0,1,0]);
   vgQuad(B.lite,[P(i,ri,hi+4.6),P(j,rj,hj+4.6),P(j,rj+.8,hj+4.9),P(i,ri+.8,hi+4.9)],[[0,0],[1,0],[1,1],[0,1]],[0,-1,0])}
  /* end walls where the bowl or a deck stops */
  for(const[ci,nb,dir,Pp]of[[i,(s-1+N)%N,-1,A],[j,(s+1)%N,1,C]]){const h=tan(ci).map(x=>x*dir);
   if(!sm[nb]){for(let k=0;k<Pp.a.length-1;k++){const a0=Pp.a[k],a1=Pp.a[k+1],run=a1[0]-a0[0],rise=a1[1]-a0[1];
     if(Pp.k[k]==='crowd'&&run>2&&rise>.8){const n=Math.max(2,Math.round(run/.9));for(let m=0;m<n;m++){const x0=a0[0]+run*m/n,x1=a0[0]+run*(m+1)/n,ht=a0[1]+rise*(m+1)/n;vgQuad(B.end,[P(ci,x0,0),P(ci,x1,0),P(ci,x1,ht),P(ci,x0,ht)],[[0,0],[1,0],[1,1],[0,1]],h)}}
     else vgQuad(B.end,[P(ci,a0[0],0),P(ci,a1[0],0),P(ci,a1[0],a1[1]),P(ci,a0[0],a0[1])],[[0,0],[1,0],[1,1],[0,1]],h)}
    if(!Pp.T.length)vgQuad(B.end,[P(ci,Pp.d,0),P(ci,Pp.d+1.5,0),P(ci,Pp.d+1.5,Pp.top+1.2),P(ci,Pp.d,Pp.top)],[[0,0],[1,0],[1,1],[0,1]],h)}
   const keep=sm[nb]?Math.max(0,K[nb]-1):0;
   for(let n=keep;n<Pp.T.length;n++){const a=Pp.T[n],Fb=n?Pp.T[n-1].dt:Pp.d;
    {const run=a.dt-a.u0,rise=a.top-a.zb,n=Math.max(2,Math.round(run/.95));for(let m=0;m<n;m++){const x0=a.u0+run*m/n,x1=a.u0+run*(m+1)/n,ht=a.zb+rise*(m+1)/n;vgQuad(B.end,[P(ci,x0,a.zs),P(ci,x1,a.zs),P(ci,x1,ht),P(ci,x0,ht)],[[0,0],[1,0],[1,1],[0,1]],h)}
     vgQuad(B.end,[P(ci,a.dt-.6,a.top),P(ci,a.dt,a.top),P(ci,a.dt,a.top+1.4),P(ci,a.dt-.6,a.top+1.4)],[[0,0],[1,0],[1,1],[0,1]],h)}
    vgQuad(B.end,[P(ci,Fb,0),P(ci,a.dt,0),P(ci,a.dt,a.zs),P(ci,Fb,a.zs)],[[0,0],[1,0],[1,1],[0,1]],h)}}}
 /* flags along the rim */
 {const fl=[],n=VG.mob?6:12,step=Math.max(1,Math.floor(N/n));for(let s=0;s<N;s+=step){if(!sm[s]||facH[s]==null||facD[s]==null)continue;const q=P(s,facD[s]-.6,facH[s]),pole=new T.Mesh(new T.CylinderGeometry(.08,.1,7,6),M({color:0xc9ccd2,metalness:.6,roughness:.4}));pole.position.set(q[0],q[1]+3.5,q[2]);scn.add(pole);
   const g=new T.PlaneGeometry(4,2.4,10,4);g.translate(2,0,0);const m=new T.Mesh(g,M({color:new T.Color([t.p,t.s,'#f4f4f2'][fl.length%3]),side:T.DoubleSide,roughness:.8}));m.position.set(q[0],q[1]+5.7,q[2]);m.rotation.y=.6;m.castShadow=true;scn.add(m);fl.push([g,g.attributes.position.array.slice(),s*.7])}
  ticks.push(now=>{const tt=now/1000;for(const[g,b0,ph]of fl){const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=b0[i*3];a.setZ(i,(Math.sin(tt*4+x*1.4+ph)*.32+Math.sin(tt*2.3+x+ph)*.1)*(x/4))}a.needsUpdate=true}})}
 /* a concrete plaza between the building and the ring road */
 {const pb=vgBk(),o2=outMax+26;for(let s=0;s<N;s++){if(f('hill')&&sd[s]==='B')continue;const i0=sm[s]?(facD[s]!=null?facD[s]:dv[s]+1.5):5,i1=sm[s]?(facD[s+1]!=null?facD[s+1]:dv[s+1]+1.5):5,a=P(s,i0,.035),b=P(s+1,i1,.035),c=P(s+1,o2,.035),d=P(s,o2,.035);vgQuad(pb,[a,b,c,d],[a,b,c,d].map(q=>[q[0]/7,q[2]/7]),[0,1,0])}
  scn.add(vgMesh(pb,M({map:vgPaverTex(r,t.p),roughness:.92,envMapIntensity:.45,polygonOffset:true,polygonOffsetFactor:-1}),false))}
 /* the outer wall in three dimensions: columns, floor ledges, a stone base, gates and stair towers */
 vgShell(v,scn,M,r,night,{N,P,arc,FS,BM,B,sm,facD,facH,outH,tan,SP,topMax,domed0:f('dome')||f('retract')||f('canopy')});
 /* materials */
 const crowdT=vgCrowdTex(t.p,t.s,.94,pgH(v.id+'cr'),false),rib=vgRibbonTex(v),XE=vgExtOf(v),facB=vgExtTex(XE.b,'b',XE,v,night,r),facT=vgExtTex(XE.u,'u',XE,v,night,r),su=vgSuiteTex(night,r),conc=vgConcTex(r);
 const vomC=(()=>{const[c,x]=vgCan(512,64);x.fillStyle='#8e8e8a';x.fillRect(0,0,512,64);x.fillStyle='#17181b';x.fillRect(90,8,70,56);x.fillRect(346,8,70,56);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,0,512,4);return vgTex(c)})();
 ticks.push((n,dt)=>{rib.offset.x=(rib.offset.x+dt*.00003)%1});
 const add=(m)=>{if(m)scn.add(m)};
 VG.seats.push({p:B.crowd.p,d:1},{p:B.crowdU.p,d:1});const sn=vgSeatNormal();add(vgMesh(B.crowd,M({map:crowdT,normalMap:sn,normalScale:new T.Vector2(.9,.9),roughness:.95})));add(vgMesh(B.crowdU,M({map:crowdT,normalMap:sn,normalScale:new T.Vector2(.9,.9),roughness:.95})));
 /* camera flashes in the crowd at night */
 if(VG.dark&&B.crowd.p.length){const n=VG.mob?160:380,pos=[],col=[],src=B.crowd.p.concat(B.crowdU.p),tri=src.length/9;for(let k=0;k<n;k++){const ti=Math.floor(r()*tri)*9,a=r(),b=r()*(1-a);for(let c=0;c<3;c++)pos.push(src[ti+c]*(1-a-b)+src[ti+3+c]*a+src[ti+6+c]*b+(c===1?.7:0));col.push(0,0,0)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));const ca=new T.Float32BufferAttribute(col,3);g.setAttribute('color',ca);scn.add(new T.Points(g,new T.PointsMaterial({map:vgGlowTex(),size:4.5,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false})));
  const life=new Float32Array(n);ticks.push((now,dt)=>{for(let k=0;k<n;k++){if(life[k]>0)life[k]=Math.max(0,life[k]-dt/80);else if(Math.random()<dt*.00005)life[k]=1;const q=life[k]*6;ca.setXYZ(k,q,q,q*.95)}ca.needsUpdate=true})}
 add(vgMesh(B.pad,M({map:rib,emissive:0xffffff,emissiveMap:rib,emissiveIntensity:night?1.1:.75,roughness:.5}),false));add(vgMesh(B.rib,M({map:rib,emissive:0xffffff,emissiveMap:rib,emissiveIntensity:night?1.1:.75,roughness:.5}),false));
 add(vgMesh(B.walk,M({map:conc})));add(vgMesh(B.vom,M({map:vomC})));add(vgMesh(B.cap,M({map:conc})));add(vgMesh(B.end,M({map:conc,color:0xd0d0cc})));
 const fm=(st,tx)=>M(Object.assign({map:tx.map,roughness:1,roughnessMap:tx.rm,normalMap:tx.nm,normalScale:new T.Vector2(1.1,1.1),metalness:st==='glass'?.55:st==='metal'?.5:st==='steel'?.2:0},tx.em?{emissive:0xffffff,emissiveMap:tx.em,emissiveIntensity:.6}:{}));add(vgMesh(B.fac,fm(XE.b,facB)));add(vgMesh(B.facU,fm(XE.u,facT)));add(vgMesh(B.corn,M({color:new T.Color(XE.u==='glass'||XE.u==='metal'?XE.trim:XE.trim),roughness:.6})));
 add(vgMesh(B.suite,M(Object.assign({map:su.map,roughness:.15,metalness:.6},su.em?{emissive:0xffffff,emissiveMap:su.em,emissiveIntensity:1}:{})),false));
 add(vgMesh(B.sof,M({color:0x3a3c42,roughness:.9}),false));
 add(vgMesh(B.berm,M({map:vgGrassTex?vgGrassTex(r):null,color:vgGrassTex?0xffffff:0x4f7a3a,roughness:.95})));add(vgMesh(B.fill,M({color:f('track')?0x9b4a36:f('blue')?0x2050b4:0x2f7231,roughness:.92,polygonOffset:true,polygonOffsetFactor:1}),false));
 const rf=vgMesh(B.roof,M({color:0xf1f2f4,roughness:.55,metalness:.1,side:T.DoubleSide}));add(rf);
 add(vgMesh(B.lite,vgLampMat(night),false));
 /* light banks on the rim, and the glow at night */
 const domed=f('dome')||f('retract')||f('canopy'),lamps=[];
 if(!domed){for(let s=0;s<N;s+=Math.max(6,Math.round(N/26))){if(!sm[s]||!(sd[s]==='L'||sd[s]==='R'))continue;const ro=roofS.includes(sd[s]);const d=ro?(up[s]?upAt(s).u0-6:dv[s]*.45):facD[s]||dv[s],h=(facH[s]||10)+(ro?4.5:9),q=P(s,d,h);q.base=h-(ro?4.5:9);lamps.push(q)}
  if(lamps.length<4)for(const a of[.25,.75,1.25,1.75]){const i=Math.round(a/2*N)%N;const d=(facD[i]||dv[i]||20)+6,[x,z]=vnRing(a*Math.PI,VN_A+d,VN_B+d),H=topMax+30;scn.add(vgPole(x,z,H,M));lamps.push([x,H+2,z])}
  const lbk=(()=>{const[c,x]=vgCan(256,128);x.fillStyle='#4b4f57';x.fillRect(0,0,256,128);x.strokeStyle='#8d929b';x.lineWidth=5;x.strokeRect(3,3,250,122);x.lineWidth=3;for(let i=0;i<256;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i+32,128);x.moveTo(i+32,0);x.lineTo(i,128);x.stroke()}x.fillStyle='#30333a';for(let i=8;i<256;i+=42)x.fillRect(i,30,26,68);return M({map:vgTex(c),roughness:.6,metalness:.45})})(),stl=M({color:0x6a6e76,roughness:.5,metalness:.5}),V_=new T.Vector3();
  /* each bank: lamps on the front, a steel truss behind, a catwalk under it, and two masts down to the rim */
  for(const p of lamps){const b=new T.Mesh(new T.BoxGeometry(7,3.2,1),[stl,stl,stl,stl,vgLampMat(night),lbk]);b.position.set(p[0],p[1],p[2]);b.lookAt(0,0,0);b.castShadow=true;scn.add(b);
   const cw=new T.Mesh(new T.BoxGeometry(7.4,.15,1.4),stl);cw.position.set(p[0],p[1]-1.75,p[2]);cw.quaternion.copy(b.quaternion);scn.add(cw);
   if(p.base!=null){const ax=V_.set(1,0,0).applyQuaternion(b.quaternion).clone(),bz=new T.Vector3(0,0,-1).applyQuaternion(b.quaternion);ax.y=0;bz.y=0;ax.normalize();bz.normalize();const hgt=p[1]-1.6-p.base;
    if(hgt>.5)for(const sg of[-1,1]){const l=new T.Mesh(new T.CylinderGeometry(.22,.3,hgt,8),stl);l.position.set(p[0]+ax.x*2.9*sg+bz.x*.5,p.base+hgt/2,p[2]+ax.z*2.9*sg+bz.z*.5);l.castShadow=true;scn.add(l);
     const br=new T.Mesh(new T.CylinderGeometry(.1,.1,Math.hypot(hgt,2.9),6),stl);br.position.set(p[0]+ax.x*1.45*sg+bz.x*.5,p.base+hgt/2,p[2]+ax.z*1.45*sg+bz.z*.5);br.lookAt(p[0]+bz.x*.5,p.base,p[2]+bz.z*.5);br.rotateX(Math.PI/2);scn.add(br)}}}}
 if(night&&!domed)for(const p of lamps)vgBeam(scn,p[0],p[1],p[2]);
 if(night)for(const p of lamps){const sp=new T.Sprite(new T.SpriteMaterial({map:vgGlowTex(),color:0xfff6e0,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));sp.position.set(p[0],p[1],p[2]);sp.scale.set(34,34,1);scn.add(sp)}
 if(night&&B.lite.p.length){for(let s=0;s<N;s+=8){if(!roofS.includes(sd[s])||!sm[s])continue;const ri=up[s]?upAt(s).u0-6:dv[s]*.45,p=P(s,ri,(facH[s]||20)+4.6),sp=new T.Sprite(new T.SpriteMaterial({map:vgGlowTex(),color:0xfff6e0,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));sp.position.set(p[0],p[1],p[2]);sp.scale.set(22,22,1);scn.add(sp)}}
 /* dome or canopy */
 if(domed){const rings=10,seg=N/2,dd=outMax,hh=Math.min(48,18+dd*.5),b=vgBk();for(let k=0;k<rings;k++){if(f('retract')&&k>=6)break;const k0=k/rings,k1=(k+1)/rings;for(let s=0;s<seg;s++){const pt=(ss,kk)=>{const th=ss/seg*Math.PI*2,c=Math.cos(kk*Math.PI/2),[x,z]=vnRing(th,(VN_A+dd)*c,(VN_B+dd)*c);return[x,topMax+Math.sin(kk*Math.PI/2)*hh,z]};
   vgQuad(b,[pt(s,k0),pt(s+1,k0),pt(s+1,k1),pt(s,k1)],[[s/4,k0*6],[(s+1)/4,k0*6],[(s+1)/4,k1*6],[s/4,k1*6]],[0,1,0])}}
  const dt_=(()=>{const[c,x]=vgCan(128,128);x.fillStyle=f('canopy')?'#dfeaf5':'#eceef1';x.fillRect(0,0,128,128);x.strokeStyle=f('canopy')?'#5b6470':'#b9bdc4';x.lineWidth=f('canopy')?5:2;x.strokeRect(0,0,128,128);return vgTex(c)})();
  const dm=vgMesh(b,M({map:dt_,side:T.DoubleSide,roughness:.4,metalness:.15,transparent:f('canopy'),opacity:f('canopy')?.38:1}),false,true);if(dm){dm.castShadow=false;scn.add(dm)}}
 /* video boards */
 const iA=N/2,dA=(facD[iA]||dv[iA]||10),hA=facH[iA]||10,JB=vgJumbo(v,VG.mob?768:1024,VG.mob?330:440),boardT=JB.tex,bm=new T.MeshStandardMaterial({map:boardT,emissive:0xffffff,emissiveMap:boardT,emissiveIntensity:night?1.25:.95,roughness:.4}),mk=M({color:0x24262b,metalness:.4,roughness:.6});
 ticks.push(n=>JB.tick(n));
 if(domed){const w=Math.min(55,30+big/4000),h=w*.42,g=new T.Mesh(new T.BoxGeometry(w,h,w*.55),[bm,bm,mk,mk,bm,bm]);g.position.set(0,Math.max(24,topMax*.5)+h/2,0);g.castShadow=true;scn.add(g)}
 else{const bk=(()=>{const[c,x]=vgCan(1024,448);x.fillStyle='#3b3e45';x.fillRect(0,0,1024,448);for(let i=0;i<1024;i+=32){x.fillStyle=(i/32)%2?'#41454d':'#363940';x.fillRect(i,0,30,448);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(i+30,0,2,448)}
  x.fillStyle=t.p;x.fillRect(0,0,1024,40);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(0,40,1024,3);for(const yy of[150,300]){x.fillStyle='#24262b';x.fillRect(0,yy,1024,14);x.fillStyle='#8c9097';for(let i=0;i<1024;i+=24)x.fillRect(i,yy-22,3,22);x.fillRect(0,yy-22,1024,3)}
  for(const xx of[120,512,900]){x.fillStyle='#2b2e34';x.fillRect(xx-30,330,60,100);x.fillStyle='#d9a441';x.fillRect(xx-30,330,60,5)}x.globalCompositeOperation='multiply';x.globalAlpha=.4;x.drawImage(vgNoise(256,r,170,255),0,0,1024,448);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  return M({map:vgTex(c),roughness:.7,metalness:.35})})();
  const w=Math.min(64,24+big/2800),h=w*.43,x0=-(VN_A+dA+5),g=new T.Mesh(new T.BoxGeometry(3,h,w),[bm,bk,mk,mk,mk,mk]);g.position.set(x0,Math.max(hA,8)+2+h/2,0);g.castShadow=true;scn.add(g);
  for(const zz of[-w*.3,w*.3]){const l=new T.Mesh(new T.BoxGeometry(2,Math.max(hA,8)+2,2),mk);l.position.set(x0-1,(Math.max(hA,8)+2)/2,zz);l.castShadow=true;scn.add(l)}
  if(t.stage==='pro'&&PR[0]){const g2=g.clone();g2.position.x=VN_A+(facD[0]||dv[0])+5;g2.rotation.y=Math.PI;scn.add(g2)}}
 /* press box on the home sideline, with the stadium's name on its back */
 if(!domed){const iL=Math.round(N*.75),dL=facD[iL]||dv[iL]||20,hL=facH[iL]||20,pw=Math.min(90,40+big/2500),ph=big>70000?15:11,su2=vgSuiteTex(night,r),[sc_,sx_]=vgCan(1024,128);sx_.fillStyle='#e9ebee';sx_.fillRect(0,0,1024,128);sx_.fillStyle=t.p;sx_.fillRect(0,100,1024,28);sx_.fillStyle=vgShade(t.p,-.2);sx_.textAlign='center';sx_.textBaseline='middle';vgFit(sx_,v.name.toUpperCase(),960,70,900);sx_.fillText(v.name.toUpperCase(),512,52);
  const sign=vgTex(sc_);sign.wrapS=sign.wrapT=T.ClampToEdgeWrapping;const wall=M({color:0xdfe2e6,roughness:.6}),glassM=M(Object.assign({map:su2.map,roughness:.15,metalness:.6},su2.em?{emissive:0xffffff,emissiveMap:su2.em}:{}));su2.map.repeat.set(pw/14,2);if(su2.em)su2.em.repeat.set(pw/14,2);
  const pb=new T.Mesh(new T.BoxGeometry(pw,ph,10),[wall,wall,M({color:0x8c9097}),wall,glassM,M({map:sign,roughness:.6})]);pb.position.set(0,hL+ph/2-1,-(VN_B+dL-5));pb.castShadow=pb.receiveShadow=true;scn.add(pb);
  for(const xx of[-pw*.3,pw*.1]){const a=new T.Mesh(new T.CylinderGeometry(.15,.15,7,6),M({color:0x9a9da3}));a.position.set(xx,hL+ph+2.5,-(VN_B+dL-6));scn.add(a)}topMax=Math.max(topMax,hL+ph)}
 /* landmarks */
 vgLandmarks(v,scn,M,r,night,ticks,{dv,facD,facH,N,P,topMax,outMax,sd,sm});
 vgExtras(v,scn,M,r,night,XE,{N,P,facD,facH,sm,sink:SP.sink});
 blocked.push((x,z,p)=>{const k=Math.max(Math.abs(x)/(VN_A+outMax+30+p),Math.abs(z)/(VN_B+outMax+30+p));return k<1});
 return{ext:VN_A+outMax,outMax,topMax,dome:f('dome')||f('retract'),N,P,dL:dv[Math.round(N*.75)]||D,dA:dv[N/2]||dv[0]||D,rake}}
function vgShell(v,scn,M,r,night,G){const T=THREE,{N,P,arc,FS,BM,B,SP}=G,E=vgExtOf(v),st=E.b,stU=E.u,t=v.t;
 /* columns: lined up with the piers painted on the wall, so the paint and the solid line up */
 const off={brick:.3,classic:.56,stone:.3,concrete:.4,steel:.5,glass:.04,metal:.04}[st]||.3,sp=6,heavy=!(st==='glass'||st==='metal'),
  pw=heavy?(st==='steel'?.75:.95):.22,pd=heavy?(st==='steel'?.95:.75):.6,cB=st==='brick'?E.trim:st==='steel'?vgShade(E.main,-.15):st==='glass'||st==='metal'?E.trim:vgShade(E.main,.06),
  cU=stU==='brick'?vgShade(E.main,-.12):stU==='glass'||stU==='metal'?E.trim:stU==='steel'?vgShade(E.main,-.15):vgShade(E.main,.04),cols=[],gates=[];
 for(const[i,j,fi,fj,hi,hj]of FS){const ua=arc(i,fi),ub=arc(j,fj);if(!(ub>ua))continue;const a=P(i,fi,0),b=P(j,fj,0),dx=b[0]-a[0],dz=b[2]-a[2],ry=Math.atan2(-dz,dx),L=Math.hypot(dx,dz)||1;
  let on=[dz/L,-dx/L];{const m=[(a[0]+b[0])/2,(a[2]+b[2])/2];if(on[0]*m[0]+on[1]*m[1]<0)on=[-on[0],-on[1]]}
  for(let m=Math.ceil((ua-off)/sp);m*sp+off<ub;m++){const u=(m*sp+off-ua)/(ub-ua),h=hi+(hj-hi)*u;if(h<4)continue;const x=a[0]+dx*u+on[0]*(pd/2-.05),z=a[2]+dz*u+on[1]*(pd/2-.05),hb=Math.min(12,h);
   cols.push({x,z,y:0,ry,sx:pw,sy:hb-.02,sz:pd,c:cB});if(h>12.5)cols.push({x,z,y:hb,ry,sx:pw*.9,sy:h-hb-.25,sz:pd*.9,c:cU})}
  /* a floor ledge where the ground level meets the upper wall, a band halfway up tall walls, and a granite base */
  const ring=(y,d,th,bk)=>{const qa=P(i,fi,y),qb=P(j,fj,y),oa=P(i,fi+d,y),ob=P(j,fj+d,y),up=y+th,o=[on[0],0,on[1]];
   vgQuad(bk,[[oa[0],y,oa[2]],[ob[0],y,ob[2]],[ob[0],up,ob[2]],[oa[0],up,oa[2]]],[[0,0],[L/4,0],[L/4,1],[0,1]],o);
   vgQuad(bk,[[qa[0],up,qa[2]],[qb[0],up,qb[2]],[ob[0],up,ob[2]],[oa[0],up,oa[2]]],[[0,0],[L/4,0],[L/4,1],[0,1]],[0,1,0]);
   vgQuad(bk,[[qa[0],y,qa[2]],[qb[0],y,qb[2]],[ob[0],y,ob[2]],[oa[0],y,oa[2]]],[[0,0],[L/4,0],[L/4,1],[0,1]],[0,-1,0])};
  const hm=Math.min(hi,hj);if(hm>14)ring(11.7,heavy?1.25:.9,.55,B.ledge);if(hm>27)ring(heavy?24:23.6,heavy?1:.7,.4,B.ledge);if(hm>3&&(SP.sink||0)<2)ring(0,.45,.9,B.plinth)}
 const g=new T.BoxGeometry(1,1,1);g.translate(0,.5,0);const cm=vgInst(g,M({color:0xffffff,roughness:heavy?.8:.35,metalness:heavy?0:.5}),cols,true);if(cm)scn.add(cm);
 const add=m=>{if(m)scn.add(m)};
 add(vgMesh(B.ledge,M({map:vgConcTex(r,heavy?vgShade(E.trim,-.05):'#d9dde2'),roughness:.75})));
 add(vgMesh(B.plinth,M({map:vgConcTex(r,'#6d6a66'),roughness:.7})));
 /* glass rails in the stands */
 add(vgMesh(B.glass,new T.MeshStandardMaterial({color:0xcfe3ef,roughness:.08,metalness:.2,transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false}),false,false));
 /* steel raker beams under the upper decks */
 {const L=[];for(const[p,q]of BM){const dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz);if(l<2)continue;L.push({x:(p[0]+q[0])/2,y:p[1]-.75,z:(p[2]+q[2])/2,ry:Math.atan2(-dz,dx),sx:l,sy:.75,sz:.4})}
  const bg=new T.BoxGeometry(1,1,1);bg.translate(0,.5,0);add(vgInst(bg,M({color:0x4a4d54,roughness:.7,metalness:.3}),L,false))}
 /* gates: a framed opening with a canopy and a lettered sign, spaced around the building */
 if(FS.length>8){const tot=FS.length,want=Math.max(4,Math.min(8,Math.round(tot/24))),gm=M({color:new T.Color(heavy?E.trim:'#2a2d33'),roughness:.65}),dark=M({color:0x15161a,roughness:.9,emissive:night?0xffc27a:0x000000,emissiveIntensity:night?.35:0}),can=M({color:0x2b2e34,roughness:.5,metalness:.4});
  let made=0;for(let k=0;k<want;k++){const e=FS[Math.floor((k+.5)/want*tot)];if(!e)continue;const[i,j,fi,fj,hi,hj]=e;if(Math.min(hi,hj)<9)continue;
   const a=P(i,fi,0),b=P(j,fj,0),dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz)||1;let on=[dz/L,-dx/L];if(on[0]*a[0]+on[1]*a[2]<0)on=[-on[0],-on[1]];
   const grp=new T.Group();grp.position.set((a[0]+b[0])/2,0,(a[2]+b[2])/2);grp.rotation.y=Math.atan2(on[0],on[1]);
   const bx=(w,h,d,x,y,z,m)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;grp.add(q)};
   bx(1.4,7.6,2.6,-5.6,3.8,1.2,gm);bx(1.4,7.6,2.6,5.6,3.8,1.2,gm);bx(12.6,1.8,2.6,0,8.5,1.2,gm);bx(9.8,6.8,.2,0,3.4,.15,dark);
   for(const xx of[-2.5,0,2.5]){bx(.18,6.8,.18,xx,3.4,.35,can)}bx(15,.35,4.6,0,7.55,2.6,can);
   const L2=String.fromCharCode(65+made),[c,x]=vgCan(512,96);x.fillStyle=heavy?E.trim:'#2a2d33';x.fillRect(0,0,512,96);x.fillStyle=t.p;x.fillRect(0,0,96,96);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font="900 64px "+vgFont();x.fillText(L2,48,52);
   x.fillStyle=heavy?vgShade(t.p,-.2):'#f2f3f5';vgFit(x,'GATE '+L2,380,56,900);x.textAlign='left';x.fillText('GATE '+L2,120,52);
   const sg=new T.Mesh(new T.PlaneGeometry(10,1.9),M({map:vgTex(c),roughness:.6,emissive:night?0xffffff:0x000000,emissiveMap:night?vgTex(c):null,emissiveIntensity:night?.5:0}));sg.position.set(0,8.5,2.52);grp.add(sg);
   
   scn.add(grp);made++}}
 /* stair towers at the corners, unless the building already has its spiral ramps */
 if(!E.ex.includes('ramps')&&!G.domed0&&G.topMax>17){const tw=M({map:vgConcTex(r,heavy?E.main:E.trim),roughness:.85}),sl=M({color:0x1d232b,roughness:.2,metalness:.5,emissive:night?0xffd9a0:0x000000,emissiveIntensity:night?.45:0}),cap=M({color:new T.Color(E.trim),roughness:.6});
  for(const q of[.125,.375,.625,.875]){const e=FS.find(z=>z[0]>=Math.round(q*N));if(!e)continue;const[i,j,fi,fj,hi,hj]=e,h=Math.max(hi,hj);if(h<14)continue;
   const a=P(i,fi,0),b=P(j,fj,0),dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz)||1;let on=[dz/L,-dx/L];if(on[0]*a[0]+on[1]*a[2]<0)on=[-on[0],-on[1]];
   const grp=new T.Group();grp.position.set(a[0]+on[0]*3.4,0,a[2]+on[1]*3.4);grp.rotation.y=Math.atan2(on[0],on[1]);
   const body=new T.Mesh(new T.BoxGeometry(9,h+2.5,7),tw);body.position.y=(h+2.5)/2;body.castShadow=body.receiveShadow=true;grp.add(body);
   const slot=new T.Mesh(new T.BoxGeometry(2.4,h-3,.3),sl);slot.position.set(0,(h-3)/2+2.2,3.55);grp.add(slot);
   for(let y=4;y<h;y+=3.6){const fl=new T.Mesh(new T.BoxGeometry(2.6,.22,.4),cap);fl.position.set(0,y,3.6);grp.add(fl)}
   const top=new T.Mesh(new T.BoxGeometry(9.6,.8,7.6),cap);top.position.y=h+2.9;grp.add(top);scn.add(grp)}}}
function vgPlayerParts(){const T=THREE;
 /* each piece: geometry, position, a shade multiplied into the team colour, an optional scale and rotation */
 const merge=list=>{const pos=[],nor=[],col=[];for(const[g0,x,y,z,sh,sc,rot]of list){let g=g0.index?g0.toNonIndexed():g0;const m=new T.Matrix4(),q=new T.Quaternion();if(rot)q.setFromEuler(new T.Euler(rot[0],rot[1],rot[2],rot[3]||"XYZ"));m.compose(new T.Vector3(x,y,z),q,new T.Vector3(...(sc||[1,1,1])));g.applyMatrix4(m);
   const p=g.attributes.position.array,nn=g.attributes.normal.array;for(let i=0;i<p.length;i++){pos.push(p[i]);nor.push(nn[i])}const c=Array.isArray(sh)?sh:[sh,sh,sh];for(let i=0;i<p.length/3;i++)col.push(c[0],c[1],c[2])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));return g};
 const C=(rt,rb,h,s)=>new T.CylinderGeometry(rt,rb,h,s||12),S=(rad,w,h)=>new T.SphereGeometry(rad,w||14,h||10),B=(a,b,c)=>new T.BoxGeometry(a,b,c);
 const torso=merge([
  [C(.235,.18,.56,16),0,1.24,0,1,[.66,1,1]],            /* chest down to the belt */
  [S(.3,18,10),0,1.5,0,1,[.62,.4,1.27]],                /* shoulder pads */
  [S(.13,10,8),.02,1.47,.3,1,[1,.8,1]],[S(.13,10,8),.02,1.47,-.3,1,[1,.8,1]],
  [C(.17,.17,.05,16),0,1.03,0,.22,[.7,1,1]],            /* belt */
  [B(.02,.12,.09),.16,1.32,0,.92],[B(.02,.1,.08),-.16,1.32,0,.92]]);  /* numbers, front and back */
 const pel=merge([[C(.19,.2,.2,14),0,.97,0,1,[.72,1,1]]]);
 const leg=merge([
  [C(.1,.078,.46,12),0,-.23,0,1],[S(.085,10,8),.035,-.46,0,1,[1,1.1,1]],    /* thigh and knee pad */
  [C(.068,.052,.42,10),0,-.68,0,[.18,.18,.2]],                               /* sock */
  [B(.27,.09,.11),.05,-.93,0,[.08,.08,.09]],[B(.27,.02,.115),.05,-.975,0,[.85,.85,.85]]]);   /* cleat and sole */
 const arm=merge([
  [C(.09,.085,.14,12),0,-.07,0,1],                                         /* sleeve */
  [C(.064,.055,.2,10),0,-.24,0,[.16,.16,.17]],[S(.06,8,6),0,-.35,0,[.16,.16,.17]],   /* arm sleeve and elbow */
  [C(.055,.045,.25,10),.125*0.479,-.35-.125*0.878,0,[.16,.16,.17],null,[0,0,0.5]],[S(.058,10,8),.29*0.479,-.35-.29*0.878,0,[.95,.95,.95],[1.1,1.35,.8],[0,0,0.5]]]);  /* forearm and glove */
 const helm=merge([[S(.16,18,14),-.01,1.79,0,1,[1.12,1,.96]],[C(.15,.15,.06,16),-.01,1.72,0,1,[1.1,1,.95]]]);            /* shell, rim and a centre stripe */
 const head=merge([[C(.075,.085,.16,12),0,1.6,0,1],[S(.095,12,10),.075,1.74,0,1,[.8,1,.85]],
  ...[1.69,1.75].map(y=>[new T.TorusGeometry(.15,.011,5,16,Math.PI),.03,y,0,[.62,.62,.64],[1,1,1],[Math.PI/2,Math.PI/2,0,"YXZ"]]),
  [B(.012,.13,.012),.185,1.72,0,[.62,.62,.64]],[new T.TorusGeometry(.12,.009,4,12,Math.PI),.02,1.64,0,[.62,.62,.64],[1,1,1],[Math.PI/2,Math.PI/2,0,"YXZ"]]]);
 return{torso,pel,leg,arm,helm,head}}
function vgLampMat(on){return new THREE.MeshBasicMaterial({color:on?new THREE.Color(0xfffcf2).multiplyScalar(VG.dark?2.4:1.6):new THREE.Color(0xbfc3c8)})}
let vgBM=null;const vgBeamMat=()=>vgBM||(vgBM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.FrontSide,uniforms:{a:{value:.05}},vertexShader:"varying float v;varying vec3 n,w;void main(){v=uv.y;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);w=-p.xyz;gl_Position=projectionMatrix*p;}",fragmentShader:"uniform float a;varying float v;varying vec3 n,w;void main(){float ln=dot(n,n),lw=dot(w,w);if(!(ln>1e-8)||!(lw>1e-8))discard;float e=clamp(abs(dot(n,w))*inversesqrt(ln*lw),0.,1.),q=clamp(v,0.,1.),k=a*e*e*q*q;if(!(k>=0.&&k<10.))discard;gl_FragColor=vec4(vec3(1.,.95,.84)*k,1.);}"}));
function vgBeam(scn,x,y,z){const L=new THREE.Vector3(x,y,z),tg=new THREE.Vector3(-x*.3,0,-z*.3),dir=L.clone().sub(tg),len=dir.length(),c=new THREE.Mesh(new THREE.ConeGeometry(len*.075,len,20,1,true),vgBeamMat());c.position.copy(L.clone().add(tg).multiplyScalar(.5));c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());c.renderOrder=2;scn.add(c)}
function vgSeatNormal(){const[c,x]=vgCan(64,1024),rh=32,enc=(a,b,d)=>`rgb(${Math.round((a*.5+.5)*255)},${Math.round((b*.5+.5)*255)},${Math.round((d*.5+.5)*255)})`;for(let j=0;j<32;j++){const y0=j*rh;x.fillStyle=enc(0,.3,.95);x.fillRect(0,y0,64,rh*.5);x.fillStyle=enc(0,-.72,.69);x.fillRect(0,y0+rh*.5,64,rh*.36);x.fillStyle=enc(0,-.25,.97);x.fillRect(0,y0+rh*.86,64,rh*.14)}x.fillStyle=enc(0,0,1);x.fillRect(0,0,5,1024);const T=vgTex(c,null,false);return T}
function vgPole(x,z,H,M){const g=new THREE.Mesh(new THREE.CylinderGeometry(.45,.8,H,8),M({color:0x7a7d84,metalness:.5,roughness:.5}));g.position.set(x,H/2,z);g.castShadow=true;return g}

function vgGlow(scn,x,y,z,s,col){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:vgGlowTex(),color:col||0xfff6e0,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));sp.position.set(x,y,z);sp.scale.set(s,s,1);scn.add(sp);return sp}
function vgLandmarks(v,scn,M,r,night,ticks,G){const T=THREE,f=k=>v.f.includes(k),iA=G.N/2,dA=G.facD[iA]||G.dv[iA]||12,hA=G.facH[iA]||20,sand=M({color:0xd6c39a,roughness:.9});
 if(f('peri')){const x=-(VN_A+dA+4),w=VN_B+G.outMax*.55,h=hA+12;for(let i=0;i<=12;i++){const z=-w+i*2*w/12,p=new T.Mesh(new T.BoxGeometry(3,h-6,2.6),sand);p.position.set(x,(h-6)/2,z);p.castShadow=p.receiveShadow=true;scn.add(p)}
  const l=new T.Mesh(new T.BoxGeometry(4,6,2*w+3),sand);l.position.set(x,h-3,0);l.castShadow=true;scn.add(l);const tb=new T.Mesh(new T.CylinderGeometry(1.6,1,2.5,12),M({color:0x9a7b3c,metalness:.6,roughness:.4}));tb.position.set(x,h+1.2,0);scn.add(tb);
  const fl=new T.Mesh(new T.ConeGeometry(1.2,4,10),new T.MeshBasicMaterial({color:0xffa030}));fl.position.set(x,h+4.2,0);scn.add(fl);const gl=vgGlow(scn,x,h+4.5,0,night?28:12,0xffa040);ticks.push(n=>{const k=.85+Math.sin(n/90)*.08+Math.sin(n/37)*.06;fl.scale.set(1,k,1);gl.scale.set((night?28:12)*k,(night?28:12)*k,1)})}
 if(f('rotunda')){const x=-(VN_A+G.outMax+18),fa=vgFacadeTex({...v,open:1900,id:v.id+'r'},night),c=new T.Mesh(new T.CylinderGeometry(14,14,30,40,1,true),M(Object.assign({map:fa.map},fa.em?{emissive:0xffffff,emissiveMap:fa.em,emissiveIntensity:.8}:{})));fa.map.repeat.set(4,2.5);if(fa.em)fa.em.repeat.set(4,2.5);c.position.set(x,15,0);c.castShadow=c.receiveShadow=true;scn.add(c);
  const d=new T.Mesh(new T.SphereGeometry(14.5,40,16,0,Math.PI*2,0,Math.PI/2),M({color:0x7c8f88,metalness:.5,roughness:.45}));d.position.set(x,30,0);d.castShadow=true;scn.add(d)}
 if(f('mural')){const x=-(VN_A+G.outMax+170),mt=vgMuralTex(),wt=vgWinTex(r,night,'#b8ab90'),side=M(Object.assign({map:wt.map},wt.em?{emissive:0xffffff,emissiveMap:wt.em}:{})),g=new T.Mesh(vgBoxUV(30,92,70,16,32),[M({map:mt,roughness:.8}),side,M({color:0x6e665a}),side,side,side]);g.position.set(x,46,0);g.castShadow=g.receiveShadow=true;scn.add(g)}
 if(f('lighthouse')){const x=VN_A+(G.facD[0]||G.dv[0]||20)+9,H=G.topMax+26,tw=new T.Mesh(new T.CylinderGeometry(2.4,3.4,H,24),M({color:0xf2f2ee}));tw.position.set(x,H/2,-6);tw.castShadow=true;scn.add(tw);
  const band=new T.Mesh(new T.CylinderGeometry(2.75,2.85,3,24),M({color:0x1f3b73}));band.position.set(x,H*.62,-6);scn.add(band);const ln=new T.Mesh(new T.CylinderGeometry(2.6,2.6,4,16),new T.MeshStandardMaterial({color:0x334,emissive:0xfff0b0,emissiveIntensity:night?2:.6}));ln.position.set(x,H+2,-6);scn.add(ln);
  const cap=new T.Mesh(new T.ConeGeometry(3,3,16),M({color:0x2a2c30}));cap.position.set(x,H+5.5,-6);scn.add(cap);if(night)vgGlow(scn,x,H+2,-6,40,0xfff0b0)}
 if(f('hill')){const b=vgBk();for(let s=0;s<G.N;s++){if(G.sd[s]!=='B')continue;const h=d=>.4+d*.33;vgQuad(b,[G.P(s,0,h(0)),G.P(s+1,0,h(0)),G.P(s+1,38,h(38)),G.P(s,38,h(38))],[[s/6,0],[(s+1)/6,0],[(s+1)/6,1.4],[s/6,1.4]],[-1,2,0])}
  const ht=vgHillTex(v),m=vgMesh(b,M({map:ht,roughness:.95}));if(m)scn.add(m)}
 if(f('rockm')){const x0=VN_A+8,pts=[[0,-9],[14,-9],[14,-6],[6,0],[14,6],[14,9],[0,9],[0,6],[8,3.5],[8,-3.5],[0,-6],[0,-9]],L=[];for(let k=0;k<pts.length-1;k++){const[a,b]=pts[k],[c,d]=pts[k+1],n=Math.ceil(Math.hypot(c-a,d-b)/.7);for(let q=0;q<n;q++){const dx=a+(c-a)*q/n,y=b+(d-b)*q/n;L.push({x:x0+dx,y:.4+(dx+8)*.33,z:y,sx:.55+r()*.25,c:0xf4f4f0})}}
  const m=vgInst(new T.DodecahedronGeometry(.6),M({color:0xffffff,roughness:.7}),L,true);if(m)scn.add(m)}}
function vgHillTex(v){const S=512,[c,x]=vgCan(S,S),r=vgRnd(pgH(v.id+'hill'));x.fillStyle='#4f7f3c';x.fillRect(0,0,S,S);x.globalAlpha=.5;x.drawImage(vgNoise(128,r,40,120),0,0,S,S);x.globalAlpha=1;
 for(let i=0;i<900;i++){const px=r()*S,py=r()*S;if(r()<.15){x.fillStyle=['#d33','#36c','#eee','#fc3',v.t.p][Math.floor(r()*5)];x.fillRect(px,py,14,9)}x.fillStyle=r()<.6?v.t.p:r()<.5?'#fff':'#333';x.fillRect(px+3,py+2,6,7);x.fillStyle='#d9a77e';x.beginPath();x.arc(px+6,py,3,0,7);x.fill()}return vgTex(c)}

/* the field, the area around it, goalposts, players and benches */
function vgField(v,scn,M,r,night,S,ticks){const T=THREE,t=v.t,hs=t.stage==='hs',f=k=>v.f.includes(k);
 const[c,x]=vgCan(1024,560),X=xx=>(xx+64)/128*1024,Z=zz=>(zz+35)/70*560,g=f('blue')?'#2050b4':'#2f7231';x.fillStyle=g;x.fillRect(0,0,1024,560);x.globalAlpha=.3;x.globalCompositeOperation='overlay';x.drawImage(vgNoise(256,r,60,200),0,0,1024,560);x.globalCompositeOperation='source-over';x.globalAlpha=1;
 x.fillStyle='rgba(255,255,255,.9)';x.fillRect(X(-62),Z(-28.7),X(62)-X(-62),Z(-26.65)-Z(-28.7));x.fillRect(X(-62),Z(26.65),X(62)-X(-62),Z(28.7)-Z(26.65));x.fillRect(X(-62),Z(-28.7),X(-60)-X(-62),Z(28.7)-Z(-28.7));x.fillRect(X(60),Z(-28.7),X(62)-X(60),Z(28.7)-Z(-28.7));
 x.fillStyle=t.p;x.globalAlpha=.45;x.fillRect(X(-25),Z(-35),X(25)-X(-25),Z(-29.5)-Z(-35));x.fillStyle='#ddd';x.fillRect(X(-25),Z(29.5),X(25)-X(-25),Z(35)-Z(29.5));x.globalAlpha=1;
 const ap=new T.Mesh(new T.PlaneGeometry(128,70),M({map:vgTex(c),roughness:.92,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));ap.rotation.x=-Math.PI/2;ap.position.y=.04;ap.receiveShadow=true;scn.add(ap);
 const ftx=vgFieldTex(v),fl=new T.Mesh(new T.PlaneGeometry(120,53.333),M({map:ftx,roughnessMap:ftx.userData.rough,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));fl.rotation.x=-Math.PI/2;fl.position.y=.08;fl.receiveShadow=true;scn.add(fl);scn.userData.turf=fl;
 /* goalposts */
 const yel=M({color:0xffd21f,roughness:.4,metalness:.3,emissive:night?0x332800:0}),cyl=(rr,h,xx,yy,zz,rz,rx)=>{const m=new T.Mesh(new T.CylinderGeometry(rr,rr,h,10),yel);m.position.set(xx,yy,zz);if(rz)m.rotation.z=rz;if(rx)m.rotation.x=rx;m.castShadow=true;scn.add(m)};
 for(const s of[-1,1]){const gx=s*60.3;cyl(.18,3.4,s*61.8,1.7,0);cyl(.15,1.6,s*61,3.4,0,Math.PI/2);cyl(.12,6.17,gx,3.4,0,0,Math.PI/2);for(const z of[-3.08,3.08])cyl(.08,10,gx,8.4,z)}
 for(const s of[-1,1]){const pd=new T.Mesh(new T.CylinderGeometry(.42,.42,2.1,14),M({color:new T.Color(t.p),roughness:.75}));pd.position.set(s*61.8,1.05,0);pd.castShadow=true;scn.add(pd)}
 if(!hs){const P_=vgPerson(),bn=[],cm=[],ppl=[],pol=[];
  for(const zs of[-1,1]){const zz=zs*33.4;for(let x0=-22;x0<=22;x0+=5.6)bn.push({x:x0,z:zz,ry:0,c:zs<0?t.p:'#7d828a'});
   for(const xx of[-30,0,30]){cm.push({x:xx+2.2,z:zs*32.2,ry:zs<0?0:Math.PI});ppl.push({x:xx+2.2,z:zs*32.9,ry:zs<0?Math.PI:0,c:'#22252b'})}}
  for(const xs of[-1,1])for(let k=0;k<9;k++){ppl.push({x:xs*(63.4+(k%2)*.8),z:-20+k*5+(r()-.5)*2,ry:xs<0?-Math.PI/2:Math.PI/2,c:'#2b2e34'})}
  const bg=new T.BoxGeometry(5.2,.12,.5);bg.translate(0,.48,0);const bm2=vgInst(bg,M({color:0xffffff,roughness:.45,metalness:.5}),bn,true);if(bm2)scn.add(bm2);
  const bb=new T.BoxGeometry(5.2,.5,.08);bb.translate(0,.78,.27);const bm3=vgInst(bb,M({color:0xffffff,roughness:.6}),bn,true);if(bm3)scn.add(bm3);
  const camG=vgMerge([[new T.BoxGeometry(.5,.45,.9),0,1.6,0],[new T.CylinderGeometry(.13,.16,.6,10).rotateX(Math.PI/2),0,1.62,-.7],[new T.CylinderGeometry(.03,.03,1.5,4),0,.75,0],[new T.CylinderGeometry(.03,.03,1.6,4).rotateZ(.35),.27,.72,0],[new T.CylinderGeometry(.03,.03,1.6,4).rotateZ(-.35),-.27,.72,0]]);
  const cmM=vgInst(camG,M({color:0x1c1d21,roughness:.5,metalness:.4}),cm,true);if(cmM)scn.add(cmM);
  if(!VG.game)for(const xx of[-5,5,-5]){pol.push({x:xx,z:31.6,ry:0})}
  const pp=vgInst(P_,M({color:0xffffff,roughness:.85}),ppl,true);if(pp)scn.add(pp);
  if(pol.length){const pg2=vgMerge([[new T.CylinderGeometry(.04,.04,2.4,6),0,1.2,0],[new T.BoxGeometry(.05,.5,.36),0,2.3,0]]);const pmm=vgInst(pg2,M({color:0xff6a00,roughness:.5,emissive:night?0x331100:0}),pol,true);if(pmm)scn.add(pmm);
   const ch=new T.Mesh(new T.BoxGeometry(10,.02,.04),M({color:0x111111}));ch.position.set(0,.03,31.6);scn.add(ch);const pc2=vgInst(P_,M({color:0xffffff,roughness:.85}),pol.map(q=>({x:q.x,z:q.z+.5,ry:Math.PI,c:'#f1f1ee'})),true);if(pc2)scn.add(pc2)}}
 if(night){const hz=vgGlowTex();for(let k=0;k<7;k++){const sp=new T.Sprite(new T.SpriteMaterial({map:hz,color:0xfff2dc,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.045,fog:false}));sp.position.set(-54+k*18,14+(k%3)*6,(k%2?-1:1)*6);sp.scale.set(110,70,1);scn.add(sp)}}
 for(const[px,pz]of[[-60,-26.65],[-60,26.65],[-50,-26.65],[-50,26.65],[60,-26.65],[60,26.65],[50,-26.65],[50,26.65]]){const p=new T.Mesh(new T.BoxGeometry(.13,.5,.13),new T.MeshStandardMaterial({color:0xff6a00,emissive:0x331000}));p.position.set(px,.3,pz);scn.add(p)}
 /* the teams: a play at the snap, and both sidelines */
 const L=[],H=[],G=[],home=t.p,away='#f2f2f0',hel=t.s,ahel='#9aa0a8',add=(xx,zz,col,hc,ry)=>{const q=ry==null?(Math.abs(zz)>28?(zz<0?-Math.PI/2:Math.PI/2):col===home?0:Math.PI):ry,j=(r()-.5)*.3;L.push({x:xx,z:zz,ry:q+j,c:col});G.push({x:xx,z:zz,ry:q+j,c:col==='#222'?'#111':col===home?'#e9e9e6':'#b9bec6'});H.push({x:xx,y:1.78,z:zz,ry:q+j,c:hc})};
 if(!VG.game){for(const z of[-4,-2,0,2,4])add(-6,z,home,hel);add(-10,0,home,hel);add(-14,0,home,hel);add(-6.4,6.2,home,hel);add(-6.6,-20,home,hel);add(-6.6,19,home,hel);add(-7.6,14,home,hel);
 for(const z of[-5,-1.7,1.7,5])add(-4.4,z,away,ahel);for(const z of[-6,0,6])add(-.5,z,away,ahel);for(const z of[-19.5,18.5])add(-4.8,z,away,ahel);for(const z of[-9,9])add(8,z,away,ahel);
 for(const[a,b]of[[-17,0],[2,-8],[-6,-24],[-6,24],[10,0]])add(a,b,'#222','#111');}
 for(let i=0;i<(VG.mob?26:44);i++){add(-22+r()*44,-(30+r()*3.2),home,hel);add(-22+r()*44,30+r()*3.2,away,ahel)}
 /* real-shaped players: pads, tapered torso, arms and legs that move, helmets with facemasks */
 const n=L.length,SK=['#f1cdb0','#e0b08a','#c68e62','#a06a43','#7a4b2e','#5a3622'],skin=L.map(()=>SK[Math.floor(r()*SK.length)]);
 const P_=vgPlayerParts(),mk=(geo,cols,rough,metal)=>{const m=new T.InstancedMesh(geo,M({color:0xffffff,vertexColors:true,roughness:rough,metalness:metal||0}),n);const c=new T.Color();for(let i=0;i<n;i++){c.set(cols[i]);m.setColorAt(i,c)}m.castShadow=true;m.receiveShadow=true;m.instanceColor.needsUpdate=true;scn.add(m);return m};
 const jer=L.map(q=>q.c),pan=G.map(q=>q.c),hlc=H.map(q=>q.c);
 const MS={torso:mk(P_.torso,jer,.75),pel:mk(P_.pel,pan,.7),legL:mk(P_.leg,pan,.7),legR:mk(P_.leg,pan,.7),armL:mk(P_.arm,jer,.75),armR:mk(P_.arm,jer,.75),helm:mk(P_.helm,hlc,.22,.35),head:mk(P_.head,skin,.6,.2)};
 const AST=L.map(()=>({x:0,z:0,ry:0,run:0,cr:0})),REP=[],ZM=new T.Matrix4().makeScale(0,0,0),st=L.map((q,i)=>({sw:(r()-.5)*.5,ar:(r()-.5)*.3,hip:false,ph:r()*6}));
 const o3=new T.Object3D(),m0=new T.Matrix4(),mb=new T.Matrix4(),mt=new T.Matrix4(),mr=new T.Matrix4(),mo=new T.Matrix4();
 /* x,z on the field, facing ry; run: 0 standing to 1 sprinting, ph: stride phase; crouch: 0 upright to 1 in a three-point stance */
 const pose=(i,x,z,ry,run,ph,crouch,bob)=>{const A_=AST[i];A_.x=x;A_.z=z;A_.ry=ry;A_.run=run;A_.cr=crouch;if(REP[i]){for(const k in MS)MS[k].setMatrixAt(i,ZM);return}const s0=st[i],drop=crouch*.3,pitch=crouch*.75+run*.22,hip=.98;
  o3.position.set(x,bob||0,z);o3.rotation.set(0,ry,0);o3.scale.set(1,1,1);o3.updateMatrix();m0.copy(o3.matrix);
  mb.copy(m0).multiply(mt.makeTranslation(0,hip-drop,0)).multiply(mr.makeRotationZ(-pitch)).multiply(mo.makeTranslation(0,-hip,0));
  MS.torso.setMatrixAt(i,mb);MS.helm.setMatrixAt(i,mb);MS.head.setMatrixAt(i,mb);
  const sw=Math.sin(ph)*run;
  for(const sd of[1,-1]){const leg=sd>0?MS.legL:MS.legR,arm=sd>0?MS.armL:MS.armR,ls=crouch?(sd>0?.4:-.2)*crouch:sd*sw*.75+(run?0:s0.sw*.12*sd),as=crouch?.95*crouch+(sd>0?.35:0)*crouch:-sd*sw*.85+(run?.35*run:s0.ar);
   mt.copy(m0).multiply(mo.makeTranslation(0,hip-drop,sd*.115)).multiply(mr.makeRotationZ(ls)).multiply(mo.makeRotationX(-sd*.04));leg.setMatrixAt(i,mt);
   const spread=!run&&!crouch&&s0.hip?.55:.13;mt.copy(mb).multiply(mo.makeTranslation(0,1.47,sd*.34)).multiply(mr.makeRotationZ(as)).multiply(mo.makeRotationX(-sd*spread));if(!run&&!crouch&&s0.hip)mt.multiply(mo.makeRotationZ(-.9));arm.setMatrixAt(i,mt)}
  mt.copy(m0).multiply(mo.makeTranslation(0,-drop*.5,0));MS.pel.setMatrixAt(i,mb)};
 const upd=()=>{for(const k in MS)MS[k].instanceMatrix.needsUpdate=true};
 const NPp=VG.game?0:27,isLine=i=>i<5||(i>=11&&i<15),pre=i=>isLine(i)?1:i>=15&&i<18?.35:i>=7&&i<11||i>=18&&i<22?.3:i===5?.12:0;
 for(let i=0;i<n;i++){const q=L[i];pose(i,q.x,q.z,q.ry,0,0,i<NPp?pre(i):0,0)}upd();
 /* run a play on a loop: snap, routes, the quarterback drops and throws deep */
 if(NPp&&!calmMotion()){const NP=NPp,base=L.slice(0,NP).map(q=>({x:q.x,z:q.z,ry:q.ry})),E=x=>x<=0?0:x>=1?1:x*x*(3-2*x),ball=new T.Mesh(new T.SphereGeometry(.16,12,8),M({color:0x7a3e1d,roughness:.6}));ball.scale.set(1.7,1,1);ball.castShadow=true;scn.add(ball);
  const off=(i,p,b)=>{if(i<5)return[1.1*E(p*4),0];if(i===5)return[-5*E(p*2.2),0];if(i===6)return[7*p,9*E(p*1.5)];if(i===7)return[11*p,4*p];if(i===8)return[18*p,p>.55?(p-.55)*16:0];if(i===9)return[26*p,0];if(i===10)return[10*p,-7*p];if(i<15)return[-1.3*E(p*3),0];if(i<18)return[5*E(p*2),(i-16)*1.5*p];if(i===18)return[17*p,p>.55?(p-.55)*14:0];if(i===19)return[24.5*p,-.6*p];if(i<22)return[9*p,-Math.sign(b.z)*4*p];return[i===22?-4*p:2*p,0]};
  const pos=(i,p)=>{const b=base[i],d=off(i,p,b);return[b.x+d[0],b.z+d[1]]},yr=base.map(b=>b.ry),strd=base.map(()=>0);let last=0;
  ticks.push(now=>{const c=(now/1000)%10,p=c<1.5?0:c<6.5?(c-1.5)/5:1,dt=Math.min(.1,Math.max(0,(now-(last||now))/1000));last=now;
   for(let i=0;i<NP;i++){const b=base[i],[x,z]=pos(i,p),[x2,z2]=pos(i,Math.min(1,p+.01)),d=Math.hypot(x2-x,z2-z),mv=p>0&&p<1&&d>.002,sp=mv?d/(.01*5):0,run=Math.min(1,sp/6);
    let want=mv?Math.atan2(-(z2-z),x2-x):b.ry;if(isLine(i)&&mv)want=b.ry;let dy=want-yr[i];dy=Math.atan2(Math.sin(dy),Math.cos(dy));yr[i]+=dy*Math.min(1,dt*8);
    strd[i]+=dt*(4+sp*1.6);const cr=p===0?pre(i):isLine(i)?.45:Math.max(0,pre(i)-p*6);
    pose(i,x,z,yr[i],isLine(i)?Math.min(run,.25):run,strd[i],cr,run?Math.abs(Math.sin(strd[i]))*.05*run:0)}
   upd();
   if(p<.5){const q=pos(5,p);ball.position.set(q[0]+.4,1.25,q[1])}else if(p<.85){const k=(p-.5)/.35,a=pos(5,.5),w=pos(9,.85);ball.position.set(a[0]+(w[0]-a[0])*k,1.6+Math.sin(k*Math.PI)*9,a[1]+(w[1]-a[1])*k)}else{const w=pos(9,p);ball.position.set(w[0]+.3,1.2,w[1])}})}
 /* sideline players shift their weight now and then */
 if(!calmMotion()){const side=[];for(let i=NPp;i<n;i++)side.push(i);let fc=0;ticks.push(now=>{if(++fc%3)return;const t2=now/1000;for(const i of side){const q=L[i],k=Math.sin(t2*.6+st[i].ph);pose(i,q.x,q.z,q.ry+Math.sin(t2*.3+st[i].ph)*.35,0,0,0,0);}upd()})}
 /* real bodies: a rigged athlete in full kit for the players on the field and the nearest ones on each sideline */
 if(window.ATH)ATH.load().then(()=>{if(scn.userData.dead)return;const pick=[];for(let i=0;i<NPp;i++)pick.push(i);const cap=VG.mob?6:16;
  for(const sg of[-1,1]){const sd=[];for(let i=NPp;i<n;i++)if(Math.sign(L[i].z)===sg)sd.push(i);sd.sort((a,b)=>Math.abs(L[a].x)-Math.abs(L[b].x));pick.push(...sd.slice(0,cap))}
  const hsA=Math.floor(r()*1e6),lum=h=>{const c=new T.Color(h);return .3*c.r+.59*c.g+.11*c.b},isRef=i=>L[i].c==='#222',AT=[];
  for(const i of pick){const hm=L[i].c===home,ref=isRef(i),q=r();const look=ref?{jer:'#1c1c1e',pan:'#f2f2f0',sock:'#111111',skin:skin[i],cleat:'#111111',glove:skin[i],arm:skin[i],helm:'#141414',mask:'#141414',cap:1}:
    {jer:hm?home:'#f2f2f0',pan:hm?'#e9e9e6':'#b9bec6',sock:hm?home:'#f2f2f0',skin:skin[i],cleat:q<.35?'#f4f4f4':'#141414',glove:hm?'#f4f4f4':home,arm:q<.4?'#141518':skin[i],helm:hm?hel:ahel,mask:hm?(lum(home)>.5?'#1b1b1d':'#c9cdd2'):home,stripe:hm?home:'#1b1b1d',letter:hm?String(t.name||'?')[0].toUpperCase():String.fromCharCode(65+(hsA%26)),team:hm?(t.name||''):'Visitors '+hsA%9,tp:hm?home:ahel,ts:hm?(t.s||'#ffffff'):'#ffffff',num:String([1,4,7,10,12,21,23,32,44,55,66,77,88,92][Math.floor(r()*14)]),numC:hm?(lum(home)>.6?'#111111':'#ffffff'):home,numOut:'rgba(0,0,0,.3)'};
   let p;try{p=ATH.make(look)}catch(e){console.warn('athlete',e);return}
   if(i>=NPp){p.mesh.castShadow=p.kit.shell.castShadow=p.kit.pads.castShadow=p.kit.cap.castShadow=false}const mx=new T.AnimationMixer(p.root);scn.add(p.obj);REP[i]=1;for(const k in MS)MS[k].setMatrixAt(i,ZM);AT.push({i,p,mx,cur:'',act:null,off:r()*4})}
  upd();const isLn=i=>i<NPp&&isLine(i);let lt=0,fr=0;
  ticks.push(now=>{const dt=Math.min(.1,Math.max(0,(now-(lt||now))/1000));lt=now;fr++;
   for(const a of AT){if(a.i>=NPp&&(fr+a.i)%2){a.skip=(a.skip||0)+dt;continue}const d2=dt+(a.skip||0);a.skip=0;const A_=AST[a.i];a.p.obj.position.set(A_.x,0,A_.z);a.p.obj.rotation.y=A_.ry;
    const want=A_.cr>.6?'Crouch_Idle_Loop':isLn(a.i)&&A_.cr>.3?'Push_Loop':A_.run>.55?'Sprint_Loop':A_.run>.1?'Jog_Fwd_Loop':a.i>=NPp&&(a.i%3===0)?'Idle_Talking_Loop':'Idle_Loop';
    if(want!==a.cur){const c=ATH.clip(want);if(c){const nx=a.mx.clipAction(c);nx.reset();nx.time=a.cur?0:a.off%c.duration;nx.play();if(a.act)a.act.crossFadeTo(nx,.25,false);a.act=nx;a.cur=want}}
    if(a.act)a.act.timeScale=want==='Sprint_Loop'?.85+A_.run*.25:1;a.mx.update(d2)}})}).catch(e=>console.warn('athletes',e));
 for(const z of[-29.6,29.6]){const b=new T.Mesh(new T.BoxGeometry(34,.45,.8),M({color:0x2b2d33}));b.position.set(0,.35,z);b.castShadow=true;scn.add(b)}}

/* a high school stadium: track, bleachers, press box, light poles, scoreboard, the school */
function vgHS(v,scn,M,r,night,ticks,blocked){const T=THREE,t=v.t,Ls=92,Rr=40,W=10.7,per=2*Ls+2*Math.PI*Rr,nick=(t.nick||t.name||'').toUpperCase(),h0=pgH(v.id+'hs');
 /* every school is a little different: stands dug into a hillside (common in western PA), aluminum bleachers, or an old covered concrete grandstand */
 const sty=['hill','alu','hill','grand','alu'][h0%5],homeRows=Math.round(Math.max(14,Math.min(28,9+v.cap/420))),visRows=Math.max(9,Math.round(homeRows*.55)),homeLen=Math.round(Math.max(56,Math.min(84,40+v.cap/180)));
 const trk=(u,off)=>{let s=((u%1)+1)%1*per;if(s<Ls)return[-46+s,0,Rr+off,0,1];s-=Ls;const a1=Math.PI*Rr;if(s<a1){const a=Math.PI/2-s/Rr;return[46+(Rr+off)*Math.cos(a),0,(Rr+off)*Math.sin(a),Math.cos(a),Math.sin(a)]}s-=a1;if(s<Ls)return[46-s,0,-(Rr+off),0,-1];s-=Ls;const a=-Math.PI/2-s/Rr;return[-46+(Rr+off)*Math.cos(a),0,(Rr+off)*Math.sin(a),Math.cos(a),Math.sin(a)]};
 const grass=vgGrassTex(r),grassM=M({map:grass,roughness:.95}),conc=M({map:vgConcTex(r,'#bdb9b0'),roughness:.9}),alu=M({color:0x9aa0a8,metalness:.6,roughness:.4}),dk=M({color:0x2a2c31,roughness:.7});
 const box=(w,h,d,m,x,y,z,ry)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);if(ry)b.rotation.y=ry;b.castShadow=b.receiveShadow=true;scn.add(b);return b};
 const label=(txt,w,h,bg,fg,fs)=>{const[c,x]=vgCan(1024,Math.round(1024*h/w));x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';vgFit(x,txt,c.width*.92,c.height*(fs||.62),900);x.fillText(txt,c.width/2,c.height*.54);return vgTex(c)};
 /* the track, its lane lines, the infield and the field events in the D-zones */
 const n=160,tb=vgBk(),fb=vgBk(),inf=vgBk();for(let i=0;i<n;i++){const u0=i/n,u1=(i+1)/n,a=trk(u0,0),b=trk(u1,0),c=trk(u1,W),d=trk(u0,W);vgQuad(tb,[[a[0],.06,a[2]],[b[0],.06,b[2]],[c[0],.06,c[2]],[d[0],.06,d[2]]],[[u0*per/10,0],[u1*per/10,0],[u1*per/10,1],[u0*per/10,1]],[0,1,0]);
  const e=trk(u0,W+1.2),g=trk(u1,W+1.2),ln=Math.hypot(g[0]-e[0],g[2]-e[2]);vgQuad(fb,[[e[0],0,e[2]],[g[0],0,g[2]],[g[0],1.4,g[2]],[e[0],1.4,e[2]]],[[0,0],[ln/.7,0],[ln/.7,1.4/.7],[0,1.4/.7]],[e[3],0,e[4]]);
  const p=trk(u0,-.3),q=trk(u1,-.3),cx=p[0]>46?46:p[0]<-46?-46:p[0],cx2=q[0]>46?46:q[0]<-46?-46:q[0];vgQuad(inf,[[cx,.025,0],[cx2,.025,0],[q[0],.025,q[2]],[p[0],.025,p[2]]],[[cx/8,0],[cx2/8,0],[q[0]/8,q[2]/8],[p[0]/8,p[2]/8]],[0,1,0])}
 const tt=vgTrackTex();scn.add(vgMesh(tb,M({map:tt,roughness:.9}),false));const ft=vgFenceTex();scn.add(vgMesh(fb,M({map:ft,alphaTest:.5,transparent:false,side:T.DoubleSide,metalness:.6,roughness:.4}),false,false));
 scn.add(vgMesh(inf,M({map:grass,roughness:.95,polygonOffset:true,polygonOffsetFactor:2}),false));
 const tan=M({color:0xd8c08c,roughness:1}),trkM=M({color:0xa8473a,roughness:.9}),blue=M({color:0x2a58a8,roughness:.7});
 box(16,.06,1.3,trkM,72,.07,-15);box(4,.12,3,tan,82,.08,-15);box(16,.06,1.3,trkM,72,.07,15);box(4,.12,3,tan,82,.08,15);box(5,.9,4,blue,78,.45,0);
 for(const s of[-1,1])box(.08,1.6,.08,alu,78+s*2.6,.8,-2.2),box(.08,1.6,.08,alu,78+s*2.6,.8,2.2);
 {const ring=new T.Mesh(new T.RingGeometry(1.07,1.2,32),M({color:0xf4f4f0}));ring.rotation.x=-Math.PI/2;ring.position.set(-76,.09,0);scn.add(ring);const pad=new T.Mesh(new T.CircleGeometry(1.07,32),conc);pad.rotation.x=-Math.PI/2;pad.position.set(-76,.08,0);scn.add(pad);
  const cage=new T.Mesh(new T.CylinderGeometry(3.2,3.2,4,16,1,true,-2.4,4.8),M({map:ft,alphaTest:.5,side:T.DoubleSide,color:0x30343a}));cage.position.set(-76,2,-12);scn.add(cage)}
 /* the walkway between the track fence and the stands */
 for(const sg of[-1,1])box(150,.08,5,conc,0,.04,sg*(Rr+W+3.6));
 const z0=Rr+W+6;let topMax=0;
 const stand=(sg,rows,len,kind,home)=>{const zf=sg*z0,dep=rows*.85,rise=rows*.42,zb=sg*(z0+dep),top=1.2+rise,x0=-len/2,x1=len/2,sl=Math.hypot(dep,rise);topMax=Math.max(topMax,top);
  const seatsM=M({map:vgCrowdTex(home?t.p:'#8a8f96',home?t.s:'#ddd',home?.66:.42,pgH(v.id+sg),true),normalMap:vgSeatNormal(),roughness:.6,metalness:kind==='alu'?.3:0});
  VG.seats.push({p:[x0,1.2,zf,x1,1.2,zf,x1,top,zb,x0,1.2,zf,x1,top,zb,x0,top,zb],d:home?.8:.45,home:home?1:0});const b=vgBk();vgQuad(b,[[x0,1.2,zf],[x1,1.2,zf],[x1,top,zb],[x0,top,zb]],[[0,0],[len/22,0],[len/22,sl/29.4],[0,sl/29.4]],[0,1,-sg]);scn.add(vgMesh(b,seatsM));
  /* aisles with steps and handrails */
  const stepT=(()=>{const[c,x]=vgCan(32,256);for(let i=0;i<16;i++){x.fillStyle=i%2?'#c9ccd0':'#8e939a';x.fillRect(0,i*16,32,16)}x.fillStyle='#f2d34a';for(let i=0;i<16;i+=2)x.fillRect(0,i*16,32,2);return vgTex(c)})();stepT.repeat.set(1,rows/16);
  const ai=vgBk(),rail=[],aisles=Math.max(2,Math.round(len/14));for(let k=0;k<=aisles;k++){const ax=x0+len*k/aisles*(k===0?0:k===aisles?1:1);if(k===0||k===aisles)continue;
   vgQuad(ai,[[ax-.7,1.25,zf],[ax+.7,1.25,zf],[ax+.7,top+.05,zb],[ax-.7,top+.05,zb]],[[0,0],[1,0],[1,1],[0,1]],[0,1,-sg]);rail.push(ax)}
  scn.add(vgMesh(ai,M({map:stepT,roughness:.6,metalness:kind==='alu'?.5:0,polygonOffset:true,polygonOffsetFactor:-2}),false));
  const ang=Math.atan2(rise,dep);for(const ax of rail){const c=new T.Mesh(new T.CylinderGeometry(.05,.05,sl,6),alu);c.position.set(ax,(1.2+top)/2+1,(zf+zb)/2);c.rotation.x=sg*(Math.PI/2-ang);scn.add(c)}
  /* the front wall, with the team's name on the home side, and a rail along the front row */
  const fw=new T.Mesh(new T.PlaneGeometry(len,1.2),home?M({map:label(`${nick}  ★  ${nick}  ★  ${nick}`,len,1.2,t.p,t.s,.7),roughness:.7}):kind==='alu'?alu:conc);fw.position.set(0,.6,zf-sg*.01);if(sg>0)fw.rotation.y=Math.PI;scn.add(fw);
  box(len,.07,.07,alu,0,2.25,zf+sg*.3);for(let x=x0;x<=x1;x+=4)box(.06,1,.06,alu,x,1.75,zf+sg*.3);
  if(kind==='alu'){const lat=M({map:vgFenceTex(),alphaTest:.5,side:T.DoubleSide,color:0x8a9098,metalness:.5}),fr=vgBk();vgQuad(fr,[[x0,0,zb],[x1,0,zb],[x1,top,zb],[x0,top,zb]],[[0,0],[len/.7,0],[len/.7,top/.7],[0,top/.7]],[0,0,sg]);
    for(const xx of[x0,x1])vgQuad(fr,[[xx,0,zf],[xx,0,zb],[xx,top,zb],[xx,1.2,zf]],[[0,0],[dep/.7,0],[dep/.7,top/.7],[0,1.2/.7]],[Math.sign(xx),0,0]);scn.add(vgMesh(fr,lat,true,false));
    const und=vgBk();vgQuad(und,[[x0,1.1,zf],[x1,1.1,zf],[x1,top-.1,zb],[x0,top-.1,zb]],[[0,0],[len/2,0],[len/2,sl/1.2],[0,sl/1.2]],[0,-1,sg]);scn.add(vgMesh(und,M({color:0x6d737b,metalness:.5,roughness:.5})));
    for(let x=x0;x<=x1+.1;x+=6)for(let k=1;k<=3;k++){const zz=zf+(zb-zf)*k/3.2,hh=1.2+rise*k/3.2;box(.15,hh,.15,alu,x,hh/2,zz)}
    box(len,.08,.08,alu,0,top+1,zb)}
  else{/* concrete stands: dug into the hillside, or an old covered grandstand */
    const sideM=conc,end=vgBk();for(const xx of[x0,x1])vgQuad(end,[[xx,0,zf],[xx,0,zb],[xx,top,zb],[xx,1.2,zf]],[[0,0],[1,0],[1,1],[0,1]],[Math.sign(xx),0,0]);scn.add(vgMesh(end,sideM));
    if(kind==='hill'){const hb=vgBk(),run=top*2.6,zh=zb+sg*run,ex=top*2.2;
      vgQuad(hb,[[x0-ex,top,zb],[x1+ex,top,zb],[x1+ex+run*.4,0,zh],[x0-ex-run*.4,0,zh]],[[0,0],[len/8,0],[len/8,run/8],[0,run/8]],[0,1,sg]);
      for(const s of[-1,1]){const xe=s<0?x0:x1;vgQuad(hb,[[xe,1.2,zf],[xe+s*ex,top,zb],[xe+s*(ex+run*.4),0,zh],[xe+s*(ex*1.6),0,zf]],[[0,0],[1,0],[1,1],[0,1]],[s,1,0]);vgQuad(hb,[[xe,0,zf],[xe,1.2,zf],[xe+s*ex*1.6,0,zf],[xe+s*ex*1.6,0,zf]],[[0,0],[1,0],[1,1],[0,1]],[0,1,-sg])}
      scn.add(vgMesh(hb,grassM));const back=new T.Mesh(new T.BoxGeometry(len,1,.6),conc);back.position.set(0,top+.5,zb);scn.add(back);box(len,.07,.07,alu,0,top+1.4,zb-sg*.2)}
    else{const bw=vgBk();vgQuad(bw,[[x0,0,zb],[x1,0,zb],[x1,top+7,zb],[x0,top+7,zb]],[[0,0],[len/12,0],[len/12,(top+7)/6],[0,(top+7)/6]],[0,0,sg]);const bt=vgWinTex(r,night,'#8f4e3c');scn.add(vgMesh(bw,M(Object.assign({map:bt.map,roughness:.85},bt.em?{emissive:0xffffff,emissiveMap:bt.em,emissiveIntensity:.5}:{}))));
      const rf=vgBk(),zr=zf-sg*1.5;vgQuad(rf,[[x0-2,top+7,zb+sg*.5],[x1+2,top+7,zb+sg*.5],[x1+2,top+4.2,zr],[x0-2,top+4.2,zr]],[[0,0],[1,0],[1,1],[0,1]],[0,1,-sg]);scn.add(vgMesh(rf,M({color:new T.Color(vgShade(t.p,-.15)),side:T.DoubleSide,metalness:.3,roughness:.55})));
      for(let x=x0+2;x<=x1-1;x+=9){const hh=top+4.2+(zr-zf)*0;const c=new T.Mesh(new T.CylinderGeometry(.22,.22,hh,8),M({color:0x40444b,metalness:.5}));c.position.set(x,hh/2,zr);c.castShadow=true;scn.add(c)}topMax=Math.max(topMax,top+7)}}
  return{zb,top,dep,len}};
 const H=stand(-1,homeRows,homeLen,sty,true),V=stand(1,visRows,Math.round(homeLen*.7),'alu',false);
 /* the press box: two stories, the school's name across the front, a camera deck on the roof and a stair tower */
 {const su=vgSuiteTex(night,r),wall=M({color:0xe8e6e0,roughness:.7}),pw=Math.min(36,24+homeRows*.5),py=H.top+(sty==='grand'?7:0),pz=-(z0+H.dep)+(sty==='grand'?3.5:2.5),glass=M(Object.assign({map:su.map,roughness:.2,metalness:.5},su.em?{emissive:0xffffff,emissiveMap:su.em}:{}));su.map.repeat.set(pw/12,1);
  const lo=new T.Mesh(new T.BoxGeometry(pw,2.2,5.5),[wall,wall,wall,wall,M({map:label(`HOME OF THE ${nick}`,pw,2.2,t.p,t.s,.66),roughness:.6}),wall]);lo.position.set(0,py+1.1,pz);lo.castShadow=true;scn.add(lo);
  const up=new T.Mesh(new T.BoxGeometry(pw,3.4,5.5),[wall,wall,M({color:0x8c9097}),wall,glass,wall]);up.position.set(0,py+3.9,pz);up.castShadow=true;scn.add(up);
  box(pw+1,.3,6.5,M({color:new T.Color(t.p)}),0,py+5.75,pz);for(const xx of[-pw/2,pw/2])box(.08,1,.08,alu,xx,py+6.4,pz+3);box(pw,.07,.07,alu,0,py+6.9,pz+3);box(pw,.07,.07,alu,0,py+6.9,pz-3);
  for(const xx of[-6,4]){box(1.2,1.4,1,dk,xx,py+6.6,pz+1.5);box(.12,1.2,.12,dk,xx,py+6.1,pz+1.5)}
  const stx=pw/2+2.5;box(4,py+6,4,M({color:0xd5d3cc,roughness:.8}),stx,(py+6)/2,pz);topMax=Math.max(topMax,py+7)}
 /* light poles behind both stands, with banks of lamps */
 const lampT=(()=>{const[c,x]=vgCan(128,96),[e,y]=vgCan(128,96);x.fillStyle='#3d4046';x.fillRect(0,0,128,96);y.fillStyle='#000';y.fillRect(0,0,128,96);for(let i=0;i<4;i++)for(let j=0;j<3;j++){x.fillStyle='#d9dadc';x.beginPath();x.arc(18+i*31,18+j*30,12,0,7);x.fill();y.fillStyle='#fff6e0';y.beginPath();y.arc(18+i*31,18+j*30,12,0,7);y.fill()}return{m:vgTex(c),e:vgTex(e)}})();
 const lampM=M({map:lampT.m,emissive:night?0xffffff:0,emissiveMap:lampT.e,emissiveIntensity:night?2.4:0,roughness:.4});
 for(const[sg,S]of[[-1,H],[1,V]])for(const xx of[-S.len/2-5,S.len/2+5,...(S.len>70?[0]:[])]){if(xx===0&&sg<0)continue;const PH=30,zz=sg*(z0+S.dep+(sty==='hill'&&sg<0?S.top*1.4:2));scn.add(vgPole(xx,zz,PH,M));
  const bx=new T.Mesh(new T.BoxGeometry(7,5,.8),[dk,dk,dk,dk,lampM,dk]);bx.position.set(xx,PH+2,zz);bx.lookAt(0,0,0);bx.castShadow=true;scn.add(bx);box(7.4,.2,.6,dk,xx,PH-.6,zz);if(night){vgGlow(scn,xx,PH+2,zz,34);vgBeam(scn,xx,PH+2,zz)}}
 /* the scoreboard: the school's name, the clock and score, and local sponsors */
 {const sx=-(46+Rr+W+14),jb=vgJumbo(v,VG.mob?512:640,VG.mob?220:275,{noBug:1}),[c,x]=vgCan(512,640);x.fillStyle='#1b1d22';x.fillRect(0,0,512,640);x.fillStyle=t.p;x.fillRect(0,0,512,110);x.fillStyle=t.s;x.textAlign='center';x.textBaseline='middle';vgFit(x,nick,470,80,900);x.fillText(nick,256,58);
  x.fillStyle='#0a0b0d';x.fillRect(10,118,492,300);const sp=['DAIRY BAR','FEDERAL CREDIT UNION','AUTO BODY','PIZZA & SUBS','HARDWARE','INSURANCE'],pick=k=>sp[(h0+k)%sp.length];
  for(let k=0;k<2;k++){x.fillStyle=k?'#f2f2ee':'#f5d547';x.fillRect(10+k*251,430,241,90);x.fillStyle='#1b1d22';vgFit(x,pick(k),220,34,800);x.fillText(pick(k),130+k*251,476)}x.fillStyle='#e9e9e4';x.fillRect(10,530,492,100);x.fillStyle=t.p;vgFit(x,pick(2+(h0>>3)%3),460,46,900);x.fillText(pick(2+(h0>>3)%3),256,582);
  const st=vgTex(c),bm=new T.MeshStandardMaterial({map:st,emissive:0xffffff,emissiveMap:st,emissiveIntensity:night?.9:.45,roughness:.5});
  const led=(n,X,col)=>{x.fillStyle='#16080a';x.fillRect(X-52,344,104,66);x.fillStyle=col;x.font=`900 58px ${vgFont()}`;x.textAlign='center';x.textBaseline='middle';x.fillText(String(n).padStart(2,'0'),X,379)};
  const paint=()=>{x.drawImage(jb.c,10,118,492,211);x.fillStyle='#0a0b0d';x.fillRect(10,329,492,89);const L=jb.live()||{h:0,a:0,q:1};x.font=`800 20px ${vgFont()}`;x.fillStyle='#d8d8d8';x.textAlign='center';x.fillText('HOME',72,336);x.fillText('QTR',256,336);x.fillText('GUEST',440,336);led(L.h,72,'#ff3b2f');led(Math.min(4,L.q),256,'#ffb020');led(L.a,440,'#ff3b2f')};paint();ticks.push(n=>{if(jb.tick(n)){paint();st.needsUpdate=true}});const sb=new T.Mesh(new T.BoxGeometry(1.5,15,12),[bm,dk,dk,dk,dk,dk]);sb.position.set(sx,11,0);sb.castShadow=true;scn.add(sb);for(const z of[-4,4])box(.7,4,.7,dk,sx,2,z)}
 /* the gate: brick pillars, an arch with the school's name, a ticket booth and the field house */
 {const brick=vgWinTex(r,false,'#8f4e3c').map,bm=M({map:brick,roughness:.85}),gx=46+Rr+W+16;for(const z of[-9,-3,3,9])box(2,6,2,bm,gx,3,z);
  const sign=new T.Mesh(new T.BoxGeometry(1,2.4,20),[M({map:label(`${(t.name||'').toUpperCase()}`,20,2.4,t.p,t.s,.62)}),M({map:label(`HOME OF THE ${nick}`,20,2.4,t.p,t.s,.62)}),dk,dk,dk,dk]);sign.position.set(gx,7.1,0);sign.castShadow=true;scn.add(sign);
  box(3,3,3,M({color:0xe8e6e0}),gx+2,1.5,-13);box(3.4,.3,3.4,M({color:new T.Color(t.p)}),gx+2,3.15,-13);
  const fh=new T.Mesh(vgBoxUV(26,7,14,16,32),M({map:brick,roughness:.85}));fh.position.set(96,3.5,-70);fh.castShadow=fh.receiveShadow=true;scn.add(fh);box(27,.6,15,M({color:new T.Color(t.p),metalness:.3}),96,7.3,-70);
  const fs=new T.Mesh(new T.PlaneGeometry(20,2.2),M({map:label(`${nick} FIELD HOUSE`,20,2.2,'#f1efe8',t.p,.6)}));fs.position.set(96,5.2,-62.9);scn.add(fs);
  /* a flagpole with the flag */
  scn.add(vgPole(gx+6,14,16,M));const g=new T.PlaneGeometry(5,3,10,4);g.translate(2.5,0,0);const[fc,fx]=vgCan(190,100);fx.fillStyle='#fff';fx.fillRect(0,0,190,100);for(let i=0;i<13;i+=2){fx.fillStyle='#b22234';fx.fillRect(0,i*100/13,190,100/13)}fx.fillStyle='#3c3b6e';fx.fillRect(0,0,76,54);
  const fl=new T.Mesh(g,M({map:vgTex(fc),side:T.DoubleSide,roughness:.8}));fl.position.set(gx+6,14.3,14);scn.add(fl);const b0=g.attributes.position.array.slice();ticks.push(now=>{const tt=now/1000,a=g.attributes.position;for(let i=0;i<a.count;i++){const xx=b0[i*3];a.setZ(i,(Math.sin(tt*4+xx*1.3)*.3+Math.sin(tt*2.1+xx)*.1)*(xx/5))}a.needsUpdate=true})}
 /* concession stand and restrooms */
 box(12,4,6,M({color:0xeeeeea}),-48,2,-(z0+H.dep+8));box(13,.6,7,M({color:new T.Color(t.p)}),-48,4.3,-(z0+H.dep+8));{const s=new T.Mesh(new T.PlaneGeometry(10,1.2),M({map:label('CONCESSIONS',10,1.2,t.s,t.p,.66)}));s.position.set(-48,3.2,-(z0+H.dep+8)+3.02);scn.add(s)}
 /* the school, its gym, and the baseball field next door */
 const wt=vgWinTex(r,night,'#8f4e3c'),sm=M(Object.assign({map:wt.map,roughness:.85},wt.em?{emissive:0xffffff,emissiveMap:wt.em,emissiveIntensity:.8}:{})),sch=new T.Mesh(vgBoxUV(40,13,150,16,32),[sm,sm,M({color:0x5b5e63}),sm,sm,sm]);sch.position.set(168,6.5,-10);sch.castShadow=sch.receiveShadow=true;scn.add(sch);
 const gy=new T.Mesh(vgBoxUV(55,18,46,16,32),[sm,sm,M({color:0x5b5e63}),sm,sm,sm]);gy.position.set(160,9,-110);gy.castShadow=true;scn.add(gy);
 {const[c,x]=vgCan(1024,1024);x.drawImage(grass.image,0,0,1024,1024);const S=1024/130,hx=512,hz=980;x.fillStyle='#b98a5a';x.beginPath();x.moveTo(hx,hz);x.arc(hx,hz,95*S/2,-Math.PI*.75,-Math.PI*.25);x.closePath();x.fill();
  x.fillStyle='#4e7a38';x.beginPath();x.moveTo(hx,hz-12*S);x.lineTo(hx+19*S,hz-31*S);x.lineTo(hx,hz-50*S);x.lineTo(hx-19*S,hz-31*S);x.closePath();x.fill();x.fillStyle='#b98a5a';x.beginPath();x.arc(hx,hz-30*S,4*S,0,7);x.fill();
  x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.moveTo(hx,hz);x.lineTo(hx-hz,0);x.moveTo(hx,hz);x.lineTo(hx+hz,0);x.stroke();x.fillStyle='#fff';for(const[a,b]of[[0,0],[19,-19],[0,-38],[-19,-19]])x.fillRect(hx+a*S-6,hz+b*S-12*S-6,12,12);
  const bf=new T.Mesh(new T.PlaneGeometry(130,130),M({map:vgTex(c),roughness:.95}));bf.rotation.x=-Math.PI/2;bf.rotation.z=Math.PI/2;bf.position.set(-215,.05,0);bf.receiveShadow=true;scn.add(bf);
  const fence=vgBk();for(let k=0;k<24;k++){const a0=-Math.PI*.25+k/24*Math.PI*.5,a1=-Math.PI*.25+(k+1)/24*Math.PI*.5,R=95,p=[-150-R*Math.cos(a0),R*Math.sin(a0)],q=[-150-R*Math.cos(a1),R*Math.sin(a1)];vgQuad(fence,[[p[0],0,p[1]],[q[0],0,q[1]],[q[0],2.4,q[1]],[p[0],2.4,p[1]]],[[0,0],[1,0],[1,1],[0,1]],[1,0,0])}
  scn.add(vgMesh(fence,M({color:new T.Color(vgShade(t.p,-.35)),side:T.DoubleSide,roughness:.8})));const bs=new T.Mesh(new T.CylinderGeometry(9,9,7,16,1,true,Math.PI*.25,Math.PI*.5),M({map:ft,alphaTest:.5,side:T.DoubleSide,color:0x30343a}));bs.position.set(-150+11,3.5,0);bs.rotation.y=Math.PI;scn.add(bs)}
 blocked.push((x,z,p)=>Math.abs(x)<124+p&&Math.abs(z)<92+p,(x,z,p)=>x>140-p&&x<196+p&&z>-140-p&&z<70+p,(x,z,p)=>x>-285-p&&x<-140+p&&z>-75-p&&z<75+p);
 return{ext:115,outMax:48,topMax,dome:false,hs:true,dL:Math.round(homeRows*.85*.7),dA:0,rake:.5}}

/* roads, parking lots full of cars, traffic, street lights, trees, houses, campus or downtown, water and mountains */
function vgAround(v,scn,M,r,night,ticks,blocked,isBlocked,S){const day_=!VG.dark,T=THREE,t=v.t,hs=t.stage==='hs',f=k=>v.f.includes(k),mob=VG.mob,nz=vgVN(pgH(v.id+'nb'));
 const RA=hs?132:S.ext+34,RB=hs?96:VN_B+S.outMax+34,NE=2/VN_E,ringK=(x,z,a,b)=>Math.pow(Math.pow(Math.abs(x)/a,NE)+Math.pow(Math.abs(z)/b,NE),1/NE);
 const waterX=f('water')?RA+(hs?60:34):1e9;
 /* ring road and the roads out */
 const rt=vgRoadTex(r),road=vgBk(),RN=256,path=[];for(let i=0;i<=RN;i++){const[x,z]=vnRing(i/RN*Math.PI*2,RA,RB);path.push([x,z])}
 let plen=0;const cum=[0];for(let i=1;i<=RN;i++){plen+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);cum.push(plen)}
 const nrm=i=>{const a=path[(i+1)%RN],b=path[(i-1+RN)%RN],dx=a[0]-b[0],dz=a[1]-b[1],l=Math.hypot(dx,dz)||1;return[dz/l,-dx/l]};
 for(let i=0;i<RN;i++){const n0=nrm(i),n1=nrm(i+1),[x0,z0]=path[i],[x1,z1]=path[i+1],w=7;vgQuad(road,[[x0-n0[0]*w,.05,z0-n0[1]*w],[x1-n1[0]*w,.05,z1-n1[1]*w],[x1+n1[0]*w,.05,z1+n1[1]*w],[x0+n0[0]*w,.05,z0+n0[1]*w]],[[cum[i]/20,0],[cum[i+1]/20,0],[cum[i+1]/20,1],[cum[i]/20,1]],[0,1,0])}
 const radial=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a])=>!(a>0&&f('water')));
 for(const[a,b]of radial){const s0=a?RA:RB,L=4200,w=7,p=(s,o)=>a?[a*s,.05,o]:[o,.05,b*s];vgQuad(road,[p(s0,-w),p(s0+L,-w),p(s0+L,w),p(s0,w)],[[0,0],[L/20,0],[L/20,1],[0,1]],[0,1,0])}
 const rm=vgMesh(road,M({map:rt,roughness:.9,polygonOffset:true,polygonOffsetFactor:-1}),false);scn.add(rm);
 blocked.push((x,z,p)=>Math.abs(ringK(x,z,RA,RB)-1)*Math.min(RA,RB)<11+p,(x,z,p)=>(Math.abs(z)<10+p&&Math.abs(x)>RA-5)||(Math.abs(x)<10+p&&Math.abs(z)>RB-5));
 if(f('water'))blocked.push((x,z,p)=>x>waterX-12-p);
 /* parking */
 const lots=[],lt=vgLotTex(r),lotB=vgBk(),cars=[],tents=[],lamps=[],fill=night?.86:.78,carC=['#f4f4f2','#f4f4f2','#1c1d21','#1c1d21','#8b8f96','#8b8f96','#5a5e66','#2b3f66','#7a1d1d','#b8b9bb','#3e4a3a','#c9b48a',t.p];
 const addLot=(cx,cz,ax,w,d)=>{const a=ax?[1,0]:[0,1],b=ax?[0,1]:[1,0];if(isBlocked(cx,cz,-Math.min(w,d)*.3))return;
  const c=(u,q)=>[cx+a[0]*u+b[0]*q,.045,cz+a[1]*u+b[1]*q];vgQuad(lotB,[c(-w/2,-d/2),c(w/2,-d/2),c(w/2,d/2),c(-w/2,d/2)],[[0,0],[w/48,0],[w/48,d/20],[0,d/20]],[0,1,0]);lots.push([cx,cz,ax,w,d]);
  const ry=-Math.atan2(b[1],b[0]);for(let j=0;j<Math.floor(d/20);j++)for(const row of[0,1]){const q=-d/2+j*20+(row?20-3.2:3.2);for(let i=0;i<Math.floor(w/3);i++){if(r()>fill)continue;const u=-w/2+(i+.5)*3+(r()-.5)*.25,[x,,z]=c(u,q);
   if(r()<.05)tents.push({x,z,y:0,ry,c:r()<.45?'#f6f6f2':r()<.7?t.p:t.s,sx:1});else{const q=r(),ty=q<.3?[1,1.24,1.05]:q<.42?[1.15,1.12,1.04]:[.94+r()*.12,.92+r()*.08,1];cars.push({x,z,ry:ry+(r()-.5)*.06,c:carC[Math.floor(r()*carC.length)],sx:ty[0],sy:ty[1],sz:ty[2]})}}}
  for(let u=-w/2+20;u<w/2;u+=40)for(let q=-d/2+10;q<d/2;q+=40){const[x,,z]=c(u,q);lamps.push([x,z])}
  blocked.push((x,z,p)=>{const lx=(x-cx)*a[0]+(z-cz)*a[1],lz=(x-cx)*b[0]+(z-cz)*b[1];return Math.abs(lx)<w/2+p&&Math.abs(lz)<d/2+p})};
 const rows=hs?1:(v.cap>70000?3:v.cap>45000?2:1);
 for(let k=0;k<rows;k++){const dd=hs?56:70+r()*40,gap=k*(dd+18);
  for(const sg of[-1,1]){const z0=sg*(RB+16+gap+dd/2),span=RA*(hs?.7:.92)+k*40;addLot(-(span/2+8),z0,1,span-16,dd);addLot(span/2+8,z0,1,span-16,dd)}
  for(const sg of[-1,1]){if(sg>0&&f('water'))continue;const x0=sg*(RA+16+gap+dd/2),span=RB*.95+k*30;addLot(x0,-(span/2+8),0,dd,span-16);addLot(x0,span/2+8,0,dd,span-16)}}
 if(hs){addLot(120,110,1,90,40)}
 scn.add(vgMesh(lotB,M({map:lt,roughness:.9,polygonOffset:true,polygonOffsetFactor:-1}),false));
 const carMax=mob?2600:6500;if(cars.length>carMax)cars.length=carMax;
 const ext=(pts,w,bev)=>{const s=new T.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const q=new T.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:4});q.translate(0,0,-(w-bev*2)/2);q.deleteAttribute('uv');return q};
 const lower=ext([[-2.3,.32],[2.28,.32],[2.36,.5],[2.3,.7],[1.4,.9],[-1.8,.96],[-2.28,.9],[-2.36,.58]],1.84,.1),upper=ext([[1.38,.88],[.55,1.4],[-1.05,1.43],[-1.82,.94]],1.52,.06);
 const body=vgMerge([[lower,0,0,0],[upper,0,0,0]]);body.computeVertexNormals();const cab=ext([[1.3,.92],[.58,1.34],[-1.02,1.37],[-1.74,.98]],1.6,.03);
 const wh=[];for(const[a,b]of[[1.42,.86],[1.42,-.86],[-1.45,.86],[-1.45,-.86]]){const c=new T.CylinderGeometry(.34,.34,.24,14);c.rotateX(Math.PI/2);wh.push([c,a,.34,b])}const wheels=vgMerge(wh);
 const cbm=M({color:0xffffff,roughness:.42,metalness:.25}),glass=M({color:0x1a2028,roughness:.1,metalness:.8});
 const cm1=vgInst(body,cbm,cars,false),cm2=vgInst(cab,glass,cars.map(q=>({...q,c:null})),false),wm=M({color:0x16171a,roughness:.8}),cm3=vgInst(wheels,wm,cars.map(q=>({...q,c:null})),false);if(cm1)scn.add(cm1);if(cm2)scn.add(cm2);if(cm3)scn.add(cm3);
 const tg=(()=>{const top=new T.ConeGeometry(2.12,.62,4,1);top.rotateY(Math.PI/4);const val=new T.BoxGeometry(3,.28,3),P=[[top,0,2.62,0],[val,0,2.18,0]];for(const[a,b]of[[1.44,1.44],[1.44,-1.44],[-1.44,1.44],[-1.44,-1.44]])P.push([new T.CylinderGeometry(.035,.035,2.3,5),a,1.15,b]);const m=vgMerge(P);return m})();
 const tm=vgInst(tg,M({color:0xffffff,roughness:.75,side:T.DoubleSide}),tents,true);if(tm)scn.add(tm);
 /* a folding table and a few people under each tent */
 const tbl=[],fans=[];for(const q of tents){const c=Math.cos(q.ry),s=Math.sin(q.ry);tbl.push({x:q.x+c*.4,z:q.z-s*.4,ry:q.ry,c:'#e8e8e4'});for(let k=0;k<3;k++){if(r()<.25)continue;const a=r()*6.28,d=.9+r()*1.4;fans.push({x:q.x+Math.cos(a)*d,z:q.z+Math.sin(a)*d,ry:r()*6.28,c:r()<.55?t.p:r()<.5?'#efefea':'#3a3d44'})}}
 const tbG=new T.BoxGeometry(1.8,.06,.75);tbG.translate(0,.74,0);const tbm=vgInst(tbG,M({color:0xffffff,roughness:.6}),tbl,false);if(tbm)scn.add(tbm);
 const fp=vgInst(vgPerson(),M({color:0xffffff,roughness:.85}),fans.slice(0,mob?500:1600),false);if(fp)scn.add(fp);
 /* moving traffic on the ring road */
 {const nC=mob?24:44,tr=[...Array(nC)].map((_,i)=>({s:r(),dir:i%2?1:-1,sp:(10+r()*6)/plen,c:carC[Math.floor(r()*carC.length)]}));
  const tb=new T.InstancedMesh(body,cbm.clone(),nC),tc=new T.InstancedMesh(cab,glass,nC),tw=new T.InstancedMesh(wheels,M({color:0x16171a,roughness:.8}),nC),col=new T.Color();tr.forEach((q,i)=>{col.set(q.c);tb.setColorAt(i,col)});tb.castShadow=true;scn.add(tb,tc,tw);
  let hl=null,tl=null;if(night){hl=new T.InstancedMesh(new T.BoxGeometry(.2,.25,1.6),new T.MeshBasicMaterial({color:0xfff8e0}),nC);tl=new T.InstancedMesh(new T.BoxGeometry(.2,.25,1.6),new T.MeshBasicMaterial({color:0xff2a1a}),nC);scn.add(hl,tl)}
  const o=new T.Object3D(),at=s=>{s=((s%1)+1)%1;const L=s*plen;let lo=0,hi=RN;while(hi-lo>1){const m=(lo+hi)>>1;cum[m]<=L?lo=m:hi=m}const k=(L-cum[lo])/((cum[lo+1]-cum[lo])||1),a=path[lo],b=path[lo+1];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,Math.atan2(b[1]-a[1],b[0]-a[0]),lo]};
  const upd=dt=>{tr.forEach((q,i)=>{q.s+=q.sp*q.dir*dt/1000;const[x,z,ang,lo]=at(q.s),n=nrm(lo),off=q.dir*3.5,X=x+n[0]*off,Z=z+n[1]*off,ry=-ang+(q.dir<0?Math.PI:0);o.position.set(X,0,Z);o.rotation.set(0,ry,0);o.scale.set(1,1,1);o.updateMatrix();tb.setMatrixAt(i,o.matrix);tc.setMatrixAt(i,o.matrix);tw.setMatrixAt(i,o.matrix);
   if(hl){const fx=Math.cos(-ry),fz=Math.sin(-ry);o.position.set(X+fx*2.4,.75,Z+fz*2.4);o.updateMatrix();hl.setMatrixAt(i,o.matrix);o.position.set(X-fx*2.4,.85,Z-fz*2.4);o.updateMatrix();tl.setMatrixAt(i,o.matrix)}});
   tb.instanceMatrix.needsUpdate=tc.instanceMatrix.needsUpdate=tw.instanceMatrix.needsUpdate=true;if(hl)hl.instanceMatrix.needsUpdate=tl.instanceMatrix.needsUpdate=true};upd(0);ticks.push((n,dt)=>upd(dt))}
 /* street and lot lights */
 for(let i=0;i<RN;i+=8){const n=nrm(i),[x,z]=path[i];lamps.push([x+n[0]*9,z+n[1]*9])}
 const lampL=lamps.slice(0,mob?140:320),pm=vgInst(new T.CylinderGeometry(.12,.18,9,6).translate(0,4.5,0),M({color:0x6c7078,metalness:.6,roughness:.4}),lampL.map(([x,z])=>({x,z})),false);if(pm)scn.add(pm);
 const hm=vgInst(new T.BoxGeometry(1.4,.3,.6).translate(0,9,0),night?new T.MeshBasicMaterial({color:0xffd9a0}):M({color:0x55585e}),lampL.map(([x,z])=>({x,z})),false);if(hm)scn.add(hm);
 if(night){const g=vgGlowTex();const pos=[],geo=new T.BufferGeometry();for(const[x,z]of lampL)pos.push(x,9.2,z);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));scn.add(new T.Points(geo,new T.PointsMaterial({map:g,color:0xffc070,size:16,sizeAttenuation:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false})))}
 /* the plaza: planters with trees along the outside, and people heading for the gates */
 if(!hs){const pD=[],tr2=[],pl=[],o0=S.outMax;for(let a=0;a<Math.PI*2;a+=Math.PI*2/(mob?36:64)){const[x,z]=vnRing(a,VN_A+o0+23,VN_B+o0+23);if(isBlocked(x,z,-30))continue;pl.push({x,z,ry:-a});tr2.push({x,z,y:.9,ry:r()*6,sx:.85+r()*.35,c:vgShade('#4a7a36',(r()-.5)*.3)})}
  const pg=new T.BoxGeometry(2.6,.9,2.6);pg.translate(0,.45,0);const pm2=vgInst(pg,M({map:vgConcTex(r,'#a9a59d'),roughness:.85}),pl,false);if(pm2)scn.add(pm2);
  const trk=new T.CylinderGeometry(.16,.22,3,6);trk.translate(0,1.5,0);const tk2=vgInst(trk,M({color:0x5b4636,roughness:.9}),tr2.map(q=>({...q,c:null})),true);if(tk2)scn.add(tk2);
  const crn=vgCrown(r);crn.translate(0,4.3,0);const cr2=vgInst(crn,M({color:0xffffff,roughness:.9}),tr2,true);if(cr2)scn.add(cr2);
  /* plaza lights: poles down the middle of the plaza, and at night a pool of light on the pavers under each */
  {const ls=[];for(let a=Math.PI/64;a<Math.PI*2;a+=Math.PI*2/(mob?28:46)){const[x,z]=vnRing(a,VN_A+o0+13,VN_B+o0+13);ls.push({x,z})}
   const pg3=vgMerge([[new T.CylinderGeometry(.1,.16,7.5,6),0,3.75,0],[new T.CylinderGeometry(.42,.3,.35,10),0,7.6,0]]);const lp=vgInst(pg3,M({color:0x2f3238,roughness:.5,metalness:.6}),ls,true);if(lp)scn.add(lp);
   if(night){const gp=[];for(const q of ls)gp.push(q.x,7.35,q.z);const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(gp,3));scn.add(new T.Points(gg,new T.PointsMaterial({map:vgGlowTex(),color:0xffd9a0,size:9,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false})));
    const[pc_,px_]=vgCan(128,128),gd=px_.createRadialGradient(64,64,0,64,64,64);gd.addColorStop(0,'rgba(255,214,160,.55)');gd.addColorStop(.5,'rgba(255,200,140,.2)');gd.addColorStop(1,'rgba(255,190,130,0)');px_.fillStyle=gd;px_.fillRect(0,0,128,128);
    const pool=new T.PlaneGeometry(16,16);pool.rotateX(-Math.PI/2);pool.translate(0,.09,0);const pm3=vgInst(pool,new T.MeshBasicMaterial({map:vgTex(pc_),transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4}),ls,false);if(pm3){pm3.receiveShadow=false;scn.add(pm3)}}}
  const nP=mob?520:1300,walk=[];for(let i=0;i<nP;i++){const d=o0+6+r()*15;walk.push({a:r()*Math.PI*2,d,sp:(r()<.5?-1:1)*(.9+r()*.6)/(VN_A+d),ph:r()*6,c:r()<.5?t.p:r()<.4?t.s:r()<.5?'#e9e8e4':'#34373e'})}
  const pIM=new T.InstancedMesh(vgPerson(),M({color:0xffffff,roughness:.85}),nP),po=new T.Object3D(),pc=new T.Color();walk.forEach((q,i)=>{pc.set(q.c);pIM.setColorAt(i,pc)});pIM.receiveShadow=true;scn.add(pIM);
  const pUp=(dt,tt)=>{walk.forEach((q,i)=>{q.a+=q.sp*dt/1000;const[x,z]=vnRing(q.a,VN_A+q.d,VN_B+q.d),[x2,z2]=vnRing(q.a+q.sp*.1,VN_A+q.d,VN_B+q.d);po.position.set(x,Math.abs(Math.sin(tt*5.5+q.ph))*.04,z);po.rotation.set(0,Math.atan2(-(z2-z),x2-x)+Math.PI/2,0);po.updateMatrix();pIM.setMatrixAt(i,po.matrix)});pIM.instanceMatrix.needsUpdate=true};
  pUp(0,0);if(!VG.game)ticks.push((n,dt)=>pUp(dt,n/1000))}
 /* water */
 if(f('water')){const w=new T.Mesh(new T.PlaneGeometry(6000,10000),M({color:VG.dark?0x0b1826:0x24506b,roughness:.32,metalness:.1,envMapIntensity:1.3}));w.rotation.x=-Math.PI/2;w.position.set(waterX+3000,.03,0);w.receiveShadow=true;scn.add(w);
  const sh=new T.Mesh(new T.PlaneGeometry(10,10000),M({color:0x9c927a}));sh.rotation.x=-Math.PI/2;sh.position.set(waterX-3,.035,0);scn.add(sh);
  const bt=[];for(let i=0;i<14;i++)bt.push({x:waterX+40+r()*500,z:(r()-.5)*900,ry:r()*6,c:'#f4f4f0',sx:.8+r()*.8});const bm=vgInst(new T.BoxGeometry(6,1.2,2).translate(0,.6,0),M({color:0xffffff,roughness:.4}),bt,true);if(bm)scn.add(bm)}
 /* buildings */
 const bld=(x,z,w,d,h,tone,ry)=>{const wt=vgWinTex(r,night,tone),m=M(Object.assign({map:wt.map,roughness:.6,metalness:.25},wt.em?{emissive:0xffffff,emissiveMap:wt.em,emissiveIntensity:.9}:{})),roof=M({color:0x4a4d52}),g=new T.Mesh(vgBoxUV(w,h,d,16,32),[m,m,roof,roof,m,m]);g.position.set(x,h/2,z);if(ry)g.rotation.y=ry;g.castShadow=true;g.receiveShadow=true;scn.add(g);
  if(h>30){const rb=new T.Mesh(new T.BoxGeometry(w*.35,4,d*.35),roof);rb.position.set(x,h+2,z);scn.add(rb)}blocked.push((X,Z,p)=>Math.abs(X-x)<w/2+6+p&&Math.abs(Z-z)<d/2+6+p)};
 if(f('city')){const alongZ=f('water'),n=mob?32:56,c0=alongZ?RB+190:RA+200,tones=['#7d8794','#5f6b78','#a7a196','#8a8f99','#c2c6cc','#4c5560','#93887a'];
  let made=0;for(let i=0;i<n*3&&made<n;i++){const a=r(),b=(r()-.5),u=c0+Math.pow(a,1.3)*700,q=b*(alongZ?1300:1100),x=alongZ?q:u,z=alongZ?u:q;const w=18+r()*30,d=18+r()*30,core=1-Math.min(1,Math.hypot(alongZ?q/650:(u-c0-260)/420,alongZ?(u-c0-260)/420:q/650)),h=24+Math.pow(r(),1.6)*90+core*core*220;
   if(isBlocked(x,z,4))continue;bld(x,z,w,d,h,tones[Math.floor(r()*tones.length)]);made++}}
 else if(!hs){const n=mob?10:18;let made=0;for(let i=0;i<n*4&&made<n;i++){const a=r()*Math.PI*2,d=S.ext+260+r()*420,x=Math.cos(a)*d,z=Math.sin(a)*d*.8;if(isBlocked(x,z,8))continue;
   if(t.stage==='col')bld(x,z,30+r()*40,24+r()*30,12+r()*12,r()<.7?'#8f4e3c':'#b7a98c',Math.round(r()*2)*Math.PI/2);else bld(x,z,40+r()*50,40+r()*50,10+r()*14,'#8e9299',0);made++}}
 /* neighborhoods: street grids with houses along them */
 const forest=(X,Z)=>nz(X/430+3,Z/430-7,5),hoods=[],streets=vgBk(),HB=[],HR=[],yard=[];
 {const want=mob?7:13,inner=hs?250:S.ext+360;let tries=0;while(hoods.length<want&&tries++<400){const a=r()*Math.PI*2,d=inner+r()*1500,cx=Math.cos(a)*d,cz=Math.sin(a)*d,ang=Math.round(r()*4)*Math.PI/4+(r()-.5)*.3,nu=3+Math.floor(r()*4),nw=3+Math.floor(r()*3),BU=84,BW=48,hw=nu*BU/2,hh=nw*BW/2;
   const ca=Math.cos(ang),sa=Math.sin(ang),W=(u,w)=>[cx+u*ca-w*sa,cz+u*sa+w*ca];if([[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh],[0,0]].some(([u,w])=>{const[x,z]=W(u,w);return isBlocked(x,z,10)})||hoods.some(h=>Math.hypot(h.cx-cx,h.cz-cz)<h.r+Math.hypot(hw,hh)+30))continue;
   const hd={cx,cz,ang,nu,nw,BU,BW,hw,hh,r:Math.hypot(hw,hh),W};hoods.push(hd);
   for(let k=0;k<=nw;k++){const w=-hh+k*BW,[x0,z0]=W(-hw,w),[x1,z1]=W(hw,w),nx=-sa*3.5,nzz=ca*3.5;vgQuad(streets,[[x0-nx,.04,z0-nzz],[x1-nx,.04,z1-nzz],[x1+nx,.04,z1+nzz],[x0+nx,.04,z0+nzz]],[[0,0],[1,0],[1,1],[0,1]],[0,1,0])}
   for(let m=0;m<=nu;m++){const u=-hw+m*BU,[x0,z0]=W(u,-hh),[x1,z1]=W(u,hh),nx=ca*3.5,nzz=sa*3.5;vgQuad(streets,[[x0-nx,.042,z0-nzz],[x1-nx,.042,z1-nzz],[x1+nx,.042,z1+nzz],[x0+nx,.042,z0+nzz]],[[0,0],[1,0],[1,1],[0,1]],[0,1,0])}
   const tones=['#e8e2d4','#d9d4c6','#c9b79a','#b3c2c9','#e6d8b8','#a9a39a','#f0ece2','#c6b3a3','#9fb0a0'],rfs=['#4b4f57','#5a4038','#3c3f45','#6b5a4a','#7a3b2e','#55585e'];
   for(let k=0;k<=nw;k++)for(const sd_ of[-1,1]){const w=-hh+k*BW+sd_*12.5;if(w<-hh+4||w>hh-4)continue;for(let m=0;m<nu;m++)for(let u=-hw+m*BU+11;u<-hw+(m+1)*BU-9;u+=15+r()*2){if(r()<.07)continue;const[x,z]=W(u,w),sx=9+r()*3,sz=10+r()*4,sy=4.5+r()*2.6,ry=-ang+(sd_>0?0:Math.PI);
     HB.push({x,z,y:sy/2,sx:sz,sy,sz:sx,ry,c:tones[Math.floor(r()*tones.length)]});HR.push({x,z,y:sy+2,sx:sz*.78,sy:4,sz:sx*.78,ry:ry+Math.PI/4,c:rfs[Math.floor(r()*rfs.length)]});if(r()<.55){const[tx,tz]=W(u+(r()-.5)*8,w+sd_*13);yard.push([tx,tz])}}}
   blocked.push((x,z,pd)=>{const dx=x-cx,dz=z-cz,u=dx*ca+dz*sa,w=-dx*sa+dz*ca;return Math.abs(u)<hw+pd&&Math.abs(w)<hh+pd})}}
 scn.add(vgMesh(streets,M({color:0x56575b,roughness:.9,polygonOffset:true,polygonOffsetFactor:-1}),false));
 {const hb=vgInst(new T.BoxGeometry(1,1,1),M({color:0xffffff}),HB,true),hr=vgInst(new T.ConeGeometry(.72,1,4),M({color:0xffffff,roughness:.8}),HR,true);if(hb)scn.add(hb);if(hr)scn.add(hr)}
 /* trees: dense in the woods, scattered across lawns, and in back yards */
 {const n=mob?1300:(f('trees')?4200:3000),A=[],C=[],TR=[],greens=['#3f6b2f','#4b7a36','#35602a','#56813c','#2f5426','#5f8a40','#466f30'],fall=['#b5652a','#c98a2c','#9c3d22','#d2a23a'],reach=hs?1300:1700;let tries=0;
  const put=(x,z)=>{const h=9+r()*12,con=r()<(f('mtn')?.5:.2),ry=r()*6;if(con)C.push({x,z,y:h*.55,sx:h*.27,sy:h*.75,sz:h*.27,ry,c:greens[Math.floor(r()*greens.length)]});else A.push({x,z,y:h*.62,sx:h*.38,sy:h*.33,sz:h*.38,ry,c:r()<.18&&t.stage!=='pro'?fall[Math.floor(r()*fall.length)]:greens[Math.floor(r()*greens.length)]});TR.push({x,z,y:h*.22,sx:.5,sy:h*.44,sz:.5})};
  for(const[x,z]of yard)if(!isBlocked(x,z,-12))put(x,z);
  while(A.length+C.length<n&&tries++<n*14){const a=r()*Math.PI*2,d=S.ext+(hs?30:45)+Math.pow(r(),.75)*reach,x=Math.cos(a)*d,z=Math.sin(a)*d;if(isBlocked(x,z,3))continue;const q=forest(x,z);if(q<(f('trees')?.5:.56)&&r()>.06)continue;put(x,z)}
  const ico=vgMerge([[new T.IcosahedronGeometry(.85,1),0,0,0],[new T.IcosahedronGeometry(.6,0),.5,.3,.22],[new T.IcosahedronGeometry(.56,0),-.42,.36,-.28]]),pp=ico.attributes.position;for(let i=0;i<pp.count;i++){const X=pp.getX(i),Y=pp.getY(i),Z=pp.getZ(i),h=Math.abs(Math.sin(Math.round(X*50)*12.9898+Math.round(Y*50)*78.233+Math.round(Z*50)*37.719)*43758.5453)%1,k=.86+h*.26;pp.setXYZ(i,X*k,Y*k,Z*k)}ico.computeVertexNormals();
  const lm=M({color:0xffffff,roughness:.9,flatShading:true}),a_=vgInst(ico,lm,A,true),c_=vgInst(new T.ConeGeometry(1,1.6,7),lm,C,true),t_=vgInst(new T.CylinderGeometry(.6,.9,1,6),M({color:0x4a3a2a}),TR,false);if(a_)scn.add(a_);if(c_)scn.add(c_);if(t_)scn.add(t_)}
 /* the ground, painted like an aerial photo: farm fields, woods, lawns, and the streets of each neighborhood */
 {const AREA=hs?3800:5600,SZ=mob?1024:2048,px=SZ/AREA,[c,x]=vgCan(SZ,SZ),P2=(X,Z)=>[(X+AREA/2)*px,(Z+AREA/2)*px],inner=hs?200:S.ext+120;
  x.fillStyle='#5f8442';x.fillRect(0,0,SZ,SZ);const pal=['#6d8a45','#7f9550','#8b8a55','#a49a68','#5d7a3a','#728f4a','#9c8f5c','#86a058','#b0a273','#647f3f'];
  for(let i=0;i<(mob?220:420);i++){const X=(r()-.5)*AREA,Z=(r()-.5)*AREA;if(Math.hypot(X,Z)<inner+500)continue;const w=70+r()*260,h=50+r()*220;x.save();x.translate(...P2(X,Z));x.rotate(Math.round(r()*4)*Math.PI/4+(r()-.5)*.2);x.globalAlpha=.6+r()*.35;x.fillStyle=pal[Math.floor(r()*pal.length)];x.fillRect(-w*px/2,-h*px/2,w*px,h*px);x.globalAlpha=.12;x.fillStyle='#000';for(let k=-h*px/2;k<h*px/2;k+=4)x.fillRect(-w*px/2,k,w*px,1);x.restore()}
  x.globalAlpha=1;const lg=x.createRadialGradient(SZ/2,SZ/2,inner*px*.5,SZ/2,SZ/2,(inner+500)*px);lg.addColorStop(0,'rgba(104,146,70,.95)');lg.addColorStop(1,'rgba(104,146,70,0)');x.fillStyle=lg;x.fillRect(0,0,SZ,SZ);
  const FM=320,[fc,fx]=vgCan(FM,FM),id=fx.createImageData(FM,FM);for(let j=0;j<FM;j++)for(let i=0;i<FM;i++){const X=(i/FM-.5)*AREA,Z=(j/FM-.5)*AREA,q=forest(X,Z),a=Math.max(0,Math.min(1,(q-.5)/.12))*(Math.hypot(X,Z)<inner?0:1),o=(j*FM+i)*4;id.data[o]=38;id.data[o+1]=66;id.data[o+2]=32;id.data[o+3]=a*235}fx.putImageData(id,0,0);x.drawImage(fc,0,0,SZ,SZ);
  for(let i=0;i<(mob?9000:22000);i++){const X=(r()-.5)*AREA,Z=(r()-.5)*AREA,q=forest(X,Z);if(q<.54)continue;const[a,b]=P2(X,Z);x.fillStyle=['#2c4c25','#3a5f2c','#24401f','#456b33'][Math.floor(r()*4)];x.beginPath();x.arc(a,b,1+r()*2.2,0,7);x.fill()}
  for(const h of hoods){x.save();x.translate(...P2(h.cx,h.cz));x.rotate(h.ang);x.fillStyle='rgba(120,150,88,.6)';x.fillRect(-h.hw*px,-h.hh*px,2*h.hw*px,2*h.hh*px);x.restore()}
  for(let i=0;i<(mob?5:10);i++){const a=r()*Math.PI*2,d=2000+r()*800,cx=Math.cos(a)*d,cz=Math.sin(a)*d;x.save();x.translate(...P2(cx,cz));x.rotate(Math.round(r()*4)*Math.PI/4);const nu=5+Math.floor(r()*5),nw=4+Math.floor(r()*4);x.fillStyle='#8d8c86';
   for(let k=0;k<=nw;k++)x.fillRect(-nu*42*px,(-nw*24+k*48)*px,nu*84*px,7*px);for(let m=0;m<=nu;m++)x.fillRect((-nu*42+m*84)*px,-nw*24*px,7*px,nw*48*px);for(let k=0;k<nw;k++)for(let m=0;m<nu;m++)for(let q=0;q<10;q++){x.fillStyle=['#6b6e74','#7a5a4c','#55585e','#8d7a66'][Math.floor(r()*4)];x.fillRect((-nu*42+m*84+8+(q%5)*15)*px,(-nw*24+k*48+(q<5?8:30))*px,9*px,9*px)}x.restore()}
  const gt=vgTex(c);gt.wrapS=gt.wrapT=T.ClampToEdgeWrapping;const g=new T.Mesh(new T.PlaneGeometry(AREA,AREA),M({map:gt,roughness:.95,color:day_?0xffffff:0x8c96a2}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;scn.add(g);
  const ot=vgGrassTex(r);ot.repeat.set(600,600);const o=new T.Mesh(new T.PlaneGeometry(14000,14000),M({map:ot,color:day_?0xb8c8a0:0x6c7680,roughness:.95}));o.rotation.x=-Math.PI/2;o.position.y=-.3;scn.add(o)}
 /* mountains */
 if(f('mtn')){const c0=v.shape==='h'?0:Math.PI,AN=72,RN2=22,r0=1500,r1=3600,mx=vgVN(pgH(v.id+'mt')),pos=[],col=[],idx=[];let hmax=0;const Hs=[];
  for(let j=0;j<=RN2;j++)for(let i=0;i<=AN;i++){const a=c0-1.5+3*i/AN,rd=r0+(r1-r0)*j/RN2,x=Math.cos(a)*rd,z=Math.sin(a)*rd,e=Math.sin(Math.PI*Math.min(1,(j/RN2)*1.25))**.7*Math.min(1,Math.sin(Math.PI*i/AN)*2.2),h=Math.max(0,(mx(x/700,z/700,5)-.32))*900*e;Hs.push(h);hmax=Math.max(hmax,h);pos.push(x,h,z)}
  for(const h of Hs){const k=h/(hmax||1),c=k>.8?[.9,.92,.95]:k>.52?[.34,.33,.33]:k>.2?[.2,.3,.18]:[.24,.36,.2];col.push(...c)}
  for(let j=0;j<RN2;j++)for(let i=0;i<AN;i++){const a=j*(AN+1)+i,b=a+1,c=a+AN+1,d=c+1;idx.push(a,c,b,b,c,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new T.Mesh(g,M({vertexColors:true,roughness:.95,side:T.DoubleSide}));m.receiveShadow=false;scn.add(m)}}

/* ---------- cinematic finish: HDR scene, bloom, ACES filmic tone, a light grade and vignette ---------- */
function vgPost(R){const T=THREE,mk=(o)=>new T.WebGLRenderTarget(1,1,Object.assign({type:T.HalfFloatType,depthBuffer:false},o)),rt=mk({depthBuffer:true,samples:R.getPixelRatio()>=1.5?2:4}),a=mk(),b=mk(),c=mk(),d=mk(),e=mk(),f=mk(),gS=mk(),hS=mk(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2)),sc=new T.Scene();q.frustumCulled=false;sc.add(q);
 const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',SM=(fs,un)=>new T.ShaderMaterial({uniforms:un,vertexShader:V,fragmentShader:fs,depthTest:false,depthWrite:false});
 const bright=SM('uniform sampler2D t;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb;float l=max(max(c.r,c.g),c.b);if(!(l>=0.&&l<6e4)){c=vec3(0.);l=0.;}gl_FragColor=vec4(c*smoothstep(1.15,3.2,l),1.);}',{t:{value:null}});
 const blur=SM('uniform sampler2D t;uniform vec2 dir;varying vec2 u;void main(){vec3 s=texture2D(t,u).rgb*.227;s+=(texture2D(t,u+dir*1.384).rgb+texture2D(t,u-dir*1.384).rgb)*.316;s+=(texture2D(t,u+dir*3.231).rgb+texture2D(t,u-dir*3.231).rgb)*.07;gl_FragColor=vec4(s,1.);}',{t:{value:null},dir:{value:new T.Vector2()}});
 const comp=SM(`uniform sampler2D t,b1,b2,bl,st;uniform float ex,bs,vig,warm,dof,fl,asp,fr;uniform vec2 fc;varying vec2 u;
vec3 RRT(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));c*=ex/.6;c=I*c;c=RRT(c);c=O*c;return clamp(c,0.,1.);}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));}
vec3 ok(vec3 c){float l=c.r+c.g+c.b;return (l>=0.&&l<1e5)?c:vec3(0.);}
void main(){vec3 c0=ok(texture2D(t,u).rgb);if(dof>0.){float w=dof*smoothstep(fr,fr+.38,length((u-fc)*vec2(asp,1.)))+dof*.45*smoothstep(.6,1.,u.y);c0=mix(c0,ok(texture2D(bl,u).rgb),clamp(w,0.,1.));}
vec3 c=ok(c0+ok(texture2D(b1,u).rgb)*bs+ok(texture2D(b2,u).rgb)*bs*.9);if(fl>0.)c+=ok(texture2D(st,u).rgb)*fl*vec3(.5,.72,1.3);c=aces(c);c*=vec3(1.+warm*.05,1.+warm*.01,1.-warm*.06);c=srgb(c);c=mix(c,c*c*(3.-2.*c),.18);float v=smoothstep(1.05,.3,length((u-.5)*vec2(1.15,1.)));c*=mix(1.,v,vig);gl_FragColor=vec4(c,1.);}`,{t:{value:null},b1:{value:null},b2:{value:null},bl:{value:null},st:{value:null},ex:{value:1},bs:{value:.5},vig:{value:.3},warm:{value:0},dof:{value:0},fl:{value:0},asp:{value:1},fr:{value:.2},fc:{value:new T.Vector2(.5,.5)}});
 const mixm=SM('uniform sampler2D t,p;uniform float k;varying vec2 u;void main(){vec3 a=texture2D(t,u).rgb,b=texture2D(p,u).rgb;gl_FragColor=vec4(mix(a,b,k),1.);}',{t:{value:null},p:{value:null},k:{value:0}}),copy=SM('uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);}',{t:{value:null}});let H=null,Hok=false;
 const V2=new T.Vector2(),pass=(m,un,tg)=>{q.material=m;for(const k in un){const x=un[k];if(x&&x.isVector2)m.uniforms[k].value.copy(x);else m.uniforms[k].value=x}R.setRenderTarget(tg);R.render(sc,cam)};let W2=1,H2=1;
 return{setSize(w,h){w=Math.max(1,Math.floor(w));h=Math.max(1,Math.floor(h));rt.setSize(w,h);for(const x of[e,f,gS,hS])x.setSize(w>>2||1,h>>2||1);if(H)for(const x of H)x.setSize(w,h);Hok=false;a.setSize(w>>2||1,h>>2||1);b.setSize(w>>2||1,h>>2||1);c.setSize(w>>3||1,h>>3||1);d.setSize(w>>3||1,h>>3||1);W2=w;H2=h},
  render(scene,camera,P){R.setRenderTarget(rt);R.render(scene,camera);const aw=Math.max(1,W2>>2),ah=Math.max(1,H2>>2),cw=Math.max(1,W2>>3),ch=Math.max(1,H2>>3),D=(x,y)=>V2.set(x,y);
   pass(bright,{t:rt.texture},a);pass(blur,{t:a.texture,dir:D(1/aw,0)},b);pass(blur,{t:b.texture,dir:D(0,1/ah)},a);
   pass(blur,{t:a.texture,dir:D(1/cw,0)},c);pass(blur,{t:c.texture,dir:D(0,1/ch)},d);pass(blur,{t:d.texture,dir:D(2/cw,0)},c);pass(blur,{t:c.texture,dir:D(0,2/ch)},d);
   const dof=P&&P.dof||0,fl=P&&P.fl||0,mb=P&&P.mb||0;
   if(dof>0){pass(blur,{t:rt.texture,dir:D(1.4/aw,0)},e);pass(blur,{t:e.texture,dir:D(0,1/ah)},f);pass(blur,{t:f.texture,dir:D(2.2/aw,0)},e);pass(blur,{t:e.texture,dir:D(0,2.2/ah)},f)}
   if(fl>0){pass(blur,{t:a.texture,dir:D(5/aw,0)},gS);pass(blur,{t:gS.texture,dir:D(12/aw,0)},hS);pass(blur,{t:hS.texture,dir:D(26/aw,0)},gS)}
   const un={t:rt.texture,b1:a.texture,b2:d.texture,bl:f.texture,st:gS.texture,ex:R.toneMappingExposure,bs:P?P.bloom:.4,vig:P?P.vig:.3,warm:P?P.warm:0,dof,fl,asp:W2/H2,fr:P&&P.fr||.22,fc:D(P&&P.fx!=null?P.fx:.5,P&&P.fy!=null?P.fy:.52)};
   if(mb>0){if(!H){H=[mk(),mk(),mk()];for(const x of H)x.setSize(W2,H2);Hok=false}pass(comp,un,H[0]);if(!Hok){pass(copy,{t:H[0].texture},H[1]);Hok=true}pass(mixm,{t:H[0].texture,p:H[1].texture,k:Math.min(.85,mb)},H[2]);pass(copy,{t:H[2].texture},null);const s=H[1];H[1]=H[2];H[2]=s}
   else{Hok=false;pass(comp,un,null)}},
  dispose(){for(const x of[rt,a,b,c,d,e,f,gS,hS,...(H||[])])x.dispose();for(const m of[bright,blur,comp,mixm,copy])m.dispose();q.geometry.dispose()}}}
/* ---------- the viewer ---------- */
function vgMount(el,v){if(!window.THREE)return false;const cv=el.querySelector('canvas');let R;
 try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});if(!R.getContext())throw 0}catch(e){return false}
 VG.mob=matchMedia('(max-width:760px)').matches||(navigator.maxTouchPoints>1&&matchMedia('(pointer:coarse)').matches);VG.aniso=Math.min(8,R.capabilities.getMaxAnisotropy());
 R.setPixelRatio(Math.min(devicePixelRatio||1,VG.mob?1.5:1.75));R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
 let PP=null,ppS=1,slowT=0,t0m=performance.now();try{if(R.capabilities.isWebGL2)PP=vgPost(R)}catch(e){PP=null}
 const cam3=new THREE.PerspectiveCamera(40,1,1,9000),hs=v.t.stage==='hs';let tod='night',spin=!calmMotion(),W=null,dead=false;
 const build=()=>{try{if(W){vgDispose(W.scene);W.scene.environment&&W.scene.environment.dispose()}W=vgWorld(v,tod,R);el.classList.toggle('day',tod!=='night')}catch(e){console.error(e);dead=true}};build();if(dead){R.dispose();return false}
 const cam={yaw:-.75,pitch:.42,dist:hs?240:300};let tgt=null,raf=0,last=performance.now(),drag=null,pinch=0;const pts=new Map();
 const seat=(hd,h)=>({dist:Math.hypot(hd,h),pitch:Math.atan2(h,hd)}),SS=W.S,PRE=hs?{blimp:{yaw:-.9,pitch:.98,dist:300},side:{yaw:-Math.PI/2,...seat(60,9)},end:{yaw:Math.PI,...seat(104,16)},field:{yaw:-1.72,pitch:.05,dist:36}}
  :{blimp:{yaw:-.9,pitch:.98,dist:Math.max(330,SS.ext*2.6)},side:{yaw:-Math.PI/2,...seat(VN_B+SS.dL*.62,1.6+SS.dL*.62*SS.rake+4)},end:{yaw:Math.PI,...seat(VN_A+SS.dA*.55,1.6+SS.dA*.55*SS.rake+4)},field:{yaw:-1.72,pitch:.05,dist:31}};
 const size=()=>{const b=el.getBoundingClientRect();R.setSize(b.width,b.height,false);if(PP)PP.setSize(b.width*R.getPixelRatio()*ppS,b.height*R.getPixelRatio()*ppS);cam3.aspect=b.width/Math.max(1,b.height);cam3.updateProjectionMatrix()};size();
 function frame(now){const raw=now-last,dt=Math.min(50,raw);last=now;
  /* keep it smooth: lower the finish quality on devices that cannot hold the frame rate */
  if(PP&&now-t0m>1500&&!document.hidden){slowT=raw>19&&raw<200?slowT+raw:Math.max(0,slowT-raw*.5);if(slowT>1500){slowT=0;if(ppS>.75){ppS=.7;size()}else{PP.dispose();PP=null}}}
  if(tgt){let done=1;for(const k of['yaw','pitch','dist']){const d=tgt[k]-cam[k];cam[k]+=d*.07;if(Math.abs(d)>.002*(k==='dist'?100:1))done=0}if(done)tgt=null}else if(spin&&!drag)cam.yaw+=dt*.000045*Math.PI*2;
  const cp=Math.cos(cam.pitch),ty=cam.dist<60?2.2:cam.dist<170?3:0;cam3.position.set(cam.dist*cp*Math.cos(cam.yaw),Math.max(1.8,cam.dist*Math.sin(cam.pitch)),cam.dist*cp*Math.sin(cam.yaw));cam3.lookAt(0,ty,0);
  W.tick(now,dt);if(PP)PP.render(W.scene,cam3,W.post);else R.render(W.scene,cam3);raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame);
 const close=()=>{cancelAnimationFrame(raf);removeEventListener('resize',size);removeEventListener('keydown',kd,true);try{vgDispose(W.scene);PP&&PP.dispose();R.dispose();R.forceContextLoss()}catch(e){}el.remove();VNV=null;VN_E=.34};
 const kd=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};addEventListener('keydown',kd,true);addEventListener('resize',size);
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf)});
 el.querySelector('.vnx').onclick=close;
 el.querySelectorAll('[data-cam]').forEach(b=>b.onclick=()=>{Snd.play('tap');tgt=Object.assign({},PRE[b.dataset.cam]);let d=tgt.yaw-cam.yaw;d=((d+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;tgt.yaw=cam.yaw+d;spin=false;el.querySelector('[data-tog=spin]').setAttribute('aria-pressed','false')});
 const TL={night:'Night game',day:'Day game',dusk:'Sunset'},tb=el.querySelector('[data-tog=day]');if(tb){tb.textContent=TL[tod];tb.setAttribute('aria-pressed','false');tb.title='Change the time of day'}
 el.querySelectorAll('[data-tog]').forEach(b=>b.onclick=()=>{Snd.play('tap');if(b.dataset.tog==='spin'){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));spin=on}else{tod={night:'day',day:'dusk',dusk:'night'}[tod];b.textContent=TL[tod];b.setAttribute('aria-pressed',String(tod!=='night'));build()}});
 const sel=el.querySelector('select');if(sel)sel.onchange=()=>vnOpen(sel.value);
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);drag=[e.clientX,e.clientY];tgt=null;if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}});
 cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)cam.dist=Math.max(26,Math.min(1600,cam.dist*pinch/d));pinch=d;return}if(!drag)return;cam.yaw-=(e.clientX-drag[0])*.006;cam.pitch=Math.max(.03,Math.min(1.45,cam.pitch+(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY]});
 const up_=e=>{pts.delete(e.pointerId);if(!pts.size){drag=null;pinch=0}};cv.addEventListener('pointerup',up_);cv.addEventListener('pointercancel',up_);
 cv.addEventListener('wheel',e=>{e.preventDefault();tgt=null;cam.dist=Math.max(26,Math.min(1600,cam.dist*Math.pow(1.0015,e.deltaY)))},{passive:false});
 el._close=close;window.VGDBG={cam,R,get W(){return W},setDay:d=>{tod=d===true?'day':d===false?'night':d;build()},get PP(){return PP}};return true}
