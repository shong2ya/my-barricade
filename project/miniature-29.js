/* Original poster meshes. Objects are positioned in the landscape render's
   1024 x 620 frame. The camera widens only during the cascade. */
(()=>{
'use strict';
const stage=document.querySelector('.mountain');
if(!stage||!window.IntersectionObserver)return;
const image=stage.querySelector('img'),canvas=stage.querySelector('canvas'),source=new URL('film-29.bin',document.currentScript.src);
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),layout={"words":[[179,139,152,152],[321,162,156,141],[58,322,139,112],[177,347,146,118],[294,322,114,111],[392,277,110,129],[498,259,68,136],[554,267,110,96],[656,278,110,105],[727,336,145,114],[864,329,109,113]],"colors":[[226,129,123],[224,139,159],[217,156,171],[207,94,87],[204,119,143],[200,92,116],[212,134,151],[217,113,103],[208,127,147],[197,104,129],[213,131,118]],"points":[[879,468,27],[800,238,26],[524,238,22],[279,546,17],[444,437,24],[655,491,27],[456,190,31],[335,314,26],[318,555,14],[557,384,28],[276,139,31],[337,208,22],[503,423,30],[660,211,30],[431,271,22],[787,283,31],[381,305,29],[722,412,26],[623,409,23],[256,267,25],[456,408,33],[285,486,30],[649,306,22],[753,209,33],[699,280,23],[621,366,27],[517,466,31],[571,409,25],[939,494,34],[350,160,29],[710,452,33],[776,254,28],[400,514,14],[617,513,15],[877,334,22],[658,279,25],[258,462,24],[179,319,26],[797,210,30],[111,474,28],[658,351,28],[772,337,28],[461,503,31],[416,531,17],[624,490,23],[281,275,23],[324,122,32],[171,507,23],[760,388,26],[420,396,23],[490,535,13],[127,510,14],[578,263,30],[132,458,25],[546,484,34],[869,393,29],[179,267,32],[159,528,17],[302,427,25],[474,301,33],[963,455,30],[708,177,31],[682,530,14],[666,437,24],[300,313,31],[363,530,18],[246,181,32],[491,265,25],[781,521,14],[857,287,29],[885,435,25],[417,513,19],[308,168,28],[766,495,23],[522,551,17],[102,428,31],[174,430,29],[493,382,26],[622,255,27],[212,352,28],[330,255,27],[60,436,27],[983,483,32],[286,522,17],[820,318,28],[548,263,30],[826,482,29],[715,363,27],[457,469,27],[70,510,15],[890,498,30],[718,231,31],[289,339,25],[545,292,22],[732,159,28],[97,345,31],[414,443,28],[324,470,25],[224,478,31],[216,567,17],[504,491,23],[196,505,26],[474,553,15],[303,513,15],[171,542,14],[374,368,26],[289,107,23],[584,435,30],[373,438,31],[849,437,17],[142,335,18],[388,461,16],[733,468,14],[292,391,21],[662,259,14],[853,460,17],[250,363,20],[361,498,20],[159,543,10],[538,364,19],[941,430,21],[825,261,17],[645,230,16],[299,86,15],[612,386,14],[529,505,19],[614,449,16],[761,363,18],[912,484,22],[346,481,20],[556,433,17],[599,515,11],[636,436,21],[74,540,12],[327,94,18],[742,328,21],[326,277,18],[223,169,14],[920,456,20],[319,522,10],[257,540,13],[340,180,16],[483,455,21],[392,342,18],[276,308,16],[803,535,10],[201,307,20],[299,548,12],[569,503,18],[746,436,15],[190,465,23],[276,513,9],[830,456,18],[689,418,20],[243,531,12],[385,485,16],[681,237,16],[449,283,16],[922,341,15],[225,305,18],[585,514,13],[694,374,16],[100,517,9],[757,416,18],[200,327,20],[427,190,21],[663,242,15],[251,491,20],[496,239,20],[795,462,20],[444,253,16],[90,451,15],[154,470,21],[788,532,11],[328,503,22],[774,197,14],[241,515,10],[437,482,14],[389,501,15],[268,533,9],[507,283,16],[813,448,18],[737,269,17],[433,551,10],[594,391,22],[708,390,14],[581,379,14],[763,299,21],[186,406,16],[659,469,15],[681,485,20],[304,535,10],[744,499,20],[256,525,11],[780,443,17],[644,516,8],[155,311,22],[243,326,19],[617,215,23],[72,465,16],[669,407,16],[541,417,14],[339,140,15],[153,493,18],[220,526,10],[348,125,15],[69,399,15],[336,352,20],[681,170,21],[780,311,21],[214,514,8],[369,470,22],[645,416,17],[439,565,10],[648,451,17],[245,300,18],[782,478,17],[554,456,21],[429,523,9],[655,516,11],[413,232,16],[854,350,17],[106,532,9],[687,254,18],[819,512,12],[488,475,18],[190,289,17],[527,389,20],[255,557,8],[308,104,16],[627,335,15],[377,537,9],[115,514,9],[385,546,11],[458,268,19],[438,388,14],[332,429,20],[297,125,16],[753,283,16],[347,445,21],[434,457,15],[320,190,22],[136,481,14],[670,516,11],[862,316,17],[877,518,11],[735,383,23],[728,211,14],[842,503,15],[693,201,16],[796,176,16],[864,448,14],[614,466,17],[502,347,18],[229,505,19],[379,524,11],[269,326,9],[670,378,13],[237,435,8],[933,513,6],[725,277,9],[738,181,12],[865,417,13],[764,233,13],[808,496,15],[536,347,10],[869,512,7],[496,442,10],[306,477,12],[754,450,8],[220,542,5],[74,481,9],[396,181,12],[391,522,6],[604,431,11],[675,503,14],[802,526,6],[249,442,14],[42,500,15],[343,464,14],[842,319,12],[402,482,12],[307,279,15],[848,488,9],[149,438,14],[611,318,11],[391,416,11],[755,164,16],[737,456,12],[639,208,12],[865,491,13],[362,514,6],[773,176,12],[465,439,9],[694,237,9],[119,524,5],[675,198,9],[188,393,9],[822,232,16],[767,435,13],[289,444,15],[273,335,8],[60,553,6],[359,309,9],[558,324,14],[183,542,7],[580,361,13],[464,252,10],[44,530,9],[134,534,5],[427,415,14],[508,399,10],[774,537,6],[251,313,8],[144,384,16],[210,536,9],[682,213,10],[665,532,6],[946,465,10],[435,501,12],[74,413,13],[541,512,8],[797,486,13],[708,266,9],[742,250,15],[323,444,15],[720,489,15],[311,77,11],[350,245,16],[680,383,8],[79,557,8],[971,408,16],[233,456,13],[57,534,7],[376,513,5],[158,356,9],[636,382,14],[753,470,16],[302,457,16],[699,404,11],[94,538,5],[504,307,9],[253,202,12],[900,460,15],[811,523,9],[113,528,6],[280,461,15],[732,193,10],[278,376,14],[494,311,11],[346,524,7],[837,304,12],[640,402,11],[233,282,16],[524,408,15],[559,338,12],[218,320,8],[170,485,12],[814,289,9],[961,495,10],[349,532,8],[395,319,10],[584,455,10],[304,139,12],[845,473,9],[114,498,10],[781,228,13],[598,459,10],[400,258,12],[638,248,8],[307,554,7],[843,267,13],[538,428,9],[448,213,13],[806,277,10],[176,297,9],[149,541,5],[586,501,12],[267,218,16],[351,429,13],[365,135,8],[630,471,12],[582,483,10],[495,401,12],[240,348,12],[403,303,14]]};
const clamp=x=>Math.max(0,Math.min(x,1)),smooth=x=>clamp(x)**2*(3-2*clamp(x));

let seed=112,random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let model,display,loading,visible=false,ran=false,timer=0,frameID=0,start=0,last=0,span=1;
function decode(bin){
 const data=new DataView(bin);let o=0;
 return Array.from({length:20},(_,i)=>{
  const n=data.getUint16(o,true),m=data.getUint16(o+2,true)*3,depth=data.getFloat32(o+4,true);o+=8;
  const p=new Uint8Array(bin,o,n*3);o+=3*n;
  const normal=new Int8Array(bin,o,n*3);o+=3*n;
  const indices=new Uint16Array(bin,o,m);o+=m*2;
  return {p,normal,indices,n,depth,objects:[],index:i};
 });
}
function build(){
 const parts=[];
 function add(mesh,x,y,w,h,letter){
  const u=(x-512)/480,v=(520-y)/450;
  const sign=u+.23*(random()-.5)>0?1:-1;
  const tilt=letter?0:(random()-.5)*5.5;
  const z0=letter?70+random()*16:-75+random()*85;
  const z1=letter?([-44,-55,80,113,99,-62,91,-40,106,-50,118][mesh.index]+random()*18):random()*390-192;
  const p={mesh,x:x-512,y,z0,z1,w,h,depth:w*mesh.depth,letter,tilt,
    landing:letter?[-.71,-.285,-.906,-.515,-.092,.107,.253,.41,.562,.735,.921][mesh.index]:0,
    lag:.04+.23*Math.abs(u)+.17*random()+.055*v,
    jump:(letter?72:120)+random()*(letter?90:245),gravity:letter?1150+random()*330:1650+random()*640,
    spread:letter?u*.88+sign*.04+(random()-.5)*.064:u*.66+(random()-.5)*.65+sign*.19,
    scale:letter?.8+random()*.13:.63+random()*.38,
    rx:letter?(random()-.5)*1.08:random()*1.7-1,
    ry:letter?(random()-.5)*1.8:random()*2-1,
    rz:letter?sign*(.26+random()*.73):sign*(.6+random()*.85),
    spin:letter?(.8+random()*.8):(2.9+random()*4.7),
    settle:2.17+Math.abs(u)*.36+random()*.33+(letter?.05:0),
    duration:.84+.42*random()+.22*v,
    lift:letter?65+random()*84:30+random()*153,
    jitter:random(),matrix:new Float32Array(16)};
  parts.push(p);mesh.objects.push(p);
 }
 layout.words.forEach(([x,y,w,h],i)=>add(model[i],x+w/2,y+h/2,w,h,true));
 for(const [x,y,r] of layout.points){
   const mesh=model[r<16?17+Math.floor(random()*3):11+Math.floor(random()*6)];
   add(mesh,x,y,r*(1.07+random()*.68),r*(.96+random()*.9),false);
 }
 return parts;
}
let pieces;
// Ballistic drop, two successively smaller rebounds and a curved return.
// Keep the tiny bags separated in depth. The film letters have more drag.
function pose(p,t){
 const d=Math.max(0,t-p.lag),q=smooth((t-p.settle)/p.duration),free=1-q;
 const flight=clamp(d/1.82),out=(1-(1-flight)**3)*free;
 const sweep=smooth(d/.80)*free;
 const g=p.gravity,v=p.jump;
 const floor=516+p.z1*.245-(p.letter?p.h*(.44-.105*clamp((1.68-span)*1.48)):p.h*.38);
 const hit=(v+Math.sqrt(v*v+2*g*Math.max(0,floor-p.y)))/g;
 let drop=Math.min(d,hit),y=p.y+drop*(.5*g*drop-v);
 const bounce=p.letter?.324:.255+.15*p.jitter;
 let remaining=d-hit,speed=(hit*g-v)*bounce;
 if(remaining>0){
   y=floor;
   for(let j=0;j<3;j++){
    const len=2*speed/g;
    if(remaining<len){y-=remaining*(speed-.5*g*remaining);break}
    remaining-=len;speed*=.4;
   }
 }
 const arc=Math.sin(q*Math.PI),small=clamp((1.68-span)*1.48);
 const z=p.z0+(p.z1-p.z0)*sweep+arc*(p.jitter-.55)*152;
 const size=(1+(p.scale*(1-small*(p.letter?.27:.14))-1)*sweep)*(1+(z-p.z0)*.00072);
 const rad=Math.hypot(p.w,p.h,p.depth)*.502*size;
 const target=(span*512-rad-6)*(p.letter?p.landing:Math.tanh(p.spread*1.26)/.937);
 const x=p.x+(target-p.x)*out+(p.jitter-.5)*(p.letter?38:145)*arc;
 y=Math.max(rad+2,p.y+(y-p.y)*free-p.lift*arc);
 const angle=p.spin*(1-Math.pow(1-clamp(d/(hit+.72)),1.68));
 const angleBack=a=>a-Math.atan2(Math.sin(a),Math.cos(a))*q;
 const ax=angleBack(p.rx*angle),ay=angleBack(p.ry*angle)+arc*(p.jitter-.5),az=p.tilt+angleBack(p.rz*angle);
 const c=Math.cos(ax),s=Math.sin(ax),b=Math.cos(ay),l=Math.sin(ay),a=Math.cos(az),k=Math.sin(az);
 const m=p.matrix,X=p.w*size,Y=p.h*size,Z=p.depth*size;
 m[0]=a*b*X;m[1]=k*b*X;m[2]=-l*X;m[3]=0;
 m[4]=(a*l*s-k*c)*Y;m[5]=(k*l*s+a*c)*Y;m[6]=b*s*Y;m[7]=0;
 m[8]=(a*l*c+k*s)*Z;m[9]=(k*l*c-a*s)*Z;m[10]=b*c*Z;m[11]=0;
 m[12]=Math.min(span*512-rad,Math.max(-span*512+rad,x));m[13]=620-y;m[14]=z;m[15]=1;
 p.floor=516+.245*z;p.distance=Math.max(0,p.floor-y-p.h*size*.38);
 p.shadow=.28/(1+p.distance*.047);p.radius=(X+Y)*.45+Math.min(30,p.distance*.3);
}

// Draw the twenty original meshes in batches. The colour texture is the same
// sRGB image that is used when the scene comes to rest.
function gpu(gl){
 function program(vertex,fragment){
  const prog=gl.createProgram();
  for(const [type,body] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(type);
   gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+body);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(prog,shader);
  }
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  return prog;
 }
 const surface=program(`
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 layout(location=2) in mat4 model;
 uniform float halfWidth;
 uniform vec4 rect;
 out vec2 uv;
 out vec3 norm;
 out vec3 pos;
 void main(){
   uv=rect.xy+vec2(position.x,1.0-position.y)*rect.zw;
   norm=mat3(normalize(model[0].xyz),normalize(model[1].xyz),normalize(model[2].xyz))*normal;
   pos=(model*vec4(position-.5,1.)).xyz;
   gl_Position=vec4(pos.x/halfWidth,pos.y/310.-1.,-pos.z/570.,1.);
 }`,`
 uniform vec3 tint;
 uniform sampler2D poster;
 in vec2 uv;
 in vec3 norm;
 in vec3 pos;
 out vec4 colour;
 void main(){
   vec3 N=normalize(norm);
   if(N.z<0.)N=-N;
   vec3 light=normalize(vec3(-.48,.78,.62));
   float lum=dot(N,light),edge=pow(1.-N.z,2.4);
   vec3 col;
   if(tint.r>0.){
     vec4 tx=texture(poster,uv);
     float useTex=smoothstep(.047,.16,tx.r-tx.g)*tx.a;
     col=mix(tint,tx.rgb,.94*useTex);
     float gloss=pow(max(0.,dot(N,normalize(vec3(-.32,.42,1.)))),27.);
     float lightbox=smoothstep(.93,.985,dot(N,normalize(vec3(.58,.14,.81))));
     col+=vec3(.092,.083,.086)*(lum-.24)+.092*edge;
     col=mix(col,vec3(1.,.992,.98),.31*gloss+.15*lightbox);
   }else{
     vec3 face=normalize(cross(dFdx(pos),dFdy(pos)));
     N=normalize(mix(N,face,.43));
     float f=dot(N,light);
     col=vec3(.821,.818,.812)+.151*f+.043*edge+.022*max(N.y,0.);
     col+=.025*clamp((pos.y-90.)/150.,-1.,1.);
   }
   colour=vec4(col,1.);
 }`);
 const floor=program(`
 layout(location=0) in vec4 spot;
 uniform float halfWidth;
 out vec2 offset;
 out float density;
 void main(){
   offset=vec2((gl_VertexID%2)*2-1,(gl_VertexID/2)*2-1);
   vec2 point=spot.xy+offset*vec2(spot.z,spot.z*.32);
   density=spot.w;
   gl_Position=vec4(point.x/halfWidth,point.y/310.-1.,0.,1.);
 }`,`
 in vec2 offset;
 in float density;
 out vec4 colour;
 void main(){
   float a=clamp(1.-length(offset),0.,1.);
   colour=vec4(.26,.205,.20,a*a*density);
 }`);
 const texture=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.generateMipmap(gl.TEXTURE_2D);
 const attr=(data,at,type,size,instanced=false)=>{
   const buffer=gl.createBuffer();
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   gl.bufferData(gl.ARRAY_BUFFER,data,instanced?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
   for(let i=0;i<size;i+=4){
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at,Math.min(4,size),type,type!==gl.FLOAT,instanced?4*size:0,4*i);
    if(instanced)gl.vertexAttribDivisor(at,1);
    at++;
   }
   return buffer;
 };
 const loc=(p,name)=>gl.getUniformLocation(p,name);
 const width=loc(surface,'halfWidth'),rect=loc(surface,'rect'),tint=loc(surface,'tint'),waterline=loc(floor,'halfWidth');
 const batches=model.map(mesh=>{
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);
   attr(mesh.p,0,gl.UNSIGNED_BYTE,3);attr(mesh.normal,1,gl.BYTE,3);
   const transforms=new Float32Array(mesh.objects.length*16),buffer=attr(transforms,2,gl.FLOAT,16,true);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
   const i=mesh.index;
   const box=(layout.words[i]||[0,0,1,1]).map((v,j)=>v/(j%2?620:1024));
   const dye=(layout.colors[i]||[0,0,0]).map(c=>c/255);
   return {mesh,vao,buffer,transforms,box,dye};
 });
 const shadows=gl.createVertexArray();gl.bindVertexArray(shadows);
 const spots=new Float32Array(4*pieces.length),shadowBuffer=attr(spots,0,gl.FLOAT,4,true);
 gl.bindVertexArray(null);gl.clearColor(0,0,0,0);
 return ()=>{
   gl.viewport(0,0,canvas.width,canvas.height);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);
   gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   gl.useProgram(floor);gl.uniform1f(waterline,512*span);
   gl.bindVertexArray(shadows);gl.bindBuffer(gl.ARRAY_BUFFER,shadowBuffer);
   for(let i=0;i<pieces.length;i++){
    const p=pieces[i],j=i*4;
    spots[j]=p.matrix[12]+.1*p.distance;spots[j+1]=620-p.floor;
    spots[j+2]=p.radius;spots[j+3]=p.shadow;
   }
   gl.bufferSubData(gl.ARRAY_BUFFER,0,spots);
   gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,pieces.length);
   gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(surface);
   gl.uniform1f(width,512*span);
   for(const {mesh,vao,buffer,transforms,box,dye} of batches){
     gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
     for(let i=0;i<mesh.objects.length;i++)transforms.set(mesh.objects[i].matrix,16*i);
     gl.bufferSubData(gl.ARRAY_BUFFER,0,transforms);
     gl.uniform4fv(rect,box);gl.uniform3fv(tint,dye);
     gl.drawElementsInstanced(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0,mesh.objects.length);
   }
   gl.bindVertexArray(null);
 };
}

// Preserve the sculpture in environments without accelerated graphics.
function software(){
 const ctx=canvas.getContext('2d',{alpha:true});
 const rgb=document.createElement('canvas');rgb.width=1024;rgb.height=620;
 const cx=rgb.getContext('2d');cx.drawImage(image,0,0,1024,620);
 const data=cx.getImageData(0,0,1024,620).data;
 for(const mesh of model){
   const {p,n,index:k}=mesh;
   mesh.color=new Uint8ClampedArray(n*3);
   if(k>=11)continue;
   const [x,y,w,h]=layout.words[k],tint=layout.colors[k];
   for(let i=0;i<3*n;i+=3){
     const u=Math.round(x+w*p[i]/255),v=Math.round(y+h*(1-p[i+1]/255)),j=4*(u+v*1024);
     for(let c=0;c<3;c++)mesh.color[i+c]=data[j]-data[j+1]>21?data[j+c]:tint[c];
   }
 }
 const xy=new Float32Array(4000),shade=new Float32Array(4000);let frame,depth;
 return ()=>{
  const W=canvas.width,H=canvas.height,sx=W/(1024*span),sy=H/620;
  if(!frame||frame.width!==W||frame.height!==H){frame=ctx.createImageData(W,H);depth=new Float32Array(W*H)}
  const out=frame.data;out.fill(0);depth.fill(-999);
  for(const ob of pieces){
   const m=ob.matrix,{p,normal:n,indices:idx,color}=ob.mesh;
   const tx=W/2+m[12]*sx,ty=(620-m[13])*sy;
   const shadow=ob.floor*sy,radius=ob.radius*sx;
   for(let y=Math.max(0,Math.floor(shadow-radius*.26));y<Math.min(H,shadow+radius*.26);y++){
    const q=(y-shadow)/(radius*.26);
    for(let x=Math.max(0,Math.floor(tx-radius));x<Math.min(W,tx+radius);x++){
     const a=1-q*q-((x-tx)/radius)**2,j=y*W+x;
     if(a>0&&depth[j]<-900)out[4*j+3]+=38*a*a*(ob.shadow/.24);
    }
   }
   for(let i=0;i<p.length;i+=3){
    const x=p[i]/255-.5,y=p[i+1]/255-.5,z=p[i+2]/255-.5;
    xy[i]=tx+(x*m[0]+y*m[4]+z*m[8])*sx;xy[i+1]=ty-(x*m[1]+y*m[5]+z*m[9])*sy;xy[i+2]=m[14]+x*m[2]+y*m[6]+z*m[10];
    const nx=m[0]*n[i]+m[4]*n[i+1]+m[8]*n[i+2],ny=m[1]*n[i]+m[5]*n[i+1]+m[9]*n[i+2],nz=m[2]*n[i]+m[6]*n[i+1]+m[10]*n[i+2];
    const amp=1/Math.sqrt(1+nx*nx+ny*ny+nz*nz),lum=(-.45*nx+.66*ny+.55*nz)*amp;
    let light=32*lum+Math.max(0,(lum-.87)*137);
    if(ob.letter){for(let j=0;j<3;j++)shade[i+j]=color[i+j]+light*.82-6}
    else{shade[i]=shade[i+1]=shade[i+2]=211+light}
   }
   for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,ax=xy[a],ay=xy[a+1],bx=xy[b],by=xy[b+1],cx=xy[c],cy=xy[c+1];
    const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
    if(area>=-.001)continue;
    const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),right=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)));
    const top=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bottom=Math.min(H-1,Math.floor(Math.max(ay,by,cy)));
    for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
     const f=((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/area,g=((bx-ax)*(y-ay)-(by-ay)*(x-ax))/area,h=1-f-g;
     if(f<0||g<0||h<0)continue;
     const val=xy[a+2]*h+xy[b+2]*f+xy[c+2]*g,j=y*W+x;
     if(depth[j]>=val)continue;
     depth[j]=val;out[j*4+3]=255;
     for(let k=0;k<3;k++)out[j*4+k]=shade[a+k]*h+shade[b+k]*f+shade[c+k]*g;
    }
   }
  }
  ctx.putImageData(frame,0,0);
 };
}
let accelerated=false;
function warm(){
 if(loading||reduce.matches)return;
 loading=Promise.all([fetch(source).then(r=>{if(!r.ok)throw Error('Missing geometry');return r.arrayBuffer()}),image.decode()]).then(([bin])=>{
  model=decode(bin);pieces=build();
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  accelerated=Boolean(gl);
  display=gl?gpu(gl):software();
  stage.disabled=reduce.matches;schedule();
 }).catch(err=>{console.warn('Miniature unavailable',err);stage.disabled=true;loading=null});
}
function finish(){
 clearTimeout(timer);timer=0;cancelAnimationFrame(frameID);frameID=0;
 stage.dataset.motion='still';stage.removeAttribute('aria-busy');stage.style.removeProperty('--stage-width');
 stage.style.removeProperty('--phase');canvas.width=canvas.height=1;
}
function schedule(){
 if(!timer&&!ran&&display&&visible&&!reduce.matches&&!document.hidden)timer=setTimeout(play,970);
}
function fit(){
 const w=stage.getBoundingClientRect().width;
 const safe=Math.min(document.documentElement.clientWidth-4,w*2.08);
 span=safe/w;stage.style.setProperty('--stage-width',safe+'px');
 const density=Math.min(devicePixelRatio||1,2.4,(accelerated?1900:1000)/safe);
 canvas.width=Math.round(safe*density);
 canvas.height=Math.round(w*620/1024*density);
}
function play(){
 clearTimeout(timer);timer=0;
 if(!display||!visible||reduce.matches||document.hidden||frameID)return;
 ran=true;fit();start=0;last=0;
 stage.setAttribute('aria-busy','true');frameID=requestAnimationFrame(tick);
}
function tick(now){
 if(!start)start=now;
 if(!visible||document.hidden||reduce.matches||now-start>4400){finish();return}
 if(!accelerated&&now-last<27){frameID=requestAnimationFrame(tick);return}
 last=now;const t=(now-start)*.001;
 for(const p of pieces)pose(p,t);
 display();
 const opacity=smooth(t/.21)*(1-smooth((t-3.78)/.38));
 if(opacity!==1||stage.style.getPropertyValue('--phase')!=='1.000')stage.style.setProperty('--phase',opacity.toFixed(3));
 const state=t<2.35?'pour':'gather';
 if(stage.dataset.motion!==state)stage.dataset.motion=state;
 frameID=requestAnimationFrame(tick);
}
new IntersectionObserver(([e],observer)=>{if(e.isIntersecting&&!reduce.matches){warm();observer.disconnect()}},{rootMargin:'650px 0px'}).observe(stage);
new IntersectionObserver(([e])=>{
 visible=e.intersectionRatio>=.5;
 if(visible){warm();schedule()}
 else {if(frameID||timer)finish();if(!e.isIntersecting)ran=false}
},{threshold:[0,.5]}).observe(stage);
stage.addEventListener('click',()=>{if(frameID)finish();else play()});
window.addEventListener('resize',()=>{if(frameID)fit();else if(stage.dataset.motion==='still')stage.style.removeProperty('--stage-width')},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)finish();else schedule()});
reduce.addEventListener('change',()=>{stage.disabled=reduce.matches||!display;if(reduce.matches)finish();else if(visible){warm();schedule()}});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();finish();display=null;stage.disabled=true});
canvas.addEventListener('webglcontextrestored',()=>{loading=null;if(visible)warm()});
})();
