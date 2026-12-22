/* Your rival on your own team: when he signs with you, he joins the roster and, at your position, the depth chart. */
function nemOn(){const n=S&&S.nem;if(!n||S.mode==='coach'||S.retired||!S.ros||S.rosT!==S.team)return;let q=S.ros.find(p=>p.nem);
 if(n.team!==S.team){if(q){S.ros=S.ros.filter(p=>p!==q);if(S.dc)S.dc=S.dc.filter(d=>d.i!==q.i)}return}
 if(!q){q=newP(n.p,Math.max(n.o||0,rat(S.team)),S.stage,S.stage==='pro'?RI(23,29):Math.min(4,Math.max(1,S.year||1)));q.n=n.n;q.nem=1;S.ros.push(q);if(typeof sortRos==='function')sortRos(S.ros)}
 q.n=n.n;q.num=n.num===S.num?(n.num=n.num%99+1):n.num;
 if(n.p===S.pos&&S.dc){let d=S.dc.find(x=>x.i===q.i);if(!d){d={i:q.i,o:0,g:.22};S.dc.push(d)}if(!d.nm){d.nm=1;d.o=Math.max(d.o,stand()-2.5+gs()*1.5);d.g=Math.max(d.g||0,.22)}if(typeof linkComp==='function')linkComp()}}
const _rmMates=mates;mates=function(){const r=_rmMates();nemOn();return S.ros||r};
const _rmSet=setComp;setComp=function(){_rmSet();nemOn()};
const _rmDepth=depthHTML;depthHTML=function(t){nemOn();let h=_rmDepth(t);const q=S.ros&&S.ros.find(p=>p.nem);if(q&&S.nem&&S.nem.team===S.team)h=h.replace('<b>'+esc(q.n)+'</b><span>','<b>'+esc(q.n)+'</b><span><i class="rvtag">Rival</i>');return h};
const _rmNS=nemSeason;nemSeason=function(){_rmNS();nemOn()};

/* ---- never get stuck: if a game, sim or activity errors halfway, let go of the busy flag ---- */
const bzIdle=()=>!document.getElementById('arn')&&!document.querySelector('#modal .dlg');
for(const nm of['playGame','simWeek','simAll','doAct']){const f=window[nm];if(typeof f!=='function')continue;const w=async function(){try{return await f.apply(this,arguments)}catch(e){console.error(e);busy=false;try{hub()}catch(x){}}};window[nm]=w}
{const f=offseason;offseason=async function(){if(busy&&bzIdle())busy=false;return f.apply(this,arguments)}}
{const f=enter;enter=async function(){if(busy&&bzIdle()&&S&&(S.off||S.sea&&S.sea.over))busy=false;return f.apply(this,arguments)}}
