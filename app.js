(() => {
 'use strict';
 const year=document.getElementById('year');if(year)year.textContent=String(new Date().getFullYear());
 const grid=document.getElementById('project-grid');if(!grid)return;
 if(grid.dataset.initialised)return;grid.dataset.initialised='true';
 const root=grid.closest('.portfolio-root');root?.addEventListener('click',event=>{const a=event.target.closest('a[href^="#"]');if(!a)return;const hash=a.getAttribute('href'),target=hash==='#'?document.documentElement:document.getElementById(hash.slice(1));if(!target)return;event.preventDefault();event.stopPropagation();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});history.replaceState(null,'',hash);});
 const empty=document.getElementById('work-empty'),filters=document.getElementById('project-filters'),dialog=document.getElementById('video-dialog'),container=document.getElementById('video-container'),more=document.getElementById('show-more'),count=document.getElementById('project-count');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');let lastTrigger=null,projects=[],active='All work',limit=10;
 // Reveal each project once, including newly loaded and filtered projects.
 const seenProjects=new Set();
 const revealObserver='IntersectionObserver' in window?new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const item=entry.target;seenProjects.add(item.dataset.projectId);item.classList.remove('awaiting-reveal');item.classList.add('revealed');revealObserver.unobserve(item);}},{threshold:0,rootMargin:'0px 0px -24px 0px'}):null;
 function watchProjects(items=[...grid.children]){for(const [i,item] of [...items].entries()){item.style.setProperty('--entrance-delay',(i%3)*40+'ms');if(!reduced.matches&&revealObserver&&!seenProjects.has(item.dataset.projectId)){item.classList.add('awaiting-reveal');revealObserver.observe(item);}}}
 grid.addEventListener('focusin',event=>{const item=event.target.closest('.project-card');if(item){item.classList.remove('awaiting-reveal');item.classList.add('revealed');seenProjects.add(item.dataset.projectId);revealObserver?.unobserve(item);}});
 reduced.addEventListener('change',()=>{if(reduced.matches){revealObserver?.disconnect();grid.querySelectorAll('.awaiting-reveal').forEach(item=>item.classList.remove('awaiting-reveal'));}});
 const navLinks=[...document.querySelectorAll('.minimal-nav a')],navSections=navLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
 function updateNav(){let active=navSections[0];for(const section of navSections){if(section.getBoundingClientRect().top<=innerHeight*.45)active=section;}for(const a of navLinks){if(a.getAttribute('href')==='#'+active?.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}}
 let navFrame=0;addEventListener('scroll',()=>{if(!navFrame)navFrame=requestAnimationFrame(()=>{updateNav();navFrame=0;});},{passive:true});
 if('IntersectionObserver' in window){const navObserver=new IntersectionObserver(updateNav,{rootMargin:'-10% 0px -55% 0px'});navSections.forEach(section=>navObserver.observe(section));}updateNav();


 // Delegate tilt to include filters and other controls created after content loads.
 const glassControlSelector='.button,.minimal-nav>a,.filters button,.hero-actions .text-link,.footer>a,.close-video,#reset-scene,.video-dialog .text-link';
 const clearGlassTilt=el=>{el?.style.removeProperty('--ui-rx');el?.style.removeProperty('--ui-ry');};
 document.addEventListener('pointermove',event=>{
  if(!fine.matches||reduced.matches)return;
  const control=event.target.closest(glassControlSelector);if(!control)return;
  const box=control.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const x=Math.max(0,Math.min(1,(event.clientX-box.left)/box.width));
  const y=Math.max(0,Math.min(1,(event.clientY-box.top)/box.height));
  control.style.setProperty('--ui-rx',(0.5-y)*6+'deg');
  control.style.setProperty('--ui-ry',(x-0.5)*8+'deg');
 });
 document.addEventListener('pointerout',event=>{
  const control=event.target.closest(glassControlSelector);
  if(control&&(!event.relatedTarget||!control.contains(event.relatedTarget)))clearGlassTilt(control);
 });
 reduced.addEventListener('change',()=>{if(reduced.matches)document.querySelectorAll(glassControlSelector).forEach(clearGlassTilt);});

 function applySettings(s){
  if(!s)return;
  const headline=document.getElementById('hero-title'),contact=document.getElementById('contact-title');
  headline.replaceChildren(...[s.headline1,s.headline2,s.headline3].filter(Boolean).map(text=>{const line=document.createElement('span');line.textContent=text;return line;}));
  contact.textContent=[s.contactHeadline1,s.contactHeadline2].filter(Boolean).join(' ');
  document.getElementById('work-title').textContent=s.workHeading||'My Best Work';
  document.querySelector('.contact-intro').textContent=s.contactIntro||'You’ve seen the work. You know what’s possible.';
  document.querySelector('.hero-intro').textContent=s.intro;
  document.title=s.name+' — Video Editor';
  const credit=document.querySelector('.footer p');if(credit)credit.textContent='© '+new Date().getFullYear()+' '+s.name;
  const email='mailto:'+s.email,phone=String(s.phone).replace(/\D/g,'');
  document.querySelectorAll('a[href^="mailto:"]').forEach(a=>{a.href=email;if(a.hasAttribute('data-email-icon')){a.setAttribute('aria-label','Email '+s.name);a.title='Email '+s.name;}else if(a.closest('.contact-actions'))a.textContent='Email '+s.name;});
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a=>{a.href='https://wa.me/'+phone+'?text='+encodeURIComponent('Hi '+s.name+', I’d like to discuss a video project.');});
  document.querySelectorAll('a[href^="tel:"]').forEach(a=>{a.href='tel:'+String(s.phone).replace(/[\s()-]/g,'');a.textContent=s.phone;});
 }
 function youtubeId(value){try{const u=new URL(value);if(!['http:','https:'].includes(u.protocol))return null;let id;if(u.hostname==='youtu.be')id=u.pathname.split('/')[1];else if(['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(u.hostname))id=u.searchParams.get('v')||(/^\/(shorts|embed|live)\//.test(u.pathname)?u.pathname.split('/')[2]:null);return /^[\w-]{11}$/.test(id||'')?id:null;}catch{return null;}}
 function openProject(p,trigger){stopSpin();lastTrigger=trigger;const ratio=projectRatio(p);dialog.dataset.format=projectFormat(p);dialog.style.setProperty('--video-ratio',String(ratio));dialog.style.setProperty('--dialog-width',`min(92vw, ${Math.min(1040,Math.round(760*ratio))}px, calc((100dvh - 124px) * ${ratio}))`);document.getElementById('video-title').textContent=p.title;document.getElementById('video-description').textContent=p.description||'';const frame=document.createElement('iframe');frame.src='https://www.youtube.com/embed/'+p.id+'?autoplay=1&playsinline=1&rel=0';frame.title=p.title;frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';container.replaceChildren(frame);dialog.showModal();}
 document.getElementById('close-video').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const b=dialog.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)dialog.close();});dialog.addEventListener('close',()=>{container.replaceChildren();lastTrigger?.focus();});
 function projectRatio(p){const w=Number(p.width),h=Number(p.height);return w>0&&h>0?w/h:16/9;}
 function projectFormat(p){return p.width>0&&p.height>0?(p.width>p.height?'landscape':p.width<p.height?'portrait':'square'):'unknown';}
 function thumbnail(img,p){
  // Missing max-resolution thumbnails may return a tiny placeholder with HTTP 200.
  const variants=['maxresdefault.jpg','sddefault.jpg','hqdefault.jpg'];let attempt=0;
  img.onload=()=>{if(img.naturalWidth<=120&&attempt<variants.length){next();return;}const ratio=img.naturalWidth/img.naturalHeight;img.style.objectFit=projectFormat(p)==='portrait'||Math.abs(ratio-4/3)<.03?'cover':'contain';};
  img.onerror=()=>{if(attempt<variants.length)next();else{img.onload=null;img.onerror=null;img.src='/aperture.svg';}};
  function next(){img.src='https://i.ytimg.com/vi/'+p.id+'/'+variants[attempt++];}next();
 }
 function card(p){const a=document.createElement('article');a.className='project-card';a.dataset.projectId=p.id;a.dataset.format=projectFormat(p);a.style.setProperty('--media-ratio',String(projectRatio(p)));const b=document.createElement('button');b.type='button';b.className='project-play';b.setAttribute('aria-label','Play '+p.title);const img=document.createElement('img');thumbnail(img,p);img.alt='';img.loading='lazy';img.width=640;img.height=360;const play=document.createElement('span');play.className='play-icon';const triangle=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS('http://www.w3.org/2000/svg','path');triangle.setAttribute('viewBox','0 0 16 16');triangle.setAttribute('focusable','false');path.setAttribute('d','M4 2 14 8 4 14Z');triangle.append(path);play.append(triangle);play.setAttribute('aria-hidden','true');const watch=document.createElement('span');watch.className='card-watch';watch.textContent='Watch project';b.append(img,play,watch);b.addEventListener('click',()=>openProject(p,b));
 if(fine.matches&&!reduced.matches){b.addEventListener('pointermove',ev=>{const r=b.getBoundingClientRect();b.style.setProperty('--light-x',((ev.clientX-r.left)/r.width*100)+'%');b.style.setProperty('--light-y',((ev.clientY-r.top)/r.height*100)+'%');b.style.setProperty('--ry',((ev.clientX-r.left)/r.width-.5)*5+'deg');b.style.setProperty('--rx',(.5-(ev.clientY-r.top)/r.height)*4+'deg');});b.addEventListener('pointerleave',()=>{b.style.setProperty('--rx','0deg');b.style.setProperty('--ry','0deg');b.style.removeProperty('--light-x');b.style.removeProperty('--light-y');});}
 const info=document.createElement('div');info.className='project-info';const copy=document.createElement('div'),title=document.createElement('h3');title.textContent=p.title;copy.append(title);if(p.role&&p.role.trim().toLowerCase()!=='video editing'&&p.role.trim().toLowerCase()!==p.category.trim().toLowerCase()){const role=document.createElement('p');role.textContent=p.role;copy.append(role);}const tag=document.createElement('span');tag.textContent=p.category;info.append(copy,tag);a.append(b,info);return a;}
 // Stable format groups keep landscape work above the portrait grid.
 function render(append=false){
  const order={landscape:0,portrait:1,square:2,unknown:3};
  const selected=projects.filter(p=>active==='All work'||p.category===active)
   .sort((a,b)=>order[projectFormat(a)]-order[projectFormat(b)]);
  if(!append){revealObserver?.disconnect();grid.replaceChildren();}
  const offset=grid.querySelectorAll('.project-card').length,added=[];
  for(const project of selected.slice(offset,limit)){
   const format=projectFormat(project);
   let group=grid.querySelector(`[data-group="${format}"]`);
   if(!group){group=document.createElement('div');group.className='format-grid';group.dataset.group=format;group.setAttribute('role','list');group.setAttribute('aria-label',format==='landscape'?'Landscape videos':format==='portrait'?'Portrait videos':'Other videos');grid.append(group);}
   const item=card(project);item.setAttribute('role','listitem');group.append(item);added.push(item);
  }
  watchProjects(added);
  count.textContent=Math.min(limit,selected.length)+' of '+selected.length+' projects';
  if(append&&added.length)added[0].querySelector('button').focus({preventScroll:true});
  more.hidden=selected.length<=limit;
 }
 more.addEventListener('click',()=>{limit+=6;render(true);});
 // Project thumbnails sit on a projected sphere; the gallery remains the full list.
 const scene=document.getElementById('stage-scene'),globe=document.getElementById('globe-projects'),globeStatus=document.getElementById('globe-status');
 let nodes=[],yaw=0,pitch=-.12,originX=0,originY=0,startYaw=0,startPitch=0,pointerId=null,moved=false,inView=true,frame=0,lastTime=0,velocity=0,lastPointerX=0,lastPointerTime=0,keyboardFocus=false;
 let sceneWidth=0,sceneHeight=0;
 function paintGlobe(){
  const radius=Math.min(sceneWidth*.34,sceneHeight*.34),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  for(const node of nodes){
   const x=node.x*cy+node.z*sy,z0=node.z*cy-node.x*sy,y=node.y*cp-z0*sp,z=node.y*sp+z0*cp;
   const front=z>-.08,scale=.72+(z+1)*.18;
   node.button.style.transform=`translate(-50%,-50%) translate(${x*radius}px,${y*radius}px) scale(${scale})`;
   node.button.style.zIndex=String(Math.round((z+1)*100));node.button.style.opacity=front?String(.65+(z+1)*.175):'0';
   node.button.style.visibility=front?'visible':'hidden';node.button.tabIndex=front?0:-1;node.button.setAttribute('aria-hidden',String(!front));
  }
 }
 function measureGlobe(){sceneWidth=scene.clientWidth;sceneHeight=scene.clientHeight;const diameter=2*Math.min(sceneWidth*.34,sceneHeight*.34),sphere=scene.querySelector('.globe-sphere');sphere.style.width=diameter+'px';sphere.style.height=diameter+'px';sphere.style.maxHeight='none';paintGlobe();}
 // No idle autoplay: a gesture supplies angular velocity and friction slows it.
 function canSpin(){return nodes.length&&!reduced.matches&&Math.abs(velocity)>.00002&&!(keyboardFocus&&scene.contains(document.activeElement))&&pointerId===null&&inView&&!document.hidden&&!dialog.open;}
 function stopSpin(){velocity=0;lastTime=0;if(frame){cancelAnimationFrame(frame);frame=0;}}
 function animateGlobe(time){
  frame=0;if(!canSpin()){lastTime=0;return;}
  if(lastTime){const dt=Math.min(time-lastTime,50);yaw+=velocity*dt;velocity*=Math.exp(-dt/2200);paintGlobe();}
  lastTime=time;if(canSpin())frame=requestAnimationFrame(animateGlobe);else velocity=0;
 }
 function resumeGlobe(){if(canSpin()&&!frame){lastTime=0;frame=requestAnimationFrame(animateGlobe);}}
 document.addEventListener('keydown',event=>{if(event.key==='Tab'){keyboardFocus=true;if(scene.contains(document.activeElement))stopSpin();}},true);
 scene.addEventListener('focusin',()=>{if(keyboardFocus)stopSpin();globeStatus.textContent='Select a video to watch';});
 scene.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','Escape',' '].includes(event.key)||(event.key===' '&&event.target.closest('button')))return;
  event.preventDefault();keyboardFocus=true;stopSpin();scene.focus({preventScroll:true});
  if(event.key==='Home'){yaw=0;pitch=-.12;}else if(event.key==='ArrowLeft')yaw-=.25;else if(event.key==='ArrowRight')yaw+=.25;else if(event.key==='ArrowUp'||event.key==='ArrowDown')pitch=Math.max(-1,Math.min(1,pitch+(event.key==='ArrowUp'?-.18:.18)));paintGlobe();
 });
 scene.addEventListener('pointerdown',event=>{
  if(pointerId!==null||!event.isPrimary||(event.pointerType==='mouse'&&event.button!==0))return;
  keyboardFocus=false;stopSpin();pointerId=event.pointerId;originX=lastPointerX=event.clientX;originY=event.clientY;lastPointerTime=event.timeStamp;startYaw=yaw;startPitch=pitch;moved=false;
 });
 scene.addEventListener('pointermove',event=>{
  if(event.pointerId!==pointerId)return;const dx=event.clientX-originX,dy=event.clientY-originY;
  if(!moved&&Math.hypot(dx,dy)<7)return;
  moved=true;scene.classList.add('dragging');if(!scene.hasPointerCapture(event.pointerId))scene.setPointerCapture(event.pointerId);
  const dt=event.timeStamp-lastPointerTime;
  if(dt>0&&Math.abs(event.clientX-lastPointerX)>.25){const instantaneous=Math.max(-.012,Math.min(.012,(event.clientX-lastPointerX)*.009/dt));velocity=velocity*.3+instantaneous*.7;}
  lastPointerX=event.clientX;lastPointerTime=event.timeStamp;yaw=startYaw+dx*.009;pitch=Math.max(-1,Math.min(1,startPitch-dy*.007));paintGlobe();
 });
 function endDrag(event){
  if(event.pointerId!==pointerId)return;
  if(!moved||event.type==='pointercancel'||reduced.matches)velocity=0;else if(Math.abs(velocity)<.003&&Math.abs(event.clientX-originX)>7)velocity=Math.sign(event.clientX-originX)*.003;
  pointerId=null;scene.classList.remove('dragging');if(scene.hasPointerCapture(event.pointerId))scene.releasePointerCapture(event.pointerId);
  globeStatus.textContent='Drag, release & spin · Tap a video to watch';resumeGlobe();
 }
 scene.addEventListener('pointerup',endDrag);
 scene.addEventListener('pointercancel',event=>{moved=true;endDrag(event);});
 scene.addEventListener('lostpointercapture',event=>{if(pointerId===event.pointerId){pointerId=null;scene.classList.remove('dragging');stopSpin();}});
 scene.addEventListener('click',event=>{if(moved&&event.detail!==0){event.preventDefault();event.stopPropagation();}},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpin();});
 reduced.addEventListener('change',()=>{if(reduced.matches)stopSpin();});
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(!inView)stopSpin();}).observe(scene);
 if('ResizeObserver' in window)new ResizeObserver(measureGlobe).observe(scene);else addEventListener('resize',measureGlobe);

 function populateGlobe(){
  globe.replaceChildren();nodes=projects.map((p,i)=>{
   const y=1-2*(i+.5)/projects.length,r=Math.sqrt(1-y*y),angle=i*Math.PI*(3-Math.sqrt(5));
   const button=document.createElement('button');button.type='button';button.className='globe-video';button.dataset.format=projectFormat(p);button.setAttribute('aria-label','Play '+p.title);button.title=p.title;
   const img=document.createElement('img');img.alt='';img.draggable=false;img.width=160;img.height=90;img.src='https://i.ytimg.com/vi/'+p.id+'/hqdefault.jpg';img.onerror=()=>{img.onerror=null;img.src='/aperture.svg';};
   const label=document.createElement('span');label.className='globe-label';label.textContent=p.title;button.append(img,label);
   button.addEventListener('click',()=>openProject(p,button));button.addEventListener('focus',()=>{globeStatus.textContent=p.title;});button.addEventListener('pointerenter',()=>{globeStatus.textContent=p.title;});globe.append(button);
   return {button,x:Math.cos(angle)*r,y,z:Math.sin(angle)*r};
  });globeStatus.textContent='Drag, release & spin · Tap a video to watch';measureGlobe();
 }
 const preview=document.getElementById('preview-projects');

 const loading=document.getElementById('work-loading'),retry=document.getElementById('retry-projects');
 async function loadPortfolio(){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000);
  loading.hidden=false;empty.hidden=true;retry.hidden=true;grid.setAttribute('aria-busy','true');
  try{
   let data;
   if(preview)data=JSON.parse(preview.textContent);else{const response=await fetch('/content.json',{cache:'no-store',signal:controller.signal});if(!response.ok)throw Error('unavailable');data=await response.json();}
   applySettings(data.settings);
   projects=(Array.isArray(data.projects)?data.projects:[]).filter(p=>p&&p.visible!==false&&typeof p.title==='string'&&p.title.trim()).map(p=>({...p,id:youtubeId(p.url),category:typeof p.category==='string'&&p.category.trim()?p.category:'Video editing'})).filter(p=>p.id);
   loading.hidden=true;filters.replaceChildren();
   if(!projects.length){globeStatus.textContent='New work coming soon';grid.hidden=true;filters.hidden=true;more.hidden=true;count.textContent='';document.getElementById('work-status-title').textContent='No projects to show yet.';document.getElementById('work-status-copy').textContent='Get in touch for samples relevant to your project.';empty.hidden=false;return;}
   empty.hidden=true;grid.hidden=false;const cats=['All work',...new Set(projects.map(p=>p.category))];filters.hidden=cats.length<=2;
   for(const cat of cats){const b=document.createElement('button');b.type='button';b.textContent=cat;b.setAttribute('aria-pressed',String(cat===active));b.addEventListener('click',()=>{active=cat;limit=10;for(const other of filters.children)other.setAttribute('aria-pressed',String(other===b));render();});filters.append(b);}render();
   populateGlobe();
  }catch{globeStatus.textContent='Browse the work below, or try loading again.';loading.hidden=true;empty.hidden=false;grid.hidden=true;filters.hidden=true;more.hidden=true;count.textContent='';document.getElementById('work-status-title').textContent='The videos couldn’t load.';document.getElementById('work-status-copy').textContent='Please try again, or get in touch for samples.';retry.hidden=false;}
  finally{clearTimeout(timeout);grid.removeAttribute('aria-busy');}
 }
 retry.addEventListener('click',loadPortfolio);
 // Replay the signature on each navigation; the independent head timer reveals
 // the page by 2.6s even when content, fonts, or this script fail.
 function finishIntro(){document.documentElement.classList.remove('intro-pending');}
 const introStarted=performance.now();
 document.getElementById('skip-intro').addEventListener('click',finishIntro);
 document.addEventListener('keydown',()=>{if(document.documentElement.classList.contains('intro-pending'))finishIntro();},true);
 reduced.addEventListener('change',()=>{if(reduced.matches)finishIntro();});
 const ready=loadPortfolio();
 Promise.allSettled([ready,document.fonts?.ready||Promise.resolve()]).then(()=>setTimeout(finishIntro,Math.max(0,2200-(performance.now()-introStarted))));
})();
