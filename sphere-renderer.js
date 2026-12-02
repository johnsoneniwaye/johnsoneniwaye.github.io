// Compatibility renderer: projects the same curved triangle meshes and camera as
// WebGL. This preserves real foreshortening and sphere occlusion on GPU-less clients.
export function createSphereRenderer(THREE){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:true});
 let width=1,height=1,dpr=1;
 function render(scene,camera){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
  const center=new THREE.Vector3(0,0,0).project(camera),scale=height/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))),distance=camera.position.z,radius=1.69*scale/Math.sqrt(distance*distance-1.69*1.69),cx=(center.x+1)*width/2,cy=(1-center.y)*height/2;
  const shade=ctx.createRadialGradient(cx-radius*.35,cy-radius*.4,radius*.02,cx,cy,radius);shade.addColorStop(0,'#686868');shade.addColorStop(.65,'#383838');shade.addColorStop(1,'#141414');ctx.fillStyle=shade;ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.fill();
  const triangles=[];
  scene.traverse(mesh=>{if(!mesh.userData.tile)return;const geometry=mesh.geometry,pos=geometry.attributes.position,uv=geometry.attributes.uv,idx=geometry.index,texture=mesh.material.map,img=texture?.image;if(!img||!img.width)return;const vertices=[];
   for(let i=0;i<pos.count;i++){const world=new THREE.Vector3().fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld),ndc=world.clone().project(camera);vertices.push({x:(ndc.x+1)*width/2,y:(1-ndc.y)*height/2,z:world.z,u:(uv.getX(i)*texture.repeat.x+texture.offset.x)*img.width,v:(1-uv.getY(i)*texture.repeat.y-texture.offset.y)*img.height});}
   for(let i=0;i<idx.count;i+=3){const a=vertices[idx.getX(i)],b=vertices[idx.getX(i+1)],c=vertices[idx.getX(i+2)];if((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)>=0)continue;triangles.push({a,b,c,img,z:(a.z+b.z+c.z)/3});}
  });
  triangles.sort((a,b)=>a.z-b.z);ctx.save();ctx.beginPath();ctx.arc(cx,cy,radius+.5,0,Math.PI*2);ctx.clip();
  for(const {a,b,c,img} of triangles){const det=a.u*(b.v-c.v)+b.u*(c.v-a.v)+c.u*(a.v-b.v);if(Math.abs(det)<.001)continue;const aa=(a.x*(b.v-c.v)+b.x*(c.v-a.v)+c.x*(a.v-b.v))/det,bb=(a.y*(b.v-c.v)+b.y*(c.v-a.v)+c.y*(a.v-b.v))/det,cc=(a.x*(c.u-b.u)+b.x*(a.u-c.u)+c.x*(b.u-a.u))/det,dd=(a.y*(c.u-b.u)+b.y*(a.u-c.u)+c.y*(b.u-a.u))/det,ee=(a.x*(b.u*c.v-c.u*b.v)+b.x*(c.u*a.v-a.u*c.v)+c.x*(a.u*b.v-b.u*a.v))/det,ff=(a.y*(b.u*c.v-c.u*b.v)+b.y*(c.u*a.v-a.u*c.v)+c.y*(a.u*b.v-b.u*a.v))/det;
   const mx=(a.x+b.x+c.x)/3,my=(a.y+b.y+c.y)/3;ctx.save();ctx.beginPath();ctx.moveTo(mx+(a.x-mx)*1.008,my+(a.y-my)*1.008);ctx.lineTo(mx+(b.x-mx)*1.008,my+(b.y-my)*1.008);ctx.lineTo(mx+(c.x-mx)*1.008,my+(c.y-my)*1.008);ctx.closePath();ctx.clip();ctx.transform(aa,bb,cc,dd,ee,ff);ctx.drawImage(img,0,0);ctx.restore();
  }ctx.restore();
 }
 return {domElement:canvas,capabilities:{getMaxAnisotropy:()=>1},setPixelRatio(value){dpr=value;},setClearColor(){},setSize(w,h){width=w;height=h;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);},render,dispose(){}};
}
