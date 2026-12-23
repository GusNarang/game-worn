/* 3D stadiums. Every college's real home stadium: name, seats, year it opened, its shape and the things it's known for.
   [name, capacity, opened, shape, upper decks, features, nickname]
   shape: b = bowl, h = horseshoe (open at one end), s = sideline stands, d = dome.  Upper decks: L/R sidelines (L has the press box), A/B ends.
   features: hill, rockm, mtn, water, city, peri, mural, rotunda, check, blue, trees, dome, roof:XY, track */
const VEN={
 ala:['Bryant-Denny Stadium',100077,1929,'b','LRAB','',''],ark:['Razorback Stadium',76212,1938,'b','LA','mtn',''],aub:['Jordan-Hare Stadium',88043,1939,'b','LR','trees',''],
 fla:['Ben Hill Griffin Stadium',88548,1930,'b','LR','','The Swamp'],uga:['Sanford Stadium',92746,1929,'b','LR','trees','Between the Hedges'],uk:['Kroger Field',61000,1973,'b','L','',''],
 lsu:['Tiger Stadium',102321,1924,'b','LRB','','Death Valley'],msst:['Davis Wade Stadium',60311,1914,'b','L','',''],mizz:['Faurot Field',57321,1926,'b','L','hill,rockm','Memorial Stadium'],
 ou:['Gaylord Family Oklahoma Memorial Stadium',80126,1923,'b','LR','',''],miss:['Vaught-Hemingway Stadium',64038,1915,'b','L','trees',''],scar:['Williams-Brice Stadium',77559,1934,'b','LR','',''],
 tenn:['Neyland Stadium',101915,1921,'b','LRAB','water,check','Rocky Top'],tex:['Darrell K Royal–Texas Memorial Stadium',100119,1924,'b','LRA','city',''],tamu:['Kyle Field',102733,1927,'b','LRAB','','Home of the 12th Man'],
 van:['FirstBank Stadium',40350,1922,'s','','city',''],
 ill:['Memorial Stadium',60670,1923,'h','L','peri',''],ind:['Memorial Stadium',52626,1960,'b','L','trees',''],iowa:['Kinnick Stadium',69250,1929,'b','','','Kinnick'],
 umd:['SECU Stadium',51802,1950,'b','L','',''],mich:['Michigan Stadium',107601,1927,'b','','trees','The Big House'],msu:['Spartan Stadium',75005,1923,'b','LR','',''],
 minn:['Huntington Bank Stadium',50805,2009,'h','L','city',''],neb:['Memorial Stadium',85458,1923,'b','LR','city','Sea of Red'],nw:['Ryan Field',35000,1926,'b','','water',''],
 osu:['Ohio Stadium',102780,1922,'b','LR','rotunda','The Horseshoe'],ore:['Autzen Stadium',54000,1967,'b','R','roof:R,trees',''],psu:['Beaver Stadium',106572,1960,'b','LRA','mtn','Happy Valley'],
 pur:['Ross-Ade Stadium',61441,1924,'b','L','',''],rut:['SHI Stadium',52454,1994,'b','L','',''],ucla:['Rose Bowl',89702,1922,'b','','mtn,trees','The Granddaddy of Them All'],
 usc:['Los Angeles Memorial Coliseum',77500,1923,'b','','peri,city','The Coliseum'],wash:['Husky Stadium',70083,1920,'h','LR','roof:LR,water,mtn',''],wis:['Camp Randall Stadium',76057,1917,'b','R','city',''],
 bc:['Alumni Stadium',44500,1957,'b','L','city',''],cal:['California Memorial Stadium',62467,1923,'b','L','mtn,trees',''],clem:['Memorial Stadium',81500,1942,'h','LR','hill','Death Valley'],
 duke:['Wallace Wade Stadium',40004,1929,'b','L','trees',''],fsu:['Doak Campbell Stadium',79560,1950,'b','LR','',''],gt:['Bobby Dodd Stadium',55000,1913,'b','LR','city','Historic Grant Field'],
 lou:['L&N Federal Credit Union Stadium',60800,1998,'b','L','',''],mia:['Hard Rock Stadium',65326,1987,'b','LRAB','roof:LRAB',''],ncst:['Carter-Finley Stadium',56919,1966,'b','L','',''],
 unc:['Kenan Memorial Stadium',50500,1927,'b','','trees',''],pitt:['Acrisure Stadium',68400,2001,'h','LR','water,city',''],smu:['Gerald J. Ford Stadium',32000,2000,'h','L','city',''],
 stan:['Stanford Stadium',50424,1921,'b','L','trees',''],syr:['JMA Wireless Dome',42784,1980,'d','','dome','The Dome'],uva:['Scott Stadium',61500,1931,'h','L','hill,mtn',''],
 vt:['Lane Stadium',65632,1965,'b','LR','mtn',''],wake:['Allegacy Stadium',31500,1968,'b','L','trees',''],
 ariz:['Arizona Stadium',50782,1929,'b','L','mtn',''],asu:['Mountain America Stadium',53599,1958,'b','L','mtn,roof:L','Sun Devil Stadium'],bay:['McLane Stadium',45140,2014,'h','LR','water,roof:LR',''],
 byu:['LaVell Edwards Stadium',62073,1964,'b','','mtn',''],cin:['Nippert Stadium',40000,1915,'h','L','city',''],colo:['Folsom Field',50183,1924,'h','L','mtn',''],
 hou:['TDECU Stadium',40000,2014,'h','L','city',''],isu:['Jack Trice Stadium',61500,1975,'b','L','',''],ku:['David Booth Kansas Memorial Stadium',47233,1921,'h','L','trees',''],
 ksu:['Bill Snyder Family Stadium',50000,1968,'b','L','',''],okst:['Boone Pickens Stadium',53855,1920,'b','LR','',''],tcu:['Amon G. Carter Stadium',47000,1930,'b','LR','',''],
 ttu:['Jones AT&T Stadium',60454,1947,'b','LR','',''],ucf:['FBC Mortgage Stadium',44206,2007,'b','L','','The Bounce House'],utah:['Rice-Eccles Stadium',51444,1927,'b','L','mtn',''],
 wvu:['Milan Puskar Stadium',60000,1980,'b','L','mtn',''],
 boise:['Albertsons Stadium',36387,1970,'b','L','blue,mtn','The Blue'],csu:['Canvas Stadium',41000,2017,'h','L','mtn',''],fres:['Valley Children’s Stadium',40727,1980,'b','','',''],
 orst:['Reser Stadium',35548,1953,'b','L','trees',''],sdsu:['Snapdragon Stadium',35000,2022,'b','L','roof:L,city',''],txst:['UFCU Stadium',30000,1981,'b','L','',''],
 usu:['Maverik Stadium',25100,1968,'b','L','mtn',''],wsu:['Martin Stadium',32952,1972,'b','L','',''],
 army:['Michie Stadium',38000,1924,'h','L','water,trees,mtn','Blaik Field'],clt:['Jerry Richardson Stadium',15314,2013,'h','','city',''],ecu:['Dowdy-Ficklen Stadium',50000,1963,'b','L','',''],
 fau:['FAU Stadium',29419,2011,'h','L','water',''],mem:['Simmons Bank Liberty Stadium',58325,1965,'b','LR','',''],navy:['Navy-Marine Corps Memorial Stadium',34000,1959,'b','','water',''],
 unt:['DATCU Stadium',30850,2011,'h','L','',''],rice:['Rice Stadium',47000,1950,'b','','city',''],usf:['Raymond James Stadium',65618,1998,'b','LRAB','water',''],
 tem:['Lincoln Financial Field',69796,2003,'b','LRAB','roof:LR,city','The Linc'],tul:['Yulman Stadium',30000,2014,'h','L','',''],tlsa:['H. A. Chapman Stadium',30000,1930,'b','L','',''],
 uab:['Protective Stadium',47100,2021,'b','L','city',''],utsa:['Alamodome',64000,1993,'d','','dome,city',''],
 nd:['Notre Dame Stadium',77622,1930,'b','LR','mural,trees','The House That Rockne Built']};
/* the NFL */
Object.assign(VEN,{
 buf:['Highmark Stadium',62000,2026,'b','LR','roof:LR',''],ne:['Gillette Stadium',65878,2002,'b','LR','lighthouse','Foxborough'],nyj:['MetLife Stadium',82500,2010,'b','LRAB','city',''],
 bal:['M&T Bank Stadium',71008,1998,'b','LRAB','city',''],cinb:['Paycor Stadium',65515,2000,'b','LR','water,city','The Jungle'],cle:['Huntington Bank Field',67431,1999,'b','LRAB','water','Home of the Dawg Pound'],
 houx:['NRG Stadium',72220,2002,'b','LRAB','retract',''],indc:['Lucas Oil Stadium',67000,2008,'b','LRAB','retract,city',''],jax:['EverBank Stadium',67814,1995,'b','LR','water',''],ten:['Nissan Stadium',69143,1999,'b','LR','water,city',''],
 den:['Empower Field at Mile High',76125,2001,'b','LRAB','mtn','Mile High'],kc:['GEHA Field at Arrowhead Stadium',76416,1972,'b','LRAB','','Arrowhead'],lv:['Allegiant Stadium',65000,2020,'b','LRAB','dome,city','The Death Star'],
 lar:['SoFi Stadium',70240,2020,'b','LRAB','canopy,city',''],dal:['AT&T Stadium',80000,2009,'b','LRAB','retract','Jerry World'],was:['Northwest Stadium',67617,1997,'b','LRAB','',''],
 chi:['Soldier Field',61500,1924,'b','LR','peri,water,city',''],det:['Ford Field',65000,2002,'b','LRAB','dome,city',''],gb:['Lambeau Field',81441,1957,'b','','','The Frozen Tundra'],
 min:['U.S. Bank Stadium',66655,2016,'b','LRAB','canopy,city',''],atl:['Mercedes-Benz Stadium',71000,2017,'b','LRAB','retract,city',''],car:['Bank of America Stadium',74867,1996,'b','LR','city',''],
 no:['Caesars Superdome',73208,1975,'b','LRAB','dome,city','The Superdome'],ari:['State Farm Stadium',63400,2006,'b','LR','retract,mtn',''],sf:['Levi’s Stadium',68500,2014,'b','L','',''],
 sea:['Lumen Field',68740,2002,'b','LR','roof:LR,water,mtn,city','']});
/* shared buildings */
VEN.pit=VEN.pitt;VEN.nyg=VEN.nyj;VEN.lac=VEN.lar;VEN.miad=VEN.mia;VEN.phi=VEN.tem;VEN.tb=VEN.usf;
function vnOf(id){const t=TEAMS[id];if(!t)return null;if(VEN[id]){const v=VEN[id];return{id,t,name:v[0],cap:v[1],open:v[2],shape:v[3],up:v[4],f:v[5]?v[5].split(','):[],nick:v[6],real:1}}
 const h=pgH(id+'venue');if(t.stage==='hs')return{id,t,name:t.name+' Stadium',cap:2500+Math.round(t.rat*45/100)*100,open:1930+h%60,shape:'s',up:'',f:['track'].concat(h%3?[]:['trees']),nick:''};
 return{id,t,name:'Home of the '+t.nick,cap:63000+h%10000,open:1995+h%28,shape:'b',up:'LRAB',f:h%2?['roof:LR']:[],nick:''}}
const vnRank=id=>{const st=TEAMS[id]&&TEAMS[id].stage,ids=st==='pro'?PRO_IDS:COL_IDS,seen=new Set(),l=ids.filter(k=>VEN[k]&&!seen.has(VEN[k])&&seen.add(VEN[k])).sort((a,b)=>VEN[b][1]-VEN[a][1]);return l.findIndex(k=>VEN[k]===VEN[id])+1};

/* ---------- geometry ---------- */
let VN_E=.34;const VN_A=64,VN_B=35;
const vnRing=(th,a,b)=>{const c=Math.cos(th),s=Math.sin(th);return[a*Math.sign(c)*Math.abs(c)**VN_E,b*Math.sign(s)*Math.abs(s)**VN_E]};
const vnSide=th=>{const[x,y]=vnRing(th,1,1);return Math.abs(x)>Math.abs(y)?(x<0?'A':'B'):(y<0?'L':'R')};
const vnHex=h=>{h=String(h||'#888').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
const vnMix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
function vnBuild(v,day){const P=[],t=v.t,pc=vnHex(t.p),sc=vnHex(t.s),rnd=(()=>{let s=pgH(v.id+'seed');return()=>(s=(s*16807)%2147483647)/2147483647})();
 const add=(pts,col,o={})=>P.push(Object.assign({p:pts,c:col},o));
 const big=v.cap,hs=t.stage==='hs',shape=v.shape;
 const D=hs?10:Math.min(62,12+big/2300),hasUp=s=>!hs&&v.up.includes(s),f=k=>v.f.includes(k),roofS=(v.f.find(x=>x.startsWith('roof:'))||'roof:').slice(5);
 const lowD=s=>{if(shape==='h'&&s==='B')return 0;if(f('hill')&&s==='B')return 0;if(shape==='s'&&(s==='A'||s==='B'))return 0;if(hs)return s==='L'?D*1.4:D*.8;return hasUp(s)?D*.62:D};
 const rake=hs?.45:.52,zL=d=>1.6+d*rake;
 /* ground */
 const gcol=day?[56,104,52]:[16,34,22];add([[-900,-900,0],[900,-900,0],[900,900,0],[-900,900,0]],gcol,{L:0});
 if(f('water')){const x0=VN_A+(shape==='h'?24:D+30);add([[x0,-900,.05],[900,-900,.05],[900,900,.05],[x0,900,.05]],day?[52,110,160]:[14,36,62],{L:0})}
 /* apron or track */
 add([[-VN_A,-VN_B,.1],[VN_A,-VN_B,.1],[VN_A,VN_B,.1],[-VN_A,VN_B,.1]],f('track')?[150,58,44]:f('blue')?[20,60,150]:day?[46,112,52]:[22,64,32],{L:0});
 if(f('track'))add([[-60,-29,.12],[60,-29,.12],[60,29,.12],[-60,29,.12]],day?[46,112,52]:[22,64,32],{L:0});
 /* field */
 const g1=f('blue')?[30,90,210]:[54,138,62],g2=f('blue')?[24,76,190]:[46,124,54];
 for(let x=-50;x<50;x+=5)add([[x,-26.65,.15],[x+5,-26.65,.15],[x+5,26.65,.15],[x,26.65,.15]],(x/5)%2?g1:g2,{L:0});
 for(const sgn of[-1,1]){const x0=sgn*50,x1=sgn*60;if(f('check')){for(let i=0;i<2;i++)for(let j=0;j<10;j++){const a=x0+sgn*i*5,b=x0+sgn*(i+1)*5,y0=-26.65+j*5.33;add([[a,y0,.16],[b,y0,.16],[b,y0+5.33,.16],[a,y0+5.33,.16]],(i+j)%2?[255,130,0]:[245,245,240],{L:0})}}
  else add([[x0,-26.65,.15],[x1,-26.65,.15],[x1,26.65,.15],[x0,26.65,.15]],pc,{L:0})}
 for(let x=-50;x<=50;x+=5){const w=x%10?.18:.3;add([[x-w,-26.65,.2],[x+w,-26.65,.2],[x+w,26.65,.2],[x-w,26.65,.2]],[240,240,236],{L:0})}
 for(const[a,b,c,d]of[[-60,-27,60,-26.4],[-60,26.4,60,27],[-60.4,-27,-59.8,27],[59.8,-27,60.4,27]])add([[a,b,.2],[c,b,.2],[c,d,.2],[a,d,.2]],[245,245,240],{L:0});
 const circ=(r,z,col)=>{const q=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2;q.push([Math.cos(a)*r,Math.sin(a)*r*.82,z])}add(q,col,{L:0})};circ(7.5,.22,sc);circ(6.2,.24,pc);
 /* mountains and trees out past the stands */
 if(f('mtn')){const n=11;for(let i=0;i<n;i++){const a=-1.1+i/(n-1)*2.2+(v.shape==='h'?Math.PI:0)+(rnd()-.5)*.15,r=640+rnd()*240,w=170+rnd()*170,h=110+rnd()*190,cx=Math.cos(a+Math.PI)*r,cy=Math.sin(a+Math.PI)*r,tx=-Math.sin(a)*w,ty=Math.cos(a)*w;
  const m=day?[108,124,150]:[26,34,50];add([[cx-tx,cy-ty,0],[cx+tx,cy+ty,0],[cx,cy,h]],m,{L:1,d:r});add([[cx-tx*.22,cy-ty*.22,h*.78],[cx+tx*.22,cy+ty*.22,h*.78],[cx,cy,h]],day?[235,238,245]:[70,80,100],{L:1,d:r-1})}}
 const OUT=VN_A+D+12;
 if(f('trees')||hs){for(let i=0;i<70;i++){const a=rnd()*Math.PI*2,[x,y]=vnRing(a,OUT+18+rnd()*70,VN_B+D+30+rnd()*70);if(f('water')&&x>VN_A+20)continue;const h=14+rnd()*16,w=5+rnd()*3,c=day?[34,86,44]:[10,30,18];add([[x-w,y,0],[x+w,y,0],[x,y,h]],c);add([[x,y-w,0],[x,y+w,0],[x,y,h]],vnMix(c,[0,0,0],.25))}}
 if(f('city')){for(let i=0;i<22;i++){const x=VN_A+(shape==='h'?120:D+120)+rnd()*320,y=(rnd()-.5)*560,w=16+rnd()*30,dd=16+rnd()*30,h=40+rnd()*170;vnBox(add,x,y,w,dd,0,h,day?[120,130,150]:[22,28,42],day?null:[255,214,120])}}
 /* stands */
 const N=96,top={};
 for(let i=0;i<N;i++){const t0=i/N*Math.PI*2,t1=(i+1)/N*Math.PI*2,tm=(t0+t1)/2,sd=vnSide(tm),ld=lowD(sd),nb=hs?3:Math.max(6,Math.round(ld/3.5));
  if(ld>0){for(let k=0;k<nb;k++){const d0=ld*k/nb,d1=ld*(k+1)/nb,[a,b]=vnRing(t0,VN_A+d0,VN_B+d0),[c,d]=vnRing(t1,VN_A+d0,VN_B+d0),[e,g]=vnRing(t1,VN_A+d1,VN_B+d1),[h,j]=vnRing(t0,VN_A+d1,VN_B+d1);
    const r_=rnd(),base=hs?vnMix([150,156,166],[0,0,0],r_*.2):vnMix(vnMix(pc,r_<.1?[235,235,235]:r_<.22?[30,30,34]:pc,.22),(k%2?[0,0,0]:[255,255,255]),.05+(day?0:.14)*(1-k/nb));add([[a,b,zL(d0)],[c,d,zL(d0)],[e,g,zL(d1)],[h,j,zL(d1)]],base)}
   const[a,b]=vnRing(t0,VN_A,VN_B),[c,d]=vnRing(t1,VN_A,VN_B);add([[a,b,0],[c,d,0],[c,d,1.6],[a,b,1.6]],day?[60,64,72]:[24,26,32]);
   const[a2,b2]=vnRing(t0,VN_A+ld,VN_B+ld),[c2,d2]=vnRing(t1,VN_A+ld,VN_B+ld);let zt=zL(ld);
   if(hasUp(sd)){const u0=ld-5,Du=D*.5,zb=zt+7,zu=d=>zb+(d-u0)*.72;
    for(let k=0;k<4;k++){const d0=u0+Du*k/4,d1=u0+Du*(k+1)/4,[p,q]=vnRing(t0,VN_A+d0,VN_B+d0),[r,s]=vnRing(t1,VN_A+d0,VN_B+d0),[w,x]=vnRing(t1,VN_A+d1,VN_B+d1),[y,z]=vnRing(t0,VN_A+d1,VN_B+d1);{const r_=rnd();add([[p,q,zu(d0)],[r,s,zu(d0)],[w,x,zu(d1)],[y,z,zu(d1)]],vnMix(vnMix(pc,r_<.1?[235,235,235]:r_<.22?[30,30,34]:pc,.22),[0,0,0],.12+k*.04))}}
    const[p,q]=vnRing(t0,VN_A+u0,VN_B+u0),[r,s]=vnRing(t1,VN_A+u0,VN_B+u0);add([[p,q,zb-3.5],[r,s,zb-3.5],[r,s,zb],[p,q,zb]],vnMix(pc,[0,0,0],.45));
    const dt=u0+Du;zt=zu(dt);const[o1,o2]=vnRing(t0,VN_A+dt,VN_B+dt),[o3,o4]=vnRing(t1,VN_A+dt,VN_B+dt);add([[o1,o2,0],[o3,o4,0],[o3,o4,zt],[o1,o2,zt]],day?[150,150,156]:[40,42,52]);{const[q1,q2]=vnRing(t0,VN_A+dt+.5,VN_B+dt+.5),[q3,q4]=vnRing(t1,VN_A+dt+.5,VN_B+dt+.5);add([[q1,q2,zt-5],[q3,q4,zt-5],[q3,q4,zt-1.5],[q1,q2,zt-1.5]],vnMix(pc,[0,0,0],day?.1:.3),{})}
    if(roofS.includes(sd)){const ri=u0-6,[m1,m2]=vnRing(t0,VN_A+ri,VN_B+ri),[m3,m4]=vnRing(t1,VN_A+ri,VN_B+ri);add([[o1,o2,zt+8],[o3,o4,zt+8],[m3,m4,zt+5],[m1,m2,zt+5]],day?[226,230,236]:[90,96,110])}
    top[sd]=Math.max(top[sd]||0,zt);top[sd+'d']=dt}
   else{add([[a2,b2,0],[c2,d2,0],[c2,d2,zt],[a2,b2,zt]],hs?[90,94,104]:day?[150,150,156]:[40,42,52]);if(!hs){const[a3,b3]=vnRing(t0,VN_A+ld+.5,VN_B+ld+.5),[c3,d3]=vnRing(t1,VN_A+ld+.5,VN_B+ld+.5);add([[a3,b3,zt-4],[c3,d3,zt-4],[c3,d3,zt-1.2],[a3,b3,zt-1.2]],vnMix(pc,[0,0,0],day?.1:.3))}top[sd]=Math.max(top[sd]||0,zt);top[sd+'d']=ld;
    if(roofS.includes(sd)){const ri=ld*.45,[m1,m2]=vnRing(t0,VN_A+ri,VN_B+ri),[m3,m4]=vnRing(t1,VN_A+ri,VN_B+ri);add([[a2,b2,zt+9],[c2,d2,zt+9],[m3,m4,zt+6],[m1,m2,zt+6]],day?[226,230,236]:[90,96,110])}}}
  else if(f('hill')&&sd==='B'){for(let k=0;k<3;k++){const d0=k*12,d1=(k+1)*12,[a,b]=vnRing(t0,VN_A+d0,VN_B+d0),[c,d]=vnRing(t1,VN_A+d0,VN_B+d0),[e,g]=vnRing(t1,VN_A+d1,VN_B+d1),[h,j]=vnRing(t0,VN_A+d1,VN_B+d1),z=x=>.4+x*.32;add([[a,b,z(d0)],[c,d,z(d0)],[e,g,z(d1)],[h,j,z(d1)]],vnMix(day?[70,130,60]:[24,60,30],[0,0,0],rnd()*.15))}}}
 if(f('rockm')){const x0=VN_A+8,z=x=>.4+(x-VN_A)*.32+.3,M=[[0,-9],[0,-5.5],[0,-2],[0,2],[0,5.5],[0,9]];const pts=[[0,-9],[14,-9],[14,-6],[6,0],[14,6],[14,9],[0,9],[0,6],[8,3.5],[8,-3.5],[0,-6]];add(pts.map(([dx,y])=>[x0+dx,y,z(x0+dx)]),[245,245,240])}
 /* the dome */
 if(f('dome')||f('retract')||f('canopy')){const R=VN_A+D,rings=5;for(let r=0;r<rings;r++)for(let i=0;i<24;i++){const t0=i/24*Math.PI*2,t1=(i+1)/24*Math.PI*2,k0=r/rings,k1=(r+1)/rings,zt=(top.L||30),h=34;
  const pt=(t,k)=>{const[x,y]=vnRing(t,(VN_A+D)*Math.cos(k*Math.PI/2),(VN_B+D)*Math.cos(k*Math.PI/2));return[x,y,zt+Math.sin(k*Math.PI/2)*h]};if(f('retract')&&r>=3)continue;add([pt(t0,k0),pt(t1,k0),pt(t1,k1),pt(t0,k1)],f('canopy')?(day?[220,235,250]:[150,170,200]):day?[236,238,242]:[120,126,140],{a:f('canopy')?.22:f('retract')?.6:.42})}}
 if(f('lighthouse')){const x=VN_A+(top.Bd||lowD('B')||20)+6,h=(top.B||30)+34;vnBox(add,x,-4,8,8,0,h,day?[240,240,236]:[150,150,150],null);add([[x,-5,h],[x+9,-5,h],[x+9,5,h+6],[x,5,h+6]],[255,240,170],{glow:1})}
 /* press box on the home sideline */
 const pz=top.L||zL(lowD('L')),pd=top.Ld||lowD('L');vnBox(add,-36,-(VN_B+pd)-3,72,9,pz,pz+(hs?6:12),hs?[110,110,120]:day?[60,64,76]:[26,28,36],[255,236,190]);
 /* scoreboard over end A */
 const sx=-(VN_A+(top.Ad||lowD('A')||6)+6),sz=(top.A||zL(lowD('A'))||4)+2,sw=hs?14:28,sh=hs?8:15;
 add([[sx,-1,0],[sx,1,0],[sx,1,sz],[sx,-1,sz]],[60,60,66]);add([[sx,-sw,sz],[sx,sw,sz],[sx,sw,sz+sh],[sx,-sw,sz+sh]],vnMix(pc,[0,0,0],.55),{sb:1});add([[sx+.4,-sw+1.5,sz+1.5],[sx+.4,sw-1.5,sz+1.5],[sx+.4,sw-1.5,sz+sh-1.5],[sx+.4,-sw+1.5,sz+sh-1.5]],[16,18,26],{sb:2,w:[sw,sh]});
 /* the peristyle, the rotunda, the mural */
 if(f('peri')){const x=-(VN_A+(lowD('A')||D)+3),w=VN_B+D*.7,h=(top.A||22)+16;add([[x,-w,0],[x,w,0],[x,w,h],[x,-w,h]],day?[214,196,160]:[90,80,66]);
  for(let i=0;i<9;i++){const y=-w+5+i*(2*w-10)/8,aw=3.2;add([[x+.5,y-aw,2],[x+.5,y+aw,2],[x+.5,y+aw,h-9],[x+.5,y-aw,h-9]],day?[120,100,80]:[30,24,22])}
  add([[x+.3,-3,h],[x+.3,3,h],[x+.3,0,h+9]],[255,150,40],{glow:1})}
 if(f('rotunda'))vnBox(add,-(VN_A+D+30),-16,26,32,0,34,day?[196,180,150]:[80,72,62],null);
 if(f('mural')){const x=-(VN_A+D+150);vnBox(add,x-30,-34,30,68,0,90,day?[180,170,150]:[52,50,48],null);add([[x+.5,-20,20],[x+.5,20,20],[x+.5,20,80],[x+.5,-20,80]],[200,160,70],{mural:1})}
 /* light towers */
 const lt=[];if(!f('dome')&&!f('retract')&&!f('canopy'))for(const a of[Math.PI*.25,Math.PI*.75,Math.PI*1.25,Math.PI*1.75]){const sd=vnSide(a),dd=(top[sd+'d']||lowD(sd)||8)+5,[x,y]=vnRing(a,VN_A+dd,VN_B+dd),H=(Math.max(top.L||0,top.R||0,10))+(hs?18:30);
  add([[x-.8,y,0],[x+.8,y,0],[x+.8,y,H],[x-.8,y,H]],[70,72,80]);const nx=-x,ny=-y,l=Math.hypot(nx,ny),px=-ny/l*7,py=nx/l*7;add([[x-px,y-py,H],[x+px,y+py,H],[x+px,y+py,H+6],[x-px,y-py,H+6]],day?[210,212,220]:[255,250,225],{glow:1});lt.push([x,y,H+3])}
 /* shading: fixed light from above and to the side */
 const Lv=[.35,-.45,.82],ln=Math.hypot(...Lv);
 for(const p of P){const[a,b,c]=p.p;let nx=0,ny=0,nz=1;if(c){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];nx=u[1]*w[2]-u[2]*w[1];ny=u[2]*w[0]-u[0]*w[2];nz=u[0]*w[1]-u[1]*w[0];const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l}
  const sh=p.glow?1:.55+.45*Math.abs((nx*Lv[0]+ny*Lv[1]+nz*Lv[2])/ln),k=day?1:p.glow?1:.92,col=p.c.map(x=>Math.round(Math.min(255,x*sh*k)));p.f=p.a!=null?`rgba(${col},${p.a})`:`rgb(${col})`}
 return{P,lt,top}}
function vnBox(add,x,y,w,d,z0,z1,col,win){const c=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]];for(let i=0;i<4;i++){const[a,b]=c[i],[e,g]=c[(i+1)%4];add([[a,b,z0],[e,g,z0],[e,g,z1],[a,b,z1]],col);
  if(win&&(z1-z0)>5){const rows=Math.min(6,Math.floor((z1-z0)/14)),L=Math.hypot(e-a,g-b);for(let r=0;r<rows;r++){const zz=z0+(z1-z0)*(r+.5)/(rows+.5);if(Math.random()<.5)continue;const k0=.2+Math.random()*.3,k1=k0+.2;add([[a+(e-a)*k0,b+(g-b)*k0,zz],[a+(e-a)*k1,b+(g-b)*k1,zz],[a+(e-a)*k1,b+(g-b)*k1,zz+3],[a+(e-a)*k0,b+(g-b)*k0,zz+3]],win,{glow:1})}}}
 add(c.map(([a,b])=>[a,b,z1]),vnMix(col,[255,255,255],.08))}

/* ---------- the viewer ---------- */
let VNV=null;
function vnFacts(v){const o=[];const r=v.real&&v.t.stage!=='hs'?vnRank(v.id):0;
 o.push(['Seats',v.cap.toLocaleString('en-US')]);o.push(['Opened',String(v.open)]);if(r)o.push(['Size rank',`${r}${['th','st','nd','rd'][(r%100>10&&r%100<14)?0:Math.min(r%10,4)%4]||'th'} in ${v.t.stage==='pro'?'the NFL':'college football'}`]);
 const W={hill:'A grass hill beyond the end zone where fans sit',rockm:'A giant white M made of rocks on the hill',mtn:'Mountains rise behind the stands',water:'Water just past the stadium',city:'The skyline is right there',retract:'A retractable roof',canopy:'A see-through roof over the whole stadium',lighthouse:'The lighthouse beyond the end zone',peri:v.id==='ill'||v.id==='chi'?'Its famous colonnades':'The famous peristyle arches and the torch',mural:'A giant mural watches over the end zone',rotunda:'The rotunda at the open end',check:'Checkerboard end zones',blue:'The blue turf',trees:'Tucked into the trees',dome:'A domed roof keeps the weather out',track:'A running track around the field'};
 const L=v.f.map(k=>W[k]||(k.startsWith('roof:')?'Canopy roofs over the top rows':'')).filter(Boolean);
 if(v.up.length)L.push(v.up.length===4?'Upper decks all the way around':'Upper deck on '+(v.up.length===1?'one side':v.up.length+' sides'));
 if(v.shape==='h')L.push('A horseshoe, open at one end');
 return{o,L}}
function vnOpen(id){const v=vnOf(id);if(!v)return;Snd.play('crowd');if(VNV)VNV.close();
 const el=document.createElement('div');el.className='vnu';el.setAttribute('role','dialog');el.setAttribute('aria-label',v.name);
 const cols=Object.entries(v.t.stage==='pro'?PRO_RAW:COLLEGE_RAW).map(([c,l])=>`<optgroup label="${esc(c)}">${l.map(r=>`<option value="${r[0]}" ${r[0]===id?'selected':''}>${esc(v.t.stage==='pro'?r[1]+' '+r[2]:r[1])} · ${esc(VEN[r[0]]?VEN[r[0]][0]:'')}</option>`).join('')}</optgroup>`).join('');
 const F=vnFacts(v),t=v.t;
 el.innerHTML=`<canvas></canvas><div class="vnh" style="--tp:${t.p}"><p class="vnk">${helmet(t,26)}<span>${esc(t.name)}</span></p><h2>${esc(v.name)}</h2>${v.nick?`<p class="vnn">${esc(v.nick)}</p>`:''}<div class="vnf">${F.o.map(([a,b])=>`<span><small>${a}</small><b>${esc(b)}</b></span>`).join('')}</div>${F.L.length?`<ul>${F.L.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>
 <button class="vnx" aria-label="Close">✕</button>
 <div class="vnb"><div class="vnc"><button data-cam="blimp">Blimp</button><button data-cam="side">50-yard line</button><button data-cam="end">End zone</button><button data-cam="field">Field level</button></div><div class="vnc"><button data-tog="spin" aria-pressed="true">Spin</button><button data-tog="day" aria-pressed="false">Day game</button></div>${t.stage!=='hs'?`<label class="vnsel"><span>Visit another stadium</span><select>${cols}</select></label>`:''}</div><p class="vnhint">Drag to look around. Scroll or pinch to zoom.</p>`;
 document.body.append(el);
 if(typeof vgMount==='function'&&window.THREE&&vgMount(el,v)){VNV={close:el._close,el};return}
 const cv=el.querySelector('canvas'),cx=cv.getContext('2d');let day=false,spin=!calmMotion(),G=vnBuild(v,day);
 const cam={yaw:-.75,pitch:.5,dist:330},goal=null;let tgt=null,raf=0,last=performance.now(),drag=null,pts=new Map(),pinch=0;
 const stars=[...Array(120)].map(()=>[Math.random(),Math.random()*.55,Math.random()*1.2+.3]);
 const size=()=>{const r=el.getBoundingClientRect(),dp=Math.min(2,devicePixelRatio||1);cv.width=r.width*dp;cv.height=r.height*dp;cv.style.width=r.width+'px';cv.style.height=r.height+'px'};size();
 const PRE={blimp:{yaw:-.9,pitch:1.05,dist:360},side:{yaw:-Math.PI/2,pitch:.5,dist:150},end:{yaw:Math.PI,pitch:.45,dist:135},field:{yaw:-1.9,pitch:.07,dist:85}};
 function frame(now){const dt=Math.min(50,now-last);last=now;
  if(tgt){let done=1;for(const k of['yaw','pitch','dist']){const d=tgt[k]-cam[k];cam[k]+=d*.08;if(Math.abs(d)>.002*(k==='dist'?100:1))done=0}if(done)tgt=null}
  else if(spin&&!drag)cam.yaw+=dt*.00006*Math.PI*2;
  draw();raf=requestAnimationFrame(frame)}
 function draw(){const W=cv.width,H=cv.height,Fo=Math.min(H*1.05,W*1.15);
  const sky=cx.createLinearGradient(0,0,0,H);if(day){sky.addColorStop(0,'#5b8fd6');sky.addColorStop(.6,'#a9c8ec');sky.addColorStop(1,'#d8e6f4')}else{sky.addColorStop(0,'#05070d');sky.addColorStop(.6,'#0d1424');sky.addColorStop(1,'#1a2235')}cx.fillStyle=sky;cx.fillRect(0,0,W,H);
  if(!day){cx.fillStyle='rgba(255,255,255,.7)';for(const s of stars)cx.fillRect(s[0]*W,s[1]*H,s[2],s[2])}
  const cp=Math.cos(cam.pitch),eye=[cam.dist*cp*Math.cos(cam.yaw),cam.dist*cp*Math.sin(cam.yaw),Math.max(2,cam.dist*Math.sin(cam.pitch))],tz=cam.dist<120?4:0;
  const fw=[-eye[0],-eye[1],tz-eye[2]],fl=Math.hypot(...fw);fw[0]/=fl;fw[1]/=fl;fw[2]/=fl;let rt=[fw[1],-fw[0],0];const rl=Math.hypot(...rt)||1;rt=rt.map(x=>x/rl);const up=[rt[1]*fw[2]-rt[2]*fw[1],rt[2]*fw[0]-rt[0]*fw[2],rt[0]*fw[1]-rt[1]*fw[0]];
  const tr=p=>{const d=[p[0]-eye[0],p[1]-eye[1],p[2]-eye[2]];return[d[0]*rt[0]+d[1]*rt[1]+d[2]*rt[2],d[0]*up[0]+d[1]*up[1]+d[2]*up[2],d[0]*fw[0]+d[1]*fw[1]+d[2]*fw[2]]};
  const NR=1.5,clip=q=>{const o=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],ia=a[2]>=NR,ib=b[2]>=NR;if(ia)o.push(a);if(ia!==ib){const k=(NR-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,NR])}}return o};
  const list=[];for(const p of G.P){const q=clip(p.p.map(tr));if(q.length<3)continue;let z=0;for(const r of q)z+=r[2];list.push({p,q,z:p.d?p.d+1e4:z/q.length})}
  const L0=list.filter(x=>x.p.L===0),L1=list.filter(x=>x.p.L===1).sort((a,b)=>b.z-a.z),L2=list.filter(x=>x.p.L==null).sort((a,b)=>b.z-a.z);
  const pr=r=>[W/2+r[0]*Fo/r[2],H/2-r[1]*Fo/r[2]];
  for(const it of[...L0,...L1,...L2]){cx.beginPath();it.q.forEach((r,i)=>{const[x,y]=pr(r);i?cx.lineTo(x,y):cx.moveTo(x,y)});cx.closePath();cx.fillStyle=it.p.f;cx.fill();
   if(it.p.L==null&&!it.p.glow&&!it.p.a){cx.strokeStyle=it.p.f;cx.lineWidth=1;cx.stroke()}
   if(it.p.sb===2){const c=it.q.map(pr),xs=c.map(a=>a[0]),ys=c.map(a=>a[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);if(w>40&&h>14){cx.save();cx.fillStyle='#fff';cx.font=`800 ${Math.min(h*.42,w*.12)}px ${getComputedStyle(document.body).getPropertyValue('--d')||'sans-serif'}`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(t.nick.toUpperCase(),(Math.max(...xs)+Math.min(...xs))/2,(Math.max(...ys)+Math.min(...ys))/2);cx.restore()}}}
  if(!day){cx.save();cx.globalCompositeOperation='lighter';for(const l of G.lt){const r=tr(l);if(r[2]<NR)continue;const[x,y]=pr(r),s=Math.min(130,Fo*16/r[2]);const g=cx.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,'rgba(255,250,225,.55)');g.addColorStop(1,'rgba(255,250,225,0)');cx.fillStyle=g;cx.fillRect(x-s,y-s,s*2,s*2)}cx.restore()}}
 raf=requestAnimationFrame(frame);
 const close=()=>{cancelAnimationFrame(raf);removeEventListener('resize',size);removeEventListener('keydown',kd,true);el.remove();VNV=null};
 const kd=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};addEventListener('keydown',kd,true);addEventListener('resize',size);
 el.querySelector('.vnx').onclick=close;
 el.querySelectorAll('[data-cam]').forEach(b=>b.onclick=()=>{Snd.play('tap');tgt=Object.assign({},PRE[b.dataset.cam]);let d=tgt.yaw-cam.yaw;d=((d+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;tgt.yaw=cam.yaw+d;spin=false;el.querySelector('[data-tog=spin]').setAttribute('aria-pressed','false')});
 el.querySelectorAll('[data-tog]').forEach(b=>b.onclick=()=>{Snd.play('tap');const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));if(b.dataset.tog==='spin')spin=on;else{day=on;G=vnBuild(v,day);el.classList.toggle('day',day)}});
 const sel=el.querySelector('select');if(sel)sel.onchange=()=>vnOpen(sel.value);
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);drag=[e.clientX,e.clientY];tgt=null;if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}});
 cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)cam.dist=Math.max(70,Math.min(900,cam.dist*pinch/d));pinch=d;return}if(!drag)return;cam.yaw-=(e.clientX-drag[0])*.006;cam.pitch=Math.max(.04,Math.min(1.45,cam.pitch+(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY]});
 const up_=e=>{pts.delete(e.pointerId);if(!pts.size){drag=null;pinch=0}};cv.addEventListener('pointerup',up_);cv.addEventListener('pointercancel',up_);
 cv.addEventListener('wheel',e=>{e.preventDefault();tgt=null;cam.dist=Math.max(70,Math.min(900,cam.dist*Math.pow(1.0015,e.deltaY)))},{passive:false});
 VNV={close,el}}

/* ---------- ways in ---------- */
function vnHeroBtn(h,g){const a=h.querySelector('.sact');if(!a||a.querySelector('.vngo'))return;const id=g.neu?null:g.home?S.team:g.opp;if(!id)return;const v=vnOf(id);if(!v)return;
 const b=document.createElement('button');b.className='vngo';b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 17c3-6 17-6 20 0M4 17v-3m16 3v-3M2 17h20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M7 9V4m10 5V4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span><small>Tour the stadium</small><b>${esc(v.name)}</b></span>`;b.onclick=()=>vnOpen(id);(a.querySelector('.row')||a).appendChild(b)}
function vnTeamBtn(){const coach=S&&S.mode==='coach',on=coach?(ctab==='prog'||ctab==='roster'):tab==='team';if(!on)return;const ph=document.querySelector('#view .pad>header.ph');if(!ph||ph.querySelector('.vntb'))return;const v=vnOf(S.team);if(!v)return;
 const b=document.createElement('button');b.className='tcgo vntb';b.innerHTML=`<svg class="tci" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 17c3-6 17-6 20 0M2 17h20" fill="none" stroke="#f2c14e" stroke-width="2.2" stroke-linecap="round"/></svg><span>${esc(v.name)}</span>`;b.onclick=()=>vnOpen(S.team);(ph.querySelector('.row')||ph).append(b)}
const LhubV=hub;
hub=function(){LhubV();try{if(!S||S.mode==='coach')return;if(tab==='week'){const h=document.querySelector('#view .hero.stad'),g=curGame();if(h&&g)vnHeroBtn(h,g)}vnTeamBtn()}catch(e){console.error(e)}};
