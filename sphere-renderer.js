import * as THREE from './three.min.js';

// Compatibility renderer for browsers without WebGL. It projects the same curved
// mesh triangles through the same perspective camera; it never substitutes flat cards.
export function createSphereRenderer(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)throw Error('Canvas unavailable');
 let pixelRatio=1,width=1,height=1;
 const p=new THREE.Vector3(),center=new THREE.Vector3(),rpoint=new THREE.Vector3();
 function screen(v,camera){p.copy(v).project(camera);return {x:(p.x+1)*width/2,y:(1-p.y)*height/2};}
 function textureTriangle(tri){
  const image=tri.map.image;if(!image?.width)return;
  const s=tri.uv.map(v=>({x:(tri.map.offset.x+v.x*tri.map.repeat.x)*image.width,y:(1-tri.map.offset.y-v.y*tri.map.repeat.y)*image.height}));
  const [a,b,c]=tri.points,dx1=b.x-a.x,dx2=c.x-a.x,dy1=b.y-a.y,dy2=c.y-a.y,sx1=s[1].x-s[0].x,sx2=s[2].x-s[0].x,sy1=s[1].y-s[0].y,sy2=s[2].y-s[0].y,det=sx1*sy2-sx2*sy1;
  if(Math.abs(det)<.0001)return;
  const A=(dx1*sy2-dx2*sy1)/det,B=(dy1*sy2-dy2*sy1)/det,C=(dx2*sx1-dx1*sx2)/det,D=(dy2*sx1-dy1*sx2)/det,E=a.x-A*s[0].x-C*s[0].y,F=a.y-B*s[0].x-D*s[0].y;
  const mx=(a.x+b.x+c.x)/3,my=(a.y+b.y+c.y)/3;
  ctx.save();ctx.beginPath();ctx.moveTo(mx+(a.x-mx)*1.008,my+(a.y-my)*1.008);ctx.lineTo(mx+(b.x-mx)*1.008,my+(b.y-my)*1.008);ctx.lineTo(mx+(c.x-mx)*1.008,my+(c.y-my)*1.008);ctx.closePath();ctx.clip();ctx.transform(A,B,C,D,E,F);ctx.drawImage(image,0,0);ctx.restore();
 }
 return {domElement:canvas,capabilities:{getMaxAnisotropy:()=>1},setPixelRatio(v){pixelRatio=v;},setClearColor(){},setSize(w,h){width=w;height=h;canvas.width=Math.round(w*pixelRatio);canvas.height=Math.round(h*pixelRatio);},dispose(){},render(world,camera){
  world.updateMatrixWorld(true);camera.updateMatrixWorld(true);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
  const origin=screen(center.set(0,0,0),camera),r=1.69,d=camera.position.z,projectedR=r*d/Math.sqrt(d*d-r*r),edge=screen(rpoint.set(projectedR,0,0),camera),radius=Math.abs(edge.x-origin.x);
  const shade=ctx.createRadialGradient(origin.x-radius*.38,origin.y-radius*.48,radius*.05,origin.x,origin.y,radius);shade.addColorStop(0,'#626262');shade.addColorStop(.58,'#383838');shade.addColorStop(1,'#141414');
  ctx.fillStyle=shade;ctx.beginPath();ctx.arc(origin.x,origin.y,radius,0,Math.PI*2);ctx.fill();
  const triangles=[];
  world.traverse(mesh=>{
   if(!mesh.isMesh||!mesh.userData.project)return;
   const g=mesh.geometry,positions=g.attributes.position,uv=g.attributes.uv,index=g.index;
   const vertices=[];for(let i=0;i<positions.count;i++){const v=new THREE.Vector3().fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);vertices.push({v,s:screen(v,camera),uv:new THREE.Vector2().fromBufferAttribute(uv,i)});}
   for(let i=0;i<index.count;i+=3){const a=vertices[index.getX(i)],b=vertices[index.getX(i+1)],c=vertices[index.getX(i+2)];const area=(b.s.x-a.s.x)*(c.s.y-a.s.y)-(b.s.y-a.s.y)*(c.s.x-a.s.x);if(area>=0)continue;triangles.push({points:[a.s,b.s,c.s],uv:[a.uv,b.uv,c.uv],z:(a.v.z+b.v.z+c.v.z)/3,map:mesh.material.map});}
  });
  triangles.sort((a,b)=>a.z-b.z);ctx.save();ctx.beginPath();ctx.arc(origin.x,origin.y,radius+1,0,Math.PI*2);ctx.clip();for(const t of triangles)textureTriangle(t);ctx.restore();
 }};
}
