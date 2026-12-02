(() => {
 'use strict';
 const year=document.getElementById('year');if(year)year.textContent=String(new Date().getFullYear());
 const grid=document.getElementById('project-grid');if(!grid)return;
 if(grid.dataset.initialised)return;grid.dataset.initialised='true';
 const root=grid.closest('.portfolio-root');root?.addEventListener('click',event=>{const a=event.target.closest('a[href^="#"]');if(!a)return;const hash=a.getAttribute('href'),target=hash==='#'?document.documentElement:document.getElementById(hash.slice(1));if(!target)return;event.preventDefault();event.stopPropagation();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});history.replaceState(null,'',hash);});
 const empty=document.getElementById('work-empty'),filters=document.getElementById('project-filters'),dialog=document.getElementById('video-dialog'),container=document.getElementById('video-container'),more=document.getElementById('show-more'),count=document.getElementById('project-count');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');let lastTrigger=null,projects=[],active='All work',limit=10;
 function watchProjects(){}
 const revealObserver=null;
 const navLinks=[...document.querySelectorAll('.minimal-nav a')],navSections=navLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
 function updateNav(){let active=navSections[0];for(const section of navSections){if(section.getBoundingClientRect().top<=innerHeight*.45)active=section;}for(const a of navLinks){if(a.getAttribute('href')==='#'+active?.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}}
 let navFrame=0;addEventListener('scroll',()=>{if(!navFrame)navFrame=requestAnimationFrame(()=>{updateNav();navFrame=0;});},{passive:true});
 if('IntersectionObserver' in window){const navObserver=new IntersectionObserver(updateNav,{rootMargin:'-10% 0px -55% 0px'});navSections.forEach(section=>navObserver.observe(section));}updateNav();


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
 // The 3D scene is optional; gallery and player never depend on WebGL.
 const scene=document.getElementById('stage-scene'),mount=document.getElementById('globe-mount'),globeStatus=document.getElementById('globe-status'),globeWatch=document.getElementById('globe-watch');
 let globeController=null,globeGeneration=0;
 function stopSpin(){globeController?.stop();}
 async function populateGlobe(){
  const generation=++globeGeneration;
  try{
   const {createVideoGlobe}=await import('/globe.js?v=sphere-studio-4');
   if(generation!==globeGeneration)return;
   globeController?.destroy();globeController=createVideoGlobe({mount,stage:scene,projects,status:globeStatus,watch:globeWatch,onSelect:openProject,reduced});
  }catch{mount.classList.remove('globe-ready');globeWatch.hidden=true;globeStatus.textContent='Explore all films in the gallery below';}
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
