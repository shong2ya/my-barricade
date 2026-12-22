// My Barricade | The floor. All coordinates in the artist's Z-up space.
(() => {
  'use strict';
  const base=document.currentScript.src;
  const canvas=document.querySelector('.mountain canvas');
  if(!canvas)return;
  const stage=canvas.parentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
  const ease=n=>(n=clamp(n),n*n*(3-2*n));
  const mix=(a,b,t)=>a+(b-a)*t;
  const {sin,cos,hypot,exp,tanh,abs}=Math;
  const path=file=>new URL(file,base);
  const on=(t,name,fn)=>t.addEventListener(name,fn,{passive:true});
  let gl,film,w,h,ratio,job=0,active=false,ready=false,warm,watch,sizeWatch;
  let previous=scrollY,lastScroll=performance.now(),impactTime=-1e4;
  let pending=0,energy=0,goal=0,seconds=0,impulse=0,push=0,velocity=0;
  let last=0,idle=0,back=0,orbit=0;
  const models=[],actors=[];
  const uniform=(p,n)=>gl.getUniformLocation(p,n);
  const colors=['f29189','ec99aa','e7a2b4','ea8579','e9a1b0','e58499','ec9aaf','ec8a80','e693a6','e98ba4','ee8c88'];
  let paint,shadow,ground,pool,shadowTex,tex;
  const [common,geometry,depth,materials,plane,finish]=["// Shared camera. World is Z-up. The floor and the objects are in the same frustum.\nuniform vec4 view;   // sin(pitch), cos(pitch), sin(orbit), cos(orbit)\nuniform vec4 lens;   // scale x/y, focus, inverse focal length\nvec4 project(vec3 w) {\n  vec2 xy=mat2(view.w,view.z,-view.z,view.w)*w.xy;\n  float up=xy.y*view.x+w.z*view.y-lens.z;\n  float toward=w.z*view.x-xy.y*view.y;\n  return vec4(xy.x*lens.x,up*lens.y,-toward*.038,1.-toward*lens.w);\n}\nvec2 castUV(vec3 p){\n  return .5+(p.xy+p.z*vec2(.37,.455))/vec2(36.,20.);\n}\n","layout(location=0) in vec3 point;\nlayout(location=1) in vec3 normal;\nlayout(location=2) in vec3 center;\nlayout(location=3) in vec3 radii;\nlayout(location=4) in vec4 q; // wxyz\nuniform vec4 shape;\nout vec3 pos;\nout vec3 N;\nout vec3 local;\nvec3 rotate(vec3 a) {\n  return a+2.*cross(q.yzw,cross(q.yzw,a)+q.x*a);\n}\nvoid main() {\n  pos=center+rotate(point*radii);\n#ifdef CAST\n  gl_Position=vec4(castUV(pos)*2.-1.,0.,1.);\n#else\n  N=rotate(normal*shape.xyz/radii);\n  local=point;\n  gl_Position=project(pos);\n#endif\n}\n","in vec3 pos;\nout vec4 frag;\nuniform vec4 shape;\nvoid main(){\n  float z=max(0.,pos.z);\n  // Height-dependent umbra, diffused shadow, reflected tint, blocker height.\n  frag=vec4(exp(-z*7.6),exp(-z*.84),step(shape.w,10.5)*(.16+.84*exp(-z*1.67)),min(z/8.,1.));\n}\n","uniform sampler2D skin;\nuniform sampler2D shade;\nuniform vec4 shape;\nuniform vec3 pigment;\nin vec3 pos;\nin vec3 local;\nin vec3 N;\nout vec4 frag;\nfloat sampleBlock(vec2 uv,float z) {\n  float top=textureLod(shade,uv,1.3).a*8.;\n  return smoothstep(.063,.38,top-z);\n}\nvoid main() {\n  vec3 n=normalize(N);\n  vec3 eye=vec3(-view.z*view.y,-view.w*view.y,view.x);\n  float facing=dot(n,eye);\n  if(facing<0.)n=-n;\n  float rim=1.-abs(facing);\n  vec3 key=normalize(vec3(-.71,-.58,1.));\n  vec3 fill=normalize(vec3(.86,.43,.68));\n  float d=dot(n,key), f=dot(n,fill);\n  vec2 uv=castUV(pos);\n  vec2 off=vec2(.0031,.0055);\n  float blocked=(sampleBlock(uv+off,pos.z)+sampleBlock(uv-off,pos.z)\n               +sampleBlock(uv+vec2(-off.x,off.y),pos.z)+sampleBlock(uv+vec2(off.x,-off.y),pos.z))*.25;\n  float foot=exp(-max(pos.z,0.)*9.);\n  vec3 refl=reflect(-eye,n);\n  vec3 col;\n  if(shape.w<10.5) {\n    vec2 cell=vec2(mod(shape.w,4.),floor(shape.w*.25));\n    // The title cutouts supply the actual film, including the folds and ties.\n    // Studio highlights shift only as the film turns away from this view.\n    vec2 st=(cell+.5+local.xy*vec2(.95,-.95))/vec2(4.,3.);\n    vec3 film=texture(skin,st,-.32).rgb;\n    float turn=smoothstep(.04,.85,abs(local.z));\n    float soft=pow(max(0.,dot(refl,normalize(vec3(-.61,-.58,.71)))),16.);\n    float strip=pow(max(0.,dot(refl,normalize(vec3(.62,-.52,.83)))),46.);\n    float shadeDepth=clamp(.05+.83*foot+.16*blocked,0.,1.);\n    col=mix(film,pigment,.06*turn);\n    col+=vec3(.017,.007,.011)+vec3(.019,.032,.031)*(d-.43)+vec3(.012,.009,.01)*f;\n    col-=vec3(.113,.087,.075)*shadeDepth;\n    col=mix(col,vec3(1.,.992,.979),.057*rim*rim+.053*soft+.06*strip);\n  } else {\n    // Paper, milk-white polymer and a very small amount of reflected coral.\n    float gloss=pow(max(0.,dot(refl,key)),11.);\n    float bright=.914+.1*d+.043*f+.018*n.z+.014*rim+.052*gloss;\n    float ambient=smoothstep(.04,.84,8.*textureLod(shade,uv,3.).a-pos.z);\n    bright-=.103*blocked+.141*foot+.057*ambient;\n    float bleed=textureLod(shade,uv,3.8).b*min(1.,.28+blocked*.64+ambient*.34);\n    col=vec3(bright)+vec3(.009,.002,-.006)+vec3(.19,-.148,-.094)*bleed;\n  }\n  frag=vec4(col,1.);\n}\n","out vec3 pos;\nvoid main(){\n  pos=vec3((vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.)*vec2(44.,19.),0.);\n  gl_Position=project(pos);\n}\n","uniform sampler2D shade;\nin vec3 pos;\nout vec4 frag;\nvoid main(){\n  vec2 uv=castUV(pos);\n  vec4 a=textureLod(shade,uv,1.05);\n  vec4 b=textureLod(shade,uv,2.4);\n  vec4 c=textureLod(shade,uv,3.8);\n  vec4 cloud=textureLod(shade,uv,5.);\n  float halo=cloud.a*min(1.,cloud.a*7.);\n  float density=.405*a.r+.14*b.g+.094*c.g+.076*c.a+.088*halo;\n  vec3 bg=vec3(253.,252.,251.)/255.;\n  float fade=(1.-smoothstep(.41,.498,abs(uv.x-.5)))*(1.-smoothstep(.365,.49,abs(uv.y-.5)));\n  vec3 indirect=vec3(.114,-.048,-.018)*(c.b*.77+cloud.b*.6+b.b*.33);\n  vec3 floorColor=bg+(indirect-vec3(.959,.99,1.)*density)*fade;\n  frag=vec4(floorColor,1.);\n}\n"];
  function program(vertex,fragment,define=''){
    const p=gl.createProgram();
    function attach(type,source){
      const s=gl.createShader(type);
      gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+define+common+source);
      gl.compileShader(s);gl.attachShader(p,s);gl.deleteShader(s);
      return s;
    }
    const a=attach(gl.VERTEX_SHADER,vertex),b=attach(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getShaderInfoLog(a)+gl.getShaderInfoLog(b)+gl.getProgramInfoLog(p));
    gl.useProgram(p);
    gl.uniform1i(uniform(p,'skin'),0);gl.uniform1i(uniform(p,'shade'),1);
    return {p,shape:uniform(p,'shape'),color:uniform(p,'pigment'),lens:uniform(p,'lens'),view:uniform(p,'view')};
  }
  function texture(unit) {
    const t=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
    for(const dir of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dir,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    return t;
  }
  const TW=1024,TH=512;
  function setup(image,raw) {
    paint=program(geometry,materials);
    shadow=program(geometry,depth,'#define CAST\n');
    ground=program(plane,finish);
    tex=texture(0);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    gl.generateMipmap(gl.TEXTURE_2D);
    shadowTex=texture(1);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,TW,TH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    pool=gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER,pool);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,shadowTex,0);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow buffer');
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    const dv=new DataView(raw);
    let at=0;
    for(let id=0;id<26;id++){
      const n=dv.getUint16(at,true),count=dv.getUint16(at+2,true)*3;
      const shape=[4,8,12].map(i=>dv.getFloat32(at+i,true));shape.push(id);
      const pigment=id<11?colors[id].match(/../g).map(s=>parseInt(s,16)/255):null;
      at+=16;
      const vao=gl.createVertexArray();gl.bindVertexArray(vao);
      const bind=(type,bytes)=>{
        const buffer=gl.createBuffer();gl.bindBuffer(type,buffer);
        gl.bufferData(type,new Uint8Array(raw,at,bytes),gl.STATIC_DRAW);at+=bytes;
      };
      bind(gl.ARRAY_BUFFER,9*n+n%2);
      gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,true,6,0);
      gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,3,6*n);
      const v=new Int16Array(raw,at-(9*n+n%2),3*n);
      // Support points of the mesh for contact on the actual floor.
      const support=new Set();
      for(let j=0;j<(id<11?162:44);j++){
        const z=1-(2*j+1)/(id<11?162:44),r=Math.sqrt(1-z*z);
        const x=cos(j*2.39996323)*r,y=sin(j*2.39996323)*r;
        let best=-1e6,k=0;
        for(let l=0;l<v.length;l+=3){
          const d=x*v[l]+y*v[l+1]+z*v[l+2];
          if(d>best){best=d;k=l}
        }
        support.add(k);
      }
      const hull=Float32Array.from([...support].flatMap(k=>[v[k],v[k+1],v[k+2]]),a=>a/32767);
      bind(gl.ELEMENT_ARRAY_BUFFER,2*count);
      const instance=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,instance);
      for(let i=2;i<=4;i++){
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,i===4?4:3,gl.FLOAT,false,40,(i-2)*12);
        gl.vertexAttribDivisor(i,1);
      }
      models.push({id,shape,pigment,hull,count,vao,instance,list:[]});
    }
    gl.bindVertexArray(null);
    const data=new Int16Array(raw,at);
    for(let i=0;i<data.length;){
      const id=data[i++],size=[data[i++]/1e4,data[i++]/1e4,data[i++]/1e4];
      const length=14;
      const track=Float32Array.from(data.subarray(i,i+length),(v,j)=>v/(j%7<3?1024:32767));
      i+=length;
      // The lightest fragments are folded paper, with the original impulse.
      const k=actors.length;
      const paper=k>32&&(k%7===2||k%7===6);
      if(k>51&&k%3)for(let n=0;n<3;n++)size[n]*=.78;
      add(paper?20+k%6:id,size,track);
    }
    buildRidge();
    for(const p of actors)prepare(p);
    for(const m of models){
      m.values=new Float32Array(m.list.length*10);
      gl.bindBuffer(gl.ARRAY_BUFFER,m.instance);
      gl.bufferData(gl.ARRAY_BUFFER,m.values.byteLength,gl.DYNAMIC_DRAW);
      for(const [j,obj] of m.list.entries()){
        obj.now=m.values.subarray(10*j,10*j+10);
        obj.now.set(obj.size,3);
      }
    }
  }
  let seed=327017;
  const random=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const between=(a,b)=>mix(a,b,random());
  // Optical baselines of the balloon lettering, with the knots included.
  const layout=[
    [-2.36,2.49,-.116],[-.81,2.439,.092],
    [-4.11,.84,.132],[-2.84,.99,.074],[-1.70,1.10,.062],[-.596,1.15,-.045],
    [.205,1.171,-.101],[1.024,1.155,-.23],[2.063,1.08,-.093],[3.05,.947,.102],[4.192,.81,-.085]
  ];
  function add(id,size,track) {
    const letter=id<11,loose=track.length>7;
    const model=models[id];
    let x=track[0],y=track[1],z=track[2];
    let a=0;
    if(letter){
      x=layout[id][0];y=-1.41+between(-.16,.14);size[0]*=.959;size[1]*=.961;
      z=(layout[id][1]-y*sin(.394))/cos(.394);
      a=layout[id][2];
    }else if(loose){
      z=z*.693;
      y=y*.86-.24;
      if(z<.38)y-=.46;
    }
    const t=letter?.59:0;
    const home=letter?[x,y,z,cos(t)*cos(a/2),sin(t)*cos(a/2),-sin(t)*sin(a/2),cos(t)*sin(a/2)]:[x,y,z,...track.slice(3,7)];
    const p={id,home,letter,loose,size,track,model,
      phase:between(0,6.28),delay:between(0,.22)+.032*abs(x),weight:between(.63,1.15),
      r:Math.max(...size)};
    actors.push(p);model.list.push(p);
  }
  function buildRidge(){
    // Permanent interior with two crests, individually folded sheets and tied bags.
    const height=x=>.36+2.95*exp(-(((x+2.1)/1.52)**2))+2.19*exp(-(((x-1.94)/1.67)**2));
    function piece(x,y,z,d,chance){
      const id=random()<chance?20+Math.floor(random()*6):11+Math.floor(random()*9);
      const size=[d*between(.89,1.27),d*between(.85,1.26),d*between(.87,1.37)];
      const a=between(-1.55,1.55),b=between(-1.25,1.25),c=between(-1.58,1.58);
      add(id,size,[x,y,z,cos(a)*cos(b)*cos(c)+sin(a)*sin(b)*sin(c),
        sin(a)*cos(b)*cos(c)-cos(a)*sin(b)*sin(c),cos(a)*sin(b)*cos(c)+sin(a)*cos(b)*sin(c),
        cos(a)*cos(b)*sin(c)-sin(a)*sin(b)*cos(c)]);
    }
    for(let j=0;j<5;j++){
      for(let x=-4.25+random()*.23;x<=4.46;x+=between(.35,.52)){
        const peak=height(x)*[.38,.68,1,.84,.48][j]+between(-.19,.25);
        let z=0;
        while(z<peak) {
          const d=between(.34,.71);
          piece(x+between(-.14,.11),-.45+.54*j+between(-.16,.16),z+d*.405,d,.33);
          z+=d*between(.64,.92);
        }
      }
    }
    for(let j=0;j<94;j++){
      const x=between(-4.84,4.84),y=between(-1.43,.5);
      piece(x,y,0,between(.105,.395),.54);
    }
  }

// Minimum-jerk curves have zero velocity and acceleration at both ends.
  const glide=u=>(u=clamp(u),u*u*u*(10+u*(6*u-15)));
  const sweep=(u,k)=>glide(u+k*u*(1-u));
  const cap=(u,start,end)=>abs(u)<=start?u:Math.sign(u)*(start+(end-start)*tanh((abs(u)-start)/(end-start)));
  const wideTargets=[
    [-8.52,-.54],[-3.61,-4.91],[-9.73,-3.84],[-5.46,-2.83],[-2.35,-2.25],[-1.10,-5.36],
    [1.48,-1.35],[4.42,-5.35],[5.32,-1.57],[8.02,-4.13],[10.67,-.10]
  ];
  // Each object has one supported pose on the floor. Compute it once, using
  // the mesh's lower envelope. No collision solver runs during playback.
  function support(p,q){
    const hull=p.model.hull;
    const [a,b,c,d]=q;
    const x=2*(b*d-a*c)*p.size[0],y=2*(c*d+a*b)*p.size[1],z=(1-2*(b*b+c*c))*p.size[2];
    let h=0;
    for(let i=0;i<hull.length;i+=3)h=Math.min(h,x*hull[i]+y*hull[i+1]+z*hull[i+2]);
    return -h;
  }
  function prepare(p){
    const a=p.home,t=p.track,id=p.id;
    const unit=q=>{const r=hypot(...q);return q.map(x=>x/r)};
    p.from=unit(a.slice(3,7));
    a[2]=Math.max(a[2],support(p,p.from));
    if(!p.loose)return;
    const white=!p.letter;
    const u=.5+.5*sin(p.phase*2.7),v=.5+.5*cos(p.phase);
    p.leave=white?.019+.145*u+.016*abs(a[0]):[.10,.072,.062,.12,.07,.032,.081,.109,.04,.064,.057][id];
    p.flight=white?.89+.28*v+.19*p.weight+.04*a[2]:[1.32,1.21,1.11,1.03,1.19,1.24,1.06,1.31,1.18,1.055,1.15][id];
    p.slide=white?.20+.135*u:.27;
    p.gather=white?2.08+p.delay+.08*u:2.13+p.delay+(id===1?-.174:id===5?.063:0);
    p.glide=white?1.26+.26*v:1.55;
    p.height=white?.33+.93*u+.46*p.weight:.67+.34*v;
    p.to=unit(Array.from(t.slice(10,14)));
    let dot=p.from.reduce((sum,c,i)=>sum+c*p.to[i],0);
    if(dot<0){p.to=p.to.map(c=>-c);dot=-dot}
    p.omega=Math.acos(clamp(dot));
    p.invSine=p.omega<.0001?0:1/sin(p.omega);
    p.floor=support(p,p.to);
    // The projected resting position stays fixed from first contact until lift.
    p.landX=cap(a[0]+(t[7]-t[0])*1.007,10.36,14.24);
    p.landY=cap(a[1]+(t[8]-t[1])*.99-.41,3.98,6.06);
  }
  // Compute destinations away from the letter footprints before takeoff.
  // Never push an object apart from a neighbour while it is landing.
  function positionTargets(){
    for(const p of actors){
      if(!p.loose)continue;
      if(p.letter){
        [p.tx,p.ty]=wideTargets[p.id];
      }else{
        let x=p.landX,y=p.landY;
        for(let i=0;i<11;i++){
          const other=actors[i],dx=x-other.tx,dy=y-other.ty;
          const radius=(i===6?.45:.54*other.r)+p.r*.51;
          const r=hypot(dx,dy);
          if(r<radius){
            const a=Math.atan2(dy,dx);
            x=other.tx+radius*cos(a);y=other.ty+radius*sin(a);
          }
        }
        p.tx=x;p.ty=y;
      }
    }
  }
  function rotate(p,u,tilt){
    const v=p.now;
    const i=p.invSine;
    const a=i?sin((1-u)*p.omega)*i:1-u;
    const b=i?sin(u*p.omega)*i:u;
    const c=cos(tilt),s=sin(tilt);
    const w=a*p.from[0]+b*p.to[0],x=a*p.from[1]+b*p.to[1];
    const y=a*p.from[2]+b*p.to[2],z=a*p.from[3]+b*p.to[3];
    v[6]=w*c-z*s;v[7]=x*c-y*s;v[8]=y*c+x*s;v[9]=z*c+w*s;
  }
  function pose(p,t,cs,sn,co,so,focus,sx,sy){
    const a=p.home,v=p.now,id=p.id;
    let x=a[0],y=a[1],z=a[2];
    // The permanent white peaks are a single stable support.
    if(!p.loose){
      const k=back*(.38+.62*clamp(z/2.5));
      v[0]=x*(1+.035*k);v[1]=y+.57*k;v[2]=z*(1-.139*k);
      v.set(p.from,6);
      return;
    }
    const dt=t-p.leave;
    const flight=clamp(dt/p.flight);
    const returnTime=clamp((t-p.gather)/p.glide);
    const returning=returnTime>0;
    const gathered=glide(returnTime);
    const airborne=returning?returnTime:flight;
    const arc=16*airborne*airborne*(1-airborne)*(1-airborne);
    // Finish rotating before contact. Only planar translation coasts to rest.
    const orient=returning?1-gathered:sweep(clamp(flight/.965),.074);
    const settle=sweep(clamp(dt/(p.flight+p.slide)),.255);
    const travel=returning?1-gathered:settle;
    const fade=returning?1-gathered:glide(flight);
    const air=returning?1-gathered:sweep(flight,-.073);
    const direction=sin(p.phase),curl=cos(p.phase);
    const wake=push*(1-fade)*(1-fade)*p.weight;
    const twist=(returning?.21:.137)*direction*arc+wake*.04;
    rotate(p,orient,twist);
    const lean=p.letter?.135:.37;
    const current=(returning?curl:-direction)*lean;
    x=mix(x,p.tx,travel)+arc*current+wake*x*.013;
    y=mix(y,p.ty,travel)+arc*(returning?-.45:direction*.24)+wake*.057;
    const rise=p.height*(returning?1.25:.63+.47*energy);
    z=mix(z,p.floor,air)+arc*rise+Math.max(0,wake)*.065;
    if(id===1&&returning){y+=arc*.63;z+=arc*.34}
    if(id===5&&returning)y-=arc*.27;
    // Keep an airy band of negative space below the contents and above the footer.
    const pad=p.r*(p.letter?.664:.685);
    let depth=y*co+x*so;
    const ceil=((1+.021*depth*cs)/sy-pad-depth*sn+focus)/(cs+.021*sn/sy);
    if(z>ceil-.45)z=ceil-.45+.45*tanh((z-ceil+.45)/.45);
    const near=(focus-z*cs+pad-(1-.021*z*sn)/sy)/(sn+.021*cs/sy);
    if(depth<near+.43)y+=(near+.43+.43*tanh((depth-near-.43)/.43)-depth)/co;
    depth=y*co+x*so;
    const side=(1-(z*sn-depth*cs)*.021)/sx-pad;
    const along=x*co-y*so;
    x+=(cap(along,side-.85,side)-along)/co;
    v[0]=x;v[1]=y;v[2]=z;
  }

  function batch(prog) {
    for(const m of models){
      gl.bindVertexArray(m.vao);
      gl.uniform4fv(prog.shape,m.shape);
      if(m.pigment&&prog===paint)gl.uniform3fv(prog.color,m.pigment);
      gl.drawElementsInstanced(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0,m.list.length);
    }
    gl.bindVertexArray(null);
  }
  function render(){
    if(!ready||!w||!h)return;
    const t=seconds;
    back=sweep(clamp(t/1.53),.233)*(1-glide((t-2.14)/1.98));
    orbit=.063*back;
    const angle=.394+back*.205;
    const focus=mix(1.588,-.21,back);
    const span0=Math.min(w/11.47,h/6.15,105);
    const span1=Math.min(w/26.15,h/10.86,74);
    const scale=span0*span1/mix(span1,span0,back);
    const sx=2*scale/w,sy=2*scale/h;
    const cs=cos(angle),sn=sin(angle),co=cos(orbit),so=sin(orbit);
    // Keep trajectories in a common stage. Only the camera framing responds to screen size.
    const motionX=2/mix(11.47,26.15,back);
    for(const p of actors)pose(p,t,cs,sn,co,so,focus,motionX,motionX/.6);
    for(const m of models){
      gl.bindBuffer(gl.ARRAY_BUFFER,m.instance);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,m.values);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,pool);
    gl.viewport(0,0,TW,TH);
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);
    gl.useProgram(shadow.p);batch(shadow);
    gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clearColor(253/255,252/255,251/255,1);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    for(const prog of [ground,paint]){
      gl.useProgram(prog.p);
      gl.uniform4f(prog.view,sin(angle),cos(angle),sin(orbit),cos(orbit));
      gl.uniform4f(prog.lens,sx,sy,focus,.021);
      if(prog===ground)gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      else{gl.enable(gl.DEPTH_TEST);batch(paint)}
    }
  }

  function resize(){
    w=document.documentElement.clientWidth;h=stage.clientHeight;
    if(!w||!h)return;
    if(film){
      film.style.width=Math.min(w,h*11.47/6.15,1204)+'px';
      return;
    }
    if(actors.length)positionTargets();
    ratio=Math.min(devicePixelRatio||1,2.7,2350/w,Math.sqrt(2350000/(w*h)));
    const width=Math.round(w*ratio),height=Math.round(h*ratio);
    if(width!==canvas.width||height!==canvas.height){
      canvas.width=width;canvas.height=height;canvas.style.width=w+'px';
      render();
    }
  }
  function stop(){
    cancelAnimationFrame(job);job=last=push=velocity=idle=0;
    seconds=energy=goal=impulse=0;
    stage.dataset.motion='rest';
    if(film){film.pause();if(film.readyState>0)film.currentTime=0;return}
    render();
  }
  function frame(now){
    const dt=clamp((now-last)*.001,.001,.056);last=now;
    // Wheel events form a single damped pressure wave, independent of frame rate.
    const n=Math.ceil(dt*120);
    for(let i=0;i<n;i++){
      velocity+=(impulse-52*push-14.6*velocity)*dt/n;
      push+=velocity*dt/n;
      impulse*=exp(-dt/n*14);
    }
    if(goal){
      energy=mix(energy,goal,1-exp(-dt*8.5));
      seconds+=dt*(.905+.095*energy);
      if(seconds>4.18){seconds=energy=goal=0}
    }
    idle=(!goal&&abs(velocity)<.01&&abs(push)<.002&&abs(impulse)<.03)?idle+dt:0;
    if(idle>.08){stop();return}
    render();
    job=requestAnimationFrame(frame);
  }
  function start(){
    if(job||!active||!ready||document.hidden||reduced.matches)return;
    last=performance.now();idle=0;stage.dataset.motion='moving';
    job=requestAnimationFrame(frame);
  }
  const gap=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight-scrollY);
  function arrive(force,t){
    if(reduced.matches||document.hidden)return;
    if(!active||!ready){pending=force;impactTime=t;return}
    if(film){
      if(stage.dataset.motion==='moving')return;
      impactTime=t;stage.dataset.motion='moving';
      film.playbackRate=.905+.095*force;
      const attempt=film.play();
      if(attempt)attempt.catch(()=>{if(film.paused)stage.dataset.motion='rest'});
      return;
    }
    if(goal){
      // One gesture never restarts the motion or unsettles a landed piece.
      if(seconds<.46)goal=Math.max(goal,force);
      return;
    }
    seconds=0;energy=goal=force;
    impulse=force*51;
    impactTime=t;start();
  }
  let speed=0,lastInput=-1e4,distance=0,fired=false;
  function scroll(){
    const t=performance.now(),dt=Math.max(9,t-lastScroll),delta=scrollY-previous;
    lastScroll=t;previous=scrollY;
    if(!delta||reduced.matches||document.hidden)return;
    const remaining=gap();
    if(remaining>2&&(!active||!ready))return;
    speed=Math.max(speed*exp(-dt/165),clamp(abs(delta)/Math.min(70,dt)/2.3));
    if(remaining<=2&&delta>0&&t-impactTime>360){
      fired=true;lastInput=t;
      arrive(.46+.54*speed,t);speed=0;
    }else if(!film&&!goal&&active&&ready&&t-impactTime>150){
      const near=clamp(1-remaining/(h+60));
      if(!near)return;
      impulse=clamp(impulse+clamp(delta,-124,124)*near*.52,-98,110);
      start();
    }
  }
  // Accept a fresh wheel gesture at the boundary, never individual wheel ticks.
  function pressed(d){
    if(d<=0||reduced.matches||gap()>2)return;
    const t=performance.now(),dt=t-lastInput;
    if(dt>176){distance=0;fired=false}
    lastInput=t;
    distance=d+distance*exp(-dt/100);
    if(!fired&&distance>10&&t-impactTime>310){
      fired=true;arrive(clamp(.38+distance/145),t);
    }else if(goal&&t-impactTime<230){
      goal=Math.max(goal,clamp(.33+distance/196));
    }
  }
  let touch=null;
  function flush(){
    if(!ready||!active||!pending)return;
    const e=pending;pending=0;
    if(performance.now()-impactTime<3500&&gap()<3)arrive(e,performance.now());
  }
// Devices without WebGL2 use a render of this exact scene, not a second simulation.
  function fallback(){
    if(film)return;
    cancelAnimationFrame(job);job=0;
    seconds=goal=energy=push=velocity=impulse=0;
    ready=false;
    stage.dataset.motion='rest';
    stage.dataset.renderer='render-36';
    film=document.createElement('video');
    film.setAttribute('aria-hidden','true');
    film.muted=film.defaultMuted=film.playsInline=true;
    film.preload=reduced.matches?'none':'auto';
    film.poster=path('floor-start-36.webp');
    film.src=path('floor-same-36.mp4');
    on(film,'ended',stop);
    on(film,'error',()=>{stage.dataset.motion='rest';film.style.background='center / cover no-repeat url("'+film.poster+'")'});
    canvas.replaceWith(film);
    resize();
    ready=true;
    flush();
  }
  async function sculpture(){
    if('DecompressionStream' in window){
      try{
        const r=await fetch(path('sculpture-33.bin'));
        if(!r.ok||!r.body)throw Error('Missing stream');
        const buf=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        if(buf.byteLength===768404)return buf;
      }catch{ /* A webview may not implement gzip streams. */ }
    }
    const r=await fetch(path('sculpture-raw-36.bin'));
    if(!r.ok)throw Error('Model unavailable');
    const buf=await r.arrayBuffer();
    if(buf.byteLength!==768404)throw Error('Incomplete geometry');
    return buf;
  }
  async function load(){
    try{
      const opt={alpha:false,antialias:true,stencil:false,depth:true};
      gl=canvas.getContext('webgl2',opt)||canvas.getContext('webgl2',{...opt,antialias:false});
      if(!gl)return fallback();
      gl.clearColor(253/255,252/255,251/255,1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      on(canvas,'webglcontextlost',fallback);
      const img=new Image();
      const loaded=new Promise((yes,no)=>{img.onload=yes;img.onerror=no});
      img.src=path('film-33.webp');
      const [raw]=await Promise.all([sculpture(),loaded]);
      if(film)return;
      setup(img,raw);
      resize();ready=true;render();
      stage.dataset.renderer='webgl-36';
      flush();
    }catch(err){
      console.warn('Using the rendered sculpture',err);
      fallback();
    }
  }

  on(window,'scroll',scroll);
  on(window,'wheel',e=>{if(!e.ctrlKey)pressed(e.deltaY*(e.deltaMode===1?17:e.deltaMode===2?innerHeight:1))});
  on(window,'touchstart',e=>{touch=e.touches.length===1?e.touches[0].clientY:null;lastInput=-1e4});
  on(window,'touchmove',e=>{
    if(e.touches.length!==1||touch===null){touch=null;return}
    const y=e.touches[0].clientY;
    pressed(touch-y);touch=y;
  });
  on(window,'touchend',()=>{touch=null});
  on(window,'touchcancel',()=>{touch=null});
  on(window,'resize',resize);
  on(document,'visibilitychange',()=>{if(document.hidden)stop()});
  on(reduced,'change',stop);
  if('ResizeObserver' in window){
    sizeWatch=new ResizeObserver(resize);sizeWatch.observe(stage);
  }
  if('IntersectionObserver' in window){
    warm=new IntersectionObserver(([e])=>{
      if(e.isIntersecting){warm.disconnect();load()}
    },{rootMargin:'1500px 0px'});
    watch=new IntersectionObserver(([e])=>{
      active=e.isIntersecting;
      if(!active&&(job||film))stop();
      if(active)flush();
    },{rootMargin:'65px 0px'});
    warm.observe(stage);watch.observe(stage);
  }else{active=true;load()}
})();
