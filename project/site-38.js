(()=>{
  "use strict";
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const video=$("#play"), vid=new URL(video.href).searchParams.get("v");
  $("#direct").href=video.href;
  function play(event){
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||location.protocol==="file:")return;
    event.preventDefault();
    const frame=document.createElement("iframe");
    frame.title="My Barricade · Trailer";
    frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.allowFullscreen=true;
    frame.referrerPolicy="strict-origin-when-cross-origin";
    frame.src="https://www.youtube-nocookie.com/embed/"+vid+"?autoplay=1&playsinline=1&rel=0&hl=en";
    $("#player").replaceChildren(frame);
    $("#play").hidden=true;
    $("#player").hidden=$("#stop").hidden=$("#trailer .below").hidden=false;
    frame.focus({preventScroll:true});
  }
  $("#play").addEventListener("click",play);
  $("#stop").addEventListener("click",()=>{
    $("#player").replaceChildren(); $("#trailer .below").hidden=$("#stop").hidden=$("#player").hidden=true; $("#play").hidden=false;$("#play").focus({preventScroll:true});
  });
  const frames=all(".scene-viewer article");
  let selectedFrame=0, touchOrigin;
  const strip=$(".still-strip"), viewer=$(".scene-viewer");
  strip.style.setProperty("--scene-count",frames.length);
  const tabs=frames.map((panel,i)=>{
    const tab=document.createElement("button"),thumb=document.createElement("img");
    tab.type="button";tab.setAttribute("aria-controls",panel.id);
    const still=panel.querySelector(".frame");
    thumb.alt="";thumb.loading="lazy";thumb.decoding="async";
    thumb.width=288;thumb.height=162;
    thumb.src=still.dataset.thumb||still.getAttribute("src");
    tab.append(thumb);strip.append(tab);
    tab.addEventListener("click",()=>showFrame(i,true));
    return tab;
  });
  // Thumbnails never require the full still. Prepare neighbours only near the viewer.
  let nearViewer=false;
  function primeNeighbours(){
    if(!nearViewer||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||""))return;
    for(const offset of [1,-1]){
      const picture=frames[(selectedFrame+offset+frames.length)%frames.length].querySelector(".frame");
      if(!picture.complete && picture.loading==="lazy"){
        picture.fetchPriority="low";
        picture.loading="eager";
      }
    }
  }
  if("IntersectionObserver" in window){
    const proximity=new IntersectionObserver(([entry])=>{
      nearViewer=entry.isIntersecting;
      if(nearViewer)primeNeighbours();
    },{rootMargin:"160px 0px"});
    proximity.observe(viewer);
  }
  function showFrame(i,announce=false){
    selectedFrame=(i+frames.length)%frames.length;
    frames.forEach((frame,k)=>{
      const active=selectedFrame===k;
      frame.hidden=!active;
      if(active && announce){
        const image=frame.querySelector(".frame");
        image.fetchPriority="high";
        image.loading="eager";
      }
      tabs[k].setAttribute("aria-pressed",String(active));
      tabs[k].setAttribute("aria-label",(k+1)+" / "+frames.length+"   "+frame.querySelector("h3").textContent);
    });
    if(announce){
      primeNeighbours();
      $(".reading-title").textContent=tabs[selectedFrame].getAttribute("aria-label");
      const head=$("header").getBoundingClientRect().bottom;
      if(viewer.getBoundingClientRect().top<head-20)strip.scrollIntoView({block:"start",behavior:"instant"});
    }
  }
  $(".back-frame").addEventListener("click",()=>showFrame(selectedFrame-1,true));
  $(".next-frame").addEventListener("click",()=>showFrame(selectedFrame+1,true));
  $(".scene-book").addEventListener("keydown",ev=>{
    if(ev.altKey||ev.metaKey||ev.ctrlKey)return;
    const k=ev.key;
    if(!["ArrowRight","ArrowLeft","Home","End"].includes(k))return;
    ev.preventDefault();
    showFrame(k==="Home"?0:k==="End"?frames.length-1:selectedFrame+(k==="ArrowRight"?1:-1),true);
    if(strip.contains(ev.target))tabs[selectedFrame].focus({preventScroll:true});
  });
  viewer.addEventListener("touchstart",ev=>{
    touchOrigin=ev.touches.length===1&&ev.target.closest(".frame")?ev.touches[0]:null;
  },{passive:true});
  viewer.addEventListener("touchend",ev=>{
    if(!touchOrigin||ev.touches.length){touchOrigin=null;return}
    const x=ev.changedTouches[0].clientX-touchOrigin.clientX,y=ev.changedTouches[0].clientY-touchOrigin.clientY;
    touchOrigin=null;
    if(Math.abs(x)>38&&Math.abs(x)>Math.abs(y)*1.6)showFrame(selectedFrame+(x<0?1:-1),true);
  },{passive:true});
  viewer.addEventListener("touchcancel",()=>{touchOrigin=null},{passive:true});
  $(".frame-arrows").hidden=false;
  showFrame(0);
// Cache section positions between layout changes. The scroll path only compares numbers.
  const head=$("header"),dev=$("#development");
  const links=all("nav a:not([hidden])"),sections=links.map(a=>$(a.hash));
  let active,tick=0,dirty=true,tops,devTop,threshold,bottom;
  const canObserve="ResizeObserver" in window;
  function nav(){
    tick=0;
    const y=scrollY;
    if(dirty||!canObserve){
      const top=el=>el.getBoundingClientRect().top+y;
      tops=sections.map(top);
      devTop=top(dev);
      threshold=Math.max(head.offsetHeight+2,Math.min(innerHeight*.25,210));
      bottom=document.documentElement.scrollHeight-innerHeight-3;
      dirty=false;
    }
    const line=y+threshold;
    let current=0;
    for(let i=1;i<tops.length;i++)if(tops[i]<line)current=i;
    if(devTop<line&&tops[tops.length-1]>=line)current=-1;
    if(y<12)current=0;
    if(Math.round(y)>=bottom)current=links.length-1;
    if(current===active)return;
    active=current;
    links.forEach((a,i)=>{
      if(i===current)a.setAttribute("aria-current","location");
      else a.removeAttribute("aria-current");
    });
  }
  function update(){if(!tick)tick=requestAnimationFrame(nav)}
  function reflow(){dirty=true;update()}
  if(location.hash==="#ending")location.replace("#end");
  nav();
  if(canObserve){
    const changes=new ResizeObserver(reflow);
    for(const element of [head,$("main"),$(".intro"),...sections,dev])changes.observe(element);
  }
  addEventListener("scroll",update,{passive:true});
  for(const name of ["resize","pageshow","foliochange"])addEventListener(name,reflow);
  document.fonts.ready.then(reflow);
})();
