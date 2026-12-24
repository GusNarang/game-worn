/* ---------- coach playbooks and clock tools ----------
   Every play rides on one of the six base calls in coach.js (OFFC / DEFC and the MX matchup table),
   then adds its own edge against each defense (x), its yardage shape and its clock behavior.
   Offense x: bonus vs [Base, Load the box, Blitz, Deep shell, Press man].
   Defense x: bonus (for the defense) vs [Inside run, Outside run, Quick pass, Screen, Play action, Deep shot]. */
const PB={
 iz:{n:'Inside zone',b:0,f:'Shotgun',d:'Read the cutback'},
 pow:{n:'Power',b:0,f:'I-form',d:'Pulling guard leads through the hole',x:[.05,.08,-.05,0,0],sy:1,rz:1,gl:1},
 cnt:{n:'Counter',b:0,f:'Pistol',d:'Misdirection against fast linebackers',x:[.04,.04,.12,-.04,0]},
 dive:{n:'Fullback dive',b:0,f:'Jumbo',d:'Quick hitter, tough to stop short',x:[0,.1,0,-.08,0],sy:1,gl:1,ym:.65,sure:1},
 qbs:{n:'QB sneak',b:0,f:'Under center',d:'Push the pile for a yard',sneak:1,sy:1,gl:1},
 oz:{n:'Outside zone',b:1,f:'Singleback',d:'One cut and go',x:[0,0,0,.04,0]},
 toss:{n:'Toss sweep',b:1,f:'I-form',d:'Get to the edge fast',x:[0,.08,-.08,0,.04]},
 jet:{n:'Jet sweep',b:1,f:'Shotgun',d:'Speed to the edge, boom or bust',x:[.04,.12,0,-.04,.08],v:1.4},
 opt:{n:'Triple option',b:1,f:'Flexbone',d:'Read the end, read the pitch man',x:[.04,.18,-.12,.04,.08],v:1.25,rz:1},
 zr:{n:'Zone read',b:0,f:'Shotgun',d:'QB keeps if the end crashes',x:[.04,.08,.04,0,0],rz:1},
 draw:{n:'Draw',b:0,f:'Shotgun',d:'Sell the pass, hand it off',x:[0,-.12,.18,.1,0]},
 slant:{n:'Slants',b:2,f:'Trips',d:'Quick in-breakers',x:[0,0,0,0,-.04],rz:1},
 stick:{n:'Stick',b:2,f:'Trips',d:'Easy chain-moving throw',x:[.04,0,0,.04,0]},
 out:{n:'Quick outs',b:2,f:'Spread',d:'Throw it to the sideline',x:[0,0,0,.04,-.06],oob:1},
 comeb:{n:'Comebacks',b:2,f:'Spread',d:'Deeper outside throw, gets out of bounds',x:[0,0,-.06,.06,-.06],oob:1,ym:1.6,cp:.08},
 mesh:{n:'Mesh',b:2,f:'Empty',d:'Crossing routes beat man coverage',x:[.04,0,-.04,0,.15]},
 smash:{n:'Smash',b:2,f:'Twins',d:'Corner route over the flat',x:[.05,0,0,.06,0],ym:1.3,rz:1},
 flood:{n:'Flood',b:4,f:'Bunch',d:'Three levels to one side',x:[.04,0,0,.08,0],ym:1.15},
 bub:{n:'Bubble screen',b:3,f:'Trips',d:'Quick screen when the box is full',x:[0,.12,.04,0,-.08]},
 rbs:{n:'RB screen',b:3,f:'Shotgun',d:'Let the rush come, dump it over',x:[0,0,.08,0,0]},
 boot:{n:'Bootleg',b:4,f:'Under center',d:'Fake the run, roll out',x:[0,.05,-.05,0,0],oob:1,rz:1,gl:1},
 pap:{n:'Play-action post',b:5,f:'I-form',d:'Fake it, take the top off',x:[0,.12,-.08,-.12,0]},
 four:{n:'Four verticals',b:5,f:'Spread',d:'Everyone goes deep',x:[0,0,0,-.04,.08]},
 fade:{n:'Back-shoulder fade',b:5,f:'Twins',d:'Trust your guy one on one',x:[0,0,0,.08,.08],rz:1,gl:1,oob:1},
 rpo:{n:'RPO glance',b:2,f:'Shotgun',d:'Hand off or throw, the linebacker decides',x:[0,.12,0,0,-.04]},
 hail:{n:'Hail Mary',b:5,f:'Empty',d:'Last chance. Throw it up.',hail:1},
 spike:{n:'Spike it',b:2,f:'Hurry',d:'Stops the clock, costs a down',sp:'spike'},
 kneel:{n:'Take a knee',b:0,f:'Victory',d:'Burns about 40 seconds',sp:'kneel'}
};
const PB_SCH={
 spread:{n:'Spread',d:'Zone reads, RPOs and space',p:['iz','zr','jet','draw','qbs','bub','rpo','stick','mesh','slant','out','smash','four','flood']},
 pro:{n:'Pro style',d:'Power runs and play action',p:['pow','cnt','dive','iz','toss','qbs','boot','pap','slant','out','stick','rbs','flood','fade']},
 air:{n:'Air raid',d:'Mesh, verticals and tempo',p:['draw','iz','rbs','bub','mesh','stick','slant','out','comeb','smash','four','fade','flood','qbs']},
 option:{n:'Option',d:'Flexbone triple option, the odd deep shot',p:['opt','dive','qbs','toss','cnt','zr','pow','boot','pap','slant','jet','out']},
 west:{n:'West Coast',d:'Short timing throws that work like runs',p:['oz','iz','draw','qbs','slant','stick','out','mesh','rbs','boot','flood','smash','pap','fade']}
};
const PBD={
 base:{n:'4-3 Base',b:0,d:'Sound against everything'},
 c3:{n:'Cover 3',b:0,d:'Three deep, four underneath',x:[0,0,0,0,-.04,.06]},
 bear:{n:'Bear front',b:1,d:'Smother the inside run',x:[.1,-.04,0,0,-.06,0],sy:1},
 rblz:{n:'Run blitz',b:1,d:'Shoot the gaps',x:[.06,.08,-.06,-.08,-.04,-.04],sy:1},
 gl:{n:'Goal line',b:1,d:'Everyone in the box',x:[.12,.08,-.04,0,-.1,.04],gl:1},
 fz:{n:'Fire zone',b:2,d:'Five rush, zone behind it',x:[0,0,-.04,-.04,.06,.06],lg:1},
 c0:{n:'Cover 0 blitz',b:2,d:'Everybody comes. No help deep.',x:[0,.04,.06,-.08,.04,-.18],lg:1},
 c2:{n:'Cover 2',b:3,d:'Two deep, squeeze the sideline',x:[-.04,-.04,0,0,0,.06],late:1},
 qtrs:{n:'Quarters',b:3,d:'Four deep, rally to the run',x:[.04,0,0,0,-.04,.04],lg:1},
 prev:{n:'Prevent',b:3,d:'Give up short, nothing deep',x:[-.08,-.08,-.16,-.06,.04,.22],prev:1},
 c1:{n:'Cover 1 robber',b:4,d:'Man up, rob the middle',x:[0,0,.06,0,0,-.04]},
 dime:{n:'Dime',b:4,d:'Six DBs for passing downs',x:[-.12,-.1,.06,.04,.04,.06],lg:1}
};
const PB_KEY='f2s-scheme';
const pbJit=k=>(pgH(String(k))%100)/400;
const pbLate=(q,t)=>(q===2||q===4)&&t<=150;
/* which playbook you run: your career's, the last one you picked for one game, or none yet */
function pbSchOf(o){try{if(o.scheme&&PB_SCH[o.scheme])return o.scheme;if(S&&S.mode==='coach'&&S.hc&&o.me===S.team&&PB_SCH[S.hc.scheme])return S.hc.scheme;const k=localStorage.getItem(PB_KEY);if(PB_SCH[k])return k}catch(e){}return null}
const pbSuggest=id=>Object.keys(PB_SCH)[pgH(id+'sch')%5];
async function pbPickSch(me,cur){say('Pick your playbook','It decides the plays you can call. Change it any time before a game.');const ks=Object.keys(PB_SCH),hot=cur||pbSuggest(me);
 const i=await choose(ks.map(k=>({t:PB_SCH[k].n,d:PB_SCH[k].d,art:art(PB[PB_SCH[k].p[0]].b),hot:k===hot,tag:k===cur?'Current':''})));const k=ks[Math.max(0,Math.min(ks.length-1,i))];
 try{if(S&&S.mode==='coach'&&S.hc&&me===S.team){S.hc.scheme=k;save()}else localStorage.setItem(PB_KEY,k)}catch(e){}return k}
/* the plays worth calling right now, runs first */
function pbOff(sch,dn,tg,pos,ld,q,t,run,oppTO){const left=100-pos,late=pbLate(q,t),trail=ld<0,gl=left<=4,rz=left<=20,sy=tg<=2,lg=tg>=8&&dn>=2;
 const L=(PB_SCH[sch]||PB_SCH.pro).p.map(id=>({id,...PB[id]})).map(p=>{const rn=p.b<2;let s=1+pbJit(p.id+dn+tg+pos);
  if(sy)s+=rn||p.sy?1.2:p.b===4?.4:-.3;if(lg)s+=rn?(p.id==='draw'?.3:-.9):p.b===3?.3:.6;
  if(gl)s+=p.gl?1.5:p.b===5&&p.id!=='fade'?-2:0;else if(rz)s+=p.rz?.8:p.id==='four'||p.id==='pap'?-.8:0;
  if(late&&trail)s+=p.oob?1.3:rn?-1:.3;if(p.sneak&&tg>2)s-=5;return{...p,s}}).sort((a,b)=>b.s-a.s);
 let out=L.slice(0,8);const rn=out.filter(p=>p.b<2).length;if(rn<2&&!(late&&trail)){const ex=L.filter(p=>p.b<2&&!out.includes(p)).slice(0,2-rn);out=out.slice(0,8-ex.length).concat(ex)}
 out.sort((a,b)=>(a.b<2?0:1)-(b.b<2?0:1));
 if(late&&run&&dn<4&&trail||run&&q===2&&t<=40&&dn<4)out.unshift({id:'spike',...PB.spike});
 if(ld>0&&run!==null&&(q===4&&t<=150||q===2&&t<=45)&&left>2)out.unshift({id:'kneel',...PB.kneel,d:oppTO>0?'Burns clock, but they have timeouts':PB.kneel.d});
 if((q===2||q===4)&&t<=14&&left>=30)out.push({id:'hail',...PB.hail});return out}
function pbDef(dn,tg,pos,lead,q,t){const left=100-pos,late=pbLate(q,t),sy=tg<=2,lg=tg>=8&&dn>=2,gl=left<=5;
 return Object.entries(PBD).map(([id,p])=>{let s=1+pbJit(id+dn+tg+pos);if(p.gl)s+=gl?3:-9;if(p.prev)s+=late&&lead>0&&left>40?2.4:-9;if(sy)s+=p.sy?1.4:p.lg?-1:0;if(lg)s+=p.lg?1.2:p.sy?-1:0;if(late&&lead>0&&p.late)s+=1;return{id,...p,s}}).sort((a,b)=>b.s-a.s).slice(0,7).sort((a,b)=>a.b-b.b)}
/* the play's own edge on top of the base call */
function pbAdj(us,oc,dc){if(!B)return 0;if(us)return(B.pp&&B.pp.x?B.pp.x[dc]*.55:0)-(B.hurry?.02:0);return B.dp&&B.dp.x?-B.dp.x[oc]*.55:0}
function pbRes(r,P,left){if(!P)return r;
 if(P.hail){const R=Math.random();return R<.08?{type:'td',y:left}:R<.27?{type:'int',y:0}:{type:'inc',y:0}}
 if(P.sneak){if(r.type==='fum')return r;const y=Math.random()<.84?(Math.random()<.72?1:2):0;return y>=left?{type:'td',y:left}:{type:'gain',y}}
 if(r.type!=='gain')return r;if(P.cp&&Math.random()<P.cp)return{type:'inc',y:0};let y=r.y;if(P.ym)y=Math.round(y*P.ym);if(P.v&&y>0)y=Math.round(y*(1+(Math.random()-.5)*P.v));if(P.sure&&y<1&&Math.random()<.7)y=1;y=Math.max(-5,y);return y>=left?{type:'td',y:left}:{type:'gain',y}}
/* names for the other side's calls, from their playbook */
const pbOppSch=()=>Object.keys(PB_SCH)[pgH((B&&B.opp||'x')+'sch')%5];
function pbN(oc,us){if(us&&B&&B.pp)return B.pp.n;if(us)return OFFC[oc].t;const ids=(PB_SCH[pbOppSch()]||PB_SCH.pro).p.filter(id=>PB[id].b===oc);return ids.length?PB[ids[(B?B.hist.length+B.dh.length:0)%ids.length]].n:OFFC[oc].t}
function pbDN(dc,us){if(!us&&B&&B.dp)return B.dp.n;const ids=Object.keys(PBD).filter(id=>PBD[id].b===dc&&!PBD[id].prev&&!PBD[id].gl);return ids.length?PBD[ids[(B?B.calls:0)%ids.length]].n:DEFC[dc].t}
/* ---- clock and win chance ---- */
const pbSecs=()=>!B?0:B.q>4?600:Math.max(0,(4-B.q)*B.QL+B.t);
/* rough win chance: score margin plus field position, spread out by the time left */
function pbWP(ld,secs,ours,pos){secs=Math.max(0,secs);const ep=p=>p*.068-1.6+2.5*Math.exp(-secs/120),m=ld+(ours?ep(pos):-ep(pos)),sd=.25+13*Math.sqrt(secs/(4*((B&&B.QL)||900)));return 1/(1+Math.exp(-1.7*m/sd))}
const pbPct=p=>Math.round(cl(p,.01,.99)*100)+'%';
function pbWin4(L,o){const{ld,pos,tg,fp}=o,s=Math.max(0,pbSecs()-6),pc=cl(.8-tg*.06,.12,.84),v={};
 v.go=pos+tg>=100?pc*pbWP(ld+7,s,false,25)+(1-pc)*pbWP(ld,s,false,100-pos):pc*pbWP(ld,s,true,pos+tg)+(1-pc)*pbWP(ld,s,false,100-pos);
 v.fg=fp*pbWP(ld+3,s,false,25)+(1-fp)*pbWP(ld,s,false,Math.max(20,Math.min(93,107-pos)));v.punt=pbWP(ld,s-2,false,Math.max(8,Math.min(80,100-(pos+40))));
 let best=null;for(const c of L)if(c.a in v){c.d+=' · Win chance '+pbPct(v[c.a]);if(!best||v[c.a]>v[best.a])best=c}if(best){best.tag='Analytics pick';best.tc='ok'}}
const pbWin2=(ld,p,pts)=>{const s=pbSecs();return'Win chance '+pbPct(p*pbWP(ld+pts,s,false,25)+(1-p)*pbWP(ld,s,false,25))};
function pbSit(ld){if(!B||!(B.q===2||B.q===4)||B.t>240)return'';return mmss(B.t)+' left, '+(ld>0?'up '+ld:ld<0?'down '+-ld:'tied')+', '+B.tos[0]+' timeout'+(B.tos[0]===1?'':'s')+'. '}
