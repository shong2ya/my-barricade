
(async function(){
 'use strict';
 const phonePreview=window.mbPhonePreview;
 const root=document.getElementById('barricade-split-draft');
 const narrow=matchMedia('(max-width: 960px)');
 let pendingRecord=null;
 if(!root)return;
 const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s));
 function reveal(){document.documentElement.classList.add("site-ready")}

 let outlineLength=1,outlineOffset=0,outlineLast=performance.now(),barrierSlots=[];
 const outlineReduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function outlineResize(){
  const shell=$('#b-outline-frame'),w=shell.clientWidth,h=w<650?28:36;
  if(!w||!h)return;
  $('#b-outline-svg').setAttribute('viewBox',`0 0 ${w} ${h}`);
  $('#b-outline-path').setAttribute('d',`M ${-w} ${h/2} H ${2*w}`);
  outlineLength=$('#b-outline-path').getTotalLength();
  const slots=Math.max(8,Math.round(outlineLength/(w<650?180:220)/2)*2),segment=outlineLength/slots;
  $('#b-orange-dashes').setAttribute('stroke-dasharray',`${segment} ${segment}`);
  const marks=$('#b-barrier-marks');marks.replaceChildren();barrierSlots=[];
  const logoH=h*(26/36),logoScale=logoH/120,logoW=160*logoScale,visibleW=159*logoScale,gap=(segment-3*visibleW)/4,spacing=visibleW+gap;
  for(let i=0;i<slots;i++){
   const g=document.createElementNS('http://www.w3.org/2000/svg','g');
   for(const offset of [-spacing,0,spacing]){
    const mark=document.createElementNS('http://www.w3.org/2000/svg','image');mark.setAttribute('href',$('.b-logo').src);mark.setAttribute('x',String(offset-79.5*logoScale));mark.setAttribute('y',String(-60*logoScale));mark.setAttribute('width',String(logoW));mark.setAttribute('height',String(logoH));if(i%2)mark.setAttribute('filter','url(#b-logo-orange)');g.append(mark);
   }
   const divider=document.createElementNS('http://www.w3.org/2000/svg','line');divider.setAttribute('x1',String(-segment/2));divider.setAttribute('x2',String(-segment/2));divider.setAttribute('y1',String(-h/2));divider.setAttribute('y2',String(h/2));divider.setAttribute('stroke','#171714');divider.setAttribute('stroke-width','0.8');g.append(divider);
divider.setAttribute('x1',String(-segment/2));divider.setAttribute('x2',String(-segment/2));
marks.append(g);barrierSlots.push({g,d:(i+.5)*segment});
  }
  for(const item of barrierSlots)item.g.setAttribute('transform','translate('+(item.d-w)+' '+h/2+')');
  outlineLength=segment*2;outlineOffset%=outlineLength;outlineDraw();
 }
 const stripes=$('#b-orange-dashes'),labels=$('#b-barrier-marks');
 function outlineDraw(){stripes.setAttribute('stroke-dashoffset',-outlineOffset);labels.setAttribute('transform','translate('+outlineOffset+' 0)')}
 new ResizeObserver(outlineResize).observe($('#b-outline-frame'));outlineResize();
 function outlineFrame(now){
  if(now-outlineLast>=32&&!document.hidden){
   outlineOffset=(outlineOffset+Math.min(.08,(now-outlineLast)/1000)*11)%outlineLength;outlineLast=now;outlineDraw();
  }
  requestAnimationFrame(outlineFrame);
 }
 if(!outlineReduced)requestAnimationFrame(outlineFrame);

 let filter='all',sort='latest',detail=null,likes=new Set(),seen=new Set(),mobile='community',savedScroll=0;
 let active=0,progress=0,opened=false,atEnd=false,rendererReady=false;
 const feed=$('#b-feed'),scroll=$('#b-right-scroll'),stage=$('#b-stage');
 scroll.style.overflowAnchor='none';
 scroll.style.scrollbarGutter='stable';
 scroll.style.overscrollBehaviorY='none';
 // Keep the text edges aligned with the two headers, including on systems with non-overlay scrollbars.
 const gutterObserver=new ResizeObserver(entries=>{
   for(const {target} of entries){
     const width=target.offsetWidth-target.clientWidth;
     target.style.setProperty('--scroll-width',Math.max(0,width)+'px');
   }
 });
 gutterObserver.observe(feed);gutterObserver.observe(scroll);
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {members,posts}=JSON.parse($('#b-community').textContent);
 const readingList=p=>!p.refs?.length?'':'<div class="mb-ref-list">'+p.refs.filter(r=>/^https:\/\//.test(r[2])).map(([from,what,url],i)=>'<a rel="noopener noreferrer" target="_blank" href="'+esc(url)+'"><em>'+String(i+1).padStart(2,"0")+'</em><small>'+esc(from)+'</small><span>'+esc(what)+'</span>↗</a>').join('')+'</div>';
 const youtube=p=>p.media?.some(f=>f.video==='YIKOpep3xXQ')?links():'';
 const handle=a=>'@'+members[a].name;
 const pad=x=>(''+x).padStart(2,'0');
 const items=[], backNotes={},own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const who=(a,label='')=>`<button class="mb-who" data-profile="${esc(a)}">${avatar(a)}<b>${esc(handle(a))}</b>${a==='me'?'<small>you</small>':''}${label}</button>`;
 function avatar(a){return members[a].avatar?`<img class="mb-face" alt="" src="${esc(members[a].avatar)}">`:'<span class="mb-face mb-blank" aria-hidden="true"></span>'}
 const board=p=>p.board==='rooms'?'Room notes':'Everyday';
 function wrap(ctx,txt,width,lines) {
   let out=[],row='';
   for (let word of txt.trim().split(/\s+/)){
     const test=row?row+' '+word:word;
     if(row&&ctx.measureText(test).width>width){out.push(row);row=word}
     else row=test;
   }
   if(row)out.push(row);
   if(out.length>lines){out.length=lines;out[lines-1]=out[lines-1].replace(/[,.…]+$/,'')+'…'}
   return out;
 }
 const cachedNotes=new WeakMap();
 function paper(p,a){
   const cached=cachedNotes.get(a);
   if(cached)return cached;
   const c=document.createElement('canvas');c.width=1024;c.height=576;
   const x=c.getContext('2d');x.fillStyle='#fffbec';x.fillRect(0,0,c.width,c.height);
   x.font='27px monospace';x.fillStyle='#993b1c';x.fillText(handle(a.author),60,68,580);
   x.fillStyle='#535149';x.textAlign='right';x.fillText(board(p).toUpperCase(),960,68);x.textAlign='left';
   x.fillRect(60,94,900,2);x.fillStyle='#22211e';
   let sz=55,content=a.body||p.title,rows;
   do{x.font=sz+'px Georgia, serif';rows=wrap(x,content,890,30);if(rows.length*sz*1.17<395||sz<=32)break;sz-=2}while(sz);
   const max=Math.floor(405/(1.17*sz));
   rows=wrap(x,content,890,max);
   rows.forEach((s,j)=>x.fillText(s,60,313+(j-(rows.length-1)/2)*sz*1.18+sz*.46,901));
   const image=c.toDataURL('image/jpeg',.91);cachedNotes.set(a,image);return image;
 }
 function recordFor(p,a,i,j=-1){
   a.start=items.length;
   const files=a.media?.length?a.media:[{type:'note',alt:a.body||p.title}];
   files.forEach((f,num)=>{
     const index=items.length;
     const r={...f,id:pad(index+1),type:f.video?'channel':f.type||'photo',post:i,reply:j,author:a.author,num};
     if(r.type==='note'){let note;Object.defineProperty(r,'image',{get:()=>note||(note=paper(p,a))})}
     items.push(r);
     r.backIsReply=j<0&&(r.type==='note'||(r.type==='channel'&&!a.body));
     const textSource=r.backIsReply?p.replies[0]:a;
     const turn=textSource?.body;
     if(turn&&num===0&&turn.length<185){

       backNotes[index]=[turn];
     }
   });
 }
 posts.forEach((p,i)=>{
    if(phonePreview&&!['bear','socks'].includes(p.id))return;
    recordFor(p,p,i);
    p.replies.forEach((a,j)=>{if(a.media?.length)recordFor(p,a,i,j)});
 });
 const records=items,N=records.length;
 records.forEach(r=>{
    r.aspect=r.w&&r.h?r.w/r.h:16/9;

    r.shape=r.aspect<1?'portrait':r.aspect>1?'landscape':'square';
 });
 const sheetSize=(r,longEdge)=>[longEdge*Math.min(1,r.aspect),longEdge/Math.max(1,r.aspect)];
 function sizeFace(canvas,r,longEdge){
    const [w,h]=sheetSize(r,longEdge);
    canvas.width=Math.max(1,Math.round(w));canvas.height=Math.max(1,Math.round(h));
 }
 const kind=r=>({note:'Note',photo:'Photo',channel:'YouTube'})[r.type];
 const bookmark='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 3h14v18l-7-5-7 5Z"/></svg>';
 const speech='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M21 11c0 5-4 9-9 9-1 0-3-.2-4-.7L3 21l1.5-5A9 9 0 1 1 21 11Z"/></svg>';
 const links=()=>`<div class="mb-links"><a href="https://www.youtube.com/@komori_diary" target="_blank" rel="noopener noreferrer">@komori_diary ↗</a><a href="https://www.youtube.com/watch?v=YIKOpep3xXQ" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></div>`;
 const countReplies=p=>p.replies.length+' '+(p.replies.length===1?'comment':'comments');
 const act=(p,i)=>`<div class="mb-actions"><button data-replies="${i}">${speech}${countReplies(p)}</button><button data-like="${i}" aria-pressed="${likes.has(i)}">${bookmark}<span>${likes.has(i)?'Saved':'Save'}</span></button></div>`;

 function attach(a,small=false){
   if(!a.media?.length)return '';
   const pictures=a.media.map((f,n)=>{
     const i=a.start+n, r=records[i], channel=r.type==='channel'&&small;
     const action=channel?'Open video post':'Enlarge photo';
     const label=channel?'<span>YouTube</span>':'';
     return '<button type="button" class="mb-pic'+(f.video?' channel':'')+'" data-shape="'+r.shape+'" data-preview="'+i+'" data-track="'+i+'" '+(channel?'':'aria-haspopup="dialog" ')+'aria-label="'+action+' · '+esc(f.alt||'')+'"><img alt="'+esc(f.alt||'')+'" loading="lazy" decoding="async" '+(f.w&&f.h?'width="'+f.w+'" height="'+f.h+'" ':'')+'src="'+esc(f.thumb||f.image)+'">'+label+'</button>';
   });
   return '<div class="mb-pics'+(small?' compact':'')+'">'+pictures.join('')+'</div>';
 }
 const listLabel=$('#b-list-label');
 function reply(p,q,j,brief=false) {

   return `<div class="mb-reply${q.depth&&!brief?' mb-nest-'+q.depth:''}${brief?' mb-inline':''}" data-rnum="${j}" ${q.media?.length?'data-track="'+q.start+'"':''}><div>${who(q.author,q.author===p.author?'<small>OP</small>':'')}<p>${esc(q.body)}</p></div>${attach(q,brief)}</div>`;
 }
 function card(i){
   const p=posts[i],a=p.replies.findIndex(v=>v.media?.length);
   return `<article class="mb-post" data-track="${p.start}">
     <div class="mb-topline">${who(p.author)}<span>${board(p)}</span></div>
     <div class="mb-card"><button data-post="${i}" class="mb-copy"><strong>${esc(p.title)}</strong><span>${esc(p.body)}</span>${p.refs?.length?'<small class="mb-ref-count">'+p.refs.length+' links ↗</small>':''}</button>${attach(p,true)}</div>
     ${act(p,i)}${a>=0?reply(p,p.replies[a],a,true):''}
   </article>`;
 }
 let authorFilter='',busy=false,hoverTimer,releaseTimer;
 function renderFeed(){
   clearTimeout(hoverTimer);busy=true;clearTimeout(releaseTimer);releaseTimer=setTimeout(()=>busy=false,180);
   $$('.b-tab').forEach(b=>b.setAttribute('aria-pressed',!authorFilter&&filter===b.dataset.filter));
   $('#b-sort').hidden=detail!==null;
   if(detail===null){
     const ids=posts.map((_,i)=>i).filter(i=>(filter==='all'||posts[i].board===filter)&&(!authorFilter||(authorFilter==='saved'?likes.has(i):posts[i].author===authorFilter)));
     if(sort==='replies')ids.sort((a,b)=>posts[b].replies.length-posts[a].replies.length);
     if(sort==='unanswered')ids.sort((a,b)=>Number(!!posts[a].replies.length)-Number(!!posts[b].replies.length));
     listLabel.innerHTML=(authorFilter?`<button data-filter="all">${authorFilter==='saved'?'Saved':esc(handle(authorFilter))} ×</button> `:'')+ids.length+(ids.length===1?' thread':' threads');
     feed.innerHTML=((phonePreview?['socks','bear'].map(key=>posts.findIndex(p=>p.id===key)).filter(n=>n>=0):ids).map(card).join('')||'<p class="mb-empty">No saved threads yet.</p>');
   } else {
     const i=detail,p=posts[i];
     listLabel.innerHTML='<button data-back>← Back to threads</button>';
     feed.innerHTML=`<article class="mb-full"><div class="mb-main" data-track="${p.start}"><div class="mb-topline">${who(p.author)}<span>${board(p)}</span></div><h2>${esc(p.title)}</h2><p>${esc(p.body)}</p>${attach(p)}${youtube(p)}${readingList(p)}${act(p,i)}</div><div class="mb-replies">${p.replies.map((q,j)=>reply(p,q,j)).join('')}</div></article>`;
   }
   window.placeBarricadeAd?.();tracked=$$('#b-feed [data-track]');markRecord(true);

 }
 let tracked=[],lastMarked=-2;
 function markRecord(force=false){
   const next=atEnd?-1:active;
   if(!force&&lastMarked===next)return;
   lastMarked=next;
   tracked.forEach(t=>t.classList.toggle('mb-active',+t.dataset.track===next));

 }
 function moveTo(i,auto=false){
   if(finale||!records[i])return;
   if(narrow.matches&&mobile!=='records'){pendingRecord=i+.48;return}
   if(auto&&i===active&&opened&&!atEnd)return;
   if(i!==active||!opened)current=i+.15;
   scroll.scrollTo({top:recordTop(i+.48),behavior:'instant'});
   onScroll();velocity=0;
 }
 function focusRecord(i){
   if(narrow.matches){pendingRecord=i+.48;setMobile('records')}
   else moveTo(i);
 }
 function alignRow(row){
    if(row)feed.scrollTop+=row.getBoundingClientRect().top-feed.getBoundingClientRect().top-10;
 }
 function threadURL(id,j=-1){
   try{const u=new URL(location.href);u.searchParams.delete('lang');u.hash=id?'entry/'+encodeURIComponent(id)+(j>=0?'/'+j:''):'';history.replaceState(history.state,'',u)}catch{}
 }
 function openPost(i,replies=false,sync=true,j=-1){
   if(!posts[i])return;
   threadURL(posts[i].id,j);
   if(detail===null)savedScroll=feed.scrollTop;
   detail=i;renderFeed();feed.scrollTop=0;
   if(narrow.matches||mobile!=='community')setMobile('community');
   const p=posts[i];
   if(sync)moveTo(p.start);
   if(replies||j!==-1)requestAnimationFrame(()=>{
     const node=j!==-1?feed.querySelector('[data-rnum="'+j+'"]'):feed.querySelector('.mb-reply');
     alignRow(node);
   });
 }
 function topRecord(){const t=feed.querySelector('[data-track]');if(t)moveTo(+t.dataset.track)}
 function resetList(a=''){threadURL();
   detail=null;authorFilter=a;savedScroll=0;renderFeed();feed.scrollTop=0;topRecord();
 }
 function showProfile(a){
   $('.mb-pop')?.remove();
   const n=posts.filter(p=>p.author===a).length,m=posts.flatMap(p=>p.replies).filter(q=>q.author===a).length;
   const d=document.createElement('div');d.className='mb-pop';
   d.innerHTML=`<button data-close aria-label="Close profile">×</button>${avatar(a)}<b>${esc(handle(a))}</b><span>${n} ${n===1?'thread':'threads'} · ${m} ${m===1?'reply':'replies'}</span>${n?'<button data-by="'+esc(a)+'">View thread'+(n===1?'':'s')+' →</button>':''}`;
   if(m){
    const details=document.createElement('details'),head=document.createElement('summary');head.textContent='View replies';details.append(head);
    posts.forEach((p,i)=>p.replies.forEach((q,j)=>{
      if(q.author!==a)return;
      const btn=document.createElement('button');btn.type='button';btn.className='mb-reply-jump';btn.textContent=q.body;
      btn.onclick=()=>{d.remove();openPost(i,false,true,j);if(q.media?.length)moveTo(q.start)};
      details.append(btn);
    }));
    d.append(details);
   }
   if(a==='me')d.insertAdjacentHTML('beforeend','<button data-bookmarks>Saved threads →</button>');$('.b-left').append(d);
 }
 function hoverRecord(e){
    if(narrow.matches||e.pointerType==='touch')return;
    const t=e.target.closest('[data-track]');
    if(!t||t===e.relatedTarget?.closest?.('[data-track]'))return;
    clearTimeout(hoverTimer);
    hoverTimer=setTimeout(()=>{if(t.isConnected&&!busy)moveTo(+t.dataset.track,true)},105);
 }
 feed.addEventListener('pointerover',hoverRecord);
 feed.addEventListener('pointerleave',()=>clearTimeout(hoverTimer));
 feed.addEventListener('focusin',e=>{const t=e.target.closest('[data-track]');if(!narrow.matches&&t&&t.matches(':focus-visible,:has(:focus-visible)')&&!busy)moveTo(+t.dataset.track,true)});
 let scrollTick=false;
 feed.addEventListener('scroll',()=>{
    clearTimeout(hoverTimer);
    if(busy||scrollTick||narrow.matches)return;
    scrollTick=true;
    requestAnimationFrame(()=>{
      scrollTick=false;
      if(busy)return;
      const rect=feed.getBoundingClientRect(),at=rect.top+rect.height*.34;
      let node,previous;
      for(const v of tracked){const b=v.getBoundingClientRect();if(!b.width||b.top>at)continue;previous=v;if(b.bottom>=at)node=v}
      node=node||previous;

      if(node)moveTo(+node.dataset.track,true);
    });
 },{passive:true});
 function save(){try{localStorage.setItem('mb-community-hearts-2',JSON.stringify([...likes].map(i=>posts[i].id)))}catch{}}
 try{const saved=JSON.parse(localStorage.getItem('mb-community-hearts-2')||'[]');posts.forEach((p,i)=>{if(saved.includes(p.id))likes.add(i)})}catch{}
 $$('.mb-account').forEach(b=>{b.innerHTML=`<span>Signed in as</span>${avatar('me')}<b>${esc(handle('me'))}</b>`});
 $('#mb-linkbox').innerHTML=links();
 const zoom=$('#mb-zoom');
 function showPhoto(r){
   const image=zoom.querySelector('img');
   image.alt=r.alt||'';
   image.src=r.image;
   zoom.setAttribute('aria-label','Photo');
   zoom.querySelector('button').setAttribute('aria-label','Close photo');
   zoom.showModal();
 }
 $('#mb-expand').onclick=()=>showPhoto(records[active]);
 zoom.onclick=()=>zoom.close();

const roomIndex=posts.findIndex(p=>p.id==='room');
 const roomPost=posts[roomIndex];
 const neighbor=roomPost.replies.find(r=>r.slot==='neighbor'&&r.media?.length)||roomPost.replies.find(r=>r.author==='next'&&r.media?.length);
 const nextIndex=neighbor?roomPost.replies.indexOf(neighbor):-1;

 function setMobile(v){mobile=v;root.dataset.mobile=v;$$('[data-mobile-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mobileView===v));if(v==='records')startArchive();

   requestAnimationFrame(()=>{
     window.barricadeResize?.();
     if(v==='records'&&pendingRecord!==null) {
       sizeArchive();
       current=pendingRecord-.26;scroll.scrollTop=recordTop(pendingRecord);
       pendingRecord=null;
       onScroll();
     }
   })}

 let step=648;const readingLength=1.12,endPosition=N+.15;
 const photoPace=[[0,0],[.38,.38],[.56,.95],[.75,1.70],[.88,2.50],[1,2.65]];
 function paceLocal(v,inverse=false){const a=photoPace;for(let n=1;n<a.length;n++){const x0=a[n-1][inverse?1:0],x1=a[n][inverse?1:0];if(v<=x1){const y0=a[n-1][inverse?0:1],y1=a[n][inverse?0:1];return y0+(v-x0)/(x1-x0)*(y1-y0)}}return inverse?1:2.65;}
 function scrollUnits(v){let sum=0;for(let i=0;i<N;i++){if(v<i+1)return sum+(!!backNotes[i]?paceLocal(Math.max(0,v-i)):Math.max(0,v-i));sum+=!!backNotes[i]?2.65:1;}return sum+(v-N);}
 function logicalProgress(v){let rest=v;for(let i=0;i<N;i++){const length=!!backNotes[i]?2.65:1;if(rest<length)return i+(!!backNotes[i]?paceLocal(rest,true):rest);rest-=length;}return N+rest;}
 function recordTop(v){return scrollUnits(v)*step*readingLength;}

 let finale=false,finaleTime=0,finaleCycles=0;
root.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(!e.target.closest('.mb-pop'))$('.mb-pop')?.remove();
   if(!b)return;
   clearTimeout(hoverTimer);
   const v=b.dataset;

   if(own(v,'tips')){const i=posts.findIndex(p=>p.id==='tabs');if(i!==-1)openPost(i)}
   else if(own(v,'post'))openPost(+v.post);
   else if(own(v,'profile'))showProfile(v.profile);
   else if(own(v,'close'))$('.mb-pop')?.remove();
   else if(own(v,'by')){$('.mb-pop')?.remove();filter='all';resetList(v.by)}
   else if(own(v,'replies')){if(!posts[+v.replies].replies.length)openPost(+v.replies);else openPost(+v.replies,true)}
   else if(own(v,'back')){threadURL();detail=null;renderFeed();feed.scrollTop=savedScroll}
   else if(own(v,'like')){const i=+v.like;likes.has(i)?likes.delete(i):likes.add(i);b.setAttribute('aria-pressed',likes.has(i));b.querySelector('span').textContent=likes.has(i)?'Saved':'Save';save();if(authorFilter==='saved'&&detail===null)renderFeed()}
   else if(own(v,'bookmarks')){$('.mb-pop')?.remove();filter='all';resetList('saved')}
   else if(v.filter){filter=v.filter;resetList()}
   else if(own(v,'preview')){
     const r=records[+v.preview];
     if(r.type==='channel'&&detail===null)openPost(r.post,false,false);
     else showPhoto(r);
   }
   else if(v.mobileView)setMobile(v.mobileView);
 });
 root.addEventListener('keydown',e=>{if(e.key==='Escape')$('.mb-pop')?.remove()});
 $('#b-sort').addEventListener('change',()=>{sort=$('#b-sort').value;resetList(authorFilter)});
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 $('#b-open-post').addEventListener('click',()=>{const r=records[active];openPost(r.post,false,false,r.reply)});
 $('#b-next').addEventListener('click',()=>{
   if(finale){finaleTime=5.9;return}
   let dst;
   if(atEnd)dst=0;
   else if(progress>=N-.05)dst=endPosition;
   else if(!opened)dst=active+.48;
   else if(backNotes[active]&&progress-active<.75)dst=active+.81;
   else dst=active===N-1?endPosition:active+1+.48;
   scroll.scrollTo({top:recordTop(dst),behavior:reduced?'instant':'smooth'});
 });

 let scrollSave,mouseStart=null;
 scroll.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.target.closest('button,a,dialog'))return;mouseStart={y:e.clientY,scroll:scroll.scrollTop};scroll.setPointerCapture(e.pointerId);scroll.classList.add('b-dragging')});
 scroll.addEventListener('pointermove',e=>{if(mouseStart)scroll.scrollTop=mouseStart.scroll+(mouseStart.y-e.clientY)*1.4});
 const endDrag=()=>{mouseStart=null;scroll.classList.remove('b-dragging')};
 scroll.addEventListener('pointerup',endDrag);scroll.addEventListener('pointercancel',endDrag);scroll.addEventListener('lostpointercapture',endDrag);window.addEventListener('blur',endDrag);
 let lastTop=0,velocity=0,lastScrollTime=performance.now(),target=0,current=0;

 const cover=$('#b-cover'),hint=$('#b-hint');
 let lastStatus='',lastButtons='',arrival=1;
 // Use the last rendered progress even if a native scroll event arrives after reset.
 function paintCover(){
   const offset=clamp(target/.21);
   const opacity=finale?0:ease((arrival-.08)/.92);
   cover.style.opacity=String((1-offset)*opacity);
   cover.style.transform='translateY('+(-65*offset)+'px)';
   cover.style.visibility=offset===1?'hidden':'visible';
   hint.style.opacity=target<.15?String(opacity):'0';
 }
 function onScroll(){
  if(finale)return;
  const now=performance.now();velocity=clamp((scroll.scrollTop-lastTop)/Math.max(12,now-lastScrollTime),-5,5);lastTop=scroll.scrollTop;lastScrollTime=now;
  // Ignore rubber-band overscroll at the two ends of the iOS scroll view.
  target=clamp(logicalProgress(clamp(scroll.scrollTop,0,Math.max(0,scroll.scrollHeight-scroll.clientHeight))/(step*readingLength)),0,endPosition);progress=target;
  const newActive=Math.min(N-1,Math.floor(target));
  active=newActive;
  const phase=target-active;
  opened=phase>.38&&phase<.98&&target<N;
  atEnd=target>=N+.14;
const rec=records[active],back=!!backNotes[active]&&phase>=.75;
  const status=[active,opened,back,atEnd,finale].join('/');
  if(status!==lastStatus){lastStatus=status;
  if(stage.dataset.paperShape!==rec.shape)stage.dataset.paperShape=rec.shape;
  $('#b-count').textContent=(atEnd?pad(N):rec.id)+' / '+pad(N);
  const flippedReply=back&&rec.backIsReply&&posts[rec.post].replies[0];
  $('#b-record-label').textContent=handle(flippedReply?flippedReply.author:rec.author);
  $('#b-type-label').textContent=back?(flippedReply||rec.reply>=0?'Comment':'Post'):(rec.reply>=0?'Reply · ':'')+kind(rec);
  $('.b-guide').hidden=!opened||atEnd;
  $('#b-paper-canvas').setAttribute('aria-label',back?backNotes[active].join(' '):rec.alt);
  }
  paintCover();
  if(status!==lastButtons){lastButtons=status;
  $('#b-open-post').classList.toggle('b-visible',opened&&!atEnd);
  $('#b-open-post').textContent=rec.reply>=0?'↖ View reply':'↖ View thread';
  if(!finale)$('#b-next').textContent=atEnd?'Back to the top ↑':opened?(backNotes[active]&&!back?'Turn over ↓':active===N-1?'Keep scrolling ↓':'Next record ↓'):'Unfold ↓';

  $('#mb-expand').hidden=!opened||back||!['photo','channel'].includes(rec.type);
  $('#mb-expand').textContent=rec.type==='channel'?'Enlarge':'View photo';
  $('#mb-linkbox').hidden=!opened||rec.type!=='channel'||back;
  markRecord();

  $('#b-end-note').style.display='none';
  stage.dataset.binVisible="false";
  if(opened)seen.add(active);
  }
  if(!rendererReady){
    const pic=$('#b-fallback-image'), note=$('.b-back-text'), caption=$('.b-fallback-caption');
    const back=backNotes[active]&&phase>=.75;
    const url=rec.thumb||rec.image;if(pic.getAttribute('src')!==url)pic.src=url;
    pic.hidden=!!back;note.hidden=!back;caption.hidden=!!back;
    if(back){note.style.whiteSpace=records[active].type==='channel'?'pre-line':'';note.textContent=backNotes[active].join(' ')}
    caption.textContent=handle(rec.author);pic.alt=rec.alt;
    pic.style.transform='rotate('+(-8*(1-ease(phase/.45)))+'deg) scale('+(.7+.3*ease(phase/.45))+')';
    $('#b-fallback').style.opacity=atEnd?'0':String(ease(phase/.38));
  }
  clearTimeout(scrollSave);scrollSave=setTimeout(save,350);
 }
 scroll.addEventListener('scroll',onScroll,{passive:true});
 renderFeed();

 function sizeArchive(){
   const height=scroll.clientHeight;
   if(!height)return;
   const position=scroll.scrollTop/step;
   step=height;
   stage.style.height=height+'px';
   $('#b-runway').style.height=(height*readingLength*scrollUnits(endPosition))+'px';
   const aligned=clamp(position*step,0,Math.max(0,scroll.scrollHeight-height));
   if(Math.abs(aligned-scroll.scrollTop)>.5)scroll.scrollTop=aligned;
 }
 async function init3D(){
 let needsFrame=true;
 if(!window.THREE||!window.foldPaper){usePhotoArchive();return;}

 const T=window.THREE,canvas=$('#b-paper-canvas');
 // On phones, keep the drawing surface opaque and avoid half-float shadow targets.
 const compact=narrow.matches||matchMedia('(pointer:coarse)').matches;
 let renderer;
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:!compact,precision:'highp',powerPreference:'low-power'})}catch(e){usePhotoArchive();return;}
 rendererReady=true;
 $('#b-fallback').style.display='none';
 canvas.addEventListener('webglcontextlost',event=>{
   event.preventDefault();
   if(rendererReady)usePhotoArchive();
 },{once:true});
 if(compact)renderer.setClearColor(0xf6f5f2,1);
 stage.dataset.renderMode=compact?'mobile':'full';
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=!compact;
 if(!compact)renderer.shadowMap.type=T.VSMShadowMap;
 const scene=new T.Scene();
 const camera=new T.PerspectiveCamera(36,1,1.8,36);camera.position.set(0,0,9.7);
 scene.add(new T.AmbientLight(0xd4d7cf,1.2));
 const key=new T.DirectionalLight(0xfff7e9,3.0);key.position.set(-3,5,10);key.castShadow=!compact;const shadowSize=narrow.matches?512:1024;key.shadow.mapSize.set(shadowSize,shadowSize);key.shadow.radius=8;key.shadow.blurSamples=narrow.matches?4:12;key.shadow.camera.left=-6;key.shadow.camera.right=6;key.shadow.camera.top=6;key.shadow.camera.bottom=-6;key.shadow.normalBias=.025;key.shadow.bias=-.0003;scene.add(key);
 const fill=new T.DirectionalLight(0xdde6ff,.35);fill.position.set(5,-1,4);scene.add(fill);
 const wall=new T.Mesh(new T.PlaneGeometry(45,28),new T.MeshBasicMaterial({color:0xf6f5f2,toneMapped:false}));wall.position.set(0,3,-8.5);scene.add(wall);
 const floor=new T.Mesh(new T.PlaneGeometry(45,32),new T.MeshBasicMaterial({color:0xf2f1ee,toneMapped:false}));floor.rotation.x=-Math.PI/2;floor.position.set(0,-3.65,-1);scene.add(floor);
 const shadowWall=new T.Mesh(new T.PlaneGeometry(30,25),new T.ShadowMaterial({color:0x514b41,opacity:.10,depthWrite:false}));shadowWall.position.set(0,0,-1.65);shadowWall.receiveShadow=true;scene.add(shadowWall);
 const rim=new T.DirectionalLight(0xffffff,.3);rim.position.set(-3,0,-4);scene.add(rim);
 const paperW=4.2,paperH=2.36;
 const paperMat=()=>new T.MeshStandardMaterial({color:0xf4f0e6,roughness:.96,metalness:0,side:T.DoubleSide});
 function makePaper(seed,w=paperW,h=paperH){
  const geo=new T.PlaneGeometry(w,h,compact?26:34,compact?34:42);const pos=geo.attributes.position;const original=new Float32Array(pos.array);
  const material=paperMat();const mesh=new T.Mesh(geo,material);
  mesh.userData={original,seed,w,h,lastFold:-10};return mesh;
 }

 const papers=records.map((r,i)=>{const p=makePaper(1.4+i*1.73,...sheetSize(r,paperW));p.castShadow=!compact;scene.add(p);return p});
 function textLines(ctx,text,x,y,maxW,lineH){let line='';for(const word of text.split(/\s+/)){const next=line?line+' '+word:word;if(line&&ctx.measureText(next).width>maxW){ctx.fillText(line,x,y);y+=lineH;line=word}else line=next}if(line)ctx.fillText(line,x,y);return y+lineH}
 const textures=[];
 function drawSheet(i,time=0){
  const entry=textures[i];if(!entry)return;const ctx=entry.ctx,c=entry.canvas,img=entry.img;
  ctx.fillStyle='#31362f';ctx.fillRect(0,0,c.width,c.height);
  if(img){
   const iw=img.naturalWidth,ih=img.naturalHeight,ratio=Math.min(c.width/iw,c.height/ih);
   ctx.fillStyle=records[i].type==='channel'?'#100f0f':'#faf7ef';ctx.fillRect(0,0,c.width,c.height);
   const w=Math.round(iw*ratio),h=Math.round(ih*ratio);ctx.drawImage(img,(c.width-w)/2,(c.height-h)/2,w,h);
   if(records[i].type==='channel'){
    ctx.fillStyle='#ffae82';ctx.font='25px Arial';ctx.fillText('YouTube    /    @komori_diary',28,54);
    ctx.fillStyle='#faf7ef';ctx.font='23px Georgia';ctx.fillText(posts[records[i].post].title,28,385,700);
   }

  }
  entry.texture.needsUpdate=true;needsFrame=true;
 }
 const reverseMaps=new Map();
 // Hold the original encoded records. Allocate both faces only near the viewport.
 function prepareSheet(i){
   if(textures[i])return;
   const r=records[i],tc=document.createElement('canvas'),source=null;
   const longSide=r.type==='photo'?Math.min(800,Math.max(r.w,r.h)||800):768;

   sizeFace(tc,r,longSide);
   const ctx=tc.getContext('2d'),texture=new T.CanvasTexture(tc);
   texture.colorSpace=T.SRGBColorSpace;
   texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
   const entry=textures[i]={canvas:tc,ctx,texture,img:source};
   papers[i].material.map=texture;
   drawSheet(i);
   if(!source){
     const img=new Image();
     img.onload=()=>{if(textures[i]===entry){entry.img=img;drawSheet(i)}};
     img.decoding='async';img.src=r.thumb||r.image;
   }
   if(!backNotes[i])return;
   const c=document.createElement('canvas');
   renderReverse(c,i,backNotes[i]);
   const tex=new T.CanvasTexture(c);
   tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;tex.repeat.x=-1;tex.offset.x=1;
   tex.anisotropy=texture.anisotropy;
   reverseMaps.set(i,{c,tex});
   papers[i].userData.reverse.material.map=tex;
 }
 function releaseSheet(i){
   const entry=textures[i];if(!entry)return;
   papers[i].material.map=null;
   entry.texture.dispose();
   entry.canvas.width=entry.canvas.height=1;
   textures[i]=null;
   const rev=reverseMaps.get(i);
   if(rev){
     papers[i].userData.reverse.material.map=null;
     rev.tex.dispose();rev.c.width=rev.c.height=1;reverseMaps.delete(i);
   }
 }
 let resident=-1;
 function syncSheets(index){
   if(index===resident)return;
   resident=index;
   const radius=1;
   for(let i=0;i<records.length;i++)if(Math.abs(index-i)>radius)releaseSheet(i);
   for(let i=Math.max(0,index-radius);i<=Math.min(N-1,index+radius);i++)prepareSheet(i);
   stage.dataset.residentSheets=String(textures.filter(Boolean).length);
 }
 function renderReverse(c,i,lines){
  
  sizeFace(c,records[i],compact?1024:1536);
  const ctx=c.getContext('2d'),width=c.width*.86;
  ctx.fillStyle='#eee9dd';ctx.fillRect(0,0,c.width,c.height);
  ctx.fillStyle='#292c27';ctx.textBaseline='middle';
  let font=Math.min(72,Math.floor(c.width*.072)),rows,lineH;
  do{
    ctx.font='400 '+font+'px '+'Arial,sans-serif';
    rows=records[i].type==='channel'&&records[i].backIsReply
      ?lines.join('\n').split(/\r?\n/).flatMap(line=>wrap(ctx,line,width,100))
      :wrap(ctx,lines.join(' '),width,100);
    lineH=font*1.27;font-=2;
  }while(font>12&&rows.length*lineH>c.height*.85);
  const top=(c.height-(rows.length-1)*lineH)/2;
  rows.forEach((line,n)=>ctx.fillText(line,c.width*.07,top+n*lineH,width));

 }
 Object.keys(backNotes).forEach(key=>{
   const i=Number(key),paper=papers[i];
   paper.material.side=T.FrontSide;
   const back=new T.Mesh(paper.geometry,new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,side:T.BackSide}));
   paper.add(back);
   paper.userData.hasBack=true;
   paper.userData.reverse=back;
 });
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;
 const sc=shadowCanvas.getContext('2d'),sg=sc.createRadialGradient(64,64,0,64,64,64);sg.addColorStop(0,'rgba(0,0,0,0.23)');sg.addColorStop(.5,'rgba(0,0,0,0.10)');sg.addColorStop(1,'rgba(0,0,0,0)');sc.fillStyle=sg;sc.fillRect(0,0,128,128);
 const shadowTex=new T.CanvasTexture(shadowCanvas);
 const paperShadow=new T.Mesh(new T.PlaneGeometry(4.5,1.7),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));paperShadow.position.set(.1,-2.65,-1.4);scene.add(paperShadow);
 const bin=new T.Group();scene.add(bin);
 const binShadow=new T.Mesh(new T.PlaneGeometry(7,3),new T.MeshBasicMaterial({map:shadowTex,transparent:true,opacity:.8,depthWrite:false}));binShadow.position.set(0,-2.5,-1.5);scene.add(binShadow);
const drifting=new T.Group();scene.add(drifting);let scatter=()=>{};
const pileTilt=.28,halfFov=Math.PI/10;
const bottomNormal=new T.Vector3(0,Math.cos(pileTilt+halfFov),-Math.sin(pileTilt+halfFov));
// The paper uses a soft wall shadow. On the pile, a single gap in a VSM
// kernel can light the entire surface behind it. PCF compares each depth
// first, so that one sample changes at most 1/17 of the direct shadow.
function setPileShadows(active){
  if(compact)return;
  const type=active?T.PCFShadowMap:T.VSMShadowMap;
  if(renderer.shadowMap.type===type)return;
  renderer.shadowMap.type=type;
  key.shadow.radius=active?5:8;
  // The wall is the only receiver shared by both stages.
  shadowWall.material.needsUpdate=true;
}
function filterPileMap(shader){
  // On thin, partially covered triangles, interpolate inside the covered
  // area rather than extrapolating past the texture atlas seam at the centre.
  if(renderer.capabilities.isWebGL2){
    for(const stage of ['vertex','fragment']){
      for(const field of ['uv','normal']){
        const chunk=field+'_pars_'+stage;
        const source=T.ShaderChunk[chunk].replace('varying vec2 vMapUv;', 'centroid varying vec2 vMapUv;')
          .replace('varying vec3 vNormal;', 'centroid varying vec3 vNormal;');
        shader[stage+'Shader']=shader[stage+'Shader'].replace('#include <'+chunk+'>',source);
      }
    }
  }
  // Preserve the front texture. Only soften the grazing, foreshortened strips.
  const filtered=T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )',
    'texture2D( map, vMapUv, 0.32 + 0.45 * (1.0 - smoothstep(0.0, 0.38, abs(dot(vNormal, normalize(vViewPosition))))) )');
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',filtered);
}
async function loadModels(){
// The original 144 landing positions remain in the archive's coordinate system.
// Textured objects share one GPU mesh and one material per captured scan.
const catalog=new Map(),loader=new T.TextureLoader();
const passage=[
 [ .03,13, .71,-1.7,1.34,1.49,-.41],[1.04,20,-.81,-2.4,1.93,1.29,.21],
 [2.67,17, .81,-5.3,1.22,1.45,.64],[4.46, 3,-.89, .93,1.50,1.85,.19],
 [6.61,14, .61,-2.9,1.13,1.39,-.3],[8.46, 7,-.65,-4.5,2.1,1.23,.1],
 [10.54,4, .77,-1.65,1.58,1.16,-.6],[12.10, 1,-.93,1.45,1.77,1.89,.51],
 [14.85,11, .65,-2.25,1.61,1.46,-.38],[16.92,16,-.58,-4.4,1.24,1.42,.59],
 [18.75,10, .93,1.4,1.62,1.68,-.46],[20.65,19,-.82,-2.5,1.49,1.21,.56],
 [22.96,12, .65,-3.6,1.78,1.35,-.67],[24.75, 5,-.87,-1.8,1.31,1.74,.19],
 [26.46,8, .70,-4.3,1.52,1.24,-.39],[28.68,15,-.88,1.2,1.56,1.87,.55],
 [30.61,2, .70,-3.2,1.63,1.3,-.84],[32.35,20,-.64,-2.7,1.9,1.54,.34],
 [34.61,13,.83,-1.8,1.36,1.35,.86],[36.04,7,-.73,-3.5,1.89,1.53,-.14]
];
const occurrences=new Map();
const addObjects=(lo,hi)=>passage.forEach(([start,id,across,z,size,speed,tilt],i)=>{
  if(i<lo||i>=hi)return;
  const obj=catalog.get(id).clone(),side=Math.sign(across);
  const repeat=occurrences.get(id)||0;
  occurrences.set(id,repeat+1);
  obj.userData={repeat,side,across,z,size,speed,tilt,start:start*N/38,sway:side*(i%3===0?.14:-.12),layer:z>0?2:1};
  obj.visible=false;drifting.add(obj);
});
await window.mbLoad('project/small-scans.js');
for(const item of window.MRPreviewScans){
  const mesh=window.makeScanMesh(item,renderer,loader,()=>{needsFrame=true});
  // Both the drifting objects and the final pile reuse this orange dessert bowl.
  if(item.id===13)mesh.geometry.scale(.6,.6,.6);
  catalog.set(item.id,mesh);
}
addObjects(0,3);stage.dataset.modelCount=String(catalog.size);needsFrame=true;
if(target===0)await new Promise(resolve=>scroll.addEventListener('scroll',resolve,{once:true,passive:true}));
await Promise.all(['placement.js','scene-scans.js'].map(window.mbLoad));
const pileData={instances:window.MRPlacement};
for(const item of window.MRScans){
  catalog.set(item.id,window.makeScanMesh(item,renderer,loader,()=>{needsFrame=true}));
}
const allocation=[7,11,3,14,10,17,1,13,20,5,12,4,2,19,15,16,8,7,11,20,1,10,7,12,17,3,13,2,15];
const parts=new Map(),dummy=new T.Object3D();
for(const [n,pose] of pileData.instances.entries()){
  const id=allocation[(n*11+Math.floor(n/9)*3)%allocation.length];
  if(!parts.has(id))parts.set(id,[]);
  const k=parts.get(id).length,side=k%2?-1:1;
  // Spread repeated scans around the viewing axis, including across replay cycles.
  const roll=k*2.399963+id*.43,pitch=.59*Math.sin(k*2.4+id)-.28;
  const yaw=.71*Math.cos(k*1.72+id),turn=side*(.31+(id%5)*.045);
  parts.get(id).push({roll,pitch,yaw,turn,home:new T.Vector3().fromArray(pose.p),rot:new T.Quaternion().fromArray(pose.q).normalize(),size:pose.s*([4,5,13,14,16,17,19].includes(id)?.90:1.04)});
}
for(const [id,poses] of parts){
  const ref=catalog.get(id),batch=new T.InstancedMesh(ref.geometry,ref.material.clone(),poses.length);
  batch.name=ref.name;batch.userData.poses=poses;batch.castShadow=batch.receiveShadow=!compact;
  batch.material.onBeforeCompile=filterPileMap;
  batch.material.roughness=Math.max(.76,batch.material.roughness);
  // Sort just the draw order. A sphere fully below the viewing plane cannot
  // contribute a pixel while the group is entering as a rigid body.
  const sphere=ref.geometry.boundingSphere;
  for(const pose of poses){
    const center=sphere.center.clone().multiplyScalar(pose.size).applyQuaternion(pose.rot).add(pose.home);
    pose.top=center.dot(bottomNormal)+sphere.radius*pose.size;
  }
  poses.sort((a,b)=>b.top-a.top);
  if(compact){
    // Keep baked colour and relief but soften small moving highlights.
    batch.material.roughness=Math.max(.87,batch.material.roughness);
    batch.material.metalness*=.35;
    batch.material.map.minFilter=T.LinearMipmapLinearFilter;
    batch.material.map.magFilter=T.LinearFilter;
    batch.material.map.generateMipmaps=true;
  }
  batch.frustumCulled=false;batch.instanceMatrix.setUsage(T.DynamicDrawUsage);bin.add(batch);
}
const flightEuler=new T.Euler(0,0,0,'ZXY'),flightRotation=new T.Quaternion();
scatter=function(t=0,rise=0,lift=0){
  for(const batch of bin.children){
    batch.userData.poses.forEach(({home:h,rot,size,roll,pitch,yaw,turn},i)=>{
      const depart=ease((t-3.65+h.y*.10)/1.35),hover=t>3.05?Math.sin((t-3.05)*2)*.055:0;
      dummy.position.set(h.x*(1+rise*.14),h.y*(1+rise*1.4)+lift+hover+depart*15,h.z*(1+rise*.16));
      dummy.quaternion.copy(rot);
      // Keep the settled pile intact, then make each copy turn around its own centre.
      if(rise>0){
        flightEuler.set(pitch,yaw,roll+finaleCycles*.83,'ZXY');
        dummy.quaternion.slerp(flightRotation.setFromEuler(flightEuler),rise);
        dummy.rotateZ(turn*(rise*.65+depart));
      }
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      batch.setMatrixAt(i,dummy.matrix);
    });
    batch.instanceMatrix.needsUpdate=true;
  }
}
scatter();

// Record position, scan ID, side, depth, width in scene units, speed and roll.
addObjects(3,passage.length);
bin.rotation.x=pileTilt;bin.position.y=-12;

 stage.dataset.modelCount=String(catalog.size);stage.dataset.pileObjectCount=String(pileData.instances.length);
 needsFrame=true;
}
requestAnimationFrame(()=>loadModels().catch(()=>{stage.dataset.models='unavailable'}));
 let visible=true;new IntersectionObserver(entries=>{visible=entries[0].isIntersecting},{threshold:0}).observe(scroll);
 let paperClearance=.75;
 function resize(){
  const w=scroll.clientWidth,h=scroll.clientHeight;if(w<1||h<1)return;
  sizeArchive();
  // Updating the drawing buffer clears it, even when its size is unchanged.
  const ratio=Math.min(window.devicePixelRatio||1,compact?1.75:1.5,Math.sqrt((compact?920000:2200000)/(w*h)));
  if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
  const size=renderer.getSize(new T.Vector2());
  if(size.x!==w||size.y!==h)renderer.setSize(w,h,false);
  needsFrame=true;camera.aspect=w/h;camera.position.z=w<370?14:10.1;camera.updateProjectionMatrix();
  paperClearance=Math.max(.35,Math.min(.83,(h-134)/h));
  const binScale=Math.min(1,2*camera.position.z*Math.tan(Math.PI/10)*camera.aspect/5.6);bin.scale.setScalar(binScale);
 }
 window.barricadeResize=resize;new ResizeObserver(resize).observe(scroll);resize();onScroll();
 let lastFrame=performance.now(),startTime=lastFrame;
 let pilePhase=0,pileReady=false,pileRest=null,pileDirection=0;
 let landingFrom=1,landingSlope=0;
 const landingTime=.12;
 // A new swipe has already passed the browser's touch threshold. If a
 // finger stays down through a pause, use its unrounded travel instead.
 let finger=null,restFinger=null,lastWheel=-Infinity;
 scroll.addEventListener('touchstart',e=>{
   finger=e.touches[0].clientY;restFinger=null;
 },{passive:true});
 scroll.addEventListener('touchmove',e=>{finger=e.touches[0].clientY},{passive:true});
 const releaseFinger=()=>{finger=restFinger=null};
 scroll.addEventListener('touchend',releaseFinger,{passive:true});
 scroll.addEventListener('touchcancel',releaseFinger,{passive:true});
 scroll.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>=1)lastWheel=performance.now()},{passive:true});
 // Use the paper's already smoothed position. Test the actual scroll offset,
 // not its delayed copy, so continuing a gesture never adds another filter.
 function placePile(dt){
   const start=N-.12,range=endPosition-start,scale=step*readingLength;
   const raw=clamp((current-start)/range);
   if(reduced||current<start){pilePhase=raw;pileRest=null;pileDirection=0;return}
   const delta=raw-pilePhase;
   if(target>start){
     if(pileRest!==null){
       const distance=Math.abs(target-pileRest)*scale;
       const swiping=finger!==null&&(restFinger===null||Math.abs(finger-restFinger)>=1);
       const wheeling=Math.abs(lastScrollTime-lastWheel)<80;
       if(distance<.01||(!swiping&&!wheeling&&distance<1.5))return;
       pileDirection=0;
     }else if(delta*pileDirection<0&&Math.abs(target-start-pilePhase*range)*scale<2)return;
   }
   if(delta) pileDirection=Math.sign(delta);
   pilePhase=raw;
   pileRest=target<N+.14&&Math.abs(current-target)<.00001?target:null;
   if(pileRest!==null)restFinger=finger;
   // Match the incoming velocity over the first part of the existing pause.
   // This finishes the last few pixels without jumping or delaying the lift.
   if(target>=N+.14&&current>=N+.135){
     landingFrom=raw;
     landingSlope=clamp(delta*landingTime/Math.max(dt,.001),0,2*(1-raw));
   }
 }

 function returnToStart(now){
   // Cancel any remaining momentum while the scroller is still locked.
   arrival=reduced?1:0;
   hint.style.transition='none';
   endDrag();
   scroll.scrollTo({top:0,behavior:'instant'});
   scroll.style.overflowY='';
   finale=false;
   root.dataset.finale='idle';
   root.dataset.cycles=String(++finaleCycles);
   startTime=lastScrollTime=now;
   velocity=lastTop=target=current=0;
   pilePhase=pileDirection=0;pileRest=null;
   scatter();
   $('#b-next').disabled=false;
   onScroll();
   if(reduced)hint.style.transition='';
 }

 function frame(now){
  requestAnimationFrame(frame);if(!rendererReady||!visible||document.hidden)return;
  const settled=!needsFrame&&!finale&&arrival===1&&Math.abs(current-target)<.00001&&Math.abs(velocity)<.001;
  if(settled&&target<=.15&&now-lastFrame<39)return;
  const dt=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;
  // Stop redrawing a motionless page, but wake for image loads, resizes and input.
  if(settled&&target>0.15&&(target<N+.14||pileRest!==null))return;
  const holding=finale&&pilePhase===1&&finaleTime<.25&&!needsFrame;
  needsFrame=false;

  current=reduced?target:current+(target-current)*(1-Math.exp(-dt*16));velocity*=Math.exp(-dt*6);
  if(!finale)placePile(dt);
  if(!finale&&target>=N+.14&&current>=N+.135&&pileRest===null){
    if(reduced)pilePhase=1;
    finale=true;finaleTime=0;endDrag();
    scroll.style.overflowY='hidden';
    $('#b-next').textContent='Skip motion ↗';root.dataset.finale='rising';
    paintCover();
  }
  if(finale){
    if(pilePhase<1){
      const u=clamp(finaleTime/landingTime);
      pilePhase=landingFrom+(1-landingFrom)*ease(u)+landingSlope*u*(1-u)*(1-u);
    }
    finaleTime+=dt*(reduced?5:1);
    if(holding&&finaleTime<.25)return;
    if(finaleTime>4.65)returnToStart(now);
  }else if(arrival<1){
    // User input speeds up the same entrance instead of snapping the paper into place.
    arrival=Math.min(1,arrival+dt*(1+5*ease(target/.18))/1.3);
    paintCover();
    if(arrival===1)hint.style.transition='';
  }
  const sceneEnd=current>=N+.18||finale;
  syncSheets(sceneEnd?0:Math.min(N-1,Math.floor(current)));
  const loopArrival=ease(arrival);
  stage.dataset.loopArrival=loopArrival.toFixed(3);
  for(let i=0;i<N;i++){
   const local=current-i,p=papers[i];p.visible=local>-.3&&local<1.23&&!sceneEnd;
   if(!p.visible)continue;
   const unfold=ease((local+.02)/.38),exit=ease((local-.88)/.35);
   let amount=.80*(1-unfold)+.035;
   const idle=i===0&&!reduced?1-ease(current/.12):0;const phase=((now-startTime)/1000)%4.8;const tease=phase<2.4?Math.pow(Math.sin(phase/2.4*Math.PI),2):0;if(i===0&&current<.1)amount=.65-.3*current;p.userData.idleEnvelope=idle;p.userData.idlePhase=phase;
   if(p.userData.hasBack)p.userData.lastFold=-10;window.foldPaper(p,amount,now/1000,velocity);
   const entry=(i===0?2.65:4)*(1-ease((local+.25)/.55));
   p.position.set(.08*Math.sin(i*2.4)*(1-unfold),-entry+exit*6.5-.12+(.23*unfold),-.05);
   if(i===0&&loopArrival<1)p.position.y-=3.5*(1-loopArrival);
   const initialTilt=(i%2?1:-1)*.22;
   p.rotation.set(.15*(1-unfold)+velocity*.008,initialTilt*(1-unfold)+velocity*.008,initialTilt*(1-unfold)+Math.sin(now/900)*velocity*.003);
   if(p.userData.hasBack){
    const turn=ease((local-.56)/.19),curl=Math.sin(turn*Math.PI);
    p.rotation.y+=Math.PI*turn+.045*turn;p.rotation.z+=.055*curl-.032*turn;p.rotation.x+=-.09*curl+.045*turn;
    const verts=p.geometry.attributes.position;
    const shape=p.userData.wear||(p.userData.wear=new Float32Array(verts.count*4));
    if(!p.userData.prepared){
     for(let n=0;n<verts.count;n++){
     const u=p.userData.original[n*3]/p.userData.w*2,v=p.userData.original[n*3+1]/p.userData.h*2;
     const edge=Math.pow(Math.max(Math.abs(u),Math.abs(v)),5),settled=unfold;
     const foldA=u*.65+v*.8-.18,foldB=u*.9-v*.42+.28;
     const ridgeA=Math.exp(-foldA*foldA/ .009),ridgeB=Math.exp(-foldB*foldB/ .006);
     const corner=Math.pow(Math.max(0,(u+v)*.5),4)-.65*Math.pow(Math.max(0,(-u-v)*.5),5);
     const wear=edge*(.09*Math.sin(u*6.8+v*3.5+i)+.045*Math.cos(v*10-u*2))+.18*corner;
     const crease=.022*ridgeA-.017*ridgeB+.018*Math.sin(u*4+v*2);
      shape[n*4]=.32*(1-u*u);shape[n*4+1]=wear+crease;
      shape[n*4+2]=edge*.018*Math.sin(v*11+u*4+i);shape[n*4+3]=edge*.025*Math.sin(u*8-v*3+i);
     }
     p.userData.prepared=true;
    }
    for(let n=0;n<verts.count;n++){
     verts.setZ(n,verts.getZ(n)+curl*shape[n*4]+unfold*shape[n*4+1]);
     verts.setX(n,verts.getX(n)+unfold*shape[n*4+2]);
     verts.setY(n,verts.getY(n)+unfold*shape[n*4+3]);
    }

    verts.needsUpdate=true;p.geometry.computeVertexNormals();
    if(i===active){stage.dataset.paperSide=turn>.5?'back':'front';stage.dataset.paperTurn=turn.toFixed(3);}
   }else if(i===active){stage.dataset.paperSide='front';stage.dataset.paperTurn='0';}
   const approach=p.userData.hasBack?ease((local-.48)/.27)*(1-ease((local-.93)/.25)):0;
   const viewW=2*(camera.position.z+.05)*Math.tan(Math.PI/10)*camera.aspect;
   const enlargement=Math.max(1,Math.min(1.44,viewW*.94/paperW));
   const photoFill=Math.max(1,Math.min(1.42,viewW*.90/paperW));
   const originalScale=.85+(photoFill-.85)*unfold+Math.max(0,enlargement-photoFill)*approach;
   const mobileScale=Math.min(originalScale,viewW*(.87+.04*approach)/paperW);
   if(records[i].type==='photo'){
     const viewH=viewW/camera.aspect;
     const fit=Math.min(1.42,viewW*(narrow.matches ? .87 : .90)/p.userData.w,viewH*paperClearance/p.userData.h);
     p.scale.setScalar(fit*(.68+.32*unfold));
   }else    p.scale.setScalar(narrow.matches?mobileScale:originalScale);

   
  }
  drifting.visible=!sceneEnd&&current<N-.10;
  drifting.children.forEach(obj=>{
   const d=obj.userData,local=current-d.start,z=d.z+Math.sin(local*.7+d.tilt)*.22;
   const halfH=(camera.position.z-z)*Math.tan(Math.PI/10),halfW=halfH*camera.aspect;
   const travel=-1.48+local*d.speed;
   obj.visible=local>0&&travel>-1.55&&travel<1.8;
   if(!obj.visible)return;
   const near=d.layer===2;
   let x=halfW*(d.across+Math.sin(local*.9+d.tilt)*d.sway);
   if(near){
     x=d.side*halfW*(.95+.075*Math.sin(local*1.35+d.tilt));
     const clear=ease((current-active-.53)/.15)*(1-ease((current-active-.91)/.18));
     if(papers[active]?.userData.hasBack)x+=(d.side*halfW*1.38-x)*clear;
   }
   obj.scale.setScalar(Math.min(d.size,halfW*(near?.60:.76)));
   obj.position.set(x,travel*halfH,z);
   const variation=d.repeat+finaleCycles,reverse=variation%2?-1:1;
   obj.rotation.set(
     -.26+d.tilt*.29+local*.22*reverse+.58*Math.sin(variation*1.67),
     d.tilt*.58-local*.24*reverse+.78*Math.sin(variation*1.12),
     d.tilt+local*d.side*reverse*(near?.34:.24)+.84*d.side*Math.sin(variation*1.37)
   );
  });
  if(!pileReady&&bin.children.length&&target>N-3){
    pileReady=true;
    // Three selects the shadow shader synchronously before polling readiness.
    const previous=renderer.shadowMap.type;
    if(!compact)renderer.shadowMap.type=T.PCFShadowMap;
    try{renderer.compileAsync?.(bin,camera,scene).catch(()=>{});}
    finally{renderer.shadowMap.type=previous;}
  }
  const reveal=ease(pilePhase);
  paperShadow.visible=false;shadowWall.visible=!compact&&!sceneEnd&&reveal<1;
  shadowWall.material.opacity=.10*(1-reveal);
  bin.visible=reveal>0;binShadow.visible=bin.visible;
  setPileShadows(bin.visible);
  bin.position.y=-camera.position.z*Math.tan(halfFov)+.38-(1-reveal)*4.2;
  binShadow.material.opacity=reveal*.6;stage.dataset.pileVisible=String(reveal>.001);
  if(bin.visible){
    const limit=((1-reveal)*4.2-.38)*Math.cos(halfFov)/bin.scale.y;
    for(const batch of bin.children){
      const poses=batch.userData.poses;
      let count=poses.length;
      if(compact&&reveal<1)while(count>0&&poses[count-1].top<limit-.02)count--;
      batch.count=count;
    }
  }
  if(finale){
   const t=finaleTime,rise=ease((t-.25)/2.8),lift=rise*1.5;
   root.dataset.finale=t<3.1?'rising':t<3.65?'floating':'departing';
   $('#b-end-note').style.display='none';
   if(rise>0)scatter(t,rise,lift);
   binShadow.material.opacity=.6*(1-rise*.8);
  }

  renderer.render(scene,camera);
 }
 requestAnimationFrame(frame);
 if(globalThis.Tweak){
  const options={leftWidth:47,accent:'#2f4930'};
  const tweak=new Tweak({container:root,onChange:()=>{if(!narrow.matches)root.querySelector('.b-columns').style.gridTemplateColumns='minmax(0,'+options.leftWidth+'fr) minmax(0,'+(100-options.leftWidth)+'fr)';root.style.setProperty('--b-accent',options.accent);resize()}});
  tweak.addSlider(options,'leftWidth',{label:'Community column width',min:40,max:55,step:1,unit:'%'});
 }
 root.dataset.ready='true';
 }
 let archiveStarted=false;
 function startArchive(){
   if(archiveStarted||phonePreview)return;
   archiveStarted=true;
   $('#b-fallback').style.display='flex';
   sizeArchive();onScroll();
   Promise.all(['three.min.js','paper-fold.js','scan-mesh.js'].map(window.mbLoad)).then(init3D).catch(usePhotoArchive);
 }
 function usePhotoArchive(){
   finale=false;arrival=1;scroll.style.overflowY='';hint.style.transition='';
   rendererReady=false;
   root.dataset.ready='fallback';
   $('#b-fallback').style.display='flex';
   $('#b-paper-canvas').hidden=true;
   window.barricadeResize=sizeArchive;
   new ResizeObserver(sizeArchive).observe(scroll);
   sizeArchive();onScroll();
 }
 if(phonePreview)return reveal();
 // Lay out the first record immediately. Scan downloads only gate the 3D renderer.
 if(!narrow.matches||mobile==='records'){
   sizeArchive();
   onScroll();
   startArchive();
 }
 narrow.addEventListener('change',()=>{if(!narrow.matches||mobile==='records'){startArchive();if(pendingRecord!==null)requestAnimationFrame(()=>{if(pendingRecord!==null){moveTo(Math.floor(pendingRecord));pendingRecord=null}})}});

 function openFromHash(){
 const go=location.hash.slice(1);
 if(!go&&detail!==null){detail=null;renderFeed();feed.scrollTop=savedScroll;return}
 if(['thread','reply','rooms','next-door','clips','tips','doorway','later','coffee','kitty','bottles'].includes(go))requestAnimationFrame(()=>{
    const dest=posts.findIndex(p=>p.id===(go==='tips'?'tabs':go==='bottles'?'laundry':go)),post=dest<0?roomIndex:dest;
    const r=['reply','next-door','clips'].includes(go)?neighbor:go==='bottles'?posts[post].replies.find(r=>r.media?.length):null;
    openPost(post,false,!r&&go!=='kitty',r?posts[post].replies.indexOf(r):-1);
    if(r)focusRecord(r.start);
    else if(go==='kitty')focusRecord(posts[post].start);
 });
 if(go==='bear')requestAnimationFrame(()=>{
    const index=posts.findIndex(p=>p.id==='bear');
    if(index>=0){openPost(index,false,false);focusRecord(posts[index].start)}
 });
 if(go==='unfold')requestAnimationFrame(()=>{const q=roomPost.replies.find(r=>r.media?.length);focusRecord(q?q.start:roomPost.start)});
 if(go.startsWith('entry/'))requestAnimationFrame(()=>{
   const [,id,j]=go.split('/');let key;try{key=decodeURIComponent(id)}catch{return}
   const index=posts.findIndex(p=>p.id===key);
   if(index<0)return;
   const line=Number(j),comment=Number.isInteger(line)&&line>=0?posts[index].replies[line]:null;
   openPost(index,false,!comment?.media?.length,comment?line:-1);
   if(comment?.media?.length)moveTo(comment.start);
 });
 }
 openFromHash();
 window.addEventListener('hashchange',openFromHash);
 // Resolve the target record, including the mobile tab change, before the first paint.
 if(location.hash)await new Promise(resolve=>requestAnimationFrame(resolve));
 await reveal();
})().catch(error=>{
 console.error('Archive initialization failed',error);
 window.archiveLoadError();
});
