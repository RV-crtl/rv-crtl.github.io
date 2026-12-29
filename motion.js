"use strict";
// Decorative light field and pointer-driven depth on original concept artwork.
(()=>{
 const canvas=document.getElementById("signal-sculpture"),button=document.getElementById("motion-toggle");
 if(!canvas||!button)return;
 const ctx=canvas.getContext("2d",{alpha:true}),hero=document.querySelector(".hero"),scene=document.querySelector(".hero-scene"),art=document.querySelector(".hero-art");
 if(!ctx||!hero||!scene||!art)return;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)"),TAU=Math.PI*2;
 let visible=true,paused=reduced.matches,frame=0,clock=0,last=0,drawTime=-100,width=960,height=640,dpr=1,tx=0,ty=0,x=0,y=0,seed=23841;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const sparks=Array.from({length:68},()=>[random(),random(),random(),random()]);
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function size(){const r=scene.getBoundingClientRect();if(!r.width||!r.height)return;width=r.width;height=r.height;dpr=Math.min(devicePixelRatio||1,1.65);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);render(clock)}
 function render(t){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
  const ox=width*.60,oy=height*.49,unit=Math.min(width,height);
  // Light glints are artistic, never experimental measurements.
  for(const [a,b,r,phase] of sparks){
   const px=width*(.22+.75*a)+Math.sin(t*.18+phase*TAU)*12,py=height*(.07+.85*b)+Math.cos(t*.17+phase*TAU)*10;
   const fade=.13+.26*(.5+.5*Math.sin(t*.44+phase*TAU));
   if(Math.hypot((px-ox)/width,(py-oy)/height)<.15)continue;
   ctx.fillStyle="rgba(167,204,255,"+(fade*(.5+r*.5))+")";ctx.beginPath();ctx.arc(px,py,r>.94?1.2:.6,0,TAU);ctx.fill();
  }
  ctx.save();ctx.translate(ox,oy);ctx.rotate(-.35);
  ctx.strokeStyle="rgba(141,185,255,.105)";ctx.lineWidth=.8;
  ctx.beginPath();ctx.ellipse(0,0,width*.34,height*.36,0,0,TAU);ctx.stroke();
  const theta=t*.25+.6,px=Math.cos(theta)*width*.34,py=Math.sin(theta)*height*.36;
  const glow=ctx.createRadialGradient(px,py,0,px,py,unit*.038);
  glow.addColorStop(0,"rgba(234,203,160,.76)");glow.addColorStop(.22,"rgba(240,196,139,.23)");glow.addColorStop(1,"rgba(240,196,139,0)");
  ctx.fillStyle=glow;ctx.fillRect(px-unit*.038,py-unit*.038,unit*.076,unit*.076);
  ctx.fillStyle="#f6d5a2";ctx.beginPath();ctx.arc(px,py,1.6,0,TAU);ctx.fill();
  ctx.restore();
  if(!paused&&!reduced.matches){art.style.setProperty("--art-x",x.toFixed(2)+"px");art.style.setProperty("--art-y",(y+Math.sin(t*.54)*3).toFixed(2)+"px")}
 }
 function active(){return !paused&&!reduced.matches&&visible&&!document.hidden}
 function tick(now){frame=0;if(!active())return;if(!last)last=now;clock+=Math.min((now-last)/1000,.05);last=now;if(now-drawTime>=25){x+=(tx-x)*.065;y+=(ty-y)*.065;render(clock);drawTime=now}frame=requestAnimationFrame(tick)}
 function manage(){if(active()&&!frame){last=0;frame=requestAnimationFrame(tick)}if(!active()&&frame){cancelAnimationFrame(frame);frame=0;last=0}}
 function sync(){button.setAttribute("aria-pressed",String(paused));button.setAttribute("aria-label",paused?"Resume decorative motion":"Pause decorative motion");button.querySelector("[data-play-label]").textContent=paused?"Resume motion":"Pause motion";button.querySelector(".pause-symbol").textContent=paused?"▶":"Ⅱ";document.documentElement.classList.toggle("motion-paused",paused);button.hidden=reduced.matches;manage()}
 button.addEventListener("click",()=>{paused=!paused;sync()});
 hero.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const r=hero.getBoundingClientRect();tx=clamp((e.clientX-r.left)/r.width*2-1,-1,1)*11;ty=clamp((e.clientY-r.top)/r.height*2-1,-1,1)*8},{passive:true});
 hero.addEventListener("pointerleave",()=>{tx=0;ty=0});
 document.addEventListener("visibilitychange",manage);
 if("IntersectionObserver" in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;manage()},{threshold:.01}).observe(hero);
 reduced.addEventListener?.("change",()=>{paused=reduced.matches;sync();render(clock)});
 if("ResizeObserver" in window)new ResizeObserver(size).observe(scene);else addEventListener("resize",size,{passive:true});
 size();sync();
})();

// Small original category illustrations. Static, deterministic, deliberately abstract.
(()=>{
 const TAU=Math.PI*2;
 function randFor(s){let n=2166136261;for(let i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619);return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
 function paint(c){
  const x=c.getContext("2d");if(!x)return;
  const w=c.width,h=c.height,k=Math.min(w,h),theme=c.dataset.art,r=randFor(c.dataset.artSeed||theme);
  const light="rgba(190,213,250,.75)",dim="rgba(130,169,231,.30)",gold="rgba(245,206,150,.88)";
  const bg=x.createLinearGradient(0,0,w,h);bg.addColorStop(0,"#101a30");bg.addColorStop(1,"#233b64");x.fillStyle=bg;x.fillRect(0,0,w,h);
  const glow=x.createRadialGradient(w*.56,h*.5,0,w*.56,h*.5,k*.9);glow.addColorStop(0,"rgba(120,170,255,.16)");glow.addColorStop(1,"rgba(120,170,255,0)");x.fillStyle=glow;x.fillRect(0,0,w,h);
  x.strokeStyle="rgba(157,194,250,.075)";x.lineWidth=1;
  for(let i=12;i<w;i+=25){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}
  for(let i=12;i<h;i+=25){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke()}
  const line=(pts,col=light,width=1)=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.strokeStyle=col;x.lineWidth=width;x.stroke()};
  const node=(a,b,r=2.5,col=light)=>{x.beginPath();x.arc(a,b,r,0,TAU);x.fillStyle=col;x.fill()};
  if(theme==="signal"){
   for(let j=0;j<12;j++){
    const pts=[];for(let i=0;i<=132;i++){const t=i/132,v=t*7.5;const env=Math.sin(Math.PI*t)**.65;pts.push([w*(.03+.94*t),h*.52+(j-5.5)*h*.028+Math.sin(v*2.0+j*.21)*h*.21*env+Math.sin(v*.72+j*.39)*h*.07]);}
    line(pts,j===5?gold:`rgba(147,185,255,${.17+j*.035})`,j===5?1.7:1);
   }
  }else if(theme==="field"){
   for(let j=0;j<20;j++){
    const pts=[];for(let i=0;i<=80;i++){const t=i/80,a=t*TAU;const rx=w*(.12+.013*j),ry=h*(.12+.018*j);pts.push([w*.51+rx*Math.cos(a)+h*.12*Math.sin(a*3+j*.14),h*.5+ry*Math.sin(a)+h*.06*Math.cos(a*2+j*.15)])}
    line(pts,j===13?gold:`rgba(156,195,251,${.16+j*.013})`,j===13?1.6:1);
   }
  }else if(theme==="orbit"){
   x.save();x.translate(w*.5,h*.5);for(let i=0;i<12;i++){x.beginPath();x.ellipse(0,0,k*.42,k*.135,.31*i,0,TAU);x.strokeStyle=i===8?gold:dim;x.lineWidth=i===8?1.6:1.2;x.stroke()}x.restore();
   for(let i=0;i<18;i++){const a=i/18*TAU;node(w*.5+Math.cos(a)*k*.43,h*.5+Math.sin(a)*k*.39,i%5===0?3:1.5,i%5===0?gold:light)}
   node(w*.5,h*.5,4,gold);
  }else if(theme==="mesh"){
   const ps=Array.from({length:36},()=>[w*(.08+r()*.84),h*(.1+r()*.8)]);
   for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const d=Math.hypot(ps[i][0]-ps[j][0],ps[i][1]-ps[j][1]);if(d<k*.35)line([ps[i],ps[j]],`rgba(154,187,245,${.28*(1-d/(k*.35))})`)}
   ps.forEach(([a,b],i)=>node(a,b,i%7===0?3.1:1.55,i%7===0?gold:light));
  }else if(theme==="logic"){
   const rows=8;for(let j=0;j<rows;j++){const a=w*.1,b=h*(.13+j*.105),xc=w*(.25+.22*r()),yc=h*(.17+.65*r());const pts=[[a,b],[xc,b],[xc,yc],[w*.81,yc],[w*.9,yc]];line(pts,j===3?gold:dim,j===3?2:1.4);node(a,b,2,light);node(w*.9,yc,2,j===3?gold:light)}
   x.fillStyle="#192c4f";x.fillRect(w*.43,h*.29,w*.22,h*.42);x.strokeStyle=light;x.strokeRect(w*.43,h*.29,w*.22,h*.42);
   for(let j=0;j<6;j++){line([[w*.4,h*(.32+j*.065)],[w*.43,h*(.32+j*.065)]]);line([[w*.65,h*(.32+j*.065)],[w*.68,h*(.32+j*.065)]])}
  }else{
   const step=k*.12;for(let j=0;j<6;j++)for(let i=0;i<11;i++){if(r()<.31)continue;const dx=w*.5+(i-5)*step,dy=h*.5+(j-2.5)*step;x.strokeStyle=(i+j)%7===0?gold:dim;x.lineWidth=1.1;x.strokeRect(dx-step*.38,dy-step*.38,step*.76,step*.76);if(r()<.4)node(dx,dy,2,light)}
  }
 }
 document.querySelectorAll("canvas[data-art]").forEach(paint);
})();
