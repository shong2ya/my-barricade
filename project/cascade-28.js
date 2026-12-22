/* Each entry contains an original photo cutout, its home position and its
   rectangle in the WebP sheet. Retain the intact original between cycles. */
(()=>{
'use strict';
const stage=document.querySelector('.mountain');
if(!stage||!window.IntersectionObserver)return;
const cells=[[1,179,139,152,152,2,2,16828],[2,321,162,156,141,158,2,13159],[3,58,322,139,112,2,158,10573],[4,177,347,146,118,504,2,10755],[5,294,322,114,111,145,158,8981],[6,392,277,110,129,390,2,9725],[7,498,259,68,136,318,2,5996],[8,554,267,110,96,658,158,7335],[9,656,278,110,105,263,158,8298],[10,727,336,145,114,786,2,10510],[11,864,329,109,113,935,2,8813],[12,275,62,74,61,437,452,2113],[13,278,114,46,47,777,519,1389],[14,316,104,84,100,492,158,3390],[15,251,102,39,70,468,371,790],[16,307,157,48,32,585,578,807],[17,87,261,111,103,377,158,2219],[18,178,285,71,95,840,158,3669],[19,234,261,72,89,352,274,4038],[20,290,282,60,63,923,371,2184],[21,345,295,51,47,827,519,1278],[22,410,253,51,49,660,519,1190],[23,441,213,65,73,247,371,2214],[24,459,258,62,54,143,519,1924],[25,495,229,65,43,997,519,1450],[26,557,245,52,37,213,578,824],[27,606,219,70,60,568,452,2862],[28,609,200,44,26,879,578,725],[29,649,159,68,84,428,274,3365],[30,694,150,70,56,812,452,2493],[31,745,165,74,62,77,452,3266],[32,694,198,55,44,882,519,1613],[33,723,220,74,93,2,274,3829],[34,767,222,72,55,956,452,2107],[35,815,255,58,49,715,519,1597],[36,758,273,79,90,269,274,3751],[37,851,293,50,95,915,158,1837],[38,707,363,56,67,787,371,1768],[39,645,363,72,64,847,371,2593],[40,592,344,78,63,987,371,2555],[41,560,357,77,71,387,371,2585],[42,509,377,72,55,2,519,2279],[43,454,364,64,84,500,274,2908],[44,392,383,67,73,316,371,3071],[45,356,416,52,44,941,519,1310],[46,285,421,76,77,2,371,2686],[47,221,448,60,42,2,578,1477],[48,167,445,62,35,376,578,1291],[49,96,424,73,52,472,519,2252],[50,49,376,64,96,772,158,2722],[51,44,450,107,53,361,519,3204],[52,116,471,84,92,181,274,4336],[53,173,468,66,62,155,452,2262],[54,195,484,91,75,152,371,3328],[55,265,457,53,79,813,274,2511],[56,265,493,109,84,568,274,4271],[57,353,483,57,69,604,371,2586],[58,339,439,63,62,225,452,2111],[59,394,451,63,78,959,274,2673],[60,426,435,67,62,292,452,2488],[61,481,432,91,95,969,158,4613],[62,524,442,58,57,682,452,1802],[63,563,447,85,79,870,274,4067],[64,593,404,70,62,363,452,2664],[65,626,443,74,97,580,158,3771],[66,658,413,66,77,82,371,3099],[67,715,410,61,55,78,519,2054],[68,751,461,61,80,748,274,2220],[69,762,432,72,68,711,371,2766],[70,821,421,61,54,209,519,1451],[71,792,434,128,117,654,2,6237],[72,884,429,71,63,2,452,2122],[73,889,428,97,93,80,274,3356],[74,826,290,49,61,515,452,1468],[75,565,354,21,22,1037,578,234],[76,624,266,66,56,886,452,1547],[77,155,423,54,40,66,578,997],[78,255,342,63,84,681,274,1191],[79,667,230,64,57,744,452,2368],[80,386,284,36,58,642,452,707],[81,687,459,83,54,274,519,2368],[82,39,493,89,70,511,371,2134],[83,516,417,85,39,124,578,1942],[84,401,493,107,52,549,519,2274],[85,533,234,42,69,665,371,1233],[86,213,136,32,6,408,624,94],[87,201,144,58,36,269,578,340],[88,188,158,13,11,297,624,28],[89,445,160,24,9,380,624,41],[92,234,180,16,4,481,624,49],[93,427,180,42,31,712,578,89],[98,299,252,36,32,637,578,122],[100,609,305,55,19,154,624,89],[101,490,312,12,12,266,624,24],[103,556,324,8,36,331,578,93],[104,655,324,9,17,253,624,25],[105,938,327,18,33,510,578,102],[108,389,343,11,12,282,624,82],[112,938,360,29,36,343,578,155],[121,942,396,31,32,677,578,89],[128,221,432,47,31,758,578,42],[130,976,462,14,6,444,624,54],[131,977,468,15,5,462,624,51],[133,938,513,36,19,213,624,68],[135,39,516,28,20,122,624,154],[138,876,521,62,10,314,624,56],[140,52,540,15,25,927,578,145],[141,402,540,64,34,442,578,388],[143,67,541,66,29,809,578,106],[145,810,541,42,24,946,578,43],[146,353,543,49,33,532,578,64],[147,471,544,55,21,63,624,113],[149,160,551,41,24,992,578,132],[150,201,551,57,22,2,624,271]],canvas=stage.querySelector('canvas'),img=stage.querySelector('img');
const ctx=canvas.getContext('2d',{alpha:true}),reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(!ctx)return;
const sheet=new Image(),engineURL=new URL('drop-engine.js',document.currentScript.src),folder=new URL('.',engineURL);
const clamp=t=>Math.max(0,Math.min(t,1)),ease=t=>clamp(t)**2*(3-2*clamp(t));
let task,ready=false,visible=false,raf=0,timer=0,ran=false,start=0,last=0,carry=0,items=[],engine,physics;
function preload(){
 if(task||reduce.matches)return;
 sheet.src=new URL('barricade-pieces.webp',folder).href;
 const setup=new Promise((resolve,reject)=>{
  if(window.Matter){resolve();return}
  const el=document.createElement('script');el.src=engineURL.href;el.onload=resolve;el.onerror=reject;document.head.append(el);
 });
 task=Promise.all([sheet.decode(),img.decode(),setup]).then(()=>{
  physics=window.Matter;
  if(physics){ready=true;stage.disabled=reduce.matches;schedule()}
 }).catch(()=>{stage.disabled=true});
}
function finish(){
 clearTimeout(timer);timer=0;cancelAnimationFrame(raf);raf=0;
 stage.dataset.motion='still';stage.removeAttribute('aria-busy');
 if(engine){physics.Composite.clear(engine.world,false);physics.Engine.clear(engine);engine=null}
 items=[];canvas.width=1;canvas.height=1;
}
function schedule(){
 if(ready&&visible&&!reduce.matches&&!ran&&!raf&&!timer&&!document.hidden)timer=setTimeout(()=>{timer=0;play()},1350);
}
function play(){
 if(!ready||!visible||reduce.matches||document.hidden||raf)return;
 clearTimeout(timer);timer=0;ran=true;
 const {Engine,Bodies,Body,Composite}=physics;
 engine=Engine.create({positionIterations:7,velocityIterations:5,enableSleeping:true});
 engine.gravity.y=1.27;
 const wall={isStatic:true,friction:.75,restitution:.1};
 Composite.add(engine.world,[
   Bodies.rectangle(512,611,1120,66,wall),
   Bodies.rectangle(15,290,64,900,wall),Bodies.rectangle(1009,290,64,900,wall)
 ]);
 let rnd=12317;const random=()=>((rnd=(Math.imul(rnd,1664525)+1013904223)>>>0)/4294967296);
 items=cells.map(([id,x,y,w,h,u,v,area])=>{
  const big=id<=11,cx=x+w/2,cy=y+h/2;
  const scale=big?.77:.71+random()*.14,fill=Math.sqrt(area/(w*h));
  const bw=Math.max(9,w*scale*fill*.93),bh=Math.max(9,h*scale*fill*.93);
  const body=Bodies.rectangle(cx,cy,bw,bh,{chamfer:{radius:Math.min(bw,bh)*.25,quality:2},friction:.75,frictionAir:.018,restitution:big?.27:.14,density:big?.00065:.001});
  return {id,x:cx,y:cy,w,h,u,v,body,scale,big,delay:35+random()*260+Math.max(0,500-cy)*.73,
   dx:(random()-.5)*3.1+(cx-512)*.004,dy:-1.6-random()*3.2,spin:(random()-.5)*.123,
   travel:3400+random()*245+(540-cy)*.81,live:false};
 }).sort((a,b)=>b.id-a.id);
 canvas.width=Math.round(Math.min(1440,stage.clientWidth*Math.min(devicePixelRatio||1,2.4)));
 canvas.height=Math.round(canvas.width*620/1024);ctx.setTransform(canvas.width/1024,0,0,canvas.height/620,0,0);
 start=last=performance.now();carry=0;
 ctx.drawImage(img,0,0,1024,620);
 stage.dataset.motion='pour';stage.setAttribute('aria-busy','true');
 raf=requestAnimationFrame(frame);
}
function frame(now){
 const t=now-start;
 if(t>5400||!visible||reduce.matches||document.hidden){finish();return}
 if(t<2840){
  for(const p of items)if(!p.live&&t>=p.delay){
   p.live=true;physics.Body.setVelocity(p.body,{x:p.dx,y:p.dy});physics.Body.setAngularVelocity(p.body,p.spin);physics.Composite.add(engine.world,p.body);
  }
  carry+=Math.min(50,now-last);
  while(carry>=1000/60){physics.Engine.update(engine,1000/60);carry-=1000/60}
 }
 last=now;
 if(t>3130&&stage.dataset.motion!=='gather')stage.dataset.motion='gather';
 ctx.clearRect(0,0,1024,620);
 const mix=ease((t-20)/135)*(1-ease((t-5140)/245));
 if(mix<1){ctx.globalAlpha=1-mix;ctx.drawImage(img,0,0,1024,620);ctx.globalAlpha=mix}
 for(const p of items){
  const pos=p.body.position,f=ease((t-p.travel)/1240),s=1-(1-p.scale)*ease((t-p.delay)/370)*(1-f);
  const arc=Math.sin(f*Math.PI);
  const x=pos.x+(p.x-pos.x)*f,y=pos.y+(p.y-pos.y)*f-(p.big?52:33)*arc;
  const turn=p.body.angle;
  const radius=Math.min(88,Math.hypot(p.w,p.h)*s*.48);
  const slack=ease((t-p.delay)/370)*(1-f);
  const safeX=x+slack*(Math.max(radius+2,Math.min(1022-radius,x))-x);
  const safeY=y+slack*(Math.min(618-radius,y)-y);
  ctx.save();ctx.translate(safeX,safeY);ctx.rotate(turn-Math.atan2(Math.sin(turn),Math.cos(turn))*f);
  ctx.drawImage(sheet,p.u,p.v,p.w,p.h,-p.w*s/2,-p.h*s/2,p.w*s,p.h*s);ctx.restore();
 }
 ctx.globalAlpha=1;
 raf=requestAnimationFrame(frame);
}
new IntersectionObserver(([e])=>{if(e.isIntersecting)preload()},{rootMargin:'740px 0px'}).observe(stage);
new IntersectionObserver(([entry])=>{
 visible=entry.intersectionRatio>=.58;
 if(visible){preload();schedule()}
 else {if(raf||timer)finish();if(!entry.isIntersecting)ran=false}
},{threshold:[0,.58]}).observe(stage);
stage.addEventListener('click',()=>{if(raf)finish();else play()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)finish();else if(visible)schedule()});
reduce.addEventListener('change',()=>{stage.disabled=reduce.matches||!ready;if(reduce.matches)finish();else if(visible){preload();schedule()}});
})();
