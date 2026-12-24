/* ---------- the video boards: a running show for every high school, college and pro team ----------
   vgJumbo(v,cw,ch,o) draws on its own canvas in a 1024 x 440 layout and returns {c,tex,tick,ev}.
   High schools get a small-town LED show, colleges get noise meters, fight songs and trivia, pros get
   the polished production: logo reveals, hype cams, scores from around the league. During a game the
   board follows the score and takes over on touchdowns, field goals and turnovers. */
const JB_ADS={hs:[['DAIRY BAR','SOFT SERVE SINCE 1962'],['FEDERAL CREDIT UNION','BANKING FOR NEIGHBORS'],['AUTO BODY','WE FIX WHAT FRIDAY BREAKS'],['PIZZA & SUBS','POSTGAME SLICES, ALL NIGHT'],['HARDWARE','EVERYTHING FOR THE HOUSE'],['FAMILY DENTAL','PROTECT THOSE SMILES'],['TIRE & LUBE','IN AND OUT IN 20']],
 col:[['CAMPUS BOOKSTORE','GEAR UP FOR SATURDAY'],['STATE CREDIT UNION','PROUD PARTNER'],['REGIONAL HEALTH','OFFICIAL SPORTS MEDICINE'],['TAILGATE GRILL CO.','FIRE IT UP'],['RIVER CITY BANK','BANK ON GAME DAY']],
 pro:[['NORTHLINE ENERGY','POWERING GAME DAY'],['CASCADE COLA','ICE COLD. EVERY DOWN.'],['SUMMIT WIRELESS','THE FASTEST NETWORK IN THE BUILDING'],['IRONGATE INSURANCE','COVERED FROM KICKOFF'],['BLUE PEAK AIRWAYS','FLY THE HOME TEAM'],['HARBOR MOTORS','DRIVE SOMETHING BIGGER']]};
const JB_BRAND=['#d62f2f','#1f6fd6','#f2a516','#1a9c5b','#7a3fc4','#e0582a','#0e8a9c'];
function jbLum(h){const s=String(h||'#000').replace('#',''),n=parseInt((s.length===3?s.replace(/./g,'$&$&'):s).slice(0,6),16)||0;return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255}
/* a turnover or a big moment from the game engine reaches every board in the stadium */
function vgJumboEv(k,n){for(const b of VG.jbs||[])try{b.ev(k,n)}catch(e){}}
function vgJumbo(v,cw,ch,o){o=o||{};
 const t=v.t,st=t.stage==='pro'?'pro':t.stage==='col'?'col':'hs',inG=!!VG.game,F=vgFont(),
  nick=String(t.nick||t.name||'').toUpperCase(),school=String(st==='pro'?(t.city||t.name):t.name||'').toUpperCase(),
  P=t.p,PL=jbLum(P),S2=Math.abs(jbLum(t.s)-PL)<.22?(PL>.55?'#111111':'#ffffff'):t.s,INK=PL>.62?'#111111':'#ffffff',PV=PL<.2?(jbLum(S2)>.85?'#c9ccd3':S2):P,
  [c,x]=vgCan(cw,ch),tex=vgTex(c),h0=pgH(v.id+'jb'),W=1024,H=440,bugH=o.noBug?0:62,MH=H-bugH;
 tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
 let logo=null;try{let s=helmet(t,240);if(!/xmlns=/.test(s))s=s.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');const im=new Image();im.onload=()=>{logo=im};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)}catch(e){}
 /* the LED grid: coarse on a high school board, fine on a pro one */
 const grid=(()=>{const[g,y]=vgCan(cw,ch),p=(st==='hs'?5:st==='col'?3.4:2.4)*cw/1024;y.fillStyle='#000';for(let i=0;i<cw;i+=p)y.fillRect(i,0,Math.max(1,p*.28),ch);for(let j=0;j<ch;j+=p)y.fillRect(0,j,cw,Math.max(1,p*.28));return g})();
 const LISTS={hs:['welcome','go','student','band','potw','noise','raffle','defense','ad','trivia'],
  col:['welcome','noise','fight','mascot','trivia','potw','dance','defense','third','scores','ad'],
  pro:['reveal','defense','hype','kiss','scores','fan','noise','dance','ad','third','welcome']};
 const order=LISTS[st].slice();for(let i=order.length-1;i>1;i--){const j=1+(((h0>>>(i%13))+i*7)%i);[order[i],order[j]]=[order[j],order[i]]}
 const DUR=st==='hs'?8:7,t0=performance.now(),rr=k=>{let a=(h0^Math.imul(k+1,2654435761))>>>0;a^=a>>>15;a=Math.imul(a,2246822519)>>>0;a^=a>>>13;return(a>>>0)/4294967296};
 const me=()=>{try{if(typeof S!=='undefined'&&S&&S.team===t.id&&S.name)return S}catch(e){}return null};
 /* ---- drawing helpers ---- */
 const T=(s,px,y,col,mw,wt,X,al)=>{x.textAlign=al||'center';x.textBaseline='middle';vgFit(x,s,mw||940,px,wt||900);x.fillStyle=col||'#fff';x.fillText(s,X==null?W/2:X,y)};
 const glowT=(s,px,y,col,gc,mw,X)=>{x.save();x.shadowColor=gc||col;x.shadowBlur=24;T(s,px,y,col,mw,900,X);x.restore();T(s,px,y,col,mw,900,X)};
 const bg=(a,b,tt,stripes)=>{const g=x.createLinearGradient(0,0,0,MH);g.addColorStop(0,a||vgShade(P,-.05));g.addColorStop(1,b||vgShade(P,-.62));x.fillStyle=g;x.fillRect(0,0,W,MH);
  if(stripes!==0){x.save();x.globalAlpha=.09;x.fillStyle=S2;const o_=(tt*(stripes||60))%80;for(let i=-MH-80;i<W+80;i+=80){x.beginPath();x.moveTo(i+o_,0);x.lineTo(i+o_+34,0);x.lineTo(i+o_+34-MH,MH);x.lineTo(i+o_-MH,MH);x.fill()}x.restore()}};
 const logoAt=(cx,cy,s,rot,sxk)=>{if(!logo)return;x.save();x.translate(cx,cy);if(rot)x.rotate(rot);x.scale(sxk==null?1:sxk,1);x.drawImage(logo,-s/2,-s*.6,s,s*1.2);x.restore()};
 const fig=(cx,by,s,col,arms,sway)=>{x.save();x.translate(cx,by);x.rotate(sway||0);x.fillStyle=col;x.beginPath();x.arc(0,-s*1.55,s*.36,0,7);x.fill();x.beginPath();x.moveTo(-s*.62,0);x.quadraticCurveTo(-s*.66,-s*1.12,0,-s*1.12);x.quadraticCurveTo(s*.66,-s*1.12,s*.62,0);x.fill();
  if(arms){x.strokeStyle=col;x.lineWidth=s*.2;x.lineCap='round';for(const k of[-1,1]){const a=arms[k<0?0:1];x.beginPath();x.moveTo(k*s*.45,-s*.95);x.lineTo(k*s*.45+Math.sin(a)*s*.85*k,-s*.95-Math.cos(a)*s*.85);x.stroke()}}x.restore()};
 const crowd=(y0,rows,tt,amp,cols,arms)=>{for(let r=0;r<rows;r++){const s=26+r*7,y=y0+r*s*.9,n=Math.ceil(W/(s*1.5))+1;for(let i=0;i<n;i++){const ph=rr(r*97+i),jump=Math.max(0,Math.sin(tt*(5+ph*3)+ph*9))*amp,a=arms?Math.PI*(.75+.25*Math.sin(tt*6+ph*7)):0;
   fig(i*s*1.5+(r%2)*s*.75-10,y+s*1.2-jump,s,cols[(i+r)%cols.length],arms?[a,a+Math.sin(tt*4+ph)*.3]:null)}}};
 const frame=(col,tt,w)=>{x.save();x.lineWidth=w||12;x.strokeStyle=col;x.setLineDash([26,14]);x.lineDashOffset=-tt*60;x.strokeRect(10,10,W-20,MH-20);x.restore()};
 const heart=(cx,cy,s,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(cx,cy+s*.35);x.bezierCurveTo(cx-s*1.1,cy-s*.4,cx-s*.45,cy-s*1.15,cx,cy-s*.45);x.bezierCurveTo(cx+s*.45,cy-s*1.15,cx+s*1.1,cy-s*.4,cx,cy+s*.35);x.fill()};
 const rec=(lab,col,tt)=>{x.fillStyle='rgba(0,0,0,.55)';x.fillRect(26,24,lab.length*22+70,52);if(tt%1<.6){x.fillStyle='#ff2a2a';x.beginPath();x.arc(52,50,11,0,7);x.fill()}T(lab,34,51,col||'#fff',400,900,74,'left')};
 /* fireworks and confetti */
 const parts=[];let lastD=t0;
 const burst=(cx,cy,col,n)=>{for(let i=0;i<(n||46);i++){const a=Math.random()*6.283,s=120+Math.random()*260;parts.push({x:cx,y:cy,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1,c:Math.random()<.5?col:'#fff',k:0})}};
 const confetti=n=>{for(let i=0;i<n;i++)parts.push({x:Math.random()*W,y:-10,vx:(Math.random()-.5)*60,vy:60+Math.random()*120,l:2.5,c:[P,S2,'#ffd34d','#fff'][i%4],k:1,r:Math.random()*6})};
 const stepParts=dt=>{for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=(q.k?20:160)*dt;q.l-=dt*(q.k?.45:.8);if(q.l<=0||q.y>MH+20){parts.splice(i,1);continue}
   x.globalAlpha=Math.min(1,q.l);x.fillStyle=q.c;if(q.k){q.r+=dt*6;x.save();x.translate(q.x,q.y);x.rotate(q.r);x.fillRect(-6,-3,12,6);x.restore()}else{x.beginPath();x.arc(q.x,q.y,3.2,0,7);x.fill()}}x.globalAlpha=1};
 /* ---- the live game, from the player or coach engine ---- */
 const live=()=>{if(!inG)return null;try{const coach=(typeof cOne!=='undefined'&&cOne)||(typeof S!=='undefined'&&S&&S.mode==='coach');
   if(coach&&typeof B!=='undefined'&&B&&B.us!=null){const hm=B.me===B.h;return{h:hm?B.us:B.them,a:hm?B.them:B.us,q:B.q||1,hid:B.h,aid:B.a}}
   if(typeof G!=='undefined'&&G&&G.us!=null&&G.opp){const hm=!!G.home,mt=S&&S.team;return{h:hm?G.us:G.them,a:hm?G.them:G.us,q:G.q||1,hid:hm?mt:G.opp,aid:hm?G.opp:mt}}}catch(e){}return null};
 const tm=id=>(typeof TEAMS!=='undefined'&&TEAMS[id])||null;
 let EV=null,lh=null,la=null,lastE=null;
 const ev=(k,n)=>{const now=performance.now();if(EV&&now-EV.t0<1200&&EV.k==='td'&&k!=='td')return;EV={k,n,t0:now};if(k==='td'){parts.length=0;confetti(60)}if(k==='fg'||k==='two')confetti(30)};
 const EVD={td:7,fg:4.5,two:4,pat:2.6,opp:3.4,int:4,fum:4};
 /* ---- the screens ---- */
 const potw=()=>{const m=me(),coach=m&&m.mode==='coach';const nm=m?String(m.name).toUpperCase():['J. '+(rr(3)<.5?'MILLER':'JOHNSON'),'D. '+(rr(4)<.5?'WILLIAMS':'BROWN'),'T. '+(rr(5)<.5?'DAVIS':'WILSON')][Math.floor(rr(6)*3)];
  const num=m&&!coach?(m.num||1):1+Math.floor(rr(7)*88);return{nm,num,coach}};
 const trivia=(()=>{const cap=+v.cap||0,op=+v.open||0;if(op>1850&&op<2030){const ch=[op,op-6-Math.floor(rr(8)*9),op+5+Math.floor(rr(9)*8)];return{q:'WHAT YEAR DID THIS STADIUM OPEN?',ch,a:op}}
  if(cap>500){const r=n=>(n>=10000?Math.round(n/1000)*1000:Math.round(n/100)*100),a=r(cap);return{q:'HOW MANY FANS DOES THIS PLACE HOLD?',ch:[a,r(cap*1.35),r(cap*.7)].map(n=>n.toLocaleString()),a:a.toLocaleString()}}return null})();
 if(trivia){const k=Math.floor(rr(10)*3);const c0=trivia.ch[0];trivia.ch[0]=trivia.ch[k];trivia.ch[k]=c0}
 const others=(()=>{try{const ids=(st==='pro'?PRO_IDS:COL_IDS).filter(i=>i!==t.id);const pk=ids.slice().sort((a,b)=>pgH(a+h0)-pgH(b+h0)).slice(0,8);return pk}catch(e){return[]}})();
 const SCR={
  welcome(tt){bg(null,null,tt);logoAt(150,MH*.48,150,0,Math.cos(tt*1.4));logoAt(W-150,MH*.48,150,0,Math.cos(tt*1.4+1.2));
   T('WELCOME TO',38,MH*.2,'rgba(255,255,255,.85)',600,800);T(String(v.name||school).toUpperCase(),78,MH*.42,'#fff',600);x.fillStyle=S2;x.fillRect(300,MH*.56,424,6);T('HOME OF THE '+nick,40,MH*.7,S2,600);
   x.save();x.globalAlpha=.18;x.fillStyle='#fff';const sw=((tt*380)%(W+600))-300;x.beginPath();x.moveTo(sw,0);x.lineTo(sw+90,0);x.lineTo(sw-60,MH);x.lineTo(sw-150,MH);x.fill();x.restore()},
  go(tt){bg(null,null,tt,160);const s='GO '+nick+'!',px=Math.min(150,1500/Math.max(4,s.length));x.font=`900 ${px}px ${F}`;const ws=[...s].map(ch=>x.measureText(ch).width),tw=ws.reduce((a,b)=>a+b,0);let X=(W-tw)/2;
   for(let i=0;i<s.length;i++){const j=Math.max(0,Math.sin(tt*6-i*.55))*34;x.textAlign='left';x.textBaseline='middle';x.fillStyle='rgba(0,0,0,.35)';x.fillText(s[i],X+5,MH*.46-j+6);x.fillStyle=i%2?S2:'#fff';x.fillText(s[i],X,MH*.46-j);X+=ws[i]}
   if(tt%.8<.5)T(st==='hs'?'FRIDAY NIGHT LIGHTS':'LET\u2019S GO!',40,MH*.84,'#ffd34d',700)},
  student(tt){bg(vgShade(P,-.35),'#050505',tt,0);T('STUDENT SECTION',58,52,'#fff',800);T(tt%1<.55?'BE LOUD \u00b7 BE PROUD':'ON YOUR FEET!',34,104,S2,700);crowd(150,3,tt,22,[PV,S2,vgShade(PV,.25)],true)},
  band(tt){bg(null,null,tt,30);T('PLEASE WELCOME',32,60,'rgba(255,255,255,.85)',700,800);T('THE PRIDE OF '+school,58,126,'#fff',860);T('MARCHING BAND',82,210,S2,860);
   x.font=`700 46px ${F}`;x.textAlign='center';for(let i=0;i<12;i++){const ph=rr(40+i),yy=MH-((tt*70+ph*MH*1.4)%(MH*1.1));x.globalAlpha=Math.max(0,Math.min(1,yy/MH*1.4));x.fillStyle=i%2?'#fff':S2;x.fillText(i%3?'\u266a':'\u266b',60+ph*900+Math.sin(tt*2+i)*20,yy)}x.globalAlpha=1;
   for(let i=0;i<9;i++)fig(150+i*90,MH-6,22,i%2?S2:'#fff',[Math.PI*.55,Math.PI*.55+Math.sin(tt*5+i)*.2],Math.sin(tt*4+i)*.06)},
  potw(tt){bg(vgShade(P,.05),vgShade(P,-.7),tt);const p=potw();fig(230,MH-10,118,'rgba(0,0,0,.45)',null,0);fig(222,MH-16,118,vgShade(PV,-.2),null,0);x.save();x.beginPath();x.arc(222,MH-16-118*1.55,118*.36,0,7);x.fillStyle=S2;x.globalAlpha=.25;x.fill();x.restore();
   if(!p.coach)T(String(p.num),92,MH-80,S2,140,900,222);
   T(p.coach?'COACH OF THE WEEK':st==='hs'?'PLAYER OF THE WEEK':'PLAYER SPOTLIGHT',40,90,'#ffd34d',560,900,430,'left');T(p.coach?'COACH '+p.nm:p.nm,76,170,'#fff',560,900,430,'left');
   const sl=p.coach?['UNDEFEATED AT HOME','THE BOOSTERS SAY THANKS']:[(90+Math.floor(rr(11)*120))+' YDS \u00b7 '+(1+Math.floor(rr(12)*3))+' TD',(st==='hs'?'SENIOR':'JUNIOR')+' \u00b7 TEAM CAPTAIN'];T(sl[0],38,240,S2,560,800,430,'left');T(sl[1],28,290,'rgba(255,255,255,.8)',560,700,430,'left');
   if(tt<.3)confetti(4)},
  noise(tt){bg('#140a1e','#030305',tt,0);const fl=tt%.5<.25;glowT('MAKE SOME NOISE!',72,78,fl?'#fff':S2,S2,900);const lv=Math.min(1,tt/(DUR*.7))*(.82+.18*Math.sin(tt*11)),n=32,bw=(W-160)/n;
   for(let i=0;i<n;i++){const on=i/n<lv,f=i/n;x.fillStyle=on?(f<.55?'#2fe36b':f<.8?'#ffd23f':'#ff3b30'):'rgba(255,255,255,.08)';x.fillRect(80+i*bw+3,150+(1-f)*40,bw-6,140-(1-f)*40)}
   T(Math.round(78+lv*42)+' dB',44,330,'#fff',400,900);if(lv>.9&&tt%.4<.25)T('LOUDER!!',60,330,'#ff3b30',300,900,880)},
  raffle(tt){bg(null,null,tt,25);T('50/50 RAFFLE',72,72,S2,800);T('CURRENT JACKPOT',34,138,'#fff',600,800);const amt=Math.floor(640+rr(13)*700+(performance.now()-t0)/1000*1.7);
   glowT('$'+amt.toLocaleString(),120,240,'#ffd34d','#ffb000',800);T('TICKETS AT THE BOOSTER CLUB TABLE BY THE MAIN GATE',28,338,'rgba(255,255,255,.85)',900,700)},
  defense(tt){bg(vgShade(P,-.45),'#050505',tt,0);const k=Math.floor(tt*2.2)%2,b=1+.12*Math.max(0,Math.sin((tt*2.2%1)*Math.PI));
   x.save();x.translate(W*.3,MH*.4);x.scale(k?1:b,k?1:b);T('DE-',k?96:150,0,k?'rgba(255,255,255,.35)':'#fff',500,900,0);x.restore();x.save();x.translate(W*.68,MH*.4);x.scale(k?b:1,k?b:1);T('FENSE!',k?150:96,0,k?S2:'rgba(255,255,255,.35)',560,900,0);x.restore();
   for(let i=0;i<W;i+=44){const hh=70+Math.sin(i*.3)*4;x.fillStyle='#f4f4f0';x.beginPath();x.moveTo(i+6,MH);x.lineTo(i+6,MH-hh);x.lineTo(i+20,MH-hh-18);x.lineTo(i+34,MH-hh);x.lineTo(i+34,MH);x.fill()}x.fillStyle='#d8d8d2';x.fillRect(0,MH-58,W,10);x.fillRect(0,MH-26,W,10)},
  fight(tt){bg(null,null,tt,40);T('SING ALONG \u00b7 FIGHT SONG',30,46,'#ffd34d',700,800);const L=['ON, '+nick+', ON!','FIGHT FOR '+school+'!','WE\u2019LL NEVER BACK DOWN,','GO, '+nick+', GO!'],k=Math.floor(tt/1.75)%2;
   for(let j=0;j<2;j++){const s=L[k*2+j],yy=150+j*120,cur=Math.floor(tt/.875)%2===j;T(s,76,yy,cur?'#fff':'rgba(255,255,255,.45)',900);if(cur){const pr=(tt%.875)/.875;x.font=`900 76px ${F}`;const w=Math.min(900,x.measureText(s).width);x.fillStyle='#ffd34d';x.beginPath();x.arc(W/2-w/2+pr*w,yy-60-Math.abs(Math.sin(pr*Math.PI*5))*26,13,0,7);x.fill()}}},
  mascot(tt){bg(vgShade(P,.1),vgShade(P,-.6),tt,90);if(Math.random()<.4)confetti(1);const by=Math.abs(Math.sin(tt*3.2))*40;logoAt(W/2,MH*.5-by,210,Math.sin(tt*1.6)*.12,1+Math.sin(tt*6.4)*.04);rec('MASCOT CAM','#fff',tt);T('LET\u2019S GO '+nick+'!',50,MH-36,'#fff',800)},
  trivia(tt){if(!trivia)return SCR.noise(tt);bg('#0b1630','#04070f',tt,0);T(nick+' TRIVIA',44,50,S2,700);T(trivia.q,40,112,'#fff',940,800);
   trivia.ch.forEach((c_,i)=>{const X=70+i*300,ok=String(c_)===String(trivia.a),rv=tt>DUR*.62;x.fillStyle=rv?(ok?'#1fa85a':'rgba(255,255,255,.08)'):'rgba(255,255,255,.14)';x.fillRect(X,170,280,130);x.strokeStyle=rv&&ok?'#7dffb0':'rgba(255,255,255,.4)';x.lineWidth=4;x.strokeRect(X,170,280,130);
    T('ABC'[i],30,198,'#ffd34d',60,900,X+140);T(String(c_),52,256,rv&&!ok?'rgba(255,255,255,.35)':'#fff',250,900,X+140)});if(tt>DUR*.62)T('CORRECT!',34,MH-30,'#7dffb0',400,900)},
  dance(tt){bg('#12001c','#000',tt,0);const hue=(tt*90)%360;frame(`hsl(${hue},100%,60%)`,tt,14);crowd(170,2,tt,10,['#3a2a55','#2a2140','#47325e'],false);const a=Math.sin(tt*7);
   fig(W/2,MH-20,70,`hsl(${(hue+120)%360},90%,62%)`,[Math.PI*(.5+.4*a),Math.PI*(.5-.4*a)],a*.18);rec('DANCE CAM',`hsl(${(hue+180)%360},100%,70%)`,tt)},
  kiss(tt){bg('#3a0820','#120208',tt,0);frame('#ff5fa2',tt,10);crowd(190,2,tt,4,['#3b1424','#2c0f1b'],false);const lean=Math.min(1,Math.max(0,(tt-1.5)/3));
   fig(W/2-90+lean*38,MH-20,62,'#f1cfe0',null,lean*.22);fig(W/2+90-lean*38,MH-20,58,'#e3b7cc',null,-lean*.22);if(lean>=1)for(let i=0;i<7;i++)heart(W/2+Math.sin(tt*2+i)*160,MH-160-((tt*80+i*50)%220),18+i%3*6,i%2?'#ff5fa2':'#ffd0e4');
   heart(80,64,26,'#ff5fa2');T('KISS CAM',52,62,'#fff',400,900,118,'left')},
  third(tt){bg(vgShade(P,-.2),'#050505',tt,0);for(let k=0;k<5;k++){const r=((tt*160+k*90)%450);x.strokeStyle=`rgba(255,255,255,${Math.max(0,.5-r/900)})`;x.lineWidth=10;for(const s of[-1,1]){x.beginPath();x.arc(W/2+s*560,MH/2,r,s<0?-.6:Math.PI-.6,s<0?.6:Math.PI+.6);x.stroke()}}
   const fl=tt%.45<.25;glowT(st==='hs'?'3RD DOWN':'THIRD DOWN',120,MH*.4,fl?'#fff':S2,S2);T('GET LOUD!',64,MH*.74,'#ffd34d',600)},
  scores(tt){bg('#0c0f16','#05070a',tt,0);x.fillStyle=P;x.fillRect(0,0,W,70);T(st==='pro'?'AROUND THE LEAGUE':'AROUND THE '+String(t.conf||'COUNTRY').toUpperCase(),40,36,INK,800);const ps=others;
   for(let r=0;r<4;r++){const a=tm(ps[r*2]),b=tm(ps[r*2+1]);if(!a||!b)continue;const sl=Math.min(1,Math.max(0,tt*2.2-r*.35)),X=(1-sl)*-W,yy=88+r*72,sa=Math.floor(rr(20+r)*38),sb=Math.floor(rr(30+r)*38),stt=['FINAL','FINAL','3RD 4:12','HALF'][r];
    x.save();x.translate(X,0);x.fillStyle=r%2?'rgba(255,255,255,.06)':'rgba(255,255,255,.1)';x.fillRect(40,yy,W-80,62);x.fillStyle=a.p;x.fillRect(52,yy+12,38,38);x.fillStyle=b.p;x.fillRect(470,yy+12,38,38);
    T(String(a.nick||a.name).toUpperCase(),30,yy+31,'#fff',250,800,102,'left');T(String(sa),38,yy+31,'#fff',80,900,420);T(String(b.nick||b.name).toUpperCase(),30,yy+31,'#fff',250,800,520,'left');T(String(sb),38,yy+31,'#fff',80,900,840);T(stt,24,yy+31,'#ffd34d',110,800,930);x.restore()}},
  fan(tt){bg(vgShade(P,.08),vgShade(P,-.65),tt,70);if(Math.random()<.5)confetti(1);const a=Math.sin(tt*5);fig(260,MH-10,96,vgShade(PV,-.1),[Math.PI*.92,Math.PI*(.6+.2*a)],a*.05);x.save();x.translate(260+96*.45,MH-10-96*.95);x.rotate(-.15);x.fillStyle='#ffd34d';x.fillRect(-28,-190,56,120);T('#1',34,-150,'#111',60,900,0);x.restore();
   T('FAN OF THE GAME',62,110,'#fff',560,900,700);T('ENJOY A FREE '+['HOT DOG','PRETZEL','T-SHIRT','SODA'][Math.floor(rr(14)*4)]+'!',36,190,S2,560,800,700);T('COURTESY OF '+JB_ADS[st][Math.floor(rr(15)*JB_ADS[st].length)][0],24,250,'rgba(255,255,255,.75)',560,700,700)},
  hype(tt){bg(vgShade(P,-.3),'#060606',tt,0);crowd(120,3,tt,18,[vgShade(PV,-.1),vgShade(PV,.2),S2],true);for(let i=0;i<14;i++){const X=40+i*72+Math.sin(tt*7+i)*26,Y=150+Math.sin(tt*9+i*2)*20;x.save();x.translate(X,Y);x.rotate(Math.sin(tt*9+i)*.6);x.fillStyle=i%2?S2:'#fff';x.fillRect(-14,-24,28,40);x.restore()}rec('HYPE CAM',S2,tt);T('WAVE THOSE TOWELS!',46,MH-34,'#fff',800)},
  reveal(tt){x.fillStyle='#030407';x.fillRect(0,0,W,MH);for(let i=0;i<9;i++){const X=((tt*(300+i*80)+i*170)%(W+400))-200;const g=x.createLinearGradient(X-120,0,X+120,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,i%2?P:S2);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.35;x.fillStyle=g;x.fillRect(X-120,0,240,MH)}x.globalAlpha=1;
   const s=Math.min(1,tt/1.1),e=1-Math.pow(1-s,3);logoAt(W/2,MH*.42,120+e*120,0,1);if(tt>.9&&tt<1.3){x.fillStyle=`rgba(255,255,255,${(1.3-tt)*2})`;x.fillRect(0,0,W,MH)}
   if(tt>1.1){const g=x.createLinearGradient(0,MH*.75,0,MH*.95);g.addColorStop(0,'#fff');g.addColorStop(.5,'#c9ccd3');g.addColorStop(1,'#fff');x.save();x.globalAlpha=Math.min(1,(tt-1.1)*2);T(nick,88,MH*.85,g,900);x.restore()}},
  ad(tt){const L=JB_ADS[st],k=(Math.floor((performance.now()-t0)/1000/DUR/order.length)+Math.floor(rr(16)*L.length))%L.length,[nm,sl]=L[k],bc=JB_BRAND[(k+h0)%JB_BRAND.length];
   x.fillStyle=st==='hs'?'#f4f1e6':'#fafafa';x.fillRect(0,0,W,MH);x.fillStyle=bc;x.fillRect(0,MH-70,W,70);T(st==='hs'?'THIS DRIVE BROUGHT TO YOU BY':'PRESENTED BY',26,46,'#555',700,800);
   const sc=1+Math.max(0,.15-tt*.3);
   x.fillStyle=bc;const lx=W/2-360;if(k%3===0){x.beginPath();x.arc(lx,MH*.43,46,0,7);x.fill()}else if(k%3===1){x.beginPath();x.moveTo(lx-48,MH*.43+40);x.lineTo(lx,MH*.43-48);x.lineTo(lx+48,MH*.43+40);x.fill()}else{x.fillRect(lx-42,MH*.43-42,84,84)}
   T(nm,86*sc,MH*.43,'#16181d',600,900,W/2+40);T(sl,32,MH-35,'#fff',900,800);x.globalAlpha=Math.min(1,tt);T('PROUD SUPPORTER OF '+nick+' FOOTBALL',24,MH*.66,'#444',800,700);x.globalAlpha=1}
 };
 /* ---- takeovers ---- */
 const TAKE={
  td(tt,L){const fl=tt<1.6&&(tt*5|0)%2;bg(fl?S2:vgShade(P,.05),fl?vgShade(S2,-.4):vgShade(P,-.7),tt,220);if(tt>1.2&&Math.random()<.35)burst(120+Math.random()*(W-240),60+Math.random()*MH*.4,Math.random()<.5?P:S2);
   const s=Math.max(1,2.4-tt*3);x.save();x.translate(W/2,MH*.4);x.scale(s,s);x.globalAlpha=Math.min(1,tt*4);glowT('TOUCHDOWN',150,0,'#fff',S2,980,0);x.restore();x.globalAlpha=1;
   if(tt>.6)T((L&&tm(L.hid)?String(tm(L.hid).nick).toUpperCase():nick)+'!',70,MH*.76,fl?INK:S2,900);logoAt(90,MH*.76,90,Math.sin(tt*4)*.2);logoAt(W-90,MH*.76,90,-Math.sin(tt*4)*.2)},
  fg(tt){bg(vgShade(P,-.1),vgShade(P,-.7),tt,90);x.strokeStyle='#ffd34d';x.lineWidth=12;x.lineCap='round';const gx=W*.72;x.beginPath();x.moveTo(gx,MH);x.lineTo(gx,MH*.62);x.moveTo(gx-110,MH*.62);x.lineTo(gx+110,MH*.62);x.moveTo(gx-110,MH*.62);x.lineTo(gx-110,MH*.12);x.moveTo(gx+110,MH*.62);x.lineTo(gx+110,MH*.12);x.stroke();
   const p=Math.min(1,tt/1.4);x.save();x.translate(W*.08+p*(gx-W*.08),MH*.95-Math.sin(p*Math.PI*.8)*MH*.75);x.rotate(tt*8);x.fillStyle='#7a3b16';x.beginPath();x.ellipse(0,0,22,13,0,0,7);x.fill();x.restore();
   if(tt>1.3)glowT('IT\u2019S GOOD!',110,MH*.36,'#fff',S2,560)},
  two(tt){bg(vgShade(P,-.1),vgShade(P,-.7),tt,150);glowT('TWO POINTS!',120,MH*.45,'#fff',S2)},
  pat(tt){bg(vgShade(P,-.15),vgShade(P,-.7),tt,60);T('EXTRA POINT',56,MH*.32,'rgba(255,255,255,.85)',800);glowT('IT\u2019S GOOD!',110,MH*.62,'#fff',S2)},
  opp(tt,L){bg('#2a2d33','#0d0e11',tt,0);const a=L&&tm(L.aid);T('SCORING UPDATE',40,MH*.28,'rgba(255,255,255,.7)',800,800);if(a){x.fillStyle=a.p;x.fillRect(W/2-300,MH*.42,24,90);T(String(a.nick||a.name).toUpperCase()+'  '+L.a,76,MH*.55,'#fff',600)}T('LET\u2019S ANSWER BACK',34,MH*.82,S2,700)},
  int(tt){bg('#101010','#000',tt,0);for(let i=0;i<14;i++){x.fillStyle='rgba(255,255,255,.06)';x.fillRect(((tt*900+i*130)%(W+200))-100,i*30,180,6)}x.save();x.translate(W/2,MH*.45);x.scale(Math.max(1,1.8-tt*2),Math.max(1,1.8-tt*2));glowT('INTERCEPTED!',112,0,'#fff','#ffd34d',940,0);x.restore();x.fillStyle='#d61f1f';x.fillRect(40,30,170,50);T('REPLAY',30,56,'#fff',160,900,125)},
  fum(tt){bg('#101010','#000',tt,0);const sh=tt<.8?Math.sin(tt*60)*8:0;x.save();x.translate(W/2+sh,MH*.45);glowT('FUMBLE!',140,0,'#fff','#ffd34d',940,0);x.restore();T('BALL IS LOOSE!',38,MH*.78,'#ffd34d',700);x.fillStyle='#d61f1f';x.fillRect(40,30,170,50);T('REPLAY',30,56,'#fff',160,900,125)}
 };
 const TICK={hs:['CONCESSIONS OPEN AT BOTH ENDS','THANK YOU BOOSTER CLUB','SENIOR NIGHT IS COMING UP','SUPPORT THE BAND','GO '+nick],col:['WELCOME TO '+String(v.name||'').toUpperCase(),'PLEASE STAY OFF THE FIELD','THANK YOU FOR SUPPORTING '+nick+' ATHLETICS','GO '+nick],pro:['WELCOME TO '+String(v.name||'').toUpperCase(),'DOWNLOAD THE TEAM APP FOR REPLAYS','THANK YOU SEASON TICKET MEMBERS','LET\u2019S GO '+nick]}[st].join('   \u2022   ');
 const bug=(L,now)=>{if(!bugH)return;const y=MH;x.fillStyle='#07080b';x.fillRect(0,y,W,bugH);
  if(L){const a=tm(L.aid)||{p:'#555',nick:'GUEST'},hT=tm(L.hid)||t;x.fillStyle=hT.p;x.fillRect(0,y+4,420,bugH-8);x.fillStyle=a.p;x.fillRect(W-420,y+4,420,bugH-8);
   const ink=c_=>jbLum(c_)>.62?'#111':'#fff';T(String(hT.nick||'HOME').toUpperCase(),34,y+bugH/2,ink(hT.p),300,900,20,'left');T(String(L.h),46,y+bugH/2,ink(hT.p),90,900,400,'right');
   T(String(a.nick||'GUEST').toUpperCase(),34,y+bugH/2,ink(a.p),300,900,W-20,'right');T(String(L.a),46,y+bugH/2,ink(a.p),90,900,W-400,'left');T(L.q>4?'OT':['1ST','2ND','3RD','4TH'][Math.max(0,Math.min(3,L.q-1))],34,y+bugH/2,'#ffd34d',140,900)}
  else{x.font=`800 30px ${F}`;x.textAlign='left';x.textBaseline='middle';const tw=x.measureText(TICK).width+120,o_=((now-t0)/1000*90)%tw;x.fillStyle='#fff';x.fillText(TICK,W-o_,y+bugH/2);x.fillText(TICK,W-o_+tw,y+bugH/2);x.fillStyle=P;x.fillRect(0,y,8,bugH);x.fillRect(W-8,y,8,bugH)}};
 let last=0;const fps=inG?(VG.mob?6:10):(VG.mob?8:14);
 const draw=now=>{const dt=Math.min(.25,(now-lastD)/1000);lastD=now;x.setTransform(cw/W,0,0,ch/H,0,0);const L=live();
  if(L){if(lh!=null){const dh=L.h-lh,da=L.a-la;if(dh>=6)ev('td');else if(dh===3)ev('fg');else if(dh===2)ev('two');else if(dh===1&&!(EV&&EV.k==='td'&&now-EV.t0<EVD.td*1000))ev('pat');if(da>0&&dh<=0)ev('opp')}lh=L.h;la=L.a}
  try{const e=typeof GM3!=='undefined'&&GM3.dbg&&GM3.dbg.ctx&&GM3.dbg.ctx.ev;if(e&&e!==lastE){lastE=e;if(e.k==='int'||e.k==='fum')ev(e.k)}}catch(e){}
  x.save();x.beginPath();x.rect(0,0,W,MH);x.clip();
  if(b.force){const[k,tt]=b.force;(TAKE[k]||SCR[k])(tt,L||{h:14,a:7,q:2,hid:t.id,aid:others[0]})}else if(EV&&(now-EV.t0)/1000<EVD[EV.k])TAKE[EV.k]((now-EV.t0)/1000,L);else{EV=null;const tt=(now-t0)/1000,i=Math.floor(tt/DUR)%order.length;SCR[order[i]](tt%DUR)}
  stepParts(dt);x.restore();bug(L,now);
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=st==='hs'?.55:st==='col'?.42:.3;x.drawImage(grid,0,0);x.globalAlpha=1;
  const vg=x.createRadialGradient(cw/2,ch/2,ch*.3,cw/2,ch/2,cw*.62);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.28)');x.fillStyle=vg;x.fillRect(0,0,cw,ch)};
 const tick=now=>{if(now-last<1000/fps)return false;last=now;try{draw(now)}catch(e){if(!tick.err){tick.err=1;console.warn('jumbo',e)}}tex.needsUpdate=true;return true};
 const b={c,tex,tick,ev,live,draw,order,force:null};(VG.jbs=VG.jbs||[]).push(b);try{draw(t0)}catch(e){console.warn('jumbo',e)}tex.needsUpdate=true;return b}
