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
  const across=[0,-.69,0,-.89,.59,.22,.71,.12,.34,-.51,0];
  const away=[1.21,.17,-.55,1.06,.02,-.29,0,.03,.92,-.88,1.51];
  const path=file=>new URL(file,base);
  const signals=new AbortController();
  const on=(t,name,fn)=>t.addEventListener(name,fn,{passive:true,signal:signals.signal});
  let gl,w,h,room,ratio,job=0,active=false,ready=false,warm,watch,sizeWatch;
  let previous=scrollY,lastScroll=performance.now(),impactTime=-1e4;
  let pending=0,energy=0,goal=0,seconds=0,impulse=0,push=0,velocity=0;
  let last=0,idle=0,cycle=0,blend=0,back=0,orbit=0,prevBack=0,prevOrbit=0;
  const models=[],actors=[];
  const uniform=(p,n)=>gl.getUniformLocation(p,n);
  const colors=['f38d83','f399ac','eda7b9','ef8376','efa1b3','e7849b','ed98ab','f48d80','e98da7','ec90ab','f68880'];
  let paint,shadow,ground,pool,shadowTex,tex;
  const [common,geometry,depth,materials,plane,finish]=["// Shared camera. World is Z-up. The floor and the objects are in the same frustum.\nuniform vec4 view;   // sin(pitch), cos(pitch), sin(orbit), cos(orbit)\nuniform vec4 lens;   // scale x/y, focus, inverse focal length\nvec4 project(vec3 w) {\n  vec2 xy=mat2(view.w,view.z,-view.z,view.w)*w.xy;\n  float up=xy.y*view.x+w.z*view.y-lens.z;\n  float toward=w.z*view.x-xy.y*view.y;\n  return vec4(xy.x*lens.x,up*lens.y,-toward*.038,1.-toward*lens.w);\n}\nvec2 castUV(vec3 p){\n  return .5+(p.xy+p.z*vec2(.37,.455))/vec2(36.,20.);\n}\n","layout(location=0) in vec3 point;\nlayout(location=1) in vec3 normal;\nlayout(location=2) in vec3 center;\nlayout(location=3) in vec3 radii;\nlayout(location=4) in vec4 q; // wxyz\nuniform vec4 shape;\nout vec3 pos;\nout vec3 N;\nout vec3 local;\nvec3 rotate(vec3 a) {\n  return a+2.*cross(q.yzw,cross(q.yzw,a)+q.x*a);\n}\nvoid main() {\n  pos=center+rotate(point*radii);\n#ifdef CAST\n  gl_Position=vec4(castUV(pos)*2.-1.,0.,1.);\n#else\n  N=rotate(normal*shape.xyz/radii);\n  local=point*shape.xyz;\n  gl_Position=project(pos);\n#endif\n}\n","in vec3 pos;\nout vec4 frag;\nuniform vec4 shape;\nvoid main(){\n  float z=max(0.,pos.z);\n  // Height-dependent umbra, diffused shadow, reflected tint, blocker height.\n  frag=vec4(exp(-z*7.6),exp(-z*.84),step(shape.w,10.5)*(.16+.84*exp(-z*1.67)),min(z/8.,1.));\n}\n","uniform sampler2D skin;\nuniform sampler2D shade;\nuniform vec4 shape;\nuniform vec3 pigment;\nin vec3 pos;\nin vec3 local;\nin vec3 N;\nout vec4 frag;\nfloat sampleBlock(vec2 uv,float z) {\n  float top=textureLod(shade,uv,0.).a*8.;\n  return smoothstep(.063,.38,top-z);\n}\nvoid main() {\n  vec3 n=normalize(N);\n  vec3 eye=vec3(-view.z*view.y,-view.w*view.y,view.x);\n  float facing=dot(n,eye);\n  if(facing<0.)n=-n;\n  float rim=1.-abs(facing);\n  vec3 key=normalize(vec3(-.71,-.58,1.));\n  vec3 fill=normalize(vec3(.86,.43,.68));\n  float d=dot(n,key), f=dot(n,fill);\n  vec2 uv=castUV(pos);\n  vec2 off=vec2(.0031,.0055);\n  float blocked=(sampleBlock(uv+off,pos.z)+sampleBlock(uv-off,pos.z)\n               +sampleBlock(uv+vec2(-off.x,off.y),pos.z)+sampleBlock(uv+vec2(off.x,-off.y),pos.z))*.25;\n  float foot=exp(-max(pos.z,0.)*9.);\n  vec3 refl=reflect(-eye,n);\n  vec3 col;\n  if(shape.w<10.5) {\n    vec2 cell=vec2(mod(shape.w,4.),floor(shape.w*.25));\n    vec4 print=texture(skin,(cell+.5+local.xy*vec2(.4675,-.4675))/vec2(4.,3.));\n    col=mix(pigment,print.rgb,print.a*.94);\n    // Keep the chroma of the title across the shaded side of each balloon.\n    col.g-=.066*(1.-smoothstep(.67,.89,col.g));\n    col.b-=.047*(1.-smoothstep(.65,.94,col.b));\n    // Softbox, long edge light, and transmitted light on the film.\n    float soft=pow(max(0.,dot(refl,normalize(vec3(-.61,-.58,.71)))),13.);\n    float strip=pow(max(0.,dot(refl,normalize(vec3(.62,-.52,.83)))),46.);\n    float edge=rim*rim*(.37+.63*max(n.z,0.));\n    col+=vec3(.068,.135,.129)*(d-.51)+vec3(.045,.037,.033)*f;\n    col-=vec3(.157,.098,.096)*(foot+.45*blocked);\n    col=mix(col,vec3(1.,.992,.979),min(.75,.22*edge+.179*soft+.295*strip));\n    float sheen=exp(-abs(refl.x+.42*refl.z-.045)*24.)*smoothstep(.29,.97,refl.z);\n    col+=vec3(.023,.002,.003)+sheen*vec3(.10,.18,.17);\n  } else {\n    // Paper, milk-white polymer and a very small amount of reflected coral.\n    float gloss=pow(max(0.,dot(refl,key)),11.);\n    float bright=.914+.1*d+.043*f+.018*n.z+.014*rim+.052*gloss;\n    float ambient=smoothstep(.04,.84,8.*textureLod(shade,uv,3.).a-pos.z);\n    bright-=.103*blocked+.141*foot+.057*ambient;\n    float bleed=textureLod(shade,uv,3.8).b*min(1.,.28+blocked*.64+ambient*.34);\n    col=vec3(bright)+vec3(.009,.002,-.006)+vec3(.19,-.148,-.094)*bleed;\n  }\n  frag=vec4(col,1.);\n}\n","out vec3 pos;\nvoid main(){\n  pos=vec3((vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.)*vec2(44.,19.),0.);\n  gl_Position=project(pos);\n}\n","uniform sampler2D shade;\nin vec3 pos;\nout vec4 frag;\nvoid main(){\n  vec2 uv=castUV(pos);\n  vec4 a=textureLod(shade,uv,1.05);\n  vec4 b=textureLod(shade,uv,2.4);\n  vec4 c=textureLod(shade,uv,3.8);\n  vec4 cloud=textureLod(shade,uv,5.);\n  float halo=cloud.a*min(1.,cloud.a*7.);\n  float density=.405*a.r+.14*b.g+.094*c.g+.076*c.a+.088*halo;\n  vec3 bg=vec3(253.,252.,251.)/255.;\n  float fade=(1.-smoothstep(.41,.498,abs(uv.x-.5)))*(1.-smoothstep(.365,.49,abs(uv.y-.5)));\n  vec3 indirect=vec3(.114,-.048,-.018)*(c.b*.77+cloud.b*.6+b.b*.33);\n  vec3 floorColor=bg+(indirect-vec3(.959,.99,1.)*density)*fade;\n  frag=vec4(floorColor,1.);\n}\n"];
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
      const length=(id<11?65:33)*7;
      const track=Float32Array.from(data.subarray(i,i+length),(v,j)=>v/(j%7<3?1024:32767));
      i+=length;
      // The lightest fragments are folded paper, with the original impulse.
      const k=actors.length;
      const paper=k>32&&(k%7===2||k%7===6);
      if(k>51&&k%3)for(let n=0;n<3;n++)size[n]*=.78;
      add(paper?20+k%6:id,size,track);
    }
    buildRidge();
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
      prev:new Float32Array(10),q:new Float32Array(7),r:Math.max(...size)};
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

  function sample(p,f) {
    // Hermite interpolation of the rigid-body solve. The sign of each quaternion
    // was matched to the previous one at export to avoid a flip at half a turn.
    const a=p.track,out=p.q;
    const t=clamp(f,0,64)*(p.letter?1:.5);
    const i=Math.floor(t),u=t-i,j=i*7;
    const k=Math.min(a.length-7,j+7),l=Math.max(0,j-7),m=Math.min(a.length-7,k+7);
    for(let n=0;n<7;n++){
      const b=a[j+n],c=a[k+n],d=(c-a[l+n])*.5,e=(a[m+n]-b)*.5;
      out[n]=b+u*(d+u*(3*(c-b)-2*d-e+u*(2*(b-c)+e+d)));
    }
    return out;
  }
  function contact(p){
    const v=p.now,hull=p.model.hull;
    const a=v[6],b=v[7],c=v[8],d=v[9];
    const x=2*(b*d-a*c)*v[3],y=2*(c*d+a*b)*v[4],z=(1-2*(b*b+c*c))*v[5];
    let h=0;
    for(let i=0;i<hull.length;i+=3)h=Math.min(h,x*hull[i]+y*hull[i+1]+z*hull[i+2]);
    return -h;
  }
  const cap=(u,start,end)=>abs(u)<=start?u:Math.sign(u)*(start+(end-start)*tanh((abs(u)-start)/(end-start)));
  function pose(p,f,drawback,angle,orbit,focus,sx,sy){
    const a=p.home,v=p.now,id=p.id,x0=a[0],y0=a[1],z0=a[2];
    let x=x0,y=y0,z=z0;
    const amplitude=p.weight;
    const clock=seconds*(.985+.025*amplitude);
    const wake=sin(push*.9)*amplitude;
    if(p.loose){
      const returnDelay=id===1?-.169:id===5?.048:0;
      const ret=ease((clock-1.65-p.delay-returnDelay)/(p.letter?1.31:1.13));
      const release=ease(f/12);
      const q=sample(p,f);
      const lift=4*ret*(1-ret);
      const kick=energy*mix(.74,1,room);
      const roll=release*(1-ret);
      const out=p.letter?1:.91;
      const dx=q[0]-p.track[0];
      const width=mix(.52,1,room)*(.69+.48*kick);
      x+=dx*width*(1-ret)*out;
      x+=lift*(p.letter?.135:.29+.44*amplitude)*sin(p.phase+ret*2.7+cycle*.6);
      if(!p.letter)x=cap(x,11.8,15.7);
      const toward=p.letter?1.55:1.22;
      const offset=q[1]-p.track[1];
      const dz=p.letter?-toward*(.49+.46*energy):-.53;
      const drift=sin(p.phase+cycle*1.35);
      y+=offset*(1-ret)*(.76+.31*energy)+roll*(dz+.29*drift);
      if(p.letter){
        x+=roll*across[id];
        y+=roll*away[id];
      }
      y-=lift*(p.letter?.68:.34);
      if(id===1)y+=lift*.75;
      if(id===5)y-=lift*.3;
      y=y<0?cap(y,4.23,6.42):cap(y,3.8,6.54);
      const change=(1-ret)*ease(f/23);
      z=mix(z0,q[2],change)+(q[2]-p.track[2])*(1-ret-change);
      z+=sin(Math.PI*clamp((f-1)/26))*(.26+.73*energy)*amplitude;
      z+=lift*(p.letter?1.27:1.16)*(.54+.68*amplitude+.34*drift);
      // The return follows a separate arc. It never rewinds the collision.
      const turn=ease(f/11)*(1-ret);
      let sign=1;
      if(ret>0&&a[3]*q[3]+a[4]*q[4]+a[5]*q[5]+a[6]*q[6]<0)sign=-1;
      for(let d=3;d<7;d++)v[d+3]=mix(a[d]*sign,q[d],turn);
      if(id===1)z+=lift*.44;
      const spin=.24*lift*drift+wake*.115*sin(p.phase)*amplitude;
      const c=cos(spin),s=sin(spin),qw=v[6],qx=v[7];
      v[6]=qw*c-v[9]*s;v[7]=qx*c-v[8]*s;
      v[8]=v[8]*c+qx*s;v[9]=v[9]*c+qw*s;
      x+=wake*(x0*.035+.058*drift);
      z+=wake*(p.letter?.16:.23)+abs(wake)*roll*.26;
      y-=wake*(p.letter?.15:.21);
    }else{
      // The pile yields at the front. Its back edge stays in place.
      const wave=drawback*(.38+.62*clamp(z0/2.5));
      y+=wave*.66;
      z*=1-wave*.19;
      z+=wake*.045*z0;
      x*=1+wave*.04;
      for(let d=3;d<7;d++)v[d+3]=a[d];
    }
    if(blend>0){
      const prev=p.prev;
      x=mix(x,prev[0],blend);y=mix(y,prev[1],blend);z=mix(z,prev[2],blend);
      const s=v[6]*prev[6]+v[7]*prev[7]+v[8]*prev[8]+v[9]*prev[9]<0?-1:1;
      for(let j=6;j<10;j++)v[j]=mix(v[j],prev[j]*s,blend);
    }
    const inv=1/hypot(v[6],v[7],v[8],v[9]);
    for(let j=6;j<10;j++)v[j]*=inv;
    if(z<p.r)z=Math.max(z,contact(p));
    if(p.loose){
      // Softly curve the far and near edges of the playing area into the shot.
      const pad=p.r*(p.letter?.67:.651);
      const depth=y*cos(orbit)+x*sin(orbit);
      const perspective=1-(z*sin(angle)-depth*cos(angle))*.021;
      const top=perspective/sy-pad;
      const hi=depth*sin(angle)+z*cos(angle)-focus;
      if(hi>top-.38)z-=(hi-cap(hi,top-.38,top))/cos(angle);
      if(hi<.36-top)y+=(cap(hi,top-.36,top)-hi)/sin(angle);
      const side=perspective/sx-pad;
      const along=x*cos(orbit)-y*sin(orbit);
      x+=(cap(along,side-.92,side)-along)/cos(orbit);
    }
    v[0]=x;v[1]=y;v[2]=z;
    // Keep loose pieces from cutting through the film. The lower surface of
    // each mesh has already been supported on the floor above.
    if(!p.loose)return;
    const r=p.letter?(id===6?.30:p.r*.417):p.r*.362;
    for(let i=0;i<Math.min(id,11);i++){
      const other=actors[i],u=other.now;
      const dx=v[0]-u[0],dy=v[1]-u[1],dz=v[2]-u[2];
      const sum=r+(i===6?.30:other.r*.417);
      const d2=dx*dx+dy*dy+dz*dz;
      if(d2>=sum*sum)continue;
      const d=Math.sqrt(d2);
      const move=(sum-d)/Math.max(d,.16);
      v[0]+=dx*move;
      v[1]+=dy*move;
      if(dz>0||v[2]>p.r)v[2]+=dz*move;
      if(v[2]<p.r)v[2]=Math.max(v[2],contact(p));
    }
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
    const f=t*34.8+1.50*sin(t*4.08)-2.11*sin(Math.PI*clamp(t/.54));
    back=mix(ease(f/34)*(1-ease((t-1.93)/1.45)),prevBack,blend);
    orbit=mix(back*sin(1.64*t-.89)*.096,prevOrbit,blend);
    const angle=.394+back*mix(.223,.205,room);
    const focus=mix(1.588,-.21,back);
    const span0=Math.min(w/11.47,h/6.15,105);
    const span1=Math.min(w/mix(17.45,26.15,room),h/10.86,74);
    const scale=span0*span1/mix(span1,span0,back);
    const sx=2*scale/w,sy=2*scale/h;
    for(const p of actors)pose(p,f,back,angle,orbit,focus,sx,sy);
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
    room=ease((w/h-1.72)/.91);
    ratio=Math.min(devicePixelRatio||1,2.7,2350/w,Math.sqrt(2350000/(w*h)));
    const width=Math.round(w*ratio),height=Math.round(h*ratio);
    if(width!==canvas.width||height!==canvas.height){
      canvas.width=width;canvas.height=height;canvas.style.width=w+'px';
      render();
    }
  }
  function stop(){
    cancelAnimationFrame(job);job=last=push=velocity=idle=0;
    seconds=energy=goal=impulse=blend=0;
    stage.dataset.motion='rest';
    render();
  }
  function frame(now){
    const dt=clamp((now-last)*.001,.001,.056);last=now;
    // Wheel events form a single damped pressure wave, independent of frame rate.
    const n=Math.ceil(dt*120);
    for(let i=0;i<n;i++){
      velocity+=(impulse-78*push-10.5*velocity)*dt/n;
      push+=velocity*dt/n;
      impulse*=exp(-dt/n*14);
    }
    if(goal){
      energy=mix(energy,goal,1-exp(-dt*8.5));
      seconds+=dt*(.926+.074*energy);
      if(blend)blend=1-ease(seconds/.58);
      if(seconds>3.44){seconds=energy=goal=blend=0}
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
    if(goal&&seconds<1.38){
      goal=Math.max(goal,force);impulse=Math.min(145,impulse+force*79);
    }else{
      if(goal){for(const p of actors)p.prev.set(p.now);prevBack=back;prevOrbit=orbit;blend=1}
      seconds=0;energy=goal=force;cycle++;
      impulse=force*83;
    }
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
    }else if(active&&ready&&t-impactTime>150){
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
    if(performance.now()-impactTime<1450&&gap()<3)arrive(e,performance.now());
  }
  function fallback(){
    signals.abort();watch?.disconnect();warm?.disconnect();sizeWatch?.disconnect();
    cancelAnimationFrame(job);ready=false;
    const copy=document.createElement('canvas');
    copy.setAttribute('aria-hidden','true');canvas.replaceWith(copy);
    stage.dataset.motion='rest';
    const cl=document.createElement('script');cl.src=path('floor-31.js');document.head.append(cl);
  }
  async function load(){
    try{
      if(!('DecompressionStream' in window))return fallback();
      gl=canvas.getContext('webgl2',{alpha:false,antialias:true,stencil:false,depth:true});
      if(!gl)return fallback();
      gl.clearColor(253/255,252/255,251/255,1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      on(canvas,'webglcontextlost',fallback);
      const img=new Image();
      img.src=path('gossamer-32.webp');
      const [raw]=await Promise.all([fetch(path('sculpture-32.bin')).then(r=>{
        if(!r.ok)throw Error('Sculpture unavailable');
        return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      }),img.decode()]);
      if(signals.signal.aborted)return;
      setup(img,raw);
      resize();ready=true;render();flush();
    }catch(err){
      console.warn('Using alternate views of the sculpture',err);
      if(!signals.signal.aborted)fallback();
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
      if(!active&&job)stop();
      if(active)flush();
    },{rootMargin:'65px 0px'});
    warm.observe(stage);watch.observe(stage);
  }else{active=true;load()}
})();
