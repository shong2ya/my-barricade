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
  let job=0,last=0,zoom=0,seconds=0,force=0,pending=null;
  let previous=scrollY,lastScroll=performance.now(),impactTime=-1e4;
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

  const glide=t=>(t=clamp(t),t*t*t*(10+t*(6*t-15)));
  const gap=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight-scrollY);
  function frame(now){
    seconds+=clamp((now-last)/1000,.001,.056);
    last=now;
    zoom=glide(seconds/1.53)*(1-glide((seconds-2.14)/1.98));
    const maxX=w/(unit*(1-zoom*pullback()))*.5;
    for(const p of bodies){
      const f=clamp((seconds-.08*p.lateral)/(1.02+.32*p.lift));
      const rise=glide((seconds-2.07-.14*p.lateral)/1.55);
      const air=glide(f)*(1-rise);
      const lift=4*air*(1-air);
      const travel=glide((seconds-.08*p.lateral)/(1.27+.32*p.lift))*(1-rise);
      const span=maxX*.83-p.size*.42;
      const dest=p.sign*span*clamp(Math.abs(p.homeX)/4.3*p.lateral+.13*p.depth,.075,1);
      p.x=p.homeX+(dest-p.homeX)*travel;
      p.z=p.homeZ+(p.depth*1.35-p.homeZ)*air;
      p.y=p.homeY+(.33*p.size-p.homeY)*air+lift*(.41+.48*force)*p.lift;
      p.roll=p.restRoll+air*p.twist*.97;
      p.turn=p.restTurn+(p.letter?.52*p.depth-p.restTurn:0)*air;
    }
    if(seconds>4.12){finish();return}
    paint();job=requestAnimationFrame(frame);
  }
  function finish(){
    cancelAnimationFrame(job);job=last=seconds=zoom=0;
    for(const p of bodies){
      p.x=p.homeX;p.y=p.homeY;p.z=p.homeZ;p.turn=p.restTurn;p.roll=p.restRoll;
    }
    holder.dataset.motion='rest';if(visible)paint();
  }
  function arrive(value,t){
    if(reduced.matches||document.hidden||job)return;
    impactTime=t;
    if(!ready||!visible){pending=value;return}
    force=value;last=t;seconds=0;
    holder.dataset.motion='moving';job=requestAnimationFrame(frame);
  }
  function flush(){
    if(!pending||!ready||!visible)return;
    const value=pending;pending=null;
    if(gap()<=3&&performance.now()-impactTime<1400)arrive(value,performance.now());
  }
  function pressed(d){
    if(d>10&&gap()<=2&&!job)arrive(clamp(.41+d/150),performance.now());
  }
  const options={passive:true};
  addEventListener('scroll',()=>{
    const dy=scrollY-previous,t=performance.now();
    if(dy>0&&gap()<=2&&!job)arrive(clamp(.47+dy/Math.max(15,t-lastScroll)),t);
    previous=scrollY;lastScroll=t;
  },options);
  addEventListener('wheel',e=>{if(!e.ctrlKey)pressed(e.deltaY*(e.deltaMode===1?17:e.deltaMode===2?innerHeight:1))},options);
  let y=null;
  addEventListener('touchstart',e=>{y=e.touches.length===1?e.touches[0].clientY:null},options);
  addEventListener('touchmove',e=>{if(y!==null&&e.touches.length===1)pressed(y-e.touches[0].clientY)},options);
  addEventListener('resize',resize,options);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()});
  reduced.addEventListener('change',finish);
  function load(){
    let remaining=2;
    shapes.onload=ridge.onload=()=>{if(--remaining===0){ready=true;resize();flush()}};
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
