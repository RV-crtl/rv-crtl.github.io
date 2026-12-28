"use strict";
// Self-contained two-sided PCB mesh. Original CAD face renders are textures;
// extrusion and lighting are visual approximations, not mechanical CAD.
(()=>{
 const scene=document.querySelector("#pcb-viewer");
 if(!scene)return;
 const stage=scene.querySelector(".viewer-stage"),canvas=scene.querySelector("canvas"),fallback=scene.querySelector(".css-board"),controls=scene.querySelector(".viewer-controls"),mode=scene.querySelector(".viewer-mode");
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
 let auto=!reduced.matches,visible=true,frame=0,previous=0,phase=0,drag=null, yaw=-.34,pitch=.14,zoom=1,targetYaw=yaw,targetPitch=pitch,targetZoom=1;
 let gl=null,draw=null,baseYaw=yaw,basePitch=pitch,loaded=false;
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const autoButton=scene.querySelector('[data-viewer="auto"]');
 function setAuto(value){auto=value;phase=0;baseYaw=targetYaw=yaw;basePitch=targetPitch=pitch;autoButton.setAttribute("aria-pressed",String(auto));autoButton.textContent=auto?"Pause motion":"Auto motion";request()}
 function texture(gl,url){
  return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>{try{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);resolve(t)}catch(e){reject(e)}};image.onerror=reject;image.src=url})
 }
 function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 function buffer(vertices){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);return {buffer:b,count:vertices.length/8}}
 function geometry(){
  const w=3.6,h=3.16,r=.13,z=.042,outline=[];
  [[w/2-r,h/2-r,0],[-w/2+r,h/2-r,90],[-w/2+r,-h/2+r,180],[w/2-r,-h/2+r,270]].forEach(([cx,cy,start])=>{for(let i=0;i<=8;i++){let a=(start+i*90/8)*Math.PI/180;outline.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}});
  const front=[],rear=[],edge=[];
  const v=(a,x,y,z,u,t,nx,ny,nz)=>a.push(x,y,z,u,t,nx,ny,nz);
  const face=(a,p,side)=>v(a,p[0],p[1],side*z, .5+side*p[0]/w,.5+p[1]/h,0,0,side);
  for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length];
   face(front,[0,0],1);face(front,a,1);face(front,b,1);
   face(rear,[0,0],-1);face(rear,b,-1);face(rear,a,-1);
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=dy/len,ny=-dx/len;
   [[a,z],[b,z],[b,-z],[a,z],[b,-z],[a,-z]].forEach(([p,zz])=>v(edge,p[0],p[1],zz,0,0,nx,ny,0))
  }
  return [buffer(edge),buffer(front),buffer(rear)]
 }
 async function init(){
  try{
   gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false});
   if(!gl)throw Error("WebGL unavailable");
   const vert=shader(gl.VERTEX_SHADER,`
    attribute vec3 a_position;attribute vec2 a_uv;attribute vec3 a_normal;
    uniform vec2 u_rotation;uniform float u_aspect;uniform float u_zoom;
    varying vec2 v_uv;varying vec3 v_normal;
    vec3 rotate(vec3 p){float sx=sin(u_rotation.x),cx=cos(u_rotation.x),sy=sin(u_rotation.y),cy=cos(u_rotation.y);
     p=vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);
     return vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);}
    void main(){vec3 p=rotate(a_position);float d=6.4-p.z;float f=3.05*u_zoom;
      gl_Position=vec4(p.x*f/u_aspect,p.y*f,(25.1/24.9)*d-(5.0/24.9),d);
      v_uv=a_uv;v_normal=rotate(a_normal);}
   `);
   const frag=shader(gl.FRAGMENT_SHADER,`
    precision mediump float;varying vec2 v_uv;varying vec3 v_normal;
    uniform sampler2D u_texture;uniform bool u_textured;
    void main(){vec3 n=normalize(v_normal);float light=max(dot(n,normalize(vec3(-.4,.55,1.0))),0.0);
      vec4 c=u_textured?texture2D(u_texture,v_uv):vec4(.12,.25,.20,1.0);
      if(c.a<.12)discard;
      float shade=u_textured?(.86+.14*light):(.62+.38*light);
      gl_FragColor=vec4(c.rgb*shade,c.a);}
   `);
   const program=gl.createProgram();gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
   const [front,rear]=await Promise.all([texture(gl,"assets/pocketprobe-texture-front.png"),texture(gl,"assets/pocketprobe-texture-rear.png")]);
   const mesh=geometry(),p=gl.getAttribLocation(program,"a_position"),uv=gl.getAttribLocation(program,"a_uv"),n=gl.getAttribLocation(program,"a_normal");
   const rot=gl.getUniformLocation(program,"u_rotation"),aspect=gl.getUniformLocation(program,"u_aspect"),scale=gl.getUniformLocation(program,"u_zoom"),textured=gl.getUniformLocation(program,"u_textured");
   gl.useProgram(program);gl.uniform1i(gl.getUniformLocation(program,"u_texture"),0);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
   [p,uv,n].forEach(loc=>gl.enableVertexAttribArray(loc));gl.activeTexture(gl.TEXTURE0);
   draw=()=>{
    const box=stage.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2),width=Math.max(1,Math.round(box.width*dpr)),height=Math.max(1,Math.round(box.height*dpr));
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.uniform2f(rot,pitch,yaw);gl.uniform1f(aspect,width/height);gl.uniform1f(scale,zoom);
    mesh.forEach((m,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);gl.vertexAttribPointer(p,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,32,12);gl.vertexAttribPointer(n,3,gl.FLOAT,false,32,20);gl.uniform1i(textured,i?1:0);if(i)gl.bindTexture(gl.TEXTURE_2D,i===1?front:rear);gl.drawArrays(gl.TRIANGLES,0,m.count)})
   };
   canvas.hidden=false;fallback.hidden=true;mode.textContent="WebGL · front & rear";
   canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();draw=null;canvas.hidden=true;fallback.hidden=false;mode.textContent="3D · front & rear";request()});
  }catch(e){canvas.hidden=true;fallback.hidden=false;mode.textContent="3D · front & rear";draw=null}
  loaded=true;controls.hidden=false;setAuto(!reduced.matches);request()
 }
 function render(t){
  frame=0;const dt=previous?Math.min((t-previous)/1000,.05):0;previous=t;
  if(auto&&!drag){phase+=dt;targetYaw=baseYaw+Math.sin(phase*.68)*.32;targetPitch=clamp(basePitch+Math.sin(phase*.52)*.095,-1.12,1.12)}
  const k=reduced.matches?1:1-Math.exp(-Math.max(dt,.016)*13);
  yaw+=(targetYaw-yaw)*k;pitch+=(targetPitch-pitch)*k;zoom+=(targetZoom-zoom)*k;
  if(draw)draw();else {fallback.style.transform="rotateY("+yaw+"rad) rotateX("+pitch+"rad) scale("+zoom+")";fallback.dataset.side=Math.cos(yaw)*Math.cos(pitch)>=0?"front":"rear"}
  if(visible&&!document.hidden&&(auto||Math.abs(yaw-targetYaw)+Math.abs(pitch-targetPitch)+Math.abs(zoom-targetZoom)>.003))request()
 }
 function request(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(render)}
 function stop(){if(auto)setAuto(false)}
 function action(name){
  if(name==="auto"){setAuto(!auto);return}
  stop();
  if(name==="flip")targetYaw+=Math.PI;
  if(name==="reset"){targetYaw=-.34;targetPitch=.14;targetZoom=1}
  if(name==="in")targetZoom=clamp(targetZoom+.17,.68,1.45);
  if(name==="out")targetZoom=clamp(targetZoom-.17,.68,1.45);
  request();
 }
 controls.querySelectorAll("[data-viewer]").forEach(b=>b.addEventListener("click",()=>action(b.dataset.viewer)));
 stage.addEventListener("pointerdown",e=>{if(e.button!==0)return;stop();drag={x:e.clientX,y:e.clientY,id:e.pointerId};stage.setPointerCapture(e.pointerId);stage.classList.add("dragging")});
 stage.addEventListener("pointermove",e=>{if(!drag||e.pointerId!==drag.id)return;targetYaw+=(e.clientX-drag.x)*.012;targetPitch=clamp(targetPitch+(e.clientY-drag.y)*.011,-1.25,1.25);drag.x=e.clientX;drag.y=e.clientY;request()});
 function end(){drag=null;stage.classList.remove("dragging")}
 stage.addEventListener("pointerup",end);stage.addEventListener("pointercancel",end);stage.addEventListener("lostpointercapture",end);
 stage.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","=","-","Home"].includes(e.key))return;let yes=true;stop();switch(e.key){case "ArrowLeft":targetYaw-=.23;break;case "ArrowRight":targetYaw+=.23;break;case "ArrowUp":targetPitch=clamp(targetPitch-.16,-1.25,1.25);break;case "ArrowDown":targetPitch=clamp(targetPitch+.16,-1.25,1.25);break;case "+":case "=":action("in");break;case "-":action("out");break;case "Home":action("reset");break;default:yes=false}if(yes){e.preventDefault();request()}});
 if("IntersectionObserver" in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){previous=0;request()}},{rootMargin:"100px"}).observe(stage);
 if("ResizeObserver" in window)new ResizeObserver(request).observe(stage);else window.addEventListener("resize",request);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden){previous=0;request()}});
 reduced.addEventListener?.("change",()=>setAuto(!reduced.matches));
 init();
})();
