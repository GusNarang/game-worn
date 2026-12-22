/* The player's Week screen, under the lights: a matchup scoreboard, your player card, and the same
   stadium as the front page. It rebuilds the hero after the normal draw and moves the original
   buttons in, so every click handler and add-on keeps working. */
const STFX='<div class="fx" aria-hidden="true"><i class="sky"></i><i class="tw l"><i></i></i><i class="tw r"><i></i></i><i class="beam l"></i><i class="beam r"></i><div class="fld"><i class="fdl"></i></div><i class="haze"></i></div>';
const WXI={rain:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 15a4 4 0 1 1 1-7.9A5 5 0 0 1 18 9a3 3 0 0 1 0 6Z"/><path d="M9 18l-1 3m5-3-1 3m5-3-1 3"/></svg>',snow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/></svg>',clear:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'};
function stadCard(){let face='';try{face=meFace()}catch(e){}const t=team(S.team),cap=typeof capt==='function'&&capt();
 return`<aside class="scard" style="--tp:${t.p};--ts:${t.s}"><div class="pct">${helmet(t,34)}<span><b>${esc(t.name)}</b><small>${esc(t.nick)} · ${esc(cap1(yrName()))}</small></span><em>${esc(S.num)}</em></div><div class="pcm">${face?`<img class="pcbg" alt="" aria-hidden="true" src="${face}"><img id="pcf" alt="${esc(S.name)}" src="${face}">`:''}<b class="pcn">${esc(S.num)}</b></div><div class="pcb"><h2>${esc(S.name)}</h2><p>${POS[S.pos].n}${cap?' · Captain':''}</p><div class="sgr"><span><b>${ovr()}</b><small>Overall</small></span><span><b>${esc(S.role||'')}</b><small>Depth chart</small></span><span><b>${Math.round(S.mor)}</b><small>Morale</small></span></div></div></aside>`}
function stadHero(){const h=document.querySelector('#view .hero');if(!h||h.classList.contains('stad'))return;const g=curGame(),t=team(S.team),post=S.sea.post,row=h.querySelector('.row'),extra=[...h.querySelectorAll('.trl')],rvT=(h.querySelector('.riv')||{}).textContent||'';
 let mid='';
 if(S.retired)mid=`<h1 class="sbig">Retired</h1><p class="sedge">Your playing days are done. Your story is on the Story tab.</p>`;
 else if(g){const o=team(g.opp),ra=Math.round(rat(S.team)),rb=Math.round(rat(g.opp)),d=Math.round((ra-rb)*.6+(g.home&&!g.neu?1.5:g.neu?0:-1.5)),where=g.neu?'Neutral site':g.home?'Home':'Away',wx=S.wx||'clear';
  const side=(x,id,r,me)=>`<div class="stm ${me?'me':''}" style="--tp:${x.p}">${helmet(x,104)}<b>${esc(x.name)}</b><small>${esc(x.nick)} · ${recS(id)||'0-0'}</small><em><i>Rated</i>${r}</em></div>`;
  mid=`<div class="schips"><span class="gch">${esc(weekName())}</span><span>${where}</span><span class="wx">${WXI[wx]||''}${wx==='clear'?'Clear skies':wx==='rain'?'Rain expected':'Snow expected'}</span>${rvT&&isRiv(S.team,g.opp)?`<span class="rvc">${esc(rvT)}</span>`:''}</div>
  <div class="svs">${side(t,S.team,ra,1)}<div class="svx"><b>VS</b></div>${side(o,g.opp,rb,0)}</div>
  <p class="sedge">${d===0?'Dead even. Somebody has to make a play.':d>0?`You’re favored by about ${d}. Don’t let them hang around.`:`They’re favored by about ${-d}. Nobody expects you to win this one.`}</p>`}
 else{const bye=post&&!S.sea.over;mid=`<div class="schips"><span class="gch">${bye?'Postseason':'Season '+S.season}</span></div><h1 class="sbig">${bye?'Bye week':'Season over'}</h1><p class="sedge">${bye?'You earned a week off. Rest up and watch who you get next.':'That’s the year. See how it ended and get ready for the offseason.'}</p>`}
 h.className='hero stad';h.style.setProperty('--c1',t.p);if(g)h.style.setProperty('--c2',team(g.opp).p);
 h.innerHTML=STFX+`<div class="sh"><div class="sl">${mid}<div class="sact"></div></div>${stadCard()}</div>`;
 const a=h.querySelector('.sact');if(row)a.appendChild(row);extra.forEach(x=>a.appendChild(x));
 document.body.classList.add('m-stad')}
const LhubS=hub;
hub=function(){LhubS();try{if(S&&S.mode!=='coach'&&tab==='week')stadHero()}catch(e){console.error(e)}};
