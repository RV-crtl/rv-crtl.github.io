"use strict";
document.querySelectorAll("[data-filter]").forEach(group=>{
  const kind=group.dataset.filter,list=document.getElementById(kind+"-list"),items=[...list.querySelectorAll(".record")],input=group.querySelector("input"),buttons=[...group.querySelectorAll("button")],count=group.querySelector(".filter-count"),empty=document.querySelector('[data-empty="'+kind+'"]');
  let category="All";
  function update(){
    const words=input.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    let visible=0;
    for(const item of items){
      const match=(category==="All"||category===item.dataset.category)&&words.every(word=>item.dataset.search.toLocaleLowerCase().includes(word));
      item.hidden=!match; if(match) visible++;
    }
    count.textContent=visible+" of "+items.length+" "+kind; empty.hidden=visible!==0;
  }
  buttons.forEach(btn=>btn.addEventListener("click",()=>{category=btn.dataset.value;buttons.forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));update()}));
  input.addEventListener("input",update); update();
});
const menu=document.querySelector(".menu-button"),nav=document.querySelector("#navigation");
function closeMenu(){menu.setAttribute("aria-expanded","false");nav.classList.remove("open");menu.setAttribute("aria-label","Open navigation")}
menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")==="true";if(open)closeMenu();else{menu.setAttribute("aria-expanded","true");menu.setAttribute("aria-label","Close navigation");nav.classList.add("open")}});
nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeMenu();if(document.activeElement&&nav.contains(document.activeElement))menu.focus()}});
document.querySelector("#print").addEventListener("click",()=>window.print());
if("IntersectionObserver" in window&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("reveal");observer.unobserve(entry.target)}}),{threshold:.1});
 document.querySelectorAll(".milestone,.feature,.paper,.degree-card,.results,.timeline-content").forEach(el=>observer.observe(el));
}
