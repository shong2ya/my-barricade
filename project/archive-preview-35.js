(()=>{
  'use strict';
  const link=document.querySelector('.paper-link'),photo=link.querySelector('img'),canvas=link.querySelector('canvas');
  let T;
  const screenImage=document.querySelector('.community-screen');
  const smallDevice=matchMedia("(max-width:760px)");
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');

  let visible=false,ready=false,focus=false,clock=0,stamp=0,frameId=0;
  let renderer,scene,camera,print,note,hover=0,height=5.76;
  const pieces=[];
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  function play(){
    if(!ready||!visible||document.hidden||frameId)return;
    stamp=performance.now();
    frameId=requestAnimationFrame(paint);
  }
  function paper(stock,w,seed){
    const map=new T.CanvasTexture(stock);map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    const h=w*stock.height/stock.width;
    const geo=new T.PlaneGeometry(w,h,38,26);
    const mat=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.92,metalness:0});
    const mesh=new T.Mesh(geo,mat);
    mesh.userData={original:geo.attributes.position.array.slice(),w,h,seed,lastFold:-10};
    scene.add(mesh);return mesh;
  }
  function writeText(stock){
    const ctx=stock.getContext('2d');
    const title=link.querySelector('strong').textContent,body=link.querySelector('p').textContent;
    ctx.fillStyle='#fffcf2';ctx.fillRect(0,0,1200,588);
    ctx.fillStyle='#211f20';ctx.textBaseline='top';
    ctx.font='655 83px Inter, sans-serif';
    ctx.fillText(title,85,81);
    ctx.fillStyle='#353232';
    let size=65,lines;
    do{
      lines=[];ctx.font='440 '+size+'px Inter, sans-serif';
      const words=body.split(/\s+/);
      const width=line=>ctx.measureText(line).width;
      const limit=4;
      const fill=1030;
      let line='';
      for(const word of words){
        const next=line?line+' '+word:word;
        if(line&&width(next)>fill){lines.push(line);line=word}else line=next;
      }
      lines.push(line);
      if(lines.length<=limit)break;
      size-=2;
    }while(size>43);
    lines.forEach((s,i)=>ctx.fillText(s,85,202+i*size*1.215));
  }
  function pose(mesh,openness,t){
    const a=1-openness,d=mesh.userData,geo=mesh.geometry,verts=geo.attributes.position;
    const amount=(mesh===note ? .072 : .11)+.71*a;
    if(Math.abs(d.lastFold-amount)<.0003)return;
    window.foldPaper(mesh,amount,t);
    // Keep a few long creases and a lifted corner after opening.
    for(let i=0;i<verts.count;i++){
      const u=2*d.original[i*3]/d.w,v=2*d.original[i*3+1]/d.h;
      const edge=Math.max(Math.abs(u),Math.abs(v))**5;
      const bend=u*.6+v*.88-.18,turn=u*.95-v*.42+.25;
      const crease=.050*Math.exp(-bend*bend/.008)-.041*Math.exp(-turn*turn/.008);
      const corner=Math.max(0,(u+v)*.5)**4-.68*Math.max(0,-(u+v)*.5)**5;
      const wear=edge*(.103*Math.sin(u*6.8+v*3.5)+.058*Math.cos(v*10-u*2))+.29*corner;
      verts.setZ(i,verts.getZ(i)+openness*(wear+crease+.04*Math.sin(u*4+v*2))+.12*a*Math.sin(u*6.6+v*3));
      verts.setX(i,verts.getX(i)+.026*openness*edge*Math.sin(v*11+u*4));
      verts.setY(i,verts.getY(i)+.032*openness*edge*Math.sin(u*8-v*3));
    }
    verts.needsUpdate=true;geo.computeVertexNormals();
  }
  function frame(now){
    frameId=0;
    if(!visible||document.hidden||!ready)return;
    const still=reduce.matches,delta=Math.min(110,now-stamp);
    if(delta<(action?.horizontal?15:31)&&!still){frameId=requestAnimationFrame(paint);return}
    stamp=now;
    if(!still)clock+=delta;
    const sec=still?3:clock*.001,t=sec%8.7;
    hover=still?0:hover+((focus?1:0)-hover)*(1-Math.exp(-delta*.006));
    const wave=still?0:Math.sin(sec*1.1);
    fold=still?goal:fold+(goal-fold)*(1-Math.exp(-delta*.018));
    const opening=at=>{
      if(still)return 1-.3*fold;
      const spread=smooth(at/1.65)*(1-smooth((at-7.4)/1.3));
      return Math.max(.03,(.12+.88*spread+.15*hover*(1-spread))*(1-fold*.96));
    };
    const a=opening(t),b=opening((t+8.22)%8.7);
    pose(print,a,sec);pose(note,b,sec);
    const small=height>6;
    print.rotation.set(.115+.24*(1-a)+.045*wave-.11*depth,-.10-.25*(1-a)+.25*lean,.085+.26*(1-a)+.019*wave-.037*hover);
    note.rotation.set(-.03-.17*(1-b)+.09*depth,.04+.3*(1-b)-.21*lean,-.065-.26*(1-b)-.012*wave+.026*hover);
    print.position.set((small?1.64:1.53)+.13*lean,.186*height+.066*wave+.07*hover,.08);
    note.position.set((small?1.55:1.47)-.1*lean,-.218*height-.046*wave-.04*hover,.97);
    // Objects move through the margins, leaving the middle of the note readable.
    for(const {obj,delay,duration,x,size,tilt,side} of pieces){
      const phase=(sec/duration+delay)%1;
      const k=still?1:smooth(phase/.14)*smooth((1-phase)/.14);
      obj.scale.setScalar(size*k);
      obj.position.set(x+(small&&x<1?.16:0)+side*.096*Math.sin(phase*Math.PI*2)+side*.06*hover+.16*lean,
        (phase-.5)*height*1.08+.17*hover,2.4);
      const shift=phase-.5;
      obj.rotation.set(.16+shift*.69,side*(.18+shift*.77),tilt+side*(shift*1.33+hover*.34),'ZXY');
    }
    renderer.render(scene,camera);
    if(!link.classList.contains("ready"))link.classList.add("ready");
    if(!still)frameId=requestAnimationFrame(paint);
  }
  function size(){
    if(!renderer||!ready)return;
    const r=canvas.getBoundingClientRect();
    if(r.width<1||r.height<1)return;
    height=8*r.height/r.width;
    camera.top=height/2;camera.bottom=-height/2;camera.updateProjectionMatrix();
    const ratio=Math.min(2,Math.max(1,devicePixelRatio||1),Math.sqrt(690000/(r.width*r.height)));
    const w=Math.round(r.width),h=Math.round(r.height);
    if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);
    play();
  }
const group=link.closest('.archive-preview'),phone=group.querySelector('.open-board');
  const more=document.querySelector('#archive .enter');
  let lean=0,depth=0,fold=0,goal=0,action=null,suppress=0;
  let warm=false,starting=false,attempts=0,failed=false,observer;
  const bound=x=>Math.max(-1,Math.min(x,1));
  function point(a,b,up){
    lean=bound(a);depth=bound(b);
    group.style.setProperty('--lean',lean.toFixed(3));
    group.style.setProperty('--depth',depth.toFixed(3));
    group.style.setProperty('--raise',up?'1':'0');
    group.style.setProperty('--bend',goal.toFixed(3));
    focus=up;play();
  }
  function release(){
    group.classList.remove('is-dragging');action=null;goal=0;point(0,0,false);
  }
  group.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    action={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:false,w:group.clientWidth||320};
    suppress=0;
    point(e.target.closest('.phone')?-.46:.36,.6,true);
  });
  group.addEventListener('pointermove',e=>{
    if(action&&action.id===e.pointerId){
      if(e.pointerType==='mouse'&&!e.buttons){release();return}
      const dx=e.clientX-action.x,dy=e.clientY-action.y;
      if(!action.horizontal){
        if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
        if(Math.abs(dx)<Math.abs(dy)*1.3){release();return}
        action.horizontal=true;group.classList.add('is-dragging');
        try{group.setPointerCapture(e.pointerId)}catch{}
      }
      goal=Math.min(1,Math.abs(dx)/(action.w*.38));
      point(dx/(action.w*.26),dy/(action.w*.31),true);
    }else if(!action&&e.pointerType==='mouse'&&!reduce.matches){
      const rect=group.getBoundingClientRect();
      point(2*(e.clientX-rect.left)/rect.width-1,2*(e.clientY-rect.top)/rect.height-1,true);
    }
  },{passive:true});
  function end(e){
    if(!action||action.id!==e.pointerId)return;
    if(action.horizontal)suppress=performance.now()+410;
    release();
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])group.addEventListener(event,end);
  group.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!action?.horizontal)release()});
  group.addEventListener('click',e=>{
    if(e.detail&&performance.now()<suppress){e.preventDefault();suppress=0}
  },true);
  window.addEventListener('blur',release);
  group.addEventListener('dragstart',e=>e.preventDefault());
  for(const a of [link,phone,more]){
    a.addEventListener('focus',()=>{if(!action)point(-.3,.14,true)});
    a.addEventListener('blur',()=>{if(!action)release()});
  }
  more.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')point(-.52,.25,true)});
  more.addEventListener('pointerleave',()=>{if(!action)release()});
  function cancel(){
    if(frameId)cancelAnimationFrame(frameId);
    frameId=0;
  }
  function fallback(){
    cancel();ready=false;
    link.classList.remove('ready');
  }
  function paint(now){
    try{frame(now)}catch{failed=true;fallback()}
  }
  function script(src){
    return new Promise((ok,no)=>{
      const s=document.createElement('script');
      s.src=src;s.async=true;s.onload=ok;s.onerror=no;
      document.head.append(s);
    });
  }
  function imageReady(pic){
    if(pic.complete&&pic.naturalWidth)return Promise.resolve();
    if(pic.complete&&attempts===1)return Promise.reject(new Error('Photo unavailable'));
    return new Promise((ok,no)=>{
      function done(ev){
        pic.removeEventListener('load',done);
        pic.removeEventListener('error',done);
        if(ev.type==='load'&&pic.naturalWidth)ok();else no(new Error('Photo unavailable'));
      }
      pic.addEventListener('load',done);
      pic.addEventListener('error',done);
      if(pic.complete)pic.src=pic.src;
    });
  }
// Fetch the original phone display before 3D assets, even on direct archive links.
  let prepareTimer=0;
  function prewarmPreview(){
    screenImage.loading='eager';
    if(renderer||starting||failed)return;
    if(location.hash==='#archive'){begin();return}
    if(prepareTimer)return;
    // Skip WebGL setup when a quick navigation only passes the preview.
    prepareTimer=setTimeout(()=>{
      prepareTimer=0;
      if(warm||visible)begin();
    },145);
  }

  function enter(next){
    const was=visible;
    visible=next&&!document.hidden;
    group.classList.toggle('away',!visible);
    if(!visible){if(was||action||focus){cancel();release()}return}
    if(!was){clock=0;hover=0;fold=0;stamp=performance.now()}
    if(!renderer&&!starting&&!failed)prewarmPreview();
    play();
  }
  function reconcile(){
    const r=group.getBoundingClientRect();
    enter(r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth);
  }
  function start(){
    // A cached page can restore scroll after the first intersection was recorded.
    // Recheck the live rectangle once after scrolling or restoring the page.
    let checkTimer;
    function checkSoon(){
      clearTimeout(checkTimer);
      checkTimer=setTimeout(reconcile,115);
    }
    if('IntersectionObserver' in window){
      const prepare=new IntersectionObserver(([entry])=>{
        warm=entry.isIntersecting;
        if(warm)prewarmPreview();
      },{rootMargin:'1050px 0px'});
      prepare.observe(group);
      observer=new IntersectionObserver(reconcile);
      observer.observe(group);
      addEventListener('scroll',checkSoon,{passive:true});
    }else{
      addEventListener('scroll',reconcile,{passive:true});
    }
    if('ResizeObserver' in window)new ResizeObserver(()=>{if(ready)size();reconcile()}).observe(canvas);
    else addEventListener('resize',()=>{if(ready)size();reconcile()});
    const resume=()=>{cancel();if(ready)size();reconcile();checkSoon()};
    document.addEventListener('visibilitychange',resume);
    addEventListener('pageshow',resume);
    addEventListener('pagehide',()=>{clearTimeout(checkTimer);enter(false)});
    addEventListener('online',()=>{if(!renderer&&!failed&&(warm||visible)){attempts=0;begin()}});
    if(reduce.addEventListener)reduce.addEventListener('change',resume);
    else if(reduce.addListener)reduce.addListener(resume);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
    canvas.addEventListener('webglcontextrestored',()=>{
       if(!renderer)return;
       try{ready=true;size();reconcile()}catch{fallback()}
    });
    reconcile();checkSoon();
  }

// Shared by the scrolling archive and the project preview.
 window.foldPaper=function(mesh,amount,t,velocity=0){
  const d=mesh.userData,p=mesh.geometry.attributes.position;
  const dynamic=Math.abs(velocity)>.025||d.idleEnvelope>0;
  if(Math.abs(d.lastFold-amount)<.0003&&!dynamic)return;
  d.lastFold=amount;
  const s=d.seed,w=d.w,h=d.h,orig=d.original;
  for(let i=0;i<p.count;i++){
   const x0=orig[i*3],y0=orig[i*3+1],u=x0/w*2,v=y0/h*2;
   const pulse=delay=>{const q=(d.idlePhase||0)-delay;return q>0&&q<2.6?Math.pow(Math.sin(q/2.6*Math.PI),2):0;};
   const cornerA=Math.exp(-((u+.85)**2+(v-.85)**2)*1.5),cornerB=Math.exp(-((u-.8)**2+(v+.65)**2)*1.8);
   const release=(d.idleEnvelope||0)*(.43*cornerA*pulse(0)+.38*cornerB*pulse(.55)+.14*pulse(.3));
   const a=Math.max(.08,amount-release),rot=a*1.25;
   const tri=(v,period)=>Math.abs(((v/period+.5)%2+2)%2-1)-.5;
   const crease1=tri(u*1.3+v*.8+s,.83);
   const crease2=tri(u*.65-v*1.4+s*.62,.72);
   const crease3=tri(u*1.8+v*.27-s*.37,.51);
   const radius=Math.sqrt(u*u+v*v);
   const sx=1-.60*a,sy=1-.54*a;
   const angle=rot*(v*.7+Math.sin(u*3+s)*.3);
   const cx=x0*sx,cy=y0*sy;
   let x=cx*Math.cos(angle)-cy*Math.sin(angle)*.27;
   let y=cy*Math.cos(angle)+cx*Math.sin(angle)*.3;
   let z=a*(crease1*1.6+crease2*1.2+crease3*.5)+a*.55*(u*u-v*v);
   z+=Math.pow(a,1.5)*.35*Math.sin(u*4.4+s)*Math.cos(v*4.1-s);
   z+=(1-a)*.028*(crease1+crease2);
   const edge=Math.pow(Math.max(Math.abs(u),Math.abs(v)),4);
   z+=edge*Math.sin(v*3+u*1.8+t*.8)*velocity*.012*(1-a);
   x+=a*.15*Math.sin(v*8+s)*edge;
   y+=a*.13*Math.cos(u*7+s)*edge;
   p.setXYZ(i,x,y,z);
  }
  p.needsUpdate=true;mesh.geometry.computeVertexNormals();
 };

// Shared decoder for the original textured MR scans. The caller chooses which IDs to instantiate.
(()=>{
'use strict';
const decoded=(str,Type)=>{
  const raw=atob(str),bytes=new Uint8Array(raw.length);
  for(let n=0;n<raw.length;n++) bytes[n]=raw.charCodeAt(n);
  return new Type(bytes.buffer);
};
window.makeScanMesh=function(item,renderer,loader,onReady){
  const T=window.THREE;
  const vertices=decoded(item.p,Int16Array), normals=decoded(item.normal,Int8Array), uv=decoded(item.uv,Uint16Array);
  const position=Float32Array.from(vertices,(x,k)=>x/65534*item.bounds[k%3]);
  const texcoords=Float32Array.from(uv,(x,k)=>item.uvBase[k%2]+x/65535*item.uvRange[k%2]);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(position,3));
  geo.setAttribute('normal',new T.BufferAttribute(normals,3,true));
  geo.setAttribute('uv',new T.BufferAttribute(texcoords,2));
  geo.setIndex(new T.BufferAttribute(decoded(item.i,Uint16Array),1));
  geo.computeBoundingSphere();
  const map=loader.load(item.map,onReady);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const film=[1,2,7,10,12,15,20].includes(item.id);
  const material=new T.MeshStandardMaterial({map,roughness:film?.66:.87,metalness:item.id===16?.33:0,side:T.DoubleSide});
  const obj=new T.Mesh(geo,material);
  obj.name=item.key;
  return obj;
};
})();

  async function addScans(){
    if(!window.MRPreviewScans)await script('small-scans.js');
    const loader=new T.TextureLoader();
    for(const [id,delay,duration,x,size,tilt,side] of [
      [20,.31,9.3,-.89,.94,2.77,-1],[13,.83,9.3,-.86,.80,-.69,-1],[17,.56,10.6,3.61,.78,-.72,1]
    ]){
      const item=window.MRPreviewScans.find(a=>a.id===id);
      if(!item)continue;
      const obj=window.makeScanMesh(item,renderer,loader,()=>{scene.add(obj);play()});
      pieces.push({obj,delay,duration,x,size,tilt,side});
    }
  }
  async function begin(){
    if(renderer||starting||failed||attempts>=3||document.hidden)return;
    starting=true;attempts++;
    try{
      const pic=photo;pic.loading="eager";
// Keep the CSS version on devices without GPU rendering. No library download or retry loop.
      const options={alpha:true,antialias:true,powerPreference:'low-power',stencil:true};
      const context=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options);
      if(!context){failed=true;fallback();return}

      await Promise.all([imageReady(pic),window.THREE?Promise.resolve():script("three.min.js")]);
      T=window.THREE;
      if(!T)throw new Error("3D unavailable");
      const stock=document.createElement('canvas'),ctx=stock.getContext('2d');
      const scale=smallDevice.matches ? .6 : .88;
      stock.width=Math.round(1280*scale);stock.height=Math.round(842*scale);ctx.scale(scale,scale);
      ctx.fillStyle='#fffcf5';ctx.fillRect(0,0,1280,842);
      ctx.drawImage(pic,0,13*pic.naturalWidth/1600,pic.naturalWidth,1036*pic.naturalWidth/1600,20,20,1240,802);
      const text=document.createElement('canvas');text.width=Math.round(1200*scale);text.height=Math.round(588*scale);text.getContext("2d").scale(scale,scale);
      writeText(text);
      renderer=new T.WebGLRenderer({canvas,context,...options});
      renderer.outputColorSpace=T.SRGBColorSpace;
      scene=new T.Scene();
      camera=new T.OrthographicCamera(-4,4,2.88,-2.88,.1,30);
      camera.position.z=8;
      const key=new T.DirectionalLight(0xfffaf4,1.99);key.position.set(-3.2,5.1,4.7);
      const fill=new T.DirectionalLight(0xdce9ff,.51);fill.position.set(3,-2,2);
      scene.add(key,fill,new T.AmbientLight(0xfffcfa,1.18));
      print=paper(stock,4.44,3.13);note=paper(text,4.09,1.08);

      ready=true;size();reconcile();
      addScans().catch(()=>{});
    }catch{
      fallback();
      if(!renderer&&attempts<3)setTimeout(()=>{if(!document.hidden&&(warm||visible))begin()},attempts*1600);
    }finally{starting=false}
  }
  start();
})();