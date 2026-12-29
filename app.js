"use strict";
const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
document.querySelectorAll("[data-filter]").forEach(group=>{
 const kind=group.dataset.filter,list=document.getElementById(kind+"-list"),items=[...list.querySelectorAll(".record")],input=group.querySelector("input"),buttons=[...group.querySelectorAll("button")],count=group.querySelector(".filter-count"),empty=document.querySelector('[data-empty="'+kind+'"]'),more=document.querySelector('[data-more="'+kind+'"]');
 const limit=kind==="projects"?6:6;
 let category="All",expanded=false;
 function update(){
  const words=input.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const unfiltered=category==="All"&&words.length===0;
  if(kind==="projects")list.dataset.featured=String(unfiltered);
  let matches=0,shown=0;
  for(const item of items){
   const match=(category==="All"||category===item.dataset.category)&&words.every(word=>item.dataset.search.toLocaleLowerCase().includes(word));
   if(match)matches++;
   const visible=match&&(!unfiltered||expanded||matches<=limit);item.hidden=!visible;if(visible)shown++;
  }
  count.textContent=shown<matches?"Showing "+shown+" of "+matches+" "+kind:matches+" of "+items.length+" "+kind;
  empty.hidden=matches!==0;
  if(more){more.hidden=!unfiltered||matches<=limit;more.setAttribute("aria-expanded",String(expanded));more.innerHTML=(expanded?"Show fewer "+kind:"Show all "+kind+" ("+matches+")")+' <span aria-hidden="true">+</span>'}
 }
 buttons.forEach(btn=>btn.addEventListener("click",()=>{category=btn.dataset.value;buttons.forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));update()}));
 input.addEventListener("input",update);
 more?.addEventListener("click",()=>{expanded=!expanded;update();if(!expanded){group.scrollIntoView({block:"start",behavior:reducedMotion.matches?"instant":"smooth"});input.focus({preventScroll:true})}});
 update();
});
const menu=document.querySelector(".menu-button"),nav=document.querySelector("#navigation");
function closeMenu(){menu.setAttribute("aria-expanded","false");nav.classList.remove("open");menu.setAttribute("aria-label","Open navigation")}
menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")==="true";if(open)closeMenu();else{menu.setAttribute("aria-expanded","true");menu.setAttribute("aria-label","Close navigation");nav.classList.add("open")}});
nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){closeMenu();menu.focus()}});
document.querySelector("#print").addEventListener("click",()=>window.print());
if("IntersectionObserver" in window&&!reducedMotion.matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("reveal");observer.unobserve(entry.target)}}),{threshold:.08});
 document.querySelectorAll(".paper,.project,.timeline-content,.credential,.resume-copy,.resume-dossier,.contact-card").forEach(el=>observer.observe(el));
}
// Reading progress, current navigation section and accessible back-to-top control.
const progress=document.querySelector(".reading-progress i"),back=document.querySelector("#back-top"),anchors=[...nav.querySelectorAll('a[href^="#"]')].map(a=>({a,section:document.querySelector(a.getAttribute("href"))})).filter(x=>x.section);
let scrollScheduled=false;
function scrollState(){
 scrollScheduled=false;const y=window.scrollY,range=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
 progress.style.transform="scaleX("+Math.max(0,Math.min(1,y/range))+")";back.hidden=y<window.innerHeight*.85;
 let current=null;anchors.forEach(({a,section})=>{if(section.getBoundingClientRect().top<=Math.min(180,window.innerHeight*.3))current=a});
 anchors.forEach(({a})=>{if(a===current)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current")})
}
function scheduleScroll(){if(!scrollScheduled){scrollScheduled=true;requestAnimationFrame(scrollState)}}
window.addEventListener("scroll",scheduleScroll,{passive:true});window.addEventListener("resize",scheduleScroll);scheduleScroll();
back.addEventListener("click",()=>{window.scrollTo({top:0,behavior:reducedMotion.matches?"instant":"smooth"});document.querySelector(".brand").focus({preventScroll:true})});
// The preview is served from clean rendered pages; original PDF metadata and text are not copied.
const dialog=document.querySelector("#resume-dialog"),zoomButton=document.querySelector("#resume-zoom"),dialogScroll=dialog.querySelector(".dialog-scroll");
let page=1,lastTrigger=null;
const images=[...document.querySelectorAll("[data-resume-image]")],counts=[...document.querySelectorAll("[data-resume-count]")],previous=[...document.querySelectorAll("[data-resume-prev]")],next=[...document.querySelectorAll("[data-resume-next]")];
function updatePage(p){
 const previousPage=page;
 page=Math.max(1,Math.min(2,p));images.forEach(img=>{
  img.src="assets/resume-page-"+page+".webp";img.alt="Redacted résumé, page "+page+" of 2";
  if(page!==previousPage&&!reducedMotion.matches&&!document.documentElement.classList.contains("motion-paused")&&img.animate){
   img.animate([{opacity:.4,transform:"translateX("+(page>previousPage?8:-8)+"px)"},{opacity:1,transform:"translateX(0)"}],{duration:260,easing:"cubic-bezier(.2,.8,.2,1)"});
  }
 });
 counts.forEach(x=>x.textContent="Page "+page+" / 2");previous.forEach(b=>b.disabled=page===1);next.forEach(b=>b.disabled=page===2);dialogScroll.scrollTo({top:0,left:0,behavior:"instant"});
}
function resetZoom(){dialog.dataset.zoomed="false";zoomButton.textContent="Zoom in";zoomButton.setAttribute("aria-pressed","false")}
function openResume(trigger){
 lastTrigger=trigger;resetZoom();updatePage(page);
 if(typeof dialog.showModal==="function"){dialog.showModal();document.querySelector("#resume-close").focus()}
 else window.open("assets/Ryan_Verghese_Resume_redacted.pdf","_blank","noopener");
}
document.querySelectorAll("[data-resume-open]").forEach(b=>b.addEventListener("click",()=>openResume(b)));
previous.forEach(b=>b.addEventListener("click",()=>updatePage(page-1)));next.forEach(b=>b.addEventListener("click",()=>updatePage(page+1)));
document.querySelector("#resume-close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close()}});
dialog.addEventListener("close",()=>{resetZoom();lastTrigger?.focus({preventScroll:true})});
dialog.addEventListener("keydown",e=>{if(e.key==="ArrowRight"){e.preventDefault();updatePage(page+1)}if(e.key==="ArrowLeft"){e.preventDefault();updatePage(page-1)}});
zoomButton.addEventListener("click",()=>{const zoomed=dialog.dataset.zoomed==="true";dialog.dataset.zoomed=String(!zoomed);zoomButton.setAttribute("aria-pressed",String(!zoomed));zoomButton.textContent=zoomed?"Zoom in":"Fit page";if(zoomed)dialogScroll.scrollTo({top:0,left:0,behavior:"instant"})});
updatePage(1);
// Warm the second page when the preview is near the viewport, without delaying the homepage.
if("IntersectionObserver" in window){
 const preload=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){const image=new Image();image.src="assets/resume-page-2.webp";preload.disconnect()}},{rootMargin:"240px"});
 preload.observe(document.querySelector("#resume"));
}
const copy=document.querySelector("#copy-link"),copyStatus=document.querySelector("#copy-status");
copy.addEventListener("click",async()=>{const url="https://rv-crtl.github.io/";try{await navigator.clipboard.writeText(url);copyStatus.textContent="Portfolio link copied."}catch(e){copyStatus.textContent="Portfolio URL: "+url}});

// Gallery vs. compact archive index; both use the same existing filters and records.
const archive=document.querySelector("#projects-list"),galleryButtons=[...document.querySelectorAll("[data-gallery-view]")];
galleryButtons.forEach(btn=>btn.addEventListener("click",()=>{
 archive.dataset.view=btn.dataset.galleryView;
 galleryButtons.forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));
}));
const projectRecords=[...archive.querySelectorAll(".project")];
projectRecords.forEach(card=>{
 card.addEventListener("pointermove",e=>{if(e.pointerType==="touch"||reducedMotion.matches)return;const r=card.getBoundingClientRect();card.style.setProperty("--mx",((e.clientX-r.left)/r.width*100).toFixed(0)+"%");card.style.setProperty("--my",((e.clientY-r.top)/r.height*100).toFixed(0)+"%")},{passive:true});
});
const projectDialog=document.querySelector("#project-dialog"),projectVisual=document.querySelector("#detail-visual"),projectMeta=document.querySelector("#detail-meta"),projectTitle=document.querySelector("#detail-title"),projectDesc=document.querySelector("#detail-description"),projectSources=document.querySelector("#detail-sources"),projectPrev=document.querySelector("#detail-prev"),projectNext=document.querySelector("#detail-next");
let projectIndex=0,projectTrigger=null;
function buildProject(idx){
 projectIndex=Math.max(0,Math.min(projectRecords.length-1,idx));
 const card=projectRecords[projectIndex],original=card.querySelector(".project-visual"),pic=original.querySelector("img"),art=original.querySelector("canvas");
 projectTitle.textContent=card.querySelector("h3").textContent;
 projectDesc.textContent=card.querySelector(".project-body>p").textContent;
 projectMeta.replaceChildren(...[...card.querySelector(".project-top").children].map(e=>e.cloneNode(true)));
 projectVisual.replaceChildren();
 if(pic){
  const img=document.createElement("img");img.src=pic.getAttribute("src");img.alt=pic.alt;img.width=Number(pic.getAttribute("width"))||546;img.height=Number(pic.getAttribute("height"))||390;projectVisual.append(img);
  const tag=document.createElement("span");tag.className="detail-cad";tag.textContent="CAD render";projectVisual.append(tag);
 }else if(art){
  const canvas=document.createElement("canvas");canvas.width=art.width;canvas.height=art.height;canvas.setAttribute("aria-hidden","true");canvas.getContext("2d").drawImage(art,0,0);projectVisual.append(canvas);
 }
 projectSources.replaceChildren(...[...card.querySelectorAll(".sources a")].map(a=>a.cloneNode(true)));
 projectPrev.disabled=projectIndex===0;projectNext.disabled=projectIndex===projectRecords.length-1;
}
function openProject(idx,trigger){
 projectTrigger=trigger||document.querySelector("#search-open");
 buildProject(idx);
 if(!projectDialog.open)projectDialog.showModal();
 projectDialog.querySelector("[data-close-dialog]").focus();
}
document.querySelectorAll("[data-project-open]").forEach(b=>b.addEventListener("click",()=>openProject(Number(b.dataset.projectOpen),b)));
projectPrev.addEventListener("click",()=>buildProject(projectIndex-1));
projectNext.addEventListener("click",()=>buildProject(projectIndex+1));
projectDialog.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){e.preventDefault();buildProject(projectIndex-1)}else if(e.key==="ArrowRight"){e.preventDefault();buildProject(projectIndex+1)}});
projectDialog.addEventListener("close",()=>projectTrigger?.focus({preventScroll:true}));

// Search over the existing public DOM. No third-party service, tracking or hidden content.
const searchDialog=document.querySelector("#portfolio-search"),searchInput=document.querySelector("#global-search"),searchList=document.querySelector("#global-results"),searchOpen=document.querySelector("#search-open");
let searchTrigger=null,selectedSearch=0,searchActions=[];
const sectionEntries=[...nav.querySelectorAll("a[href^='#']")].map(a=>({title:a.textContent.replace("↗","").trim(),type:"Section",target:document.querySelector(a.getAttribute("href"))}));
const records=[
 ...projectRecords.map((card,i)=>({title:card.querySelector("h3").textContent,type:"Project",hay:card.dataset.search,project:i,target:card})),
 ...[...document.querySelectorAll(".paper")].map(card=>({title:card.querySelector("h3").textContent,type:"Publication",hay:card.innerText,target:card})),
 ...[...document.querySelectorAll(".credential")].map(card=>({title:card.querySelector("h3").textContent,type:"Credential",hay:card.dataset.search,target:card})),
 ...[...document.querySelectorAll(".timeline-item")].map(card=>({title:card.querySelector("h3").textContent,type:"Experience",hay:card.textContent,target:card})),
 ...sectionEntries
];
function showSearchResults(){
 const q=searchInput.value.trim().toLocaleLowerCase(),words=q.split(/\s+/).filter(Boolean);
 const entries=q?records.map(r=>({r,score:(r.title.toLocaleLowerCase().startsWith(q)?3:0)+(r.title.toLocaleLowerCase().includes(q)?2:0)+(r.type.toLowerCase()===q?2:0)})).filter(({r})=>words.every(w=>(r.title+" "+r.type+" "+(r.hay||"")).toLocaleLowerCase().includes(w))).sort((a,b)=>b.score-a.score).map(x=>x.r).slice(0,12):sectionEntries;
 searchList.replaceChildren();searchActions=entries;selectedSearch=0;
 if(!entries.length){const p=document.createElement("p");p.className="search-empty";p.textContent="No matching records.";searchList.append(p);return}
 entries.forEach((entry,i)=>{const b=document.createElement("button"),title=document.createElement("span"),type=document.createElement("span");b.type="button";b.className="search-result"+(i===0?" selected":"");title.textContent=entry.title;type.textContent=entry.type+" ↗";b.append(title,type);b.addEventListener("click",()=>activateSearch(entry));searchList.append(b)});
}
function activateSearch(entry){
 searchDialog.close();
 if(entry.project!==undefined){openProject(entry.project,searchTrigger);return}
 if(entry.type==="Credential"){
  const filter=document.querySelector('[data-filter="credentials"]');filter.querySelector('button[data-value="All"]').click();
  const input=filter.querySelector("input");input.value=entry.title;input.dispatchEvent(new Event("input",{bubbles:true}));
 }
 const target=entry.target;if(!target)return;
 target.classList.remove("record-highlight");requestAnimationFrame(()=>{
  target.classList.add("record-highlight");target.setAttribute("tabindex","-1");target.focus({preventScroll:true});
  target.scrollIntoView({block:"start",behavior:reducedMotion.matches?"instant":"smooth"});
 });
}
function openSearch(trigger){
 if(projectDialog.open||dialog.open)return;
 searchTrigger=trigger||searchOpen;closeMenu();searchInput.value="";showSearchResults();if(!searchDialog.open)searchDialog.showModal();searchInput.focus();
}
searchOpen.addEventListener("click",()=>openSearch(searchOpen));
searchInput.addEventListener("input",showSearchResults);
searchDialog.addEventListener("keydown",e=>{
 if(!searchActions.length)return;
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){
  e.preventDefault();selectedSearch=(selectedSearch+(e.key==="ArrowDown"?1:-1)+searchActions.length)%searchActions.length;
  const children=[...searchList.querySelectorAll(".search-result")];children.forEach((b,i)=>b.classList.toggle("selected",i===selectedSearch));children[selectedSearch]?.scrollIntoView({block:"nearest"});
 }else if(e.key==="Enter"&&e.target===searchInput){e.preventDefault();activateSearch(searchActions[selectedSearch])}
});
searchDialog.addEventListener("close",()=>{if(!projectDialog.open&&!dialog.open)searchTrigger?.focus({preventScroll:true})});
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"&&!projectDialog.open&&!dialog.open){e.preventDefault();openSearch(document.activeElement)}});
document.querySelectorAll("[data-close-dialog]").forEach(b=>b.addEventListener("click",()=>b.closest("dialog").close()));
[searchDialog,projectDialog].forEach(d=>d.addEventListener("click",e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
