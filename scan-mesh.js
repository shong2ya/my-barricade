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
