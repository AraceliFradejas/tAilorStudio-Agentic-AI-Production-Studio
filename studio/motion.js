import {videoTime} from './video.js';
import { artSettings } from './art.js';
export const TEMPLATES = [
  {id:'image',name:'Imagen cinematográfica',description:'Imagen de escena con encuadre y movimiento de cámara suave.',symbol:'▧'},
  {id:'reveal',name:'Idea en expansión',description:'Órbitas, tipografía y una entrada con profundidad.',symbol:'✧'},
  {id:'flow',name:'Proceso en movimiento',description:'Tres pasos conectados con apariciones escalonadas.',symbol:'⌁'},
  {id:'spotlight',name:'Foco editorial',description:'Composición partida con una tarjeta protagonista.',symbol:'◈'},
  {id:'signature',name:'Cierre de marca',description:'Una firma visual con anillos y título central.',symbol:'◎'}
];
export const PALETTES = {sage:{name:'Salvia',ink:'#e9efdc',accent:'#c9d89b',bg:'#14261f'},amber:{name:'Ámbar',ink:'#fff1d9',accent:'#ebbb72',bg:'#302319'},iris:{name:'Iris',ink:'#f0eafa',accent:'#bfa7f3',bg:'#231d38'}};
export const fallbackTemplate = index => ['reveal','flow','signature'][index%3];
export function visualSettings(scene,index=0) {return {template:scene.visual?.template || fallbackTemplate(index),palette:scene.visual?.palette || 'sage',items:scene.visual?.items || ['Guion','Voz','Movimiento']};}
export function validVisual(visual) {return visual===undefined || Boolean(visual && TEMPLATES.some(t=>t.id===visual.template) && Object.hasOwn(PALETTES,visual.palette) && Array.isArray(visual.items) && visual.items.length===3 && visual.items.every(v=>typeof v==='string' && v.length<=40));}
export function sceneStart(project,index) {return project.scenes.slice(0,index).reduce((sum,s)=>sum+s.duration,0);}
const clamp=n=>Math.min(1,Math.max(0,n));
const ease=n=>1-(1-clamp(n))**3;
export function sampleMotion(progress,duration,reduced=false) {
  const t=clamp(progress)*duration;
  if(reduced)return {entrance:1,exit:1,items:[1,1,1],travel:0,turn:0,progress:clamp(progress)};
  return {entrance:ease(t/.85),exit:clamp((duration-t)/Math.min(.4,duration*.15)),items:[0,.25,.5].map(delay=>ease((t-delay)/.7)),travel:Math.sin(progress*Math.PI)*18,turn:progress*55,progress:clamp(progress)};
}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function sceneMarkup(project,index) {
  const scene=project.scenes[index],visual=visualSettings(scene,index);
  const label=String(index+1).padStart(2,'0');
  const backdrop='<div class="motion-grid"></div><div class="motion-glow"></div><div class="motion-ring ring-one"></div><div class="motion-ring ring-two"></div><div class="motion-ring ring-three"></div>';
  const kicker=`<div class="motion-kicker">${esc(project.name)} <span>/ ${label}</span></div>`;
  let content;
  if(visual.template==='image') content=`<div class="image-scene-copy"><p class="motion-overline">${esc(scene.subject || 'TU ESCENA')}</p><h2 data-motion="title">${esc(scene.title || 'Tu historia')}</h2><div class="motion-rule"></div></div><div class="image-empty">▧<span>Añade una imagen a esta escena</span></div>`;
  else if(visual.template==='flow') content=`<div class="motion-flow"><h2 data-motion="title">${esc(scene.title || 'Tu historia')}</h2><div class="flow-track">${visual.items.map((v,i)=>`<div class="flow-node" data-item="${i}"><span class="node-index">0${i+1}</span><div class="node-glyph">${['▤','≋','✧'][i]}</div><strong>${esc(v || `Paso ${i+1}`)}</strong></div>`).join('')}<div class="flow-wire"></div><div class="flow-dot"></div></div></div>`;
  else if(visual.template==='spotlight') content=`<div class="motion-split"><div class="split-copy"><p class="motion-overline" data-motion="overline">LA IDEA TOMA FORMA</p><h2 data-motion="title">${esc(scene.title || 'Tu historia')}</h2><div class="motion-rule"></div></div><div class="spotlight-card" data-item="0"><div class="card-corners">✦ <span>${label}</span></div><div class="card-illustration"><i></i><i></i><i></i></div><strong>${esc(scene.subject || 'Una nueva perspectiva')}</strong><span class="card-bottom">${esc(project.name)}</span></div></div>`;
  else if(visual.template==='signature') content=`<div class="motion-signature"><div class="signature-icon" data-item="0">✦</div><p class="motion-overline" data-motion="overline">${esc(project.name)}</p><h2 data-motion="title">${esc(scene.title || 'Tú diriges.')}</h2><div class="signature-line"></div></div>`;
  else content=`<div class="motion-reveal"><div class="reveal-emblem" data-item="0"><span>✦</span><i></i><i></i><i></i></div><p class="motion-overline" data-motion="overline">UNA IDEA. TODO EMPIEZA AQUÍ.</p><h2 data-motion="title">${esc(scene.title || 'Tu historia')}</h2><div class="motion-rule"></div></div>`;
  return `<img class="scene-image" alt="" hidden><video class="scene-video" muted playsinline preload="auto" hidden></video><div class="scene-image-shade"></div>${backdrop}${kicker}<div class="motion-body">${content}</div><p id="stage-caption">${esc(scene.narration)}</p><div class="motion-footer"><span>tAI / STUDIO</span><span>${label} / ${String(project.scenes.length).padStart(2,'0')}</span></div><div class="scene-progress"></div>`;
}
export function paintScene(stage,project,index,progress,reduced=false,imageUrl='',playing=false) {
  const scene=project.scenes[index],visual=visualSettings(scene,index),palette=PALETTES[visual.palette];
  const key=`${scene.art?.videoJobId || ''}:${scene.art?.assetId || ''}:${scene.id}:${JSON.stringify(visual)}:${scene.title}:${scene.subject}:${scene.narration}:${project.name}`;
  if(stage.dataset.sceneKey!==key){stage.innerHTML=sceneMarkup(project,index);stage.dataset.sceneKey=key;}
  stage.dataset.template=visual.template;
  const video=stage.querySelector('.scene-video'),hasVideo=visual.template==='image' && /^[0-9a-f-]{36}$/.test(scene.art?.videoJobId || '');
  video.hidden=!hasVideo;stage.classList.toggle('has-scene-video',hasVideo);
  if(hasVideo){const url=`/api/video/jobs/${scene.art.videoJobId}/file`;if(video.getAttribute('src')!==url){video.muted=true;video.src=url;video.onloadedmetadata=()=>{video.currentTime=videoTime(progress,video.duration);};}if(Number.isFinite(video.duration)){const target=videoTime(progress,video.duration);video.playbackRate=Math.max(.25,Math.min(4,video.duration/scene.duration));if(!playing || Math.abs(video.currentTime-target)>.25)video.currentTime=target;}if(playing && video.paused)video.play().catch(()=>{});if(!playing)video.pause();}else{video.pause();video.removeAttribute('src');}

  const art=artSettings(scene),image=stage.querySelector('.scene-image'),hasImage=visual.template==='image' && Boolean(imageUrl);stage.classList.toggle('has-scene-image',hasImage || hasVideo);
  image.hidden=!hasImage || hasVideo;if(hasImage){if(image.getAttribute('src')!==imageUrl)image.src=imageUrl;image.style.objectPosition=`${art.positionX}% ${art.positionY}%`;image.style.transform=reduced || art.movement==='Sin movimiento'?'none':art.movement==='Desplazamiento lateral'?`scale(1.1) translateX(${(progress-.5)*5}%)`:`scale(${1+progress*.08})`;}else image.removeAttribute('src');
  stage.style.setProperty('--scene-accent',palette.accent);stage.style.setProperty('--scene-ink',palette.ink);stage.style.setProperty('--scene-bg',palette.bg);
  const m=sampleMotion(progress,scene.duration,reduced);
  stage.querySelector('.motion-body').style.opacity=String(m.exit);
  const title=stage.querySelector('[data-motion="title"]');title.style.transform=`translateY(${(1-m.entrance)*45}px) scale(${.96+.04*m.entrance})`;title.style.opacity=String(.08+.92*m.entrance);title.style.filter=`blur(${(1-m.entrance)*5}px)`;
  stage.querySelectorAll('[data-item]').forEach(node=>{const n=Number(node.dataset.item),v=m.items[n];node.style.opacity=String(.05+.95*v);node.style.transform=`translateY(${(1-v)*50}px) rotate(${(1-v)*-8}deg)`;});
  stage.querySelectorAll('.motion-ring').forEach((node,i)=>{node.style.transform=`translate(${m.travel*(i%2?1:-1)}px,${m.travel*(i%2?-1:1)}px) rotate(${m.turn*(i%2?-1:1)}deg) scale(${.85+m.entrance*.15})`;});
  stage.querySelectorAll('.motion-rule,.signature-line').forEach(node=>node.style.transform=`scaleX(${m.entrance})`);
  const wire=stage.querySelector('.flow-wire');if(wire)wire.style.transform=`scaleX(${m.items[2]})`;
  const dot=stage.querySelector('.flow-dot');if(dot){dot.style.left=`${8+84*m.progress}%`;dot.style.opacity=String(m.items[2]);}
  stage.querySelector('.scene-progress').style.transform=`scaleX(${m.progress})`;
  stage.querySelector('.motion-glow').style.transform=`translate(${m.travel}px,${-m.travel}px) scale(${1+progress*.15})`;
}
