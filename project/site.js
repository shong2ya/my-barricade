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
  const tabs=frames.map((panel,i)=>{
    const tab=document.createElement("button"),thumb=document.createElement("img");
    tab.type="button";tab.setAttribute("aria-controls",panel.id);
    thumb.alt="";thumb.loading="lazy";thumb.decoding="async";thumb.src=panel.querySelector("img").getAttribute("src");
    tab.append(thumb);strip.append(tab);
    tab.addEventListener("click",()=>showFrame(i,true));
    return tab;
  });
  function showFrame(i,announce=false){
    selectedFrame=(i+frames.length)%frames.length;
    frames.forEach((frame,k)=>{
      const active=selectedFrame===k;
      frame.hidden=!active;
      tabs[k].setAttribute("aria-pressed",String(active));
      tabs[k].setAttribute("aria-label",(k+1)+" / "+frames.length+"   "+frame.querySelector("h3").textContent);
    });
    if(announce){
      $(".reading-title").textContent=tabs[selectedFrame].getAttribute("aria-label");
      const head=$("header").getBoundingClientRect().bottom;
      if(viewer.getBoundingClientRect().top<head-20)strip.scrollIntoView({block:"start"});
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
  let active;
  let links=all("nav a:not([hidden])");
  const sections=new Map(links.map(a=>[a,$(a.hash)]));
  const head=$("header"),dev=$("#development"),end=$("#credits");
  function nav(){
    const threshold=Math.max(head.offsetHeight+2,Math.min(innerHeight*.25,210));
    let current=links[0];
    for(const a of links)if(sections.get(a).getBoundingClientRect().top<threshold)current=a;
    if(dev.getBoundingClientRect().top<threshold&&end.getBoundingClientRect().top>=threshold)current=null;
    if(scrollY<12)current=links[0];
    if(Math.round(scrollY+innerHeight)>=document.documentElement.scrollHeight-3)current=links.at(-1);
    if(current===active)return;
    active=current;
    for(const a of links)if(a===current)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");
  }
  if(location.hash==="#ending")location.replace("#end");
  nav();
  let tick=0;
  function update(){if(!tick)tick=requestAnimationFrame(()=>{tick=0;nav()})}
  addEventListener("scroll",update,{passive:true});
  addEventListener("foliochange",()=>{links=all("nav a");active=undefined;update()});
  addEventListener("resize",nav);
  addEventListener("pageshow",nav);
  document.fonts.ready.then(nav);
})();
