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
