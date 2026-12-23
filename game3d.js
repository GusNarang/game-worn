/* Live snaps in 3D: the play is shown inside the home team's real stadium from a TV angle behind the offense,
   with players in their team's uniforms, a blue line of scrimmage and a yellow first-down line.
   play.js still runs the play and draws the controls on top; without WebGL it keeps its flat diagram. */
const GM3=(()=>{let R=null,PP=null,W=null,key='',fail=false,cam=null,figs=[],ball=null,los=null,fdl=null,ring=null,cring=null,last=0;
 const ZS=1.25;
 function renderer(){if(R||fail)return R;try{R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});if(!R.getContext())throw 0;
   VG.mob=matchMedia('(max-width:760px)').matches||(navigator.maxTouchPoints>1&&matchMedia('(pointer:coarse)').matches);VG.aniso=Math.min(8,R.capabilities.getMaxAnisotropy());
   R.setPixelRatio(Math.min(devicePixelRatio||1,VG.mob?1.25:1.5));R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
   try{if(R.capabilities.isWebGL2)PP=vgPost(R)}catch(e){PP=null}
   const c=R.domElement;c.className='film3';c.setAttribute('aria-hidden','true');Object.assign(c.style,{position:'absolute',left:0,top:0,width:'100%',height:'100%',zIndex:0,pointerEvents:'none'});
   cam=new THREE.PerspectiveCamera(48,1,.5,9000)}catch(e){fail=true;R=null}return R}
 /* a football player: legs and arms that swing, pads, a helmet with a facemask */
 function fig(){const T=THREE,g=new T.Group(),jm=new T.MeshStandardMaterial({roughness:.6}),pm=new T.MeshStandardMaterial({roughness:.55}),hm=new T.MeshStandardMaterial({roughness:.22,metalness:.35}),sk=new T.MeshStandardMaterial({color:0x2b2d33,roughness:.5}),gr=new T.MeshStandardMaterial({color:0x9aa0a8,metalness:.6,roughness:.35});
  const bx=(w,h,d,m,x,y,z,p)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=true;(p||g).add(b);return b};
  const legs=[],arms=[];for(const s of[-1,1]){const p=new T.Group();p.position.set(0,.95,s*.13);g.add(p);bx(.2,.5,.19,pm,0,-.25,0,p);bx(.17,.46,.16,sk,0,-.7,0,p);bx(.3,.1,.17,sk,.05,-.93,0,p);legs.push(p)}
  bx(.24,.2,.46,pm,0,.98,0);bx(.36,.56,.5,jm,0,1.28,0);bx(.44,.17,.7,jm,0,1.6,0);
  for(const s of[-1,1]){const p=new T.Group();p.position.set(0,1.56,s*.4);g.add(p);bx(.15,.5,.15,jm,0,-.25,0,p);bx(.13,.14,.13,sk,0,-.55,0,p);arms.push(p)}
  const h=new T.Mesh(new T.SphereGeometry(.19,16,12),hm);h.position.set(0,1.86,0);h.castShadow=true;g.add(h);bx(.06,.14,.26,gr,.17,1.8,0);
  g.userData={jm,pm,hm,legs,arms,ph:Math.random()*6,px:null,pz:null,ry:0};return g}
 function colors(f,t,home){const u=f.userData,T=THREE;u.jm.color.set(home?t.p:'#f2f2ef');u.pm.color.set(home?(lum_(t.s)>.5?'#e9e9e4':t.s):t.p);u.hm.color.set(t.p)}
 const lum_=h=>{const c=parseInt(String(h).slice(1),16);return((c>>16&255)*.3+(c>>8&255)*.59+(c&255)*.11)/255};
 function world(vid,tod){const k=vid+'|'+tod;if(W&&key===k)return W;if(W){try{for(const f of figs)W.scene.remove(f);vgDispose(W.scene);W.scene.environment&&W.scene.environment.dispose()}catch(e){}}
  VG.game=1;try{W=vgWorld(vnOf(vid),tod,R)}finally{VG.game=0}key=k;const T=THREE,S_=W.scene;
  for(const f of figs)S_.add(f);
  ball=new T.Mesh(new T.SphereGeometry(.16,16,10),new T.MeshStandardMaterial({color:0x6b3418,roughness:.55}));ball.scale.set(1.7,1,1);ball.castShadow=true;S_.add(ball);
  const ln=(c)=>{const m=new T.Mesh(new T.PlaneGeometry(.35,53.3),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));m.rotation.x=-Math.PI/2;m.position.y=.12;m.renderOrder=3;S_.add(m);return m};
  los=ln(0x3d7bff);fdl=ln(0xffd21f);
  const rg=(c,a,b)=>{const m=new T.Mesh(new T.RingGeometry(a,b,40),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.13;m.renderOrder=4;S_.add(m);return m};
  ring=rg(0xffffff,.62,.82);cring=rg(0xffffff,.9,1.02);return W}
 let ctx=null;
 return{
  attach(el,o){if(!window.THREE||fail||typeof vgWorld!=='function')return null;if(!renderer())return null;const t=team_(o.home);try{world(o.home,o.tod)}catch(e){console.error(e);fail=true;return null}
   el.prepend(R.domElement);const offT=TEAMS[o.off],defT=TEAMS[o.def];
   ctx={o,losX:50-o.left,offT,defT,col:o.col};ring.material.color.set(o.col||'#fff');los.position.x=ctx.losX;fdl.visible=o.togo<o.left;fdl.position.x=ctx.losX+o.togo;return ctx},
  frame(sim,focus,Wd,Hd,now){if(!ctx||!R)return;const T=THREE,{losX,o}=ctx,dt=Math.min(.05,(now-(last||now))/1000);last=now;
   const s=R.getSize(new T.Vector2());if(Math.abs(s.x-Wd)>1||Math.abs(s.y-Hd)>1){R.setSize(Wd,Hd,false);if(PP)PP.setSize(Wd*R.getPixelRatio(),Hd*R.getPixelRatio());cam.aspect=Wd/Math.max(1,Hd);cam.updateProjectionMatrix()}
   while(figs.length<sim.A.length){const f=fig();figs.push(f);W.scene.add(f)}figs.forEach((f,i)=>f.visible=i<sim.A.length);
   sim.A.forEach((q,i)=>{const f=figs[i],u=f.userData,isO=q.s!=='D',tm=isO?ctx.offT:ctx.defT,home=isO?o.offHome:!o.offHome;if(u.tm!==tm.p+home){colors(f,tm,home);u.tm=tm.p+home}
    const x=losX+q.d,z=q.x*ZS;let vx=0,vz=0;if(u.px!=null&&dt>0){vx=(x-u.px)/dt;vz=(z-u.pz)/dt}u.px=x;u.pz=z;const sp=Math.hypot(vx,vz);
    if(sp>.6){const ry=Math.atan2(-vz,vx);let d=ry-u.ry;d=Math.atan2(Math.sin(d),Math.cos(d));u.ry+=d*Math.min(1,dt*10)}else if(!sim.live)u.ry=isO?0:Math.PI;
    u.ph+=dt*Math.min(14,sp*1.6);const k=Math.min(1,sp/5),sw=Math.sin(u.ph)*.75*k;u.legs[0].rotation.z=sw;u.legs[1].rotation.z=-sw;u.arms[0].rotation.z=-sw*.8;u.arms[1].rotation.z=sw*.8;
    const stance=!sim.live&&(q.role==='OL'||q.role==='DL'),down=q.stun>0;f.position.set(x,down?.18:Math.abs(Math.sin(u.ph))*.06*k,z);f.rotation.set(0,u.ry,0);
    if(down){f.rotation.z=-1.35}else if(stance){f.rotation.z=-.5;f.position.y=-.18}else if(sp>2)f.rotation.z=-.18*k});
   /* the ball: snapped, carried, or in the air */
   const B=sim.ball;if(B){const qq=Math.min(1,B.t/B.T),bx=B.x0+(B.x-B.x0)*qq,bd=B.d0+(B.d-B.d0)*qq,h=Math.sin(qq*Math.PI)*B.L*.16+1.7;ball.position.set(losX+bd,h,bx*ZS);ball.rotation.set(0,Math.atan2(-(B.x-B.x0)*ZS,B.d-B.d0),qq*-.6+.3)}
   else{const c=sim.car||(sim.live?sim.qb:null);if(c){const f=figs[sim.A.indexOf(c)];ball.position.set(losX+c.d+.25,c.stun>0?.3:1.25,c.x*ZS+.25);if(f)ball.rotation.set(0,f.userData.ry,0)}else ball.position.set(losX,.17,0)}
   const me=sim.u;ring.visible=!!me;if(me)ring.position.set(losX+me.d,.13,me.x*ZS);const car=sim.car&&sim.live&&sim.car!==me?sim.car:null;cring.visible=!!car;if(car)cring.position.set(losX+car.d,.13,car.x*ZS);
   /* a broadcast camera behind the offense that follows the ball */
   const port=Hd>Wd*1.05,fx=losX+focus.d,want=(sim.u?focus.x*.35+sim.u.x*.65:focus.x)*ZS*(port?.8:.6);ctx.fz=ctx.fz==null?want:ctx.fz+(want-ctx.fz)*Math.min(1,dt*3);const fz=ctx.fz,back=port?36:19,up=port?24:10.5;cam.fov=port?58:44;cam.updateProjectionMatrix();
   cam.position.set(fx-back,up,fz*.8);cam.lookAt(fx+(port?10:7),0,fz);
   W.tick(now,dt*1000);if(PP)PP.render(W.scene,cam,W.post);else R.render(W.scene,cam)},
  proj(x,d,y){if(!ctx)return[0,0];const v=new THREE.Vector3(ctx.losX+d,y||0,x*ZS).project(cam),s=R.getSize(new THREE.Vector2());return[(v.x+1)/2*s.x,(1-v.y)/2*s.y,v.z<1]},
  /* how tall a player standing at (x, d) looks on screen, for sizing the overlays */
  px(x,d){const a=this.proj(x,d,0),b=this.proj(x,d,2);return Math.abs(a[1]-b[1])}}})();
const team_=id=>TEAMS[id];
/* start loading three.js as soon as a game screen opens, so the first snap is already in 3D */
{const _b=board;board=function(...a){try{vgLoad().catch(()=>{})}catch(e){}return _b.apply(this,a)}}
