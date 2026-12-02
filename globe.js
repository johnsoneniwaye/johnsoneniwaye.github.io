import * as THREE from './three.min.js';
import {createSphereRenderer} from './sphere-renderer.js';

// Curved thumbnail patches share a real sphere's surface, depth buffer and rotation.
export function createVideoGlobe({mount,stage,projects,status,watch,onSelect,reduced}) {
 let renderer;
 try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch{renderer=createSphereRenderer();}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.setClearColor(0x000000,0);
 renderer.domElement.setAttribute('aria-hidden','true');
 const world=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,40);
 camera.position.set(0,0,7.4);
 const globe=new THREE.Group();globe.rotation.set(-.12,.2,0);world.add(globe);
 const core=new THREE.Mesh(new THREE.SphereGeometry(1.69,64,40),new THREE.MeshStandardMaterial({color:0x242424,roughness:.7,metalness:.1}));
 globe.add(core);
 world.add(new THREE.HemisphereLight(0xffffff,0x111111,3));
 const light=new THREE.DirectionalLight(0xffffff,4);light.position.set(-3,5,4);world.add(light);
 const grid=new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(1.695,24,12)),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.055}));
 globe.add(grid);
 const tiles=[],textures=[],listeners=[];
 let disposed=false,frame=0,lastFrame=0,vx=0,vy=0,inView=true,pointer=null,moved=false,originX=0,originY=0,startYaw=0,startPitch=0,lastX=0,lastY=0,lastTime=0,lastMotion=0,selected=null,hovered=null;
 const raycaster=new THREE.Raycaster(),pointerVector=new THREE.Vector2(),normal=new THREE.Vector3(),front=new THREE.Vector3(0,0,1);
 function curvedPatch(w,h,r) {
  const positions=[],normals=[],uv=[],indices=[],nx=5,ny=8;
  for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
   const n=new THREE.Vector3((x/nx-.5)*w,(y/ny-.5)*h,r).normalize();positions.push(n.x*r,n.y*r,n.z*r);normals.push(n.x,n.y,n.z);uv.push(x/nx,y/ny);
  }
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const a=y*(nx+1)+x,b=a+1,c=a+nx+1,d=c+1;indices.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);return g;
 }
 function placeholder(p){
  const canvas=document.createElement('canvas');canvas.width=160;canvas.height=240;const ctx=canvas.getContext('2d');ctx.fillStyle='#353b38';ctx.fillRect(0,0,160,240);ctx.fillStyle='#fff';ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillText(p.title.slice(0,17),80,120);return new THREE.CanvasTexture(canvas);
 }
 const textureLoader=new THREE.TextureLoader();textureLoader.setCrossOrigin('anonymous');
 projects.forEach((p,i)=>{
  const portrait=p.width<p.height,w=portrait?.64:.95,h=portrait?1.02:.55;
  const mesh=new THREE.Mesh(curvedPatch(w,h,1.715),new THREE.MeshBasicMaterial({map:placeholder(p),color:0xffffff}));
  const y=1-2*(i+.5)/projects.length,a=i*Math.PI*(3-Math.sqrt(5)),r=Math.sqrt(1-y*y);
  normal.set(Math.cos(a)*r,y,Math.sin(a)*r);mesh.quaternion.setFromUnitVectors(front,normal);mesh.userData.project=p;globe.add(mesh);tiles.push(mesh);textures.push(mesh.material.map);
  textureLoader.load('https://i.ytimg.com/vi/'+p.id+'/hqdefault.jpg',texture=>{
   if(disposed){texture.dispose();return;}
   const imageAspect=texture.image.width/texture.image.height,videoAspect=p.width/p.height||16/9,targetAspect=w/h;
   let rw=Math.min(1,videoAspect/imageAspect),rh=Math.min(1,imageAspect/videoAspect);
   if(videoAspect<targetAspect)rh*=videoAspect/targetAspect;else rw*=targetAspect/videoAspect;
   texture.repeat.set(rw,rh);texture.offset.set((1-rw)/2,(1-rh)/2);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
   mesh.material.map=texture;mesh.material.needsUpdate=true;textures.push(texture);draw();
  },undefined,()=>{});
 });
 function centerProject(){
  let best=-Infinity,result=null;
  for(const mesh of tiles){const p=new THREE.Vector3(0,0,1).applyQuaternion(mesh.quaternion).applyEuler(globe.rotation);if(p.z>best){best=p.z;result=mesh;}}
  selected=result;watch.textContent='Watch '+(result?.userData.project.title||'project');watch.setAttribute('aria-label',watch.textContent);
 }
 function draw(){if(disposed)return;globe.updateMatrixWorld(true);renderer.render(world,camera);centerProject();stage.dataset.yaw=globe.rotation.y.toFixed(5);}
 function resize(){const w=mount.clientWidth,h=mount.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=camera.aspect<1?7.4/camera.aspect:7.4;camera.updateProjectionMatrix();draw();}
 function stop(){vx=vy=0;lastFrame=0;if(frame){cancelAnimationFrame(frame);frame=0;}}
 function canMove(){return !disposed&&inView&&!document.hidden&&!reduced.matches&&pointer===null&&(Math.abs(vx)+Math.abs(vy)>.000015);}
 function tick(time){frame=0;if(!canMove())return;if(lastFrame){const dt=Math.min(50,time-lastFrame);globe.rotation.y+=vx*dt;globe.rotation.x=THREE.MathUtils.clamp(globe.rotation.x+vy*dt,-1.2,1.2);const friction=Math.exp(-dt/2300);vx*=friction;vy*=friction;draw();}lastFrame=time;if(canMove())frame=requestAnimationFrame(tick);}
 function coast(){if(canMove()&&!frame){lastFrame=0;frame=requestAnimationFrame(tick);}}
 function hit(event){const b=renderer.domElement.getBoundingClientRect();pointerVector.set((event.clientX-b.left)/b.width*2-1,-(event.clientY-b.top)/b.height*2+1);raycaster.setFromCamera(pointerVector,camera);const first=raycaster.intersectObjects([core,...tiles],false)[0];return first&&first.object!==core?first.object:null;}
 function listen(el,type,fn,options){el.addEventListener(type,fn,options);listeners.push(()=>el.removeEventListener(type,fn,options));}
 function play(mesh,trigger){if(!mesh)return;stop();onSelect(mesh.userData.project,trigger);}
 listen(stage,'pointerdown',event=>{
  if(pointer!==null||!event.isPrimary||(event.pointerType==='mouse'&&event.button!==0))return;
  stop();pointer=event.pointerId;moved=false;originX=lastX=event.clientX;originY=lastY=event.clientY;lastTime=lastMotion=event.timeStamp;startYaw=globe.rotation.y;startPitch=globe.rotation.x;
 });
 listen(stage,'pointermove',event=>{
  if(pointer===event.pointerId){
   const dx=event.clientX-originX,dy=event.clientY-originY;if(!moved&&Math.hypot(dx,dy)<6)return;moved=true;stage.classList.add('dragging');if(!stage.hasPointerCapture(pointer))stage.setPointerCapture(pointer);
   const dt=event.timeStamp-lastTime,deltaX=event.clientX-lastX,deltaY=event.clientY-lastY;
   if(dt>0&&Math.hypot(deltaX,deltaY)>.2){vx=vx*.25+THREE.MathUtils.clamp(deltaX*.012/dt,-.015,.015)*.75;vy=vy*.25+THREE.MathUtils.clamp(deltaY*.008/dt,-.008,.008)*.75;lastMotion=event.timeStamp;}
   lastX=event.clientX;lastY=event.clientY;lastTime=event.timeStamp;globe.rotation.y=startYaw+dx*.009;globe.rotation.x=THREE.MathUtils.clamp(startPitch+dy*.007,-1.2,1.2);draw();return;
  }
  if(pointer===null&&Math.abs(vx)+Math.abs(vy)<.0001){const mesh=hit(event);if(hovered!==mesh){if(hovered)hovered.material.color.set(0xffffff);hovered=mesh;if(mesh){mesh.material.color.set(0xdddddd);status.textContent=mesh.userData.project.title;}else status.textContent='Drag to spin · Select a film';stage.style.cursor=mesh?'pointer':'grab';draw();}}
 });
 function release(event){
  if(event.pointerId!==pointer)return;const wasMoved=moved;pointer=null;stage.classList.remove('dragging');
  if(stage.hasPointerCapture(event.pointerId))stage.releasePointerCapture(event.pointerId);
  if(event.type==='pointercancel'){moved=true;stop();return;}
  if(wasMoved){if(reduced.matches)stop();else{const releaseDecay=Math.exp(-Math.max(0,event.timeStamp-lastMotion)/2300);vx*=releaseDecay;vy*=releaseDecay;coast();}status.textContent='Drag to spin · Select a film';}
  else{stop();play(hit(event),stage);}
 }
 listen(stage,'pointerup',release);listen(stage,'pointercancel',release);
 listen(stage,'lostpointercapture',event=>{if(pointer===event.pointerId){pointer=null;stage.classList.remove('dragging');stop();}});
 listen(stage,'click',event=>{if(moved){event.preventDefault();event.stopPropagation();}},true);
 listen(stage,'pointerleave',()=>{if(hovered){hovered.material.color.set(0xffffff);hovered=null;draw();}});
 listen(stage,'keydown',event=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','Escape','Enter',' '].includes(event.key))return;
  event.preventDefault();stop();if(event.key==='Enter'){play(selected,stage);return;}
  if(event.key==='Home')globe.rotation.set(-.12,.2,0);else if(event.key==='ArrowLeft')globe.rotation.y-=.28;else if(event.key==='ArrowRight')globe.rotation.y+=.28;else if(event.key==='ArrowUp')globe.rotation.x-=.18;else if(event.key==='ArrowDown')globe.rotation.x+=.18;draw();
 });
 listen(stage,'focusin',event=>{if(event.target.matches(':focus-visible'))stop();});
 listen(watch,'click',()=>play(selected,watch));
 listen(document,'visibilitychange',()=>{if(document.hidden)stop();});listen(reduced,'change',()=>{if(reduced.matches)stop();});
 const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(!inView)stop();}):null;observer?.observe(stage);
 const resizer='ResizeObserver'in window?new ResizeObserver(resize):null;resizer?.observe(mount);if(!resizer)listen(window,'resize',resize);
 listen(renderer.domElement,'webglcontextlost',event=>{event.preventDefault();stop();mount.classList.remove('globe-ready');status.textContent='Browse all films in the gallery below';watch.hidden=true;});
 mount.prepend(renderer.domElement);mount.classList.add('globe-ready');watch.hidden=false;status.textContent='Drag to spin · Select a film';resize();
 return {stop,destroy(){disposed=true;stop();observer?.disconnect();resizer?.disconnect();listeners.forEach(fn=>fn());textures.forEach(t=>t.dispose());world.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose();});renderer.dispose();renderer.domElement.remove();}};
}
