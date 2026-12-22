/* Coach tabs under the lights, and the 3D stadium viewer. */
const CTEYE={games:'This week',roster:'The roster',prog:'The program',table:'Standings',log:'Your career'};
function coachNight(){const v=document.querySelector('#view');if(!v||ctab==='bracket')return;const t=team(S.team),b=document.body;
 b.classList.add('m-stad','m-po','m-night','m-cn');b.style.setProperty('--po',t.p);
 v.querySelectorAll('.pad>header.ph').forEach(h=>{if(h.classList.contains('phs'))return;h.classList.add('phs');h.style.setProperty('--c1',t.p);h.insertAdjacentHTML('afterbegin',STFX);
  const ey=CTEYE[ctab];if(ey){const h1=h.querySelector('h1');if(h1)h1.insertAdjacentHTML('beforebegin',`<p class="phe"><span>${S.season}</span>${esc(ey)} · ${esc(t.name)}</p>`)}})}
const LcoachHubV=coachHub;
coachHub=function(...a){const r=LcoachHubV(...a);try{if(S&&S.mode==='coach'&&!S.ret&&!S.os&&!S.asst)coachNight()}catch(e){console.error(e)}return r};

/* ---- the coach Week tab gets the stadium matchup screen ---- */
function coachStadCard(){let face='';try{face=meFace()}catch(e){}const t=team(S.team),H=S.hc,cr=S.cr||[0,0];
 return`<aside class="scard" style="--tp:${t.p};--ts:${t.s}"><div class="pct">${helmet(t,34)}<span><b>${esc(t.name)}</b><small>${esc(t.nick)} · Year ${(H.yrs||0)+1}</small></span><em>HC</em></div><div class="pcm">${face?`<img class="pcbg" alt="" aria-hidden="true" src="${face}"><img id="pcf" alt="${esc(H.name)}" src="${face}">`:''}</div><div class="pcb"><h2>${esc(H.name)}</h2><p>Head coach</p><div class="sgr"><span><b>${cr[0]}-${cr[1]}</b><small>Career</small></span><span><b>${Math.round(rat(S.team))}</b><small>Team</small></span><span><b>${Math.round(H.mor!=null?H.mor:70)}</b><small>Morale</small></span></div></div></aside>`}
function coachStad(){const h=document.querySelector('#view .hero');if(!h||h.classList.contains('stad'))return;const mine=cGames().find(g=>g.includes(S.team));if(!mine)return;
 const op=mine[0]===S.team?mine[1]:mine[0],g={opp:op,home:mine[0]===S.team,neu:cNeu(mine)},t=team(S.team),o=team(op),row=h.querySelector('.row'),rvT=(h.querySelector('.riv')||{}).textContent||'',xtra=[...h.querySelectorAll('.inf p:not(.wk)')].slice(1).map(p=>p.outerHTML).join('');
 const ra=Math.round(rat(S.team)),rb=Math.round(rat(op)),d=Math.round((ra-rb)*.6+(g.home&&!g.neu?1.5:g.neu?0:-1.5)),where=g.neu?'Neutral site':g.home?'Home':'Away',wx=S.wx||'clear';
 const side=(x,id,r,me)=>`<div class="stm ${me?'me':''}" style="--tp:${x.p}">${lvRank(id)?`<span class="srk">No. ${lvRank(id)}</span>`:''}${helmet(x,104)}<b>${esc(x.name)}</b><span class="stc">${esc(lvConf(id))}</span><small>${esc(x.nick)} · ${recS(id)||'0-0'}</small><em><i>Rated</i>${r}</em></div>`;
 h.className='hero stad';h.style.setProperty('--c1',t.p);h.style.setProperty('--c2',o.p);
 h.innerHTML=STFX+`<div class="sh"><div class="sl"><div class="schips"><span class="gch">${esc(cWeek())}</span><span>${where}</span><span class="slot">${esc(kickSlot(g))}</span><span class="wx">${WXI[wx]||''}${wx==='clear'?'Clear skies':wx==='rain'?'Rain expected':'Snow expected'}</span>${rvT&&isRiv(S.team,op)?`<span class="rvc">${esc(rvT==='Rivalry'?'Rivalry game':rvT)}</span>`:''}</div>
 <div class="svs">${side(t,S.team,ra,1)}<div class="svx"><b>VS</b></div>${side(o,op,rb,0)}</div><p class="sedge">${d===0?'Dead even. Somebody has to make a play.':d>0?`You’re favored by about ${d}. Don’t let them hang around.`:`They’re favored by about ${-d}. Nobody expects you to win this one.`}</p>${xtra?`<div class="sxtra">${xtra}</div>`:''}<div class="sact"></div></div>${coachStadCard()}</div>`;
 const a=h.querySelector('.sact');if(row)a.appendChild(row);vnHeroBtn(h,g)}
const LcoachHubV2=coachHub;
coachHub=function(...a){const r=LcoachHubV2(...a);try{if(S&&S.mode==='coach'&&!S.ret&&!S.os&&!S.asst&&ctab==='games')coachStad();vnTeamBtn()}catch(e){console.error(e)}return r};
