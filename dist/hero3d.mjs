import * as THREE from './vendor/three.module.min.js';
import {CSS3DRenderer,CSS3DObject} from './vendor/CSS3DRenderer.js';

const host=document.querySelector('#scene-canvas');
const buttons=[...document.querySelectorAll('[data-project]')];
const link=document.querySelector('#scene-project-link');
const live=document.querySelector('#scene-selection');
const projects=[
 {id:'mockstar',name:'MockStar',kind:'APPLIED AI',desc:'Interview preparation',stack:'NEXT.JS   /   FASTAPI   /   GEMINI',accent:'#ffd0a0',base:'#28223d'},
 {id:'neurotrade',name:'NeuroTrade',kind:'TEAM PROJECT',desc:'Market sentiment research',stack:'REACT   /   PYTHON   /   FINBERT',accent:'#e3c6f5',base:'#252b43'},
 {id:'fintrack',name:'FinTrack',kind:'FULL STACK',desc:'Personal finance tracker',stack:'FLASK   /   SQLITE   /   CHART.JS',accent:'#f8b9a4',base:'#392c44'}
];
let selected=0,select3d=()=>{};
function select(i){
 if(!projects[i])return;selected=i;
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 link.href='#dispatch';link.dataset.openProject=projects[i].id;link.textContent='Explore '+projects[i].name;live.textContent=projects[i].name+' selected';
 const front=host.querySelector('.fallback-card.front');if(front){front.querySelector('span').textContent=projects[i].kind;front.querySelector('b').textContent=projects[i].name;front.querySelector('small').textContent=projects[i].desc;}
 select3d();
}
buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
document.addEventListener('journey-project',e=>select(projects.findIndex(p=>p.id===e.detail)));
if(host){
 try{init3d();}catch(error){console.info('WebGL unavailable; using Three.js CSS3D.',error.message);try{initCSS3D();}catch(fallbackError){console.info('CSS3D renderer unavailable; static project stack remains usable.',fallbackError.message);}}
}

function texture(project){
 const canvas=document.createElement('canvas');canvas.width=900;canvas.height=570;
 const ctx=canvas.getContext('2d');
 const grad=ctx.createLinearGradient(0,0,900,570);grad.addColorStop(0,project.base);grad.addColorStop(.62,'#171b30');grad.addColorStop(1,'#3a3049');ctx.fillStyle=grad;ctx.fillRect(0,0,900,570);
 // Low-contrast screen grid and original schematic artwork.
 ctx.strokeStyle='#ffffff0a';ctx.lineWidth=1;for(let x=0;x<900;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,570);ctx.stroke()}for(let y=0;y<570;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(900,y);ctx.stroke()}
 const halo=ctx.createRadialGradient(690,210,0,690,210,340);halo.addColorStop(0,project.accent+'45');halo.addColorStop(1,project.accent+'00');ctx.fillStyle=halo;ctx.fillRect(0,0,900,570);
 ctx.strokeStyle='#f5e6ed66';ctx.lineWidth=4;ctx.strokeRect(5,5,890,560);ctx.strokeStyle='#ffffff15';ctx.lineWidth=1;ctx.strokeRect(19,19,862,532);
 const drawLine=(points,stroke,width=3)=>{ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();for(const [i,p] of points.entries())i?ctx.lineTo(...p):ctx.moveTo(...p);ctx.stroke()};
 const dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
 ctx.fillStyle=project.accent;ctx.font='600 25px system-ui';ctx.fillText(project.kind,48,67);ctx.fillStyle='#f9eee7';ctx.font='700 75px system-ui';ctx.fillText(project.name,48,171);ctx.font='400 31px system-ui';ctx.fillStyle='#d8cadd';ctx.fillText(project.desc,52,224);
 if(project.id==='mockstar'){
  for(let i=0;i<4;i++){const x=78+i*234;const y=334;ctx.strokeStyle=project.accent+'88';ctx.lineWidth=2;ctx.strokeRect(x-16,y-16,64,64);dot(x+16,y+16,7,project.accent);if(i<3)drawLine([[x+48,y+16],[x+218,y+16]],project.accent+'99',3)}
 } else if(project.id==='neurotrade'){
  const vals=[335,382,312,352,268,310,249,280,203];const points=vals.map((y,i)=>[64+i*94,y+25]);drawLine(points,project.accent,7);points.forEach(([x,y])=>dot(x,y,7,'#f9eee7'));
  ctx.strokeStyle='#d9c9e433';for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(55,290+i*40);ctx.lineTo(840,290+i*40);ctx.stroke()}
 } else {
  for(let i=0;i<4;i++){let y=279+i*40;ctx.fillStyle=project.accent+'28';ctx.fillRect(54,y,792,26);ctx.fillStyle=project.accent;ctx.fillRect(66,y+8,170+i*45,10);ctx.fillRect(724,y+8,106,10)}
 }
 drawLine([[48,468],[852,468]],'#f4e4ed40',2);ctx.font='600 24px system-ui';ctx.fillStyle=project.accent;ctx.fillText(project.stack,48,520);
 const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
function init3d(){
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0x000000,0);
 renderer.domElement.setAttribute('aria-hidden','true');host.append(renderer.domElement);
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(38,1,.1,60);camera.position.set(0,0,10);
 scene.add(new THREE.HemisphereLight(0xffe1c9,0x75608f,2.5));
 const key=new THREE.DirectionalLight(0xffe4d0,2.3);key.position.set(1,5,7);scene.add(key);
 const fill=new THREE.DirectionalLight(0xab95d9,1.5);fill.position.set(-5,0,4);scene.add(fill);
 const geometry=new THREE.BoxGeometry(3.36,2.13,.12);
 const edge=new THREE.MeshStandardMaterial({color:0xb499ba,metalness:.35,roughness:.3});
 const back=new THREE.MeshStandardMaterial({color:0x282439,metalness:.25,roughness:.4});
 const cards=projects.map((p,i)=>{
  const front=new THREE.MeshBasicMaterial({map:texture(p)});
  const card=new THREE.Mesh(geometry,[edge,edge,edge,edge,front,back]);card.userData.project=i;
  scene.add(card);return card;
 });
 const positions=[{x:0,y:0,z:1.0,rx:-.055,ry:-.08,rz:-.02},{x:-.68,y:.68,z:-.38,rx:.07,ry:.25,rz:-.13},{x:.67,y:-.62,z:-.72,rx:-.05,ry:-.23,rz:.13}];
 let pointer={x:0,y:0},frame=0,visible=true,settling=true,last=0;
 const target=(i)=>positions[(i-selected+projects.length)%projects.length];
 function resize(){
  const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=w/h<1.25?8.9:7.6;camera.updateProjectionMatrix();request();
 }
 function render(now){
  frame=0;if(!visible)return;const dt=Math.min(.05,Math.max(.008,(now-last)/1000));last=now;const ease=motion.matches?1:1-Math.exp(-dt*11);settling=false;
  for(const [i,card] of cards.entries()){
   const t=target(i);const dx=motion.matches?0:pointer.x*.2,dy=motion.matches?0:pointer.y*.12;
   const x=t.x+dx*(i===selected?1:.45),y=t.y-dy,z=t.z;
   const rx=t.rx+(motion.matches?0:pointer.y*.16),ry=t.ry+(motion.matches?0:pointer.x*.22),rz=t.rz;
   if(Math.abs(card.position.x-x)+Math.abs(card.position.y-y)+Math.abs(card.position.z-z)+Math.abs(card.rotation.x-rx)+Math.abs(card.rotation.y-ry)+Math.abs(card.rotation.z-rz)>.002)settling=true;
   card.position.x+=(x-card.position.x)*ease;card.position.y+=(y-card.position.y)*ease;card.position.z+=(z-card.position.z)*ease;
   card.rotation.x+=(rx-card.rotation.x)*ease;card.rotation.y+=(ry-card.rotation.y)*ease;card.rotation.z+=(rz-card.rotation.z)*ease;
  }
  renderer.render(scene,camera);
  if(settling)request();
 }
 function request(){if(!frame&&visible)frame=requestAnimationFrame(render)}
 for(const [i,card] of cards.entries()){const t=target(i);card.position.set(t.x,t.y,t.z);card.rotation.set(t.rx,t.ry,t.rz)}
 select3d=request;
 host.addEventListener('pointermove',e=>{if(motion.matches)return;const r=host.getBoundingClientRect();pointer={x:(e.clientX-r.left)/r.width*2-1,y:(e.clientY-r.top)/r.height*2-1};request()},{passive:true});
 host.addEventListener('pointerleave',()=>{pointer={x:0,y:0};request()});
 host.addEventListener('click',e=>{
  const r=host.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  const ray=new THREE.Raycaster();ray.setFromCamera(v,camera);const hit=ray.intersectObjects(cards,false)[0];if(hit)select(hit.object.userData.project);
 });
 motion.addEventListener('change',()=>{pointer={x:0,y:0};request()});
 const observe=new ResizeObserver(resize);observe.observe(host);const view=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)request();else if(frame){cancelAnimationFrame(frame);frame=0}},{rootMargin:'80px'});view.observe(host);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();visible=false;host.classList.remove('is-rendered');renderer.domElement.style.display='none';select3d=()=>{}});
 resize();renderer.render(scene,camera);host.classList.add('is-rendered');host.dataset.renderer='webgl';
}

// CSS3D uses Three.js scene transforms and a perspective camera, but no GPU context.
function initCSS3D(){
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const renderer=new CSS3DRenderer();renderer.domElement.className='css3d-stage';renderer.domElement.setAttribute('aria-hidden','true');
 host.append(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,1,3000);camera.position.set(0,0,960);
 const cards=projects.map((p,i)=>{
  const wrapper=document.createElement('div');wrapper.className='css3d-project';wrapper.dataset.projectCard=p.id;
  const t=texture(p),canvas=t.image;canvas.className='css3d-texture';wrapper.append(canvas);t.dispose();
  wrapper.addEventListener('click',e=>{e.stopPropagation();select(i)});
  const object=new CSS3DObject(wrapper);scene.add(object);return object;
 });
 const positions=[{x:0,y:0,z:100,rx:-.055,ry:-.09,rz:-.025},{x:-68,y:68,z:-38,rx:.07,ry:.25,rz:-.13},{x:67,y:-62,z:-72,rx:-.05,ry:-.23,rz:.13}];
 let pointer={x:0,y:0},frame=0,visible=true,last=0;
 const target=i=>positions[(i-selected+projects.length)%projects.length];
 function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h);camera.aspect=w/h;camera.position.z=w/h<1.25?890:760;camera.updateProjectionMatrix();request();}
 function render(now){
  frame=0;if(!visible)return;const dt=Math.min(.05,Math.max(.008,(now-last)/1000));last=now;const ease=motion.matches?1:1-Math.exp(-dt*11);let settling=false;
  for(const [i,card] of cards.entries()){
   const t=target(i),x=t.x+(motion.matches?0:pointer.x*20*(i===selected?1:.45)),y=t.y-(motion.matches?0:pointer.y*12),z=t.z;
   const rx=t.rx+(motion.matches?0:pointer.y*.16),ry=t.ry+(motion.matches?0:pointer.x*.22),rz=t.rz;
   if(Math.abs(card.position.x-x)+Math.abs(card.position.y-y)+Math.abs(card.position.z-z)+100*(Math.abs(card.rotation.x-rx)+Math.abs(card.rotation.y-ry)+Math.abs(card.rotation.z-rz))>.15)settling=true;
   card.position.x+=(x-card.position.x)*ease;card.position.y+=(y-card.position.y)*ease;card.position.z+=(z-card.position.z)*ease;
   card.rotation.x+=(rx-card.rotation.x)*ease;card.rotation.y+=(ry-card.rotation.y)*ease;card.rotation.z+=(rz-card.rotation.z)*ease;
  }
  renderer.render(scene,camera);if(settling)request();
 }
 function request(){if(!frame&&visible)frame=requestAnimationFrame(render)}
 for(const [i,card] of cards.entries()){const t=target(i);card.position.set(t.x,t.y,t.z);card.rotation.set(t.rx,t.ry,t.rz)}
 select3d=request;
 host.addEventListener('pointermove',e=>{if(motion.matches)return;const r=host.getBoundingClientRect();pointer={x:(e.clientX-r.left)/r.width*2-1,y:(e.clientY-r.top)/r.height*2-1};request()},{passive:true});
 host.addEventListener('pointerleave',()=>{pointer={x:0,y:0};request()});
 motion.addEventListener('change',()=>{pointer={x:0,y:0};request()});
 new ResizeObserver(resize).observe(host);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)request();else if(frame){cancelAnimationFrame(frame);frame=0}},{rootMargin:'80px'}).observe(host);
 resize();renderer.render(scene,camera);host.classList.add('is-rendered');host.dataset.renderer='css3d';
}
