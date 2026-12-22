// The same bodies remain on the floor throughout a scroll. No timeline or playback state.
(() => {
  'use strict';
  const base = document.currentScript.src;
  const canvas = document.querySelector('.mountain canvas');
  if (!canvas) return;
  const holder = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const tau = 2 * Math.PI, clamp = (x,l=0,h=1) => Math.max(l,Math.min(x,h));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let seed = 386;
  const rand = () => (seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296;
  const range = (a,b) => a+(b-a)*rand();
  const bodies = [], order = [];
  function body(id,x,y,z,size,roll,turn) {
    const letter = id < 11;
    const r = size*(letter ? (id===6 ? .288 : .316) : .332);
    const p = {
      id, letter, r, size, x, y, z, roll, turn,
      homeX:x, homeY:y, homeZ:z, restRoll:roll, restTurn:turn,
      vx:0,vy:0,vz:0,spin:0,tumble:0,
      lateral: range(.64,1.19), lift: range(.61,1.15), depth: range(-1,1),
      twist:range(.75,1.28)*(rand()<.5?1:-1), bounce: range(.28,.5),
      mass:letter?1:clamp(r*r*4,.035,.43),
      stiffness:range(.81,1.2), sign: Math.sign(x+range(-.9,.9)) || 1
    };
    bodies.push(p);order.push(p);
  }
  // Each anchor is a support in world space. Positive z is towards the viewer.
  const letters = [
    [-2.54,2.58,.23,1.83,-.065],[-1.20,2.46,.25,1.72,.035],
    [-4.02,1.07,.39,1.55,-.115],[-2.91,1.24,.46,1.54,-.055],
    [-1.83,1.36,.43,1.36,-.021],[-.83,1.43,.41,1.35,.04],
    [-.11,1.38,.38,1.25,.076],[.69,1.34,.45,1.26,.33],
    [1.71,1.27,.48,1.35,.07],[2.79,1.15,.54,1.50,-.13],
    [3.93,1.02,.49,1.38,.067]
  ];
  letters.forEach(([x,y,z,size,a],i)=>body(i,x,y,z,size,a,0));
  const sack = () => {
    const t=rand();
    return t<.36?14:t<.63?11:t<.81?13:t<.92?12:15;
  };
  // Two loose crests behind the type, with smaller, lighter pieces along the apron.
  const crest = x => .45+2.62*Math.exp(-(((x+2.03)/1.68)**2))
                       +1.96*Math.exp(-(((x-1.94)/1.83)**2));
  for(let i=0;i<142;i++) {
    const x=range(-4.65,4.65), z=range(-1.48,.06);
    const d=range(.114,.466);
    const y=d*.46+range(.04,.91)*crest(x);
    body(sack(),x,y,z,d*1.29,range(-2.2,2.2),range(-.675,.665));
  }
  for(let j=0;j<68;j++) {
    const x=range(-5.18,5.18),z=range(.08,1.47);
    const d=range(.08,.36)*(1-.34*Math.abs(x)/5);
    const y=d*.46+range(0,.27)*Math.exp(-((x/3.5)**2))*(1.55-z);
    body(sack(),x,y,z,d*1.28,range(-2.2,2.2),range(-.68,.67));
  }
  const shade = document.createElement('canvas');
  shade.width=shade.height=96;
  const brush=shade.getContext('2d'),g=brush.createRadialGradient(48,48,0,48,48,48);
  for(const [t,a] of [[0,1],[.28,.69],[.64,.17],[1,0]])g.addColorStop(t,'rgba(114,52,32,'+a+')');
  brush.fillStyle=g;brush.fillRect(0,0,96,96);
  const shapes = new Image(), rotations = new Image(), ridge = new Image();
  const small=matchMedia('(max-width: 700px)').matches;
  const suffix=small?'-sm.webp':'.webp';
  let w=0,h=0,unit=1,dpr=1,ready=false,spins=false,visible=false;
  let job=0, last=0, stillTime=0, zoom=0,zoomV=0;
  let lastImpact=-1e4, pressure=0, previous=scrollY, previousTime=performance.now();
  let pending=null,turnsReady=false;
  const pullback=()=>clamp(1.34-w/(unit*12.2),.052,.32);
  function resize(){
    w=document.documentElement.clientWidth;
    h=holder.clientHeight;
    if(!w||!h)return;
    dpr=Math.min(devicePixelRatio || 1,2.6,2440/w);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    canvas.style.width=w+'px';
    unit=Math.min(w/10.93, h/5.23, 76);
    if(ready)paint();
  }
  // The atlas stores full Cycles views around a separate tumbling axis for each mesh.
  function tile(p,n){
    const j=(n+8)&63, far=j>=16;
    const k=far?j-16:j, cell=far?(small?60:88):(small?108:160), col=far?8:4;
    const x=(k%col*4+p.id%4)*cell, y=(Math.floor(k/col)*4+(p.id>>2))*cell;
    const dim=p.pixelSize;
    ctx.drawImage(far?rotations:shapes,x+1,y+1,cell-2,cell-2,-dim/2,-dim/2,dim,dim);
  }
  function paint(){
    if(!ready||!w||!h)return;
    ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
    const scale=unit*(1-zoom*pullback());
    const baseLine=h-.695*scale;
    // Orthographic tilt, with slight perspective and an independent floor shadow.
    for(const p of bodies){
      const size=scale*(1+.033*p.z);
      p.screenX=w*.5+p.x*size;
      p.ground=baseLine+p.z*scale*.32;
      p.screenY=p.ground-p.y*size*.947;
      p.pixelSize=p.size*size;
      p.depthKey=p.z*.947+p.y*.32;
    }
    order.sort((a,b)=>a.depthKey-b.depthKey);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    // The foundation stays in the scene even as the loose top layer is airborne.
    const u=unit*(1-zoom*pullback()*.61);
    ctx.globalAlpha=.16;
    ctx.drawImage(shade,w*.5-u*5.25,baseLine-u*.46,u*10.5,u*1.18);
    ctx.globalAlpha=1;
    ctx.drawImage(ridge,w*.5-u*5.4,h-u*5.4,u*10.8,u*5.4);
    for(const p of order){
      const d=p.pixelSize, elevation=Math.max(0,p.y-p.r);
      const rad=d*(.57+elevation*.12), rise=rad*.34;
      ctx.globalAlpha=(p.letter?.22:.18)/(1+elevation*2.9);
      ctx.drawImage(shade,p.screenX-rad+.12*scale*elevation,p.ground-rise,rad*2,rise*2);
    }
    for(const p of order){
      const a=p.roll, co=Math.cos(a)*dpr, si=Math.sin(a)*dpr;
      ctx.setTransform(co,si,-si,co,p.screenX*dpr,p.screenY*dpr);
      // Local occlusion falls on the bodies immediately behind this one.
      const d=p.pixelSize;
      ctx.globalAlpha=(p.letter?.37:.16)/(1+Math.max(0,p.y-p.homeY)*3.1);
      ctx.drawImage(shade,-.54*d,-.36*d,1.18*d,1.08*d);
      ctx.globalAlpha=1;
      const t=spins?p.turn:clamp(p.turn,-.67,.67);
      const phase=t*(64/tau), frame=Math.round(phase), fraction=phase-frame;
      tile(p,frame);
      if(p.letter && Math.abs(fraction)>.014){
        ctx.globalAlpha=Math.abs(fraction);
        tile(p,frame+Math.sign(fraction));
      }
    }
    ctx.resetTransform();ctx.globalAlpha=1;
  }
  // Short-range three-dimensional collisions, with a soft envelope around each bag.
  function collide(){
    for(let i=0;i<bodies.length;i++){
      const a=bodies[i];
      for(let j=i+1;j<bodies.length;j++){
        const b=bodies[j], sum=a.r+b.r, dx=b.x-a.x;
        if(Math.abs(dx)>=sum)continue;
        const dz=b.z-a.z,dy=b.y-a.y, dist2=dx*dx+dy*dy+dz*dz;
        if(dist2>=sum*sum||dist2<.000001)continue;
        const dot=(b.vx-a.vx)*dx+(b.vy-a.vy)*dy+(b.vz-a.vz)*dz;
        if(dot>=0)continue;
        const impulse=-1.24*dot/(dist2*(a.mass+b.mass));
        const first=impulse*b.mass,second=impulse*a.mass;
        a.vx-=first*dx;a.vy-=first*dy;a.vz-=first*dz;
        b.vx+=second*dx;b.vy+=second*dy;b.vz+=second*dz;
      }
    }
  }
  function step(dt){
    zoomV+=(-12*zoom-6.15*zoomV)*dt;zoom=clamp(zoom+zoomV*dt);
    const spread=1-zoom*pullback();
    const edge=w/(2*unit*spread);
    let motion=zoom+Math.abs(zoomV);
    if(zoom>.065)collide();
    for(const p of bodies){
      const dx=p.x-p.homeX,dz=p.z-p.homeZ,k=p.stiffness;
      // The sculpted mound supports each body only near its original footprint.
      const support=Math.max(0,p.homeY-p.r)*Math.exp(-(dx*dx+dz*dz)*1.25);
      const floor=p.r+support;
      const loose=p.y>floor+.025;
      const resistance=loose?2.16:4.20;
      p.vx-=dt*(dx*9.4*k+resistance*p.vx);
      p.vz-=dt*(dz*11.3*k+resistance*p.vz);
      const gravity=p.letter?18.4:21.8;
      p.vy-=dt*(gravity+p.vy*.78);
      // Limit the energy a light sack can take from a heavy letter.
      // Leave space for the seam and the neck of the bag at its apex.
      if(p.vy>0){
        const clearance=(h/(unit*spread)-.74+.32*p.z)/(1+.033*p.z)-p.size*.46;
        const liftRoom=clamp(clearance/.947-p.y,0,1.66);
        p.vy=Math.min(p.vy,Math.sqrt(2*gravity*liftRoom));
      }
      p.x+=dt*p.vx;p.y+=dt*p.vy;p.z+=dt*p.vz;
      if(p.y<=floor){
        p.y=floor;
        if(p.vy<-.95){ p.vy*=-p.bounce; p.tumble+=p.vx*.12; }
        else p.vy=0;
      }
      const side=Math.max(Math.abs(p.homeX),edge/(1+.033*p.z)-p.size*(p.letter?.48:.39)-.025);
      if(Math.abs(p.x)>side){
        const dir=Math.sign(p.x);
        p.x=dir*side;
        if(p.vx*dir>0)p.vx*=-.39;
      }
      if(p.z>1.55){p.z=1.55;p.vz=-Math.abs(p.vz)*.4}
      if(p.z< -3){p.z=-3;p.vz=Math.abs(p.vz)*.5}
      // Angular momentum decays separately from the vertical rebound.
      p.spin-=dt*(11*k*(p.roll-p.restRoll)+3.6*p.spin);
      p.tumble-=dt*(10*k*(p.turn-p.restTurn)+3.14*p.tumble);
      p.roll+=p.spin*dt;p.turn+=p.tumble*dt;
      motion=Math.max(motion,Math.abs(dx),Math.abs(dz),Math.abs(p.y-p.homeY),
        Math.abs(p.turn-p.restTurn),Math.abs(p.roll-p.restRoll),Math.abs(p.vx)*.25,Math.abs(p.vy)*.25);
    }
    return motion;
  }
  function finish(){
    cancelAnimationFrame(job);job=0;last=0;zoom=zoomV=0;
    spins=turnsReady;
    for(const p of bodies){
      p.x=p.homeX;p.y=p.homeY;p.z=p.homeZ;p.turn=p.restTurn;p.roll=p.restRoll;
      p.vx=p.vy=p.vz=p.spin=p.tumble=0;
    }
    holder.dataset.motion='rest';
    if(visible)paint();
  }
  function frame(now){
    const delta=clamp((now-last)/1000,.001,.076);last=now;
    let motion=0;
    const n=Math.ceil(delta*90);
    for(let i=0;i<n;i++)motion=step(delta/n);
    stillTime=motion<.009 ? stillTime+delta : 0;
    if(stillTime>.085){ finish(); return; }
    paint(); job=requestAnimationFrame(frame);
  }
  function rebound(energy,now){
    if(reduced.matches||energy<.006||document.hidden)return;
    if(!ready||!visible){
      pending={energy,now};
      return;
    }
    const kick=clamp(energy);
    zoomV=Math.max(zoomV,0)+kick*(7.95-zoom*6.6);
    zoomV=Math.min(8.15,zoomV);
    const room=clamp(w/unit/11.9,.85,2.7);
    for(const p of bodies){
      const free=p.y<=p.homeY+.04;
      const f=kick*p.lift*(free?1:.48);
      p.vy=clamp(Math.max(0,p.vy)+f*(p.letter?6.24:7.45),0,8.35);
      const outward=clamp(p.homeX/4.16,-1,1);
      const release=p.letter?outward*15.3:(outward*1.04+p.depth*.58)*16.3;
      p.vx=clamp(p.vx+room*f*p.lateral*release,-44,44);
      p.vz+=p.depth*f*(p.letter?4.7:7);
      p.spin+=f*p.twist*(p.letter?3.14:9.55);
      p.tumble+=f*p.twist*(p.letter?8.5:15.8);
    }
    if(!job){last=now;stillTime=0;holder.dataset.motion='moving';job=requestAnimationFrame(frame)}
  }
  // Large scroll jumps can land on the floor before IntersectionObserver runs.
  function flush(){
    if(!pending||!ready||!visible)return;
    const {now,energy}=pending;pending=null;
    const t=performance.now();
    if(t-now<950&&remaining()<=2)rebound(energy,t);
  }
  // Observe the page, never consume scrolling or taps.
  function remaining(){
    return Math.max(0,document.documentElement.scrollHeight-innerHeight-scrollY);
  }
  function scroll(){
    const t=performance.now(),dt=Math.max(9,t-previousTime),dy=scrollY-previous;
    previous=scrollY;previousTime=t;
    if(reduced.matches)return;
    const gap=remaining();
    if(gap>2&&(!visible||!ready))return;
    const near=clamp(1-gap/(h+74));
    const speed=Math.abs(dy)/Math.min(dt,65);
    pressure=Math.max(pressure*Math.exp(-dt/154),clamp(speed/2.5));
    if(gap<=2&&dy>0&&t-lastImpact>225){
      lastImpact=t;rebound(.35+.65*pressure,t);pressure=0;
    }else if(near>0 && t-lastImpact>185){
      rebound(Math.min(.27,Math.abs(dy)/250)*near*(dy>0?.69:.96),t);
    }
  }
  let dragY=null, overshoot=0, inputTime=0;
  function againstFloor(d){
    if(reduced.matches||d<=0||remaining()>2)return;
    const t=performance.now();
    const elapsed=t-inputTime;inputTime=t;
    if(t-lastImpact<255){overshoot=0;return;}
    overshoot=d+overshoot*Math.exp(-elapsed/85);
    if(overshoot>=12){
      const e=clamp(.24+overshoot/129,0,1);
      overshoot=0;lastImpact=t;rebound(e,t);
    }
  }
  const passive={passive:true};
  addEventListener('scroll',scroll,passive);
  addEventListener('wheel',e=>{
    if(!e.ctrlKey)againstFloor(e.deltaY*(e.deltaMode===1?17:e.deltaMode===2?innerHeight:1));
  },passive);
  addEventListener('touchstart',e=>{dragY=e.touches.length===1?e.touches[0].clientY:null},passive);
  addEventListener('touchmove',e=>{
    if(dragY===null||e.touches.length!==1)return;
    const y=e.touches[0].clientY;
    againstFloor(dragY-y);dragY=y;
  },passive);
  addEventListener('touchend',()=>{dragY=null},passive);
  addEventListener('touchcancel',()=>{dragY=null},passive);
  addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()});
  reduced.addEventListener('change',()=>{if(reduced.matches)finish();else loadTurns()});
  function loadTurns(){
    if(!ready||reduced.matches||rotations.src)return;
    rotations.onload=()=>{turnsReady=true;if(!job)spins=true};
    rotations.src=new URL('tide-31-turn'+suffix,base);
  }
  function load(){
    let remaining=2;
    shapes.onload=ridge.onload=()=>{if(--remaining===0){ready=true;resize();loadTurns();flush()}};
    shapes.src=new URL('tide-31-close'+suffix,base);
    ridge.src=new URL('tide-31-ridge.webp',base);
  }
  if('IntersectionObserver' in window){
    const warm=new IntersectionObserver(([e])=>{
      if(e.isIntersecting){warm.disconnect();load()}
    },{rootMargin:'1500px 0px'});
    warm.observe(holder);
    new IntersectionObserver(([e])=>{
      visible=e.isIntersecting;
      if(!visible)finish();
      else if(ready){paint();flush()}
    },{rootMargin:'68px 0px'}).observe(holder);
  }else{ visible=true; load(); }
})();
