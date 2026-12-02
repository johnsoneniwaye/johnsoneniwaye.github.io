import * as THREE from './three.min.js';
import {createSphereRenderer} from './sphere-renderer.js';

// All thumbnails are curved patches on one opaque, perspective-projected sphere.
export function createVideoGlobe({mount,stage,projects,status,watch,onSelect,reduced}){
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,100);
 camera.position.z=7.4;
 let renderer;
 try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}
 catch{renderer=createSphereRenderer(THREE);}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.domElement.setAttribute('aria-hidden','true');mount.append(renderer.domElement);mount.classList.add('globe-ready');
 const group=new THREE.Group();group.rotation.set(-.12,.2,0);scene.add(group);
 const core=new THREE.Mesh(new THREE.SphereGeometry(1.69,64,40),new THREE.MeshStandardMaterial({color:0x242424,roughness:.85}));core.userData.core=true;group.add(core);
 scene.add(new THREE.HemisphereLight(0xffffff,0x111111,3));const light=new THREE.DirectionalLight(0xffffff,4);light.position.set(-3,5,4);scene.add(light);
 const lines=new THREE.Mesh(new THREE.SphereGeometry(1.695,24,12),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.055}));lines.userData.lines=true;group.add(lines);
 const tiles=[],textures=[],ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),listeners=[];
 let disposed=false,frame=0,lastFrame=0,vx=0,vy=0,down=null,inView=true,front=null;
 const hint='Drag, release & spin · Tap a film to watch';status.textContent=hint;
 function listen(el,type,fn,options){el.addEventListener(type,fn,options);listeners.push(()=>el.removeEventListener(type,fn,options));}
 function placeholder(p){const c=document.createElement('canvas');c.width=192;c.height=300;const ctx=c.getContext('2d');ctx.fillStyle='#454545';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#fff';ctx.font='16px sans-serif';ctx.fillText(p.title.slice(0,20),12,150);return new THREE.CanvasTexture(c);}
 function patch(w,h){const positions=[],normals=[],uv=[],indices=[],nx=5,ny=8;
  for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){const n=new THREE.Vector3((x/nx-.5)*w,(y/ny-.5)*h,1.715).normalize();positions.push(n.x*1.715,n.y*1.715,n.z*1.715);normals.push(n.x,n.y,n.z);uv.push(x/nx,y/ny);}
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const a=y*(nx+1)+x,b=a+1,c=a+nx+1,d=c+1;indices.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);return g;
 }
 projects.forEach((p,i)=>{
  const y=1-2*(i+.5)/projects.length,a=i*Math.PI*(3-Math.sqrt(5)),r=Math.sqrt(1-y*y),normal=new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r),landscape=p.width>p.height,w=landscape?.95:.64,h=landscape?.55:1.02;
  const initial=placeholder(p);textures.push(initial);const material=new THREE.MeshBasicMaterial({map:initial});const mesh=new THREE.Mesh(patch(w,h),material);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),normal);mesh.userData={project:p,normal,tile:true};tiles.push(mesh);group.add(mesh);
  const img=new Image();img.crossOrigin='anonymous';img.onload=()=>{if(disposed)return;const texture=new THREE.Texture(img);texture.colorSpace=THREE.SRGBColorSpace;const source=img.width/img.height,target=w/h,video=p.width/p.height;
   // YouTube's 4:3 wrapper contains a padded, centered portrait image.
   let visibleWidth=1,visibleHeight=1;
   if(Number.isFinite(video)&&Math.abs(source-4/3)<.03){if(video<source)visibleWidth=video/source;else visibleHeight=source/video;}
   const visibleRatio=source*visibleWidth/visibleHeight;
   if(visibleRatio>target)visibleWidth*=target/visibleRatio;else visibleHeight*=visibleRatio/target;
   texture.repeat.set(visibleWidth,visibleHeight);texture.offset.set((1-visibleWidth)/2,(1-visibleHeight)/2);texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());texture.needsUpdate=true;textures.push(texture);mesh.material.map=texture;mesh.material.needsUpdate=true;draw();};img.src='https://i.ytimg.com/vi/'+p.id+'/hqdefault.jpg';
 });
 function draw(){if(disposed)return;group.updateMatrixWorld(true);scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);renderer.render(scene,camera);stage.dataset.yaw=group.rotation.y.toFixed(5);let best=-Infinity;for(const mesh of tiles){const n=mesh.userData.normal.clone().applyEuler(group.rotation);if(n.z>best){best=n.z;front=mesh;}}if(front){watch.hidden=false;watch.textContent='Watch '+front.userData.project.title;}}
 function stop(){vx=vy=0;lastFrame=0;if(frame)cancelAnimationFrame(frame);frame=0;}
 function animate(time){frame=0;if(disposed||reduced.matches||!inView||document.hidden||down)return;const dt=lastFrame?Math.min(50,time-lastFrame):16;lastFrame=time;group.rotation.y+=vx*dt;group.rotation.x=THREE.MathUtils.clamp(group.rotation.x+vy*dt,-1.2,1.2);const friction=Math.exp(-dt/2300);vx*=friction;vy*=friction;draw();if(Math.hypot(vx,vy)>.00002)frame=requestAnimationFrame(animate);else stop();}
 function start(){if(!reduced.matches&&inView&&!document.hidden&&Math.hypot(vx,vy)>.00002&&!frame){lastFrame=0;frame=requestAnimationFrame(animate);}}
 function hit(event){const b=renderer.domElement.getBoundingClientRect();pointer.set(2*(event.clientX-b.left)/b.width-1,1-2*(event.clientY-b.top)/b.height);ray.setFromCamera(pointer,camera);group.updateMatrixWorld(true);const result=ray.intersectObjects([core,...tiles],false)[0];return result?.object.userData.tile?result.object:null;}
 function play(mesh,trigger=stage){if(mesh){stop();onSelect(mesh.userData.project,trigger);}}
 listen(stage,'pointerdown',e=>{if(down||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;stop();down={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,time:e.timeStamp,lastMotion:e.timeStamp,yaw:group.rotation.y,pitch:group.rotation.x,moved:false};});
 listen(stage,'pointermove',e=>{if(!down||down.id!==e.pointerId)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(!down.moved&&Math.hypot(dx,dy)<6)return;down.moved=true;stage.classList.add('dragging');if(!stage.hasPointerCapture(e.pointerId))stage.setPointerCapture(e.pointerId);const dt=e.timeStamp-down.time;
  if(dt>0&&(Math.abs(e.clientX-down.lastX)+Math.abs(e.clientY-down.lastY))>.2){vx=.25*vx+.75*THREE.MathUtils.clamp((e.clientX-down.lastX)*.012/dt,-.015,.015);vy=.25*vy+.75*THREE.MathUtils.clamp((e.clientY-down.lastY)*.008/dt,-.008,.008);down.lastMotion=e.timeStamp;}
  down.lastX=e.clientX;down.lastY=e.clientY;down.time=e.timeStamp;group.rotation.y=down.yaw+dx*.009;group.rotation.x=THREE.MathUtils.clamp(down.pitch+dy*.007,-1.2,1.2);draw();
 });
 let suppressClick=false;
 function end(e){if(!down||down.id!==e.pointerId)return;const previous=down;down=null;suppressClick=previous.moved;stage.classList.remove('dragging');if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);if(e.type==='pointercancel'){stop();return;}if(previous.moved){const decay=Math.exp(-(e.timeStamp-previous.lastMotion)/2300);vx*=decay;vy*=decay;start();}else play(hit(e));status.textContent=hint;}
 listen(stage,'pointerup',end);listen(stage,'pointercancel',end);listen(stage,'lostpointercapture',e=>{if(down?.id===e.pointerId){down=null;stage.classList.remove('dragging');stop();}});
 listen(stage,'click',e=>{if(suppressClick){e.preventDefault();e.stopPropagation();suppressClick=false;}},true);
 listen(stage,'keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','Escape',' ','Enter'].includes(e.key))return;e.preventDefault();stop();if(e.key==='Enter'){play(front);return;}if(e.key==='Home')group.rotation.set(-.12,.2,0);if(e.key==='ArrowLeft')group.rotation.y-=.28;if(e.key==='ArrowRight')group.rotation.y+=.28;if(e.key==='ArrowUp')group.rotation.x=Math.max(-1.2,group.rotation.x-.18);if(e.key==='ArrowDown')group.rotation.x=Math.min(1.2,group.rotation.x+.18);draw();});
 listen(stage,'focus',()=>{if(stage.matches(':focus-visible'))stop();});listen(watch,'focus',stop);listen(watch,'click',()=>play(front,watch));listen(document,'visibilitychange',()=>{if(document.hidden)stop();});listen(reduced,'change',()=>{if(reduced.matches)stop();});
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(!inView)stop();}):null;observer?.observe(stage);
 function resize(){const b=mount.getBoundingClientRect();if(!b.width||!b.height)return;renderer.setSize(b.width,b.height,false);camera.aspect=b.width/b.height;camera.updateProjectionMatrix();draw();}
 const sizeObserver=new ResizeObserver(resize);sizeObserver.observe(mount);resize();
 listen(renderer.domElement,'webglcontextlost',e=>{e.preventDefault();stop();mount.classList.remove('globe-ready');renderer.domElement.hidden=true;watch.hidden=true;status.textContent='Explore all films in the gallery below';});
 return {stop,destroy(){disposed=true;stop();observer?.disconnect();sizeObserver.disconnect();listeners.forEach(fn=>fn());textures.forEach(t=>t.dispose());group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});renderer.dispose();renderer.domElement.remove();mount.classList.remove('globe-ready');}};
}
