"use strict";
// Decorative, original mathematical illustration. No research data or physical CAD geometry.
(()=>{
 const canvas=document.getElementById("signal-sculpture"),button=document.getElementById("motion-toggle");
 if(!canvas||!button)return;
 const ctx=canvas.getContext("2d",{alpha:true});if(!ctx)return;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)"),scene=canvas.parentElement;
 const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const N=145,M=15,vertices=[],edges=[],stars=[];
 const vsub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const normalize=a=>{const d=Math.hypot(...a)||1;return a.map(x=>x/d)};
 function knot(t){const r=1.55+.64*Math.cos(3*t);return [r*Math.cos(2*t),r*Math.sin(2*t),.64*Math.sin(3*t)]}
 // Real 3-D trefoil geometry: a continuous tubular mesh, projected with perspective.
 for(let i=0;i<N;i++){
  const t=TAU*i/N,c=knot(t),tangent=normalize(vsub(knot(t+.001),knot(t-.001)));
  const radial=normalize([c[0],c[1],0]),normal=normalize(vsub(radial,tangent.map(x=>x*dot(tangent,radial)))),binormal=normalize(cross(tangent,normal));
  const radius=.29+.045*Math.sin(t*6+.7);
  for(let j=0;j<M;j++){
   const a=TAU*j/M;
   vertices.push({p:c.map((x,k)=>x+radius*(normal[k]*Math.cos(a)+binormal[k]*Math.sin(a))),i,j});
   const idx=i*M+j;edges.push([idx,((i+1)%N)*M+j,0]);if(i%3===0)edges.push([idx,i*M+(j+1)%M,1]);
  }
 }
 let seed=6827;
 const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<120;i++)stars.push([random(),random(),random(),random()]);
 let width=660,height=520,dpr=1,visible=true,paused=reduced.matches,frame=0,last=0,clock=0,drawClock=-100,
  targetX=0,targetY=0,px=0,py=0,stopped=false;
 const point=(a,b,c)=>({x:a,y:b,z:c});
 function size(){
  const r=scene.getBoundingClientRect();if(!r.width||!r.height)return;
  width=r.width;height=r.height;dpr=Math.min(devicePixelRatio||1,1.75);
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  render(clock);
 }
 function render(t){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
  const unit=Math.min(width,height),cx=width*.505,cy=height*.49,s=unit*.169;
  const yaw=.35+.28*Math.sin(t*.25)+px*.28,pitch=-.54+.20*Math.cos(t*.29)+py*.25,roll=-.18+.11*Math.sin(t*.24);
  const sx=Math.sin(pitch),cxr=Math.cos(pitch),sy=Math.sin(yaw),cyr=Math.cos(yaw),sz=Math.sin(roll),cz=Math.cos(roll);
  function project(p){
   const x0=p[0],y0=p[1]*cxr-p[2]*sx,z0=p[1]*sx+p[2]*cxr;
   const x1=x0*cyr+z0*sy,z1=-x0*sy+z0*cyr;
   const x=x1*cz-y0*sz,y=x1*sz+y0*cz,k=7/(7-z1);
   return point(cx+x*s*k,cy+y*s*k,z1);
  }
  // Soft ambient field and secondary orbital reference lines.
  const halo=ctx.createRadialGradient(cx,cy,0,cx,cy,unit*.54);
  halo.addColorStop(0,"rgba(115,208,171,.105)");halo.addColorStop(.5,"rgba(103,184,162,.045)");halo.addColorStop(1,"rgba(103,184,162,0)");
  ctx.fillStyle=halo;ctx.fillRect(0,0,width,height);
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-.22);
  for(let i=0;i<4;i++){
   ctx.strokeStyle=i===2?"rgba(211,215,159,.17)":"rgba(155,219,193,.09)";
   ctx.lineWidth=.8;ctx.setLineDash(i===2?[3,7]:[]);
   ctx.beginPath();ctx.ellipse(0,0,unit*(.405+i*.025),unit*(.32+i*.026),0,0,TAU);ctx.stroke();
  }
  ctx.setLineDash([]);ctx.strokeStyle="rgba(163,212,188,.21)";ctx.lineWidth=.7;
  ctx.beginPath();ctx.moveTo(-unit*.42,0);ctx.lineTo(-unit*.485,0);ctx.moveTo(unit*.42,0);ctx.lineTo(unit*.485,0);ctx.stroke();ctx.restore();
  for(const [a,b,r,ph] of stars){
   const x=width*(.06+a*.88),y=height*(.06+b*.88),dist=Math.hypot((x-cx)/width,(y-cy)/height);
   if(dist<.18)continue;
   const glow=(.13+.22*r)*(paused?.75:.77+.23*Math.sin(t*.9+ph*TAU));
   ctx.fillStyle="rgba(185,232,207,"+glow+")";ctx.beginPath();ctx.arc(x,y,r>.96?1.5:.65,0,TAU);ctx.fill();
  }
  const projected=vertices.map(v=>project(v.p));
  // Depth-ordered translucent mesh. The warm moving highlight is lighting, not a measurement.
  const bins=Array.from({length:28},()=>[]);
  for(const [a,b,kind] of edges){
   const p=projected[a],q=projected[b],z=(p.z+q.z)*.5;
   const depth=clamp(Math.floor((z+2.6)/5.2*6.99),0,6);
   const warm=(Math.sin(vertices[a].i/N*TAU*1.5-t*.72)>.66&&depth>2)?1:0;
   bins[depth*4+kind*2+warm].push([p,q]);
  }
  for(let i=0;i<bins.length;i++){
   const depth=Math.floor(i/4),kind=Math.floor(i%4/2),warm=i%2,d=depth/6;
   if(!bins[i].length)continue;
   ctx.beginPath();for(const [p,q] of bins[i]){ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y)}
   const color=warm?[245,207,139]:[Math.round(93+75*d),Math.round(172+63*d),Math.round(155+53*d)];
   ctx.strokeStyle="rgba("+color.join(",")+","+((kind?.23:.35)+.32*d)+")";
   ctx.lineWidth=(kind?.62:.83)+d*.27;ctx.stroke();
  }
  // Fine points on the surface catch the light; only a few luminous accents are drawn.
  for(let i=0;i<projected.length;i+=3){
   const p=projected[i],d=clamp((p.z+2.7)/5.4,0,1);
   if(d<.35)continue;const glow=.25+.58*d;
   ctx.fillStyle="rgba(197,241,218,"+glow+")";
   ctx.beginPath();ctx.arc(p.x,p.y,.45+d*.65,0,TAU);ctx.fill();
  }
  // A signal pulse travels along the tube.
  const idx=Math.floor((t*.13%1)*N)*M,p=projected[(idx+2)%projected.length];
  if(p){
   const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,14);
   glow.addColorStop(0,"rgba(255,225,165,.8)");glow.addColorStop(.25,"rgba(255,213,139,.27)");glow.addColorStop(1,"rgba(255,213,139,0)");
   ctx.fillStyle=glow;ctx.fillRect(p.x-14,p.y-14,28,28);ctx.fillStyle="#fae0a9";ctx.beginPath();ctx.arc(p.x,p.y,2.0,0,TAU);ctx.fill();
  }
 }
 function canAnimate(){return !paused&&!reduced.matches&&visible&&!document.hidden}
 function tick(now){
  frame=0;if(!canAnimate())return;
  if(!last)last=now;
  // Cap drawing cadence at ~40fps and clamp deltas after background visibility changes.
  clock+=Math.min((now-last)/1000,.05);last=now;
  if(now-drawClock>24){px=lerp(px,targetX,.07);py=lerp(py,targetY,.07);render(clock);drawClock=now}
  frame=requestAnimationFrame(tick);
 }
 function manage(){
  if(canAnimate()&&!frame){last=0;frame=requestAnimationFrame(tick)}
  if(!canAnimate()&&frame){cancelAnimationFrame(frame);frame=0;last=0}
 }
 function sync(){
  button.setAttribute("aria-pressed",String(paused));
  button.setAttribute("aria-label",paused?"Resume decorative motion":"Pause decorative motion");
  button.querySelector("[data-play-label]").textContent=paused?"Resume motion":"Pause motion";
  button.querySelector(".pause-symbol").textContent=paused?"▶":"Ⅱ";
  document.documentElement.classList.toggle("motion-paused",paused);
  button.hidden=reduced.matches;manage();
 }
 button.addEventListener("click",()=>{paused=!paused;sync()});
 scene.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const r=scene.getBoundingClientRect();targetX=clamp((e.clientX-r.left)/r.width*2-1,-1,1);targetY=clamp((e.clientY-r.top)/r.height*2-1,-1,1)},{passive:true});
 scene.addEventListener("pointerleave",()=>{targetX=0;targetY=0});
 document.addEventListener("visibilitychange",manage);
 if("IntersectionObserver" in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;manage()},{threshold:.01}).observe(scene);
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
  const light="rgba(184,230,204,.75)",dim="rgba(140,198,173,.28)",gold="rgba(244,207,142,.88)";
  const bg=x.createLinearGradient(0,0,w,h);bg.addColorStop(0,"#102b30");bg.addColorStop(1,"#244641");x.fillStyle=bg;x.fillRect(0,0,w,h);
  const glow=x.createRadialGradient(w*.56,h*.5,0,w*.56,h*.5,k*.9);glow.addColorStop(0,"rgba(133,207,173,.13)");glow.addColorStop(1,"rgba(133,207,173,0)");x.fillStyle=glow;x.fillRect(0,0,w,h);
  x.strokeStyle="rgba(145,208,179,.075)";x.lineWidth=1;
  for(let i=12;i<w;i+=25){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}
  for(let i=12;i<h;i+=25){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke()}
  const line=(pts,col=light,width=1)=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.strokeStyle=col;x.lineWidth=width;x.stroke()};
  const node=(a,b,r=2.5,col=light)=>{x.beginPath();x.arc(a,b,r,0,TAU);x.fillStyle=col;x.fill()};
  if(theme==="signal"){
   for(let j=0;j<12;j++){
    const pts=[];for(let i=0;i<=132;i++){const t=i/132,v=t*7.5;const env=Math.sin(Math.PI*t)**.65;pts.push([w*(.03+.94*t),h*.52+(j-5.5)*h*.028+Math.sin(v*2.0+j*.21)*h*.21*env+Math.sin(v*.72+j*.39)*h*.07]);}
    line(pts,j===5?gold:`rgba(159,223,193,${.17+j*.035})`,j===5?1.7:1);
   }
  }else if(theme==="field"){
   for(let j=0;j<20;j++){
    const pts=[];for(let i=0;i<=80;i++){const t=i/80,a=t*TAU;const rx=w*(.12+.013*j),ry=h*(.12+.018*j);pts.push([w*.51+rx*Math.cos(a)+h*.12*Math.sin(a*3+j*.14),h*.5+ry*Math.sin(a)+h*.06*Math.cos(a*2+j*.15)])}
    line(pts,j===13?gold:`rgba(163,218,191,${.16+j*.013})`,j===13?1.6:1);
   }
  }else if(theme==="orbit"){
   x.save();x.translate(w*.5,h*.5);for(let i=0;i<12;i++){x.beginPath();x.ellipse(0,0,k*.42,k*.135,.31*i,0,TAU);x.strokeStyle=i===8?gold:dim;x.lineWidth=i===8?1.6:1.2;x.stroke()}x.restore();
   for(let i=0;i<18;i++){const a=i/18*TAU;node(w*.5+Math.cos(a)*k*.43,h*.5+Math.sin(a)*k*.39,i%5===0?3:1.5,i%5===0?gold:light)}
   node(w*.5,h*.5,4,gold);
  }else if(theme==="mesh"){
   const ps=Array.from({length:36},()=>[w*(.08+r()*.84),h*(.1+r()*.8)]);
   for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const d=Math.hypot(ps[i][0]-ps[j][0],ps[i][1]-ps[j][1]);if(d<k*.35)line([ps[i],ps[j]],`rgba(158,221,190,${.28*(1-d/(k*.35))})`)}
   ps.forEach(([a,b],i)=>node(a,b,i%7===0?3.1:1.55,i%7===0?gold:light));
  }else if(theme==="logic"){
   const rows=8;for(let j=0;j<rows;j++){const a=w*.1,b=h*(.13+j*.105),xc=w*(.25+.22*r()),yc=h*(.17+.65*r());const pts=[[a,b],[xc,b],[xc,yc],[w*.81,yc],[w*.9,yc]];line(pts,j===3?gold:dim,j===3?2:1.4);node(a,b,2,light);node(w*.9,yc,2,j===3?gold:light)}
   x.fillStyle="#1b3b38";x.fillRect(w*.43,h*.29,w*.22,h*.42);x.strokeStyle=light;x.strokeRect(w*.43,h*.29,w*.22,h*.42);
   for(let j=0;j<6;j++){line([[w*.4,h*(.32+j*.065)],[w*.43,h*(.32+j*.065)]]);line([[w*.65,h*(.32+j*.065)],[w*.68,h*(.32+j*.065)]])}
  }else{
   const step=k*.12;for(let j=0;j<6;j++)for(let i=0;i<11;i++){if(r()<.31)continue;const dx=w*.5+(i-5)*step,dy=h*.5+(j-2.5)*step;x.strokeStyle=(i+j)%7===0?gold:dim;x.lineWidth=1.1;x.strokeRect(dx-step*.38,dy-step*.38,step*.76,step*.76);if(r()<.4)node(dx,dy,2,light)}
  }
 }
 document.querySelectorAll("canvas[data-art]").forEach(paint);
})();
