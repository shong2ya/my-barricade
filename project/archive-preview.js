(()=>{
  'use strict';
  const link=document.querySelector('.paper-link'),photo=link.querySelector('img'),canvas=link.querySelector('canvas');
  let T;
  const smallDevice=matchMedia("(max-width:760px)");
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let scrolling=false,settle=0;
  let started=false,visible=false,ready=false,focus=false,clock=0,stamp=0,frameId=0;
  let renderer,scene,camera,print,note,hover=0,height=5.76;
  const pieces=[];
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  function play(){
    if(!ready||!visible||scrolling||document.hidden||frameId)return;
    stamp=performance.now();
    frameId=requestAnimationFrame(frame);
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
    if(!visible||scrolling||document.hidden||!ready)return;
    const still=reduce.matches,delta=Math.min(110,now-stamp);
    if(delta<(smallDevice.matches?39:31)&&!still){frameId=requestAnimationFrame(frame);return}
    stamp=now;
    if(!still)clock+=delta;
    const sec=still?3:clock*.001+2.9,t=sec%12;
    hover=still?0:hover+((focus?1:0)-hover)*(1-Math.exp(-delta*.006));
    const wave=still?0:Math.sin(sec*1.1);
    const opening=at=>still?1:1-(1-smooth(at/1.94)*(1-smooth((at-10.52)/1.48)))*(1-hover);
    const a=opening(t),b=opening((t+11.19)%12);
    pose(print,a,sec);pose(note,b,sec);
    const small=height>6;
    print.rotation.set(.115+.24*(1-a)+.024*wave,-.10-.25*(1-a),.085+.26*(1-a)+.019*wave-.037*hover);
    note.rotation.set(-.03-.17*(1-b),.04+.3*(1-b),-.065-.26*(1-b)-.012*wave+.026*hover);
    print.position.set(small?1.64:1.53,.186*height+.036*wave+.07*hover,.08);
    note.position.set(small?1.55:1.47,-.218*height-.026*wave-.04*hover,.97);
    // Objects move through the margins, leaving the middle of the note readable.
    for(const {obj,delay,duration,x,size,tilt,side} of pieces){
      const phase=(sec/duration+delay)%1;
      const k=still?1:smooth(phase/.14)*smooth((1-phase)/.14);
      obj.scale.setScalar(size*k);
      obj.position.set(x+(small&&x<1?.16:0)+side*.096*Math.sin(phase*Math.PI*2)+side*.06*hover,
        (phase-.5)*height*1.08+.17*hover,2.4);
      const shift=phase-.5;
      obj.rotation.set(.16+shift*.69,side*(.18+shift*.77),tilt+side*(shift*1.33+hover*.34),'ZXY');
    }
    renderer.render(scene,camera);
    link.classList.add('ready');
    if(!still)frameId=requestAnimationFrame(frame);
  }
  function size(){
    if(!renderer)return;
    const r=canvas.getBoundingClientRect();
    if(r.width<1||r.height<1)return;
    height=8*r.height/r.width;
    camera.top=height/2;camera.bottom=-height/2;camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(2,Math.max(1,devicePixelRatio||1),Math.sqrt(720000/(r.width*r.height))));
    renderer.setSize(Math.round(r.width),Math.round(r.height),false);play();
  }
  function script(src){
    return new Promise((ok,no)=>{
      const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;
      document.head.append(s);
    });
  }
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
    started=true;
    try{
      if(location.protocol==="file:")return;
      const pic=photo;pic.loading="eager";
      await Promise.all([pic.decode(),document.fonts.ready,script("three.min.js"),script("paper-fold.js"),script("scan-mesh.js")]);
      T=window.THREE;
      while(scrolling)await new Promise(ok=>setTimeout(ok,125));
      const stock=document.createElement('canvas'),ctx=stock.getContext('2d');
      const scale=smallDevice.matches?.5:.8;
      stock.width=Math.round(1280*scale);stock.height=Math.round(842*scale);ctx.scale(scale,scale);
      ctx.fillStyle='#fffcf5';ctx.fillRect(0,0,1280,842);
      ctx.drawImage(pic,0,13*pic.naturalWidth/1600,pic.naturalWidth,1036*pic.naturalWidth/1600,20,20,1240,802);
      const text=document.createElement('canvas');text.width=Math.round(1200*scale);text.height=Math.round(588*scale);text.getContext("2d").scale(scale,scale);
      writeText(text);
      renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
      renderer.outputColorSpace=T.SRGBColorSpace;
      scene=new T.Scene();
      camera=new T.OrthographicCamera(-4,4,2.88,-2.88,.1,30);
      camera.position.z=8;
      const key=new T.DirectionalLight(0xfffaf4,1.99);key.position.set(-3.2,5.1,4.7);
      const fill=new T.DirectionalLight(0xdce9ff,.51);fill.position.set(3,-2,2);
      scene.add(key,fill,new T.AmbientLight(0xfffcfa,1.18));
      print=paper(stock,4.44,3.13);note=paper(text,4.09,1.08);

      canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();ready=false;link.classList.remove('ready')});
      canvas.addEventListener('webglcontextrestored',()=>{ready=true;size()});
      ready=true;size();play();
      addScans().catch(()=>{}); // The paper links work independently of the optional scans.
    }catch{link.classList.remove('ready')}
  }
  // Keep the poster and phone in their own layers while the browser pans.
  let nearby=false;
  addEventListener('scroll',()=>{
    if(!nearby&&!visible&&!scrolling)return;
    scrolling=true;clearTimeout(settle);
    settle=setTimeout(()=>{scrolling=false;play()},110);
  },{passive:true});
  new ResizeObserver(size).observe(canvas);
  const prepare=new IntersectionObserver(([entry])=>{nearby=entry.isIntersecting;if(nearby&&!started)begin()},{rootMargin:"1050px 0px"});prepare.observe(link);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(!visible){if(frameId)cancelAnimationFrame(frameId);frameId=0;return;}
    if(!started)begin();else play();
  },{threshold:0}).observe(link);
  document.addEventListener('visibilitychange',play);
  reduce.addEventListener('change',play);
  for(const trigger of [link,document.querySelector('.enter'),document.querySelector('.open-board')]){
    for(const name of ['pointerenter','focus'])trigger.addEventListener(name,()=>{focus=true;play()});
    for(const name of ['pointerleave','blur'])trigger.addEventListener(name,()=>{focus=false});
  }
})();
