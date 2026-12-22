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

/* ---- a daughter's rival is a girl too ---- */
const NEM_FN=['Aaliyah','Bianca','Camila','Daniela','Eden','Gianna','Isla','Jasmine','Kiara','Lena','Mackenzie','Nadia','Paige','Riley','Sasha','Talia','Valentina','Wren','Zara','Brielle'];
/* the rival's own grade total lives in n.g, so the girl flag is n.fem; older saves that put 'f' in n.g are repaired */
const nemFix=n=>{if(n&&typeof n.g==='string'){if(n.g[0]==='f')n.fem=1;const v=parseFloat(n.g.slice(1));n.g=isNaN(v)?0:v}};
const nemF=()=>{if(!S||!S.nem)return false;nemFix(S.nem);return !!S.nem.fem};
function nemG(x,...v){let s=Array.isArray(x)&&x.raw?x.reduce((a,p,i)=>a+p+(i<v.length?v[i]:''),''):String(x);if(!nemF())return s;
 return s.replace(/\bHe\b/g,'She').replace(/\bhe\b/g,'she').replace(/\bHis\b/g,'Her').replace(/\bhis\b/g,'her').replace(/\bHimself\b/g,'Herself').replace(/\bhimself\b/g,'herself').replace(/\bHim\b/g,'Her').replace(/\bhim\b/g,'her').replace(/\bthe man across from you\b/g,'the woman across from you').replace(/\bguy\b/g,'girl')}
function nemGirl(){try{if(S&&S.nem)nemFix(S.nem);if(!S||S.mode==='coach'||!S.nem||!(typeof isF==='function'&&isF())||S.nem.fem)return;const n=S.nem,old=n.n;if(NEM_FN.includes(old.split(' ')[0])){n.fem=1;return}const _x=0,ln=old.split(' ').slice(1).join(' ')||pickOf(LN2),fn=NEM_FN[pgH(old)%NEM_FN.length];n.fem=1;n.n=fn+' '+ln;(n.log||[]).forEach(e=>{e[1]=String(e[1]).split(old).join(n.n)});const q=S.ros&&S.ros.find(p=>p.nem);if(q)q.n=n.n}catch(e){console.error(e)}}
const _ngHub=hub;hub=function(){nemGirl();return _ngHub.apply(this,arguments)};
const _ngNS=nemSeason;nemSeason=function(){const r=_ngNS.apply(this,arguments);nemGirl();return r};
