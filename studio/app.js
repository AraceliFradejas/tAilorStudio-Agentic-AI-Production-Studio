import {imageGenerationRequest,videoGenerationRequest,videoConsentContext,clearRequestApproval,recordRequestApproval,requestApproved,consumeRequestApproval,defaultMotionPrompt} from './generation-consent.js';
import {openProductionCost} from './production-cost-ui.js';
import {openSubtitles} from './subtitles.js';
import {openShotReview,reviewStatusLabel} from './shot-review-ui.js';
import {shotReviewState} from './shot-review.js';
import {openSceneRevision} from './scene-revision-ui.js';
import {openVisualReferences} from './visual-references-ui.js';
import {sceneReferences,composeReferencePrompt,referenceBasis,referencesNeedPrompt} from './visual-references.js';
import {supportsNativeRender,openNativeRender} from './native-render.js';
import {ProjectHistory} from './project-history.js';
import {openMediaLibrary} from './media-library.js';
import {inspectExport,confirmExport} from './export-readiness.js';
import {nextProjectTask,projectPendingTasks,projectReferenceNotices} from './production-readiness.js';
import {AgenticStudio} from './agentic-ui.js';
import {importProject} from './project-import.js';
import {AudioStudio} from './audio-ui.js';
import {recordDraft} from './export.js';
import {setupLanguage,localize,translateText} from './i18n.js';
import {sourceImageJob} from './video.js';
import { ART_OPTIONS, artSettings, imageInput, imagePrompt, validateImageDirection } from './art.js';
import { saveImage, readImage } from './assets.js';
import { TEMPLATES, PALETTES, visualSettings, sceneStart, paintScene } from './motion.js';
import { briefingPrompt, validBriefInput, validateProposal } from './briefing.js';
import { AudioMixer, defaultAudio } from './audio.js';
import { STORAGE_KEY, createProject, demoProject, newScene, loadProjects, totalDuration, sceneAt } from './model.js';
const app = document.querySelector('#app');
let projects = [], storageBlocked = false;
try { projects = loadProjects(localStorage); } catch { storageBlocked = true; projects = [demoProject()]; }
let imageProviders=null, videoProvider=null, inspectorTab='script',briefMode='project';
const disclosureStates=new Map();
let libraryUndo=null;
const videoStates=new Map(),videoPolls=new Map();
const videoState=scene=>{if(!videoStates.has(scene.id))videoStates.set(scene.id,{motion:'sutil',prompt:defaultMotionPrompt(scene,current()?.locale),confirmed:false,job:null,message:'',busy:false});return videoStates.get(scene.id);};
const imageUrls=new Map(),imageStates=new Map(),imagePolls=new Map();
const shotState = scene => {if(!imageStates.has(scene.id))imageStates.set(scene.id,{models:[],model:'',busy:false,error:'',proposal:null});return imageStates.get(scene.id);};
const assistants = new Map();
const assistant = () => { const id=current().id;if(!assistants.has(id))assistants.set(id,{idea:'',audience:current().audience,tone:'Cálido, claro y profesional',duration:15,models:[],model:'',status:'Sin conectar',busy:false,proposal:null,importText:'',error:''});return assistants.get(id); };
let currentId = projects[0]?.id, selected = 0, view = 'projects', playing = false, position = 0, lastTime = 0, frame;
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const current = () => projects.find(p => p.id === currentId);
function invalidateImageConsent(scene){
 clearRequestApproval(shotState(scene),'approvePaid');if(current()?.scenes[selected]?.id!==scene.id)return;
 const consent=document.querySelector('[data-paid-consent]');if(consent)consent.checked=false;
 const button=document.querySelector('[data-art-action="generate-image"]');if(button && scene.art?.provider!=='local')button.disabled=true;
}
function invalidateVideoConsent(scene){
 clearRequestApproval(videoState(scene),'confirmed');if(current()?.scenes[selected]?.id!==scene.id)return;
 const consent=document.querySelector('[data-animation-confirm]');if(consent)consent.checked=false;
 const button=document.querySelector('[data-animation="compare"]');if(button)button.disabled=true;
}

function notify(message) { document.querySelector('#notice').textContent = message;localize(document.querySelector('#notice')); }
function save() {
  if (storageBlocked) { notify('El almacenamiento no está disponible o contiene datos incompatibles. Puedes descargar tu proyecto; no se han sobrescrito los datos anteriores.'); projectHistory.schedule(projects);return; }
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(projects)); notify('Cambios guardados en este navegador.'); }
  catch { notify('No se pudo guardar. Descarga el proyecto para conservar tus cambios.'); }
  projectHistory.schedule(projects);
}
function touch() { current().updatedAt = new Date().toISOString(); save(); }
function reviewSelectedShot(){
 if(storageBlocked)throw new Error('No se pudo guardar la revisión. El proyecto se conserva.');
 const stored=localStorage.getItem(STORAGE_KEY),projectId=currentId;stop();
 openShotReview({current,sceneId:current().scenes[selected].id,t:translateText,localize,mediaSource:scene=>{
  if(scene.art?.videoJobId && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(scene.art.videoJobId))return {kind:'video',url:`/api/video/jobs/${scene.art.videoJobId}/file`};
  const url=imageUrls.get(scene.art?.assetId) || (sourceImageJob(scene)?`/api/image/jobs/${sourceImageJob(scene)}/file`:'');return url?{kind:'image',url}:null;
 },commit:next=>{
  if(currentId!==projectId || localStorage.getItem(STORAGE_KEY)!==stored)throw new Error('El proyecto ha cambiado. Reabre la revisión.');
  if(new TextEncoder().encode(JSON.stringify(next)).length>249000)throw new Error('El proyecto es demasiado grande para guardar otra revisión.');
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(projects.map(p=>p.id===projectId?next:p)));}catch{throw new Error('No se pudo guardar la revisión. El proyecto se conserva.');}
  const p=current();p.scenes.forEach((s,i)=>{if(next.scenes[i].review)s.review=next.scenes[i].review;});p.updatedAt=next.updatedAt;
  projectHistory.schedule(projects);render();notify('Revisión visual guardada. No se han generado medios.');
 }});
}
function editVisualReferences(){
 if(storageBlocked)throw new Error('No se pudieron guardar las fichas. El proyecto se conserva.');
 let stored=localStorage.getItem(STORAGE_KEY);const projectId=currentId;stop();
 openVisualReferences({current,sceneId:current().scenes[selected].id,t:translateText,localize,commit:(next,snapshot)=>{
  if(currentId!==projectId || JSON.stringify(current())!==snapshot || localStorage.getItem(STORAGE_KEY)!==stored)throw new Error('El proyecto ha cambiado. Reabre las referencias.');
  const serialized=JSON.stringify(projects.map(p=>p.id===projectId?next:p));
  try{localStorage.setItem(STORAGE_KEY,serialized);}catch{throw new Error('No se pudieron guardar las fichas. El proyecto se conserva.');}
  // Keep scene objects alive for media polling already in progress.
  const p=current();p.referenceLibrary=next.referenceLibrary;p.updatedAt=next.updatedAt;
  p.scenes.forEach((s,i)=>{if(next.scenes[i].references===undefined)delete s.references;else s.references=next.scenes[i].references;});
  stored=serialized;projectHistory.schedule(projects);render();
 }});
}
function reviseSelectedScene(){
 const source=current(),sceneId=source.scenes[selected].id,stored=localStorage.getItem(STORAGE_KEY);
 if(storageBlocked)throw new Error('No se pudo guardar la copia. El proyecto original se conserva.');
 stop();
 openSceneRevision({project:source,sceneId,current,localize,t:translateText,add:async(copy,plan)=>{
  try{
   // Imported session audio needs an independent player; generated tracks use the same files.
   for(const kind of ['voice','music']){
    const track=mixer.get(source.id,kind);if(!track)continue;
    const response=await fetch(track.url);if(!response.ok)throw new Error('No se pudo conservar una pista de audio.');
    const blob=await response.blob();await mixer.attach(copy.id,kind,new File([blob],track.name,{type:blob.type}));
   }
   if(JSON.stringify(current())!==plan.sourceSnapshot || localStorage.getItem(STORAGE_KEY)!==stored)throw new Error('El proyecto ha cambiado. Reabre la corrección antes de continuar.');
   const next=[copy,...projects];
   try{localStorage.setItem(STORAGE_KEY,JSON.stringify(next));}catch{throw new Error('No se pudo guardar la copia. El proyecto original se conserva.');}
   projects=next;currentId=copy.id;selected=plan.index;inspectorTab='photo';position=0;
   projectHistory.schedule(projects);go('scenes');notify('Copia creada. Revisa la imagen del plano corregido.');
  }catch(error){mixer.remove(copy.id,'voice');mixer.remove(copy.id,'music');throw error;}
 }});
}
const mixer = new AudioMixer(message => notify(message));
const audioStudio = new AudioStudio({current,mixer,save,stop,notify,changed:()=>{position=0;touch();},t:translateText,refresh:()=>{if(view==='preview'){stop();render();}}});
const agenticStudio=new AgenticStudio({current,stop,t:translateText,refresh:()=>{if(view==='brief' && briefMode==='agents')render();},add:async(p,{preview=false}={})=>{projects.unshift(p);currentId=p.id;selected=0;position=0;save();if(preview)await audioStudio.hydrate([p]);go(preview?'preview':'scenes');}});
const projectHistory=new ProjectHistory({current,t:translateText,localize,recover:async source=>{const copy=importProject(JSON.stringify({schemaVersion:'studio-project/1',project:source}));copy.name+=' · '+translateText('Copia recuperada');projects.unshift(copy);currentId=copy.id;selected=0;stop();save();go('brief');await hydrateImages();await audioStudio.hydrate([copy]);notify('Versión recuperada como proyecto nuevo.');}});
const settings = () => current().audio || defaultAudio();
function syncAudio(seek=false) { mixer.sync(current().id,position,totalDuration(current()),settings(),playing,seek); }
function stop() { playing = false; cancelAnimationFrame(frame); mixer.pause(); document.querySelectorAll('#stage video').forEach(video=>video.pause()); }
function go(next) { stop(); view = next; position = next==='scenes' && current() ? sceneStart(current(),selected)+.65 : 0; render(); }
function resumeProject(){
 const next=nextProjectTask(current());stop();
 if(next.mode)briefMode=next.mode;
 if(next.scene!==undefined)selected=next.scene;
 if(next.tab)inspectorTab=next.tab;
 go(next.view);
}
function pendingPanel(p){
 const tasks=projectPendingTasks(p),notices=projectReferenceNotices(p);
 const rows=(items,kind)=>items.map((task,i)=>`<li><div>${task.scene!==undefined?`<small><span>Escena</span> ${String(task.scene+1).padStart(2,'0')} · <span data-user-content>${esc(p.scenes[task.scene].title || '—')}</span></small>`:''}<strong>${esc(translateText(task.label))}</strong><p>${esc(translateText(task.reason))}</p></div><button class="secondary" data-pending-kind="${kind}" data-pending-index="${i}" aria-label="${esc(translateText(task.label)+(task.scene!==undefined?' · '+translateText('Escena')+' '+(task.scene+1):''))}">Abrir</button></li>`).join('');
 return `<details class="project-pending panel" data-disclosure="pending"><summary><span>Pendientes del proyecto</span> <span class="tag-inline">${tasks.length}</span></summary><p class="field-note">Resumen de los datos guardados. Revisa los archivos, el sonido y el resultado antes de exportar.</p>${tasks.length?`<ul>${rows(tasks,'task')}</ul>`:'<p>No hay pendientes registrados. Continúa con la revisión de la pieza.</p>'}${notices.length?`<h3>Opciones de continuidad</h3><ul>${rows(notices,'notice')}</ul>`:''}</details>`;
}
function openPending(kind,index){
 const tasks=kind==='notice'?projectReferenceNotices(current()):projectPendingTasks(current());
 const task=tasks[index];if(!task)return;
 if(task.mode)briefMode=task.mode;
 if(task.scene!==undefined)selected=task.scene;
 if(task.tab)inspectorTab=task.tab;
 go(task.view);
 if(task.action==='review-shot')reviewSelectedShot();
 if(task.action==='visual-references')editVisualReferences();
}
function field(label, key, value, options = {}) {
  const { scene = false, area = false, type = 'text' } = options;
  return `<label>${label}${area ? `<textarea rows="3" data-key="${key}" data-scene="${scene}" maxlength="3000">${esc(value)}</textarea>` : `<input type="${type}" data-key="${key}" data-scene="${scene}" value="${esc(value)}" ${type === 'number' ? 'min="1" max="60" step="1"' : 'maxlength="200"'}>`}</label>`;
}
function heading(eyebrow, title, description, button = '') { return `<div class="page-heading"><div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="muted">${description}</p></div>${button}</div>`; }
function projectImage(project) {
  const scene=project.scenes.find(s=>imageUrls.has(s.art?.assetId) || sourceImageJob(s));
  if(!scene)return '';
  return imageUrls.get(scene.art.assetId) || `/api/image/jobs/${sourceImageJob(scene)}/file`;
}
function projectCard(project,index) {
  const image=projectImage(project),next=nextProjectTask(project);
  return `<button class="project-card" data-open="${esc(project.id)}"><div class="project-cover cover-${index%3} ${image?'has-cover':''}">${image?`<img src="${esc(image)}" alt="" loading="lazy">`:`<div class="cover-abstract" aria-hidden="true"><i></i><i></i><span>${String(index+1).padStart(2,'0')}</span></div>`}<span class="cover-number">PROYECTO ${String(index+1).padStart(2,'0')}</span><span class="cover-format">${project.format}</span><span class="cover-open" aria-hidden="true">↗</span></div><div class="project-info"><div class="project-title-row"><h3 data-user-content>${esc(project.name)}</h3><span class="tag">En desarrollo</span></div><p>${project.scenes.length} ${project.scenes.length===1?'escena':'escenas'}<b>·</b>${totalDuration(project)} s<b>·</b>${esc(project.locale)}</p><p class="project-next-step"><span>Siguiente:</span> <span>${esc(translateText(next.label))}</span></p></div></button>`;
}
function projectsPage(project) {
  const image=project?projectImage(project):'',next=project?nextProjectTask(project):null;
  const scenes=projects.reduce((sum,p)=>sum+p.scenes.length,0);
  return heading('TU ESPACIO DE PRODUCCIÓN','Tu estudio creativo.','El espacio donde tus ideas empiezan a tomar forma.','<button class="primary" data-action="create"><span aria-hidden="true">＋</span> Nuevo proyecto</button>')+`
  <section class="welcome">
    <div class="welcome-copy"><span class="pill"><span></span> TU VISIÓN. TU DIRECCIÓN.</span><h2>Dirige la historia.<br><em>Cuida cada plano.</em></h2><p>Del primer briefing al último detalle.<br>Da forma a tus imágenes, encuentra el ritmo<br>y construye algo que merezca ser contado.</p><button class="light" data-action="${project?'continue':'create'}">${project?esc(translateText(next.label)):'Crear mi primera historia'} <span aria-hidden="true">↗</span></button>${next?`<p class="resume-reason">${esc(translateText(next.reason))}</p>`:''}<div class="welcome-workflow"><span>01 <b>Briefing</b></span><i></i><span>02 <b>Dirección</b></span><i></i><span>03 <b>Producción</b></span></div></div>
    <div class="hero-visual ${image?'has-image':''}" aria-hidden="true"><div class="hero-grid"></div><div class="hero-frame">${image?`<img src="${esc(image)}" alt="">`:'<div class="hero-placeholder"><span>tAI</span><small>IMAGINA EL SIGUIENTE PLANO</small></div>'}<div class="frame-corner tl"></div><div class="frame-corner tr"></div><div class="frame-corner bl"></div><div class="frame-corner br"></div><div class="hero-frame-top"><span>EN TU ESTUDIO</span><span>${esc(project?.format || '16:9')}</span></div><div class="hero-frame-bottom"><span data-user-content>${esc(project?.name || 'Tu próxima historia')}</span><span>↗</span></div></div><div class="hero-timeline"><span>01</span><i></i><i></i><i></i><b></b><span>03</span></div><span class="hero-side-label">IDEA → IMAGEN → MOVIMIENTO</span></div>
  </section>
  <div class="section-title projects-section-title"><div><p class="eyebrow">TU ARCHIVO CREATIVO</p><h2>Proyectos <span>${projects.length.toString().padStart(2,'0')}</span></h2></div><span class="muted">${scenes} escenas · guardadas en este dispositivo</span></div>
  <div class="project-grid">${projects.map(projectCard).join('')}<button class="new-card" data-action="create"><span>＋</span><strong>La próxima historia</strong><small>Todo empieza con una idea</small></button></div><p class="bottom-note">CREADO POR ARACELI FRADEJAS MUÑOZ <span>·</span> DIRIGIDO POR TU IMAGINACIÓN</p>`;
}
function render() {
  if (!current() && view !== 'projects') view = 'projects';
  document.body.dataset.view=view;document.body.dataset.briefMode=briefMode;
  document.querySelectorAll('[data-view]').forEach(b => {b.classList.toggle('active', b.dataset.view === view);if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  document.querySelector('#breadcrumb').textContent = ({ projects:'Proyectos', brief:'Briefing', scenes:'Escenas', preview:'Vista previa' })[view];
  const p = current();
  if (view === 'projects') {
    app.innerHTML = projectsPage(p);
    app.insertAdjacentHTML('beforeend','<details class="import-project"><summary>Importar proyecto JSON</summary><label>Seleccionar proyecto JSON<input type="file" accept="application/json,.json" data-project-import></label><p class="field-note">Se crea una copia. Las referencias a medios necesitan los archivos originales en esta instalación.</p></details>');
  } else if (view === 'brief') {
    app.innerHTML = heading('01 / DEFINE TU HISTORIA', 'Dale intención a tu idea.', 'Un buen vídeo empieza por saber qué quieres contar.') + `<div class="editor-layout"><section class="panel form-panel"><h2>Briefing del proyecto</h2>${field('Nombre del proyecto','name',p.name)}${field('¿Qué quieres comunicar?','objective',p.objective,{area:true})}${field('¿A quién te diriges?','audience',p.audience,{area:true})}<details class="brief-format" data-disclosure="format"><summary>Formato e idioma</summary><div class="two-col"><label>Formato<select data-key="format"><option ${p.format==='16:9'?'selected':''}>16:9</option><option ${p.format==='9:16'?'selected':''}>9:16</option></select></label><label>Idioma del proyecto<select data-key="locale"><option value="es-ES" ${p.locale==='es-ES'?'selected':''}>Español</option><option value="en-US" ${p.locale==='en-US'?'selected':''}>English</option></select></label></div></details><button class="primary" data-action="scenes">Diseñar las escenas →</button></section><aside class="tip-panel"><span>◇</span><h2>Empieza por el propósito.</h2><p>Piensa en una sola idea que tu audiencia deba recordar al terminar el vídeo.</p><hr><p><strong>Tu proyecto</strong><br>${p.scenes.length} escenas · ${totalDuration(p)} segundos<br>${p.format === '16:9' ? 'Horizontal' : 'Vertical'} · ${esc(p.locale)}</p><small>Puedes cambiar estos detalles durante la producción.</small></aside></div>`;
    const title=heading('01 / DEFINE TU HISTORIA', 'Dale intención a tu idea.', 'Un buen vídeo empieza por saber qué quieres contar.');
    const modePicker=`<div class="brief-mode-picker" role="group" aria-label="Forma de preparar la historia"><button data-brief-mode="project" class="${briefMode==='project'?'active':''}" aria-pressed="${briefMode==='project'}">Mi idea</button><button data-brief-mode="agents" class="${briefMode==='agents'?'active':''}" aria-pressed="${briefMode==='agents'}">Equipo creativo · Piloto</button></div>`;
    if(briefMode==='agents')app.innerHTML=title+modePicker+agenticStudio.panel(p);
    else{
     app.querySelector('.page-heading').insertAdjacentHTML('afterend',modePicker);
     document.querySelector('.editor-layout').insertAdjacentHTML('afterend',`<details class="optional-assistant" data-disclosure="assistant" ${assistant().busy || assistant().proposal?'open':''}><summary>Ayúdame a desarrollar la idea</summary>${assistantPanel()}</details>`);
    }

  } else if (view === 'scenes') {
    selected = Math.min(selected, p.scenes.length - 1);
    app.innerHTML=heading('ESTUDIO DE PRODUCCIÓN', 'Construye tu próxima escena.', `<span data-user-content>${esc(p.name)}</span>`, '<div class="export-actions"><button class="secondary" data-action="production-cost">Reservas del proyecto</button><button class="secondary" data-action="revise-scene">Corregir en una copia</button><button class="primary" data-action="preview">Vista de producción ↗</button></div>')+(p.sceneRevision && projects.some(source=>source.id===p.sceneRevision.sourceProjectId)?`<p class="field-note"><span>Copia de corrección. El original permanece disponible.</span> <button class="text-button" data-open="${esc(p.sceneRevision.sourceProjectId)}">Volver al original</button></p>`:'')+pendingPanel(p)+sceneEditor(p);
    draw();
  } else {
    app.innerHTML = heading('03 / EXPLORA EL RESULTADO', 'Dirige el ritmo de tu historia.', `<span data-user-content>${esc(p.name)}</span>`, '<div class="export-actions"><button class="secondary" data-action="download">↓ Descargar proyecto JSON</button><button class="secondary" data-action="subtitles">Subtítulos</button><button class="primary" data-action="export-draft">↓ Exportar vídeo</button></div>') + `${p.name.includes('Navidad 2026')?'<p><a class="text-link" href="/christmas.html">Producción navideña · Revisar recursos</a></p>':''}${pendingPanel(p)}${studioPlayer(p)}<div class="production-status"><article><span class="status-dot ready"></span><div><strong>Vista previa animada</strong><p>Plantilla local · Audio importable</p></div></article><article><span class="status-dot"></span><div><strong>Voz y música por API</strong><p>ElevenLabs vía Runway · Revisión humana</p></div></article><article><span class="status-dot"></span><div><strong>${supportsNativeRender(p)?'Exportación HD':'Exportación de borrador'}</strong><p>${supportsNativeRender(p)?'MP4 1080p · Procesamiento local':'WebM y MP4 local · Composición simplificada'}</p></div></article></div><p class="field-note">${supportsNativeRender(p)?'El JSON conserva el proyecto editable. Exporta estas escenas como MP4 1080p, con títulos opcionales y el audio cargado, sin generar medios nuevos. El borrador WebM sigue disponible.':'El JSON conserva el proyecto editable. El borrador WebM reúne las escenas y el audio cargado con una composición simplificada; no reproduce exactamente las plantillas de la vista previa. Hasta 120 segundos, en tiempo real y con esta pestaña visible.'}</p>`;
    document.querySelector('.studio-player').insertAdjacentHTML('afterend', `<details class="optional-audio" data-disclosure="audio"><summary>Ajustar voz y música</summary>${audioPanel(p)}</details>`);
    draw();
  }
  document.querySelectorAll('details[data-disclosure]').forEach(el=>{const key=currentId+':'+el.dataset.disclosure;if(disclosureStates.has(key))el.open=disclosureStates.get(key);});
  localize(document);
  audioStudio.controls();projectHistory.updateBadge();
  if (storageBlocked) notify('No se pudieron leer los datos locales. Trabajas con un ejemplo temporal; descarga tus cambios para conservarlos.');
}
function sceneEditor(p) {
  const scene=p.scenes[selected];
  const refs=sceneReferences(p,scene),referencePanel=`<div class="scene-reference-summary"><button class="text-button" data-action="visual-references">Fichas del proyecto</button>${refs.length?`<span><span>Fichas vinculadas:</span> ${refs.length}</span>${refs.some(r=>r.outdated)?'<strong>Hay una versión nueva</strong>':''}`:'<span>Personaje · Escenario · Objetos</span>'}</div>`;
  const rail=`<div class="scene-rail">${p.scenes.map((s,i)=>`<button data-select="${i}" class="${selected===i?'selected':''}"><span>${String(i+1).padStart(2,'0')}</span><strong data-user-content>${esc(s.title || 'Sin título')}</strong><small>${s.duration} s</small>${s.review?`<small class="shot-review-state">${esc(translateText(reviewStatusLabel(shotReviewState(p,i).status)))}</small>`:''}</button>`).join('')}<button data-action="add" class="rail-add" ${p.scenes.length>=50?'disabled':''}>＋ Escena</button></div>`;
  let content;
  if(inspectorTab==='design')content=templateControls(scene,selected);
  else if(inspectorTab==='photo')content=artPanel(scene);
  else content=`${field('Texto en pantalla','title',scene.title,{scene:true})}<div class="two-col">${field('Duración (s)','duration',scene.duration,{scene:true,type:'number'})}<div class="static-field">Formato<span>${p.format}</span></div></div>${field('Locución','narration',scene.narration,{scene:true,area:true})}<details><summary>Intención y dirección de la escena</summary>${field('Sujeto','subject',scene.subject,{scene:true})}${field('Acción','action',scene.action,{scene:true})}${field('Estilo','style',scene.style,{scene:true})}${field('Encuadre','camera',scene.camera,{scene:true})}${field('Luz','light',scene.light,{scene:true})}</details><div class="inspector-next"><span>DALE FORMA A TU ESCENA</span><button class="secondary" data-inspector="design">Elegir composición →</button><button class="secondary" data-inspector="photo">Dirigir y generar imagen →</button></div>`;
  return `<div class="editing-workspace"><div class="editing-canvas">${rail}${studioPlayer(p)}</div><aside class="scene-inspector"><div class="inspector-top"><div><p class="eyebrow">INSPECTOR</p><h2>Escena ${String(selected+1).padStart(2,'0')}</h2></div><button class="text-button" data-action="remove" ${p.scenes.length===1?'disabled':''}>Eliminar</button></div>${referencePanel}<div class="scene-review-summary"><button class="text-button" data-action="review-shot">Revisar plano</button><span>${esc(translateText(reviewStatusLabel(shotReviewState(p,selected).status)))}</span></div><div class="inspector-tabs" role="group" aria-label="Propiedades de escena">${[['script','Guion'],['design','Diseño'],['photo','Imagen / IA']].map(([key,label])=>`<button data-inspector="${key}" class="${inspectorTab===key?'active':''}" aria-pressed="${inspectorTab===key}">${label}</button>`).join('')}</div><div class="inspector-content">${content}</div></aside></div>`;
}
function studioPlayer(p) {
  const duration=totalDuration(p),voice=mixer.get(p.id,'voice'),music=mixer.get(p.id,'music');
  return `<section class="studio-player"><div class="studio-toolbar"><div><span class="live-dot"></span><strong>LIENZO EN VIVO</strong><span id="playing-label"></span></div><div class="studio-toolbar-actions"><button class="text-button" data-action="${view==='scenes'?'preview':'scenes'}">${view==='scenes'?'Abrir vista de producción ↗':'Editar escenas ↗'}</button><span class="format-chip">${p.format}</span></div></div><div class="canvas-surround"><div id="stage" class="stage motion-stage ${p.format==='9:16'?'vertical':''}"></div></div><div class="player studio-transport"><button class="play-button" data-action="play" aria-label="Reproducir" id="play-button">▶</button><span id="clock">0:00</span><input id="scrubber" type="range" min="0" max="${duration}" value="${position}" step="0.01" aria-label="Posición de reproducción"><span>${formatTime(duration)}</span><button class="text-button" data-action="restart">↺ Reiniciar</button></div><div class="timeline"><div class="timeline-heading"><span>MONTAJE</span><span>${p.scenes.length} escenas · ${duration} segundos</span></div><div class="timeline-grid"><div class="track-labels"><span>TIEMPO</span><span>◈ Visual</span><span>≋ Locución</span><span>♫ Música</span></div><div class="timeline-tracks"><div class="timeline-ruler">${Array.from({length:6},(_,i)=>`<span>${formatTime(duration*i/5)}</span>`).join('')}</div><div class="visual-track">${p.scenes.map((s,i)=>`<button data-timeline-scene="${i}" style="flex:${s.duration}" class="clip clip-${visualSettings(s,i).palette}" title="Ir a escena ${i+1}: ${esc(s.title)}"><span class="clip-icon">${TEMPLATES.find(t=>t.id===visualSettings(s,i).template).symbol}</span><strong data-user-content>${esc(s.title || 'Sin título')}</strong><small>${s.duration} s</small></button>`).join('')}</div><div class="sound-track ${voice?'has-audio':''}"><span ${voice?'data-user-content':''}>${voice?esc(voice.name):'Sin locución · importa tu audio en Vista previa'}</span>${voice?`<i style="width:${Math.min(1,voice.duration/duration)*100}%"></i>`:''}</div><div class="sound-track music-track ${music?'has-audio':''}"><span ${music?'data-user-content':''}>${music?esc(music.name):'Sin música · importa una pista de Suno u otra fuente'}</span>${music?`<i style="width:${settings().loop?100:Math.min(1,music.duration/duration)*100}%"></i>`:''}</div><div class="timeline-playhead"></div></div></div></div><div class="master-progress"></div></section>`;
}
function templateControls(scene,index) {
  const visual=visualSettings(scene,index);
  return `<section class="visual-settings"><div class="section-title"><h3>Diseño de la escena</h3><span class="muted">Elige una composición</span></div><div class="template-gallery">${TEMPLATES.map(t=>`<button class="template-choice ${visual.template===t.id?'chosen':''}" data-template="${t.id}" aria-pressed="${visual.template===t.id}" title="${t.description}"><span class="template-art template-art-${t.id}"><i>${t.symbol}</i><b></b><b></b><b></b></span><strong>${t.name}</strong></button>`).join('')}</div><div class="palette-row"><span>Paleta</span>${Object.entries(PALETTES).map(([id,p])=>`<button class="palette-choice ${visual.palette===id?'chosen':''}" style="--swatch:${p.accent};--swatch-bg:${p.bg}" data-palette="${id}" aria-pressed="${visual.palette===id}"><i></i>${p.name}</button>`).join('')}</div>${visual.template==='flow'?`<div class="flow-labels">${visual.items.map((item,i)=>`<label>Tarjeta ${i+1}<input maxlength="40" data-visual-item="${i}" value="${esc(item)}"></label>`).join('')}</div>`:''}<div class="scene-order"><button class="text-button" data-action="move-left" ${index===0?'disabled':''}>← Mover antes</button><button class="text-button" data-action="move-right" ${index===current().scenes.length-1?'disabled':''}>Mover después →</button></div></section>`;
}
function artPanel(scene) {
  const a=artSettings(scene),state=shotState(scene),imageUrl=imageUrls.get(a.assetId) || (sourceImageJob(scene)?`/api/image/jobs/${sourceImageJob(scene)}/file`:''),hasImage=Boolean(imageUrl);
  const select=(key,label)=>`<label>${label}<select data-art-field="${key}">${[...new Set([a[key],...ART_OPTIONS[key]])].map(v=>`<option value="${esc(v)}" ${v===a[key]?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
  return `<section class="art-direction"><div class="reuse-resource"><button class="secondary" data-library="visual">Usar imagen o clip guardado</button>${canUndoLibrary('visual',scene.id)?'<button class="text-button" data-library-undo>Deshacer último recurso</button>':''}</div><div class="section-title"><div><p class="eyebrow">DIRECCIÓN DE FOTOGRAFÍA</p><h3>De la escena a la imagen.</h3></div><span class="tag-inline">Ollama → Prompt → Imagen</span></div><p class="field-note">Elige el tratamiento visual. Ollama puede afinar la descripción; el generador de imágenes se conecta por separado.</p><div class="two-col">${select('look','Tratamiento / realismo')}${select('framing','Tipo de plano')}${select('lighting','Luz')}${select('lens','Óptica de referencia')}</div>${select('focus','Enfoque y profundidad de campo')}<div class="two-col"><label>Modelo de dirección<select data-shot-model><option value="">Selecciona un modelo</option>${state.models.map(m=>`<option value="${esc(m)}" ${m===state.model?'selected':''}>${esc(m)}</option>`).join('')}</select></label><div class="shot-connect"><button class="secondary" data-art-action="connect" ${state.busy?'disabled':''}>Conectar Ollama</button></div></div><div class="assistant-actions"><button class="secondary" data-art-action="compose">${sceneReferences(current(),scene).length?'Componer con fichas':'Componer descripción'}</button>${sceneReferences(current(),scene).length?'<p class="field-note">Sustituye el prompt por la dirección del plano y sus fichas. Revisa antes de generar.</p>':''}<button class="primary" data-art-action="refine" ${state.busy || !state.model?'disabled':''}>${state.busy?'Preparando…':'✦ Afinar con el LLM'}</button></div><p role="status" class="assistant-error">${esc(state.error)}</p>${state.proposal?`<div class="shot-proposal"><h4>Dirección propuesta · para revisar</h4><p data-user-content>${esc(state.proposal.prompt)}</p><p><strong>Evitar:</strong> <span data-user-content>${esc(state.proposal.avoid)}</span></p><p class="field-note" data-user-content>${esc(state.proposal.notes)}</p><button class="primary" data-art-action="apply">Usar esta descripción</button><button class="text-button" data-art-action="discard">Descartar</button></div>`:''}<label>Prompt de imagen<textarea rows="5" maxlength="6000" data-art-field="prompt" placeholder="Compón una descripción o pide al LLM que la prepare.">${esc(a.prompt)}</textarea></label><label>Qué evitar<textarea rows="2" maxlength="6000" data-art-field="avoid">${esc(a.avoid)}</textarea></label>${referencesNeedPrompt(current(),scene)?'<p class="field-note" role="status">Las fichas vinculadas han cambiado. Recompón la descripción y revísala antes de generar.</p>':''}${generationPanel(scene)}${animationPanel(scene)}<details class="advanced-request"><summary>Ficha técnica de generación</summary><button class="secondary" data-art-action="download">↓ Descargar ficha de generación</button><p class="field-note">La luz y la óptica son indicaciones creativas sujetas al resultado del modelo.</p></details><div class="image-import"><h4>Imagen de la escena</h4>${hasImage?`<img class="asset-thumb" src="${esc(imageUrl)}" alt="Imagen de la escena"><p class="muted" data-user-content>${esc(a.fileName)}</p>`:`<p class="muted">${a.assetId?'No se encuentra el archivo local. Vuelve a seleccionarlo.':'Importa una imagen generada o un recurso propio.'}</p>`}<label class="upload-label">＋ Seleccionar imagen<input type="file" accept="image/jpeg,image/png,image/webp" data-scene-image></label>${hasImage?'<button class="text-button" data-art-action="detach">Quitar de la escena</button>':''}${select('movement','Movimiento de la imagen')}<div class="two-col"><label>Encuadre horizontal <output>${a.positionX} %</output><input type="range" min="0" max="100" step="1" data-art-field="positionX" value="${a.positionX}"></label><label>Encuadre vertical <output>${a.positionY} %</output><input type="range" min="0" max="100" step="1" data-art-field="positionY" value="${a.positionY}"></label></div><p class="field-note">JPG, PNG o WebP hasta 15 MB. Se guarda en la biblioteca de este navegador y se recupera al recargar. El JSON guarda la referencia, sin incluir el archivo.</p></div></section>`;
}
function animationPanel(scene) {
  const state=videoState(scene),source=sourceImageJob(scene),active=state.busy || state.job && ['queued','generating'].includes(state.job.state);
  if(state.confirmed && !requestApproved(state,'confirmed',videoConsentContext(scene,current(),state)))clearRequestApproval(state,'confirmed');
  const variants=state.job?.variants || [];
  const comparison=`<div class="runway-comparison"><p class="eyebrow">PRUEBA DE CALIDAD · API</p><h4>Una imagen, dos acabados.</h4><p class="field-note">Aprueba primero la imagen: rostros, manos, luz y composición. Una imagen con defectos no está lista para animarse.</p><button class="secondary" data-animation="check">Comprobar conexión API</button><p class="generation-message" role="status">${esc(state.job?.message || state.message)}</p><p class="field-note">Gen-4 Turbo · 0,25 USD y Gen-4.5 · 0,60 USD. Dos clips de 5 s con la misma acción y semilla. La semilla no garantiza movimientos idénticos entre modelos.</p><label>Acción y cámara<textarea rows="4" maxlength="1000" data-animation-prompt>${esc(state.prompt)}</textarea></label><button class="text-button" data-animation="reset-direction">Usar dirección de este plano</button><p class="field-note">La autorización se anula si cambia esta solicitud.</p><p class="field-note">${esc(videoProvider?.runway?.message || 'Comprueba la conexión para ver la configuración de Runway.')}</p><label><input type="checkbox" data-animation-confirm ${state.confirmed?'checked':''} ${active?'disabled':''}> Autorizo enviar esta imagen y acción a Runway: 0,85 USD estimados, antes de impuestos.</label><p class="field-note">Límites locales: ${((videoProvider?.runway?.projectLimitCents ?? 100)/100).toFixed(2)} USD por proyecto y ${((videoProvider?.runway?.totalLimitCents ?? 100)/100).toFixed(2)} USD en total. Los intentos fallidos también reservan presupuesto hasta comprobar la factura. Tarifas de referencia: 19/12/2026.</p><button class="primary" data-animation="compare" ${active || !source || !videoProvider?.runway?.ready || !requestApproved(state,'confirmed',videoConsentContext(scene,current(),state))?'disabled':''}>Comparar los dos modelos · 0,85 USD</button>${state.job?.projectReservedCents?`<p class="field-note">Reservado en este proyecto: ${(state.job.projectReservedCents/100).toFixed(2)} USD.</p>`:''}${variants.map(v=>`<div class="comparison-candidate"><h4>${esc(v.model)} · ${(v.estimatedCents/100).toFixed(2)} USD estimados</h4>${v.state==='completed'?`<video class="animated-candidate" controls muted loop playsinline preload="metadata" src="/api/video/jobs/${esc(v.id)}/file"></video><button class="secondary" data-animation="use-${esc(v.id)}">Usar este clip de 5 s</button><a class="text-button" href="/api/video/jobs/${esc(v.id)}/file" download="tailorstudio-${esc(v.model)}.mp4">Descargar MP4</a>`:`<p class="field-note">${esc(v.message || 'Generando…')}</p>`}</div>`).join('')}</div>`;
  return `<section class="animation-box">${comparison}${scene.art?.videoJobId?'<button class="text-button" data-animation="detach">Volver a la imagen fija</button>':''}</section>`;
}
function refreshAnimation(sceneId) {
  if(view!=='scenes' || inspectorTab!=='photo' || current()?.scenes[selected]?.id!==sceneId)return;
  const box=document.querySelector('.animation-box');if(box){box.outerHTML=animationPanel(current().scenes[selected]);localize(document.querySelector('.animation-box'));}
}
async function animationAction(action) {
  const project=current(),scene=project.scenes[selected],state=videoState(scene);
  if(action==='reset-direction'){state.prompt=defaultMotionPrompt(scene,project.locale);clearRequestApproval(state,'confirmed');refreshAnimation(scene.id);return;}
  if(action==='detach'){delete scene.art.videoJobId;touch();render();return;}
  if(action==='check'){state.message='Comprobando modelo…';refreshAnimation(scene.id);try{const response=await fetch('/api/video/provider');videoProvider=await response.json();if(!response.ok)throw new Error(videoProvider.error);state.message=videoProvider.message;}catch(error){state.message=error.message;}refreshAnimation(scene.id);return;}
  if(action.startsWith('use-')){const candidate=state.job?.variants?.find(v=>`use-${v.id}`===action && v.state==='completed');if(!candidate)return;scene.art={...artSettings(scene),videoJobId:candidate.id};scene.visual={...visualSettings(scene,selected),template:'image'};scene.duration=5;position=sceneStart(project,selected)+.65;touch();render();return;}
  if(action==='generate' || action==='compare'){
    if(state.busy || state.job && ['queued','generating'].includes(state.job.state))return;
    const request=videoGenerationRequest(scene,project,state),approved=action==='compare'?consumeRequestApproval(state,'confirmed',videoConsentContext(scene,project,state)):false;
    if(action==='compare' && !approved){state.message='Revisa la solicitud actual y vuelve a autorizar su coste.';refreshAnimation(scene.id);return;}
    state.busy=true;state.message='Registrando animación…';stop();refreshAnimation(scene.id);
    try{const response=await fetch(action==='compare'?'/api/video/comparison':'/api/video/jobs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...request,confirmCost:approved})});const data=await response.json();if(!response.ok)throw new Error(data.error);state.job=data.job;state.confirmed=false;if(!scene.art)scene.art=artSettings(scene);scene.art.videoTaskId=data.job.id;project.updatedAt=new Date().toISOString();save();pollVideo(scene,state);}
    catch(error){state.message=error.message;}finally{state.busy=false;refreshAnimation(scene.id);}return;
  }
  if(action==='apply' && state.job?.state==='completed'){scene.art={...artSettings(scene),videoJobId:state.job.id};scene.visual={...visualSettings(scene,selected),template:'image'};scene.duration=3;position=sceneStart(project,selected)+.65;touch();render();notify('Clip aplicado. Pulsa reproducir para ver el movimiento de las personas.');}
}
async function pollVideo(scene,state) {
  const id=scene.art.videoTaskId;if(videoPolls.has(id))return;videoPolls.set(id,true);
  try{const response=await fetch(`/api/video/jobs/${id}`);const data=await response.json();if(!response.ok)throw new Error(data.error);const changed=JSON.stringify(state.job)!==JSON.stringify(data.job);state.job=data.job;if(changed)refreshAnimation(scene.id);if(['queued','generating'].includes(data.job.state)){setTimeout(()=>{videoPolls.delete(id);pollVideo(scene,state);},2500);return;}}
  catch(error){state.message=error.message;refreshAnimation(scene.id);}videoPolls.delete(id);
}
function generationPanel(scene) {
  const a=artSettings(scene),state=shotState(scene),provider=imageProviders?.[a.provider],job=state.job;
  const active=state.submitting || job && ['queued','generating'].includes(job.state);
  if(state.approvePaid && !requestApproved(state,'approvePaid',imageGenerationRequest(scene,current(),state,imageProviders)))clearRequestApproval(state,'approvePaid');
  return `<section class="generation-box"><div class="section-title"><h4>Generar imagen en tAilorStudio</h4><span class="connection-dot ${provider?.ready?'connected':''}">${provider?.ready?'Conectado':'Sin conectar'}</span></div><label>Motor de imagen<select data-art-field="provider"><option value="api" ${a.provider==='api'?'selected':''}>API · OpenAI Images</option><option value="gemini" ${a.provider==='gemini'?'selected':''}>API · Gemini Images</option></select></label><p class="field-note">${esc(provider?.message || 'Comprueba los motores disponibles antes de generar.')}</p><p class="field-note">Ollama ayuda a preparar la dirección visual. OpenAI o Gemini generan la imagen.</p>${a.provider==='local' && provider?.models?.length?`<label>Checkpoint instalado<select data-checkpoint>${provider.models.map(m=>`<option value="${esc(m)}" ${state.checkpoint===m?'selected':''}>${esc(m)}</option>`).join('')}</select></label>`:''}${a.provider!=='local'?`<label class="paid-consent"><input type="checkbox" data-paid-consent ${state.approvePaid?'checked':''} ${active?'disabled':''}> Autorizo enviar este prompt a ${a.provider==='gemini'?'Google Gemini':'OpenAI'} para generar una imagen. Reserva de presupuesto: 0,50 USD por intento; no es una tarifa exacta.</label><p class="field-note">Una imagen por solicitud, sin reintentos. OpenAI: calidad baja; Gemini: 1K. Límite acumulado de imágenes: ${((imageProviders?.budget?.limitCents || 0)/100).toFixed(2)} USD. Los intentos fallidos mantienen su reserva hasta verificar el cargo.</p>`:'<p class="field-note">La generación local utiliza la memoria y GPU de este Mac; no envía el prompt a una API de pago.</p>'}<p class="field-note">La autorización se anula si cambia esta solicitud.</p><div class="assistant-actions"><button class="secondary" data-art-action="check-providers" ${active?'disabled':''}>Comprobar conexiones</button><button class="primary" data-art-action="generate-image" ${active || referencesNeedPrompt(current(),scene) || !provider?.ready || (a.provider!=='local' && !requestApproved(state,'approvePaid',imageGenerationRequest(scene,current(),state,imageProviders)))?'disabled':''}>${active?'Generando imagen…':'✦ Generar imagen'}</button></div><p class="generation-message" role="status">${esc(job?.message || state.generationMessage || '')}</p>${job?.reservedCents?`<p class="field-note">Reservado en imágenes: ${(job.totalReservedCents/100).toFixed(2)} USD.</p>`:''}${job?`<small class="job-reference">Trabajo ${esc(job.id)}</small>`:''}${job?.state==='completed'?`<div class="generated-candidate"><img src="/api/image/jobs/${esc(job.id)}/file" alt="Imagen generada pendiente de revisión"><p class="field-note">Revisa la imagen antes de sustituir la actual.</p><button class="primary" data-art-action="use-image">Usar en esta escena</button><a class="text-button" href="/api/image/jobs/${esc(job.id)}/file" download="tailorstudio-scene.png">Descargar PNG</a></div>`:''}</section>`;
}
async function generationAction(action,project,scene,state) {
 if(action==='generate-image' && referencesNeedPrompt(project,scene)){notify('Las fichas vinculadas han cambiado. Recompón la descripción y revísala antes de generar.');return;}
  if(action==='check-providers'){
    state.generationMessage='Comprobando motores…';refreshShot(scene.id);
    try{const response=await fetch('/api/image/providers');const data=await response.json();if(!response.ok)throw new Error(data.error);imageProviders=data;state.checkpoint=data.local.models.includes(state.checkpoint)?state.checkpoint:(data.local.models[0] || '');state.generationMessage='Estado de conexiones actualizado.';}
    catch(error){state.generationMessage=error.message;}refreshShot(scene.id);return;
  }
  if(action==='generate-image'){
    if(state.submitting || state.job && ['queued','generating'].includes(state.job.state))return;
    if(!scene.art)scene.art=artSettings(scene);
    const a=artSettings(scene),request=imageGenerationRequest(scene,project,state,imageProviders);
    if(!imageProviders?.[a.provider]?.ready){state.generationMessage='Conecta primero un motor de imagen.';refreshShot(scene.id);return;}
    const approved=consumeRequestApproval(state,'approvePaid',request);
    if(a.provider!=='local' && !approved){state.generationMessage='Revisa la solicitud actual y vuelve a autorizar su coste.';refreshShot(scene.id);return;}
    state.submitting=true;state.generationMessage='Enviando una solicitud…';stop();refreshShot(scene.id);
    try{const response=await fetch('/api/image/jobs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...request,approvePaid:approved})});const data=await response.json();if(!response.ok)throw new Error(data.error);state.job=data.job;scene.art.jobId=data.job.id;project.updatedAt=new Date().toISOString();save();pollImageJob(project,scene,state);}
    catch(error){state.generationMessage=`${error.message} No se repetirá la solicitud automáticamente.`;}finally{state.submitting=false;state.approvePaid=false;refreshShot(scene.id);}return;
  }
  if(action==='use-image' && state.job?.state==='completed'){
    try{const response=await fetch(`/api/image/jobs/${state.job.id}/file`);if(!response.ok)throw new Error('No se pudo recuperar el archivo generado.');const file=new File([await response.blob()],`scene-${state.job.id}.png`,{type:'image/png'});const asset=await saveImage(file);imageUrls.set(asset.id,URL.createObjectURL(file));scene.art={...artSettings(scene),assetId:asset.id,fileName:file.name};delete scene.art.videoJobId;scene.visual={...visualSettings(scene,project.scenes.indexOf(scene)),template:'image'};project.updatedAt=new Date().toISOString();save();state.generationMessage='Imagen aplicada a la escena.';refreshShot(scene.id);}
    catch(error){state.generationMessage=error.message;refreshShot(scene.id);}
  }
}
async function pollImageJob(project,scene,state) {
  const id=scene.art.jobId;if(imagePolls.has(id))return;imagePolls.set(id,true);
  try{
    const response=await fetch(`/api/image/jobs/${id}`);const data=await response.json();if(!response.ok)throw new Error(data.error);const changed=JSON.stringify(state.job)!==JSON.stringify(data.job);state.job=data.job;if(changed)refreshShot(scene.id);
    if(['queued','generating'].includes(data.job.state)){setTimeout(()=>{imagePolls.delete(id);pollImageJob(project,scene,state);},1800);return;}
  }catch(error){state.generationMessage=`No se pudo consultar el trabajo: ${error.message}`;refreshShot(scene.id);}imagePolls.delete(id);
}
function refreshShot(id) {if(view==='scenes' && inspectorTab==='photo' && current()?.scenes[selected]?.id===id){stop();const scroll=document.querySelector('.inspector-content')?.scrollTop || 0;render();document.querySelector('.inspector-content').scrollTop=scroll;}}
async function artAction(action) {
  const project=current(),scene=project.scenes[selected],state=shotState(scene),id=scene.id;
  if(!scene.art)scene.art=artSettings(scene);state.error='';
  if(['check-providers','generate-image','use-image'].includes(action)){await generationAction(action,project,scene,state);return;}
  if(action==='compose'){try{const base=imagePrompt(imageInput(scene,project));scene.art.prompt=scene.references?.length?composeReferencePrompt(project,scene,base):base;scene.art.referenceBasis=referenceBasis(project,scene);state.proposal=null;clearRequestApproval(state,'approvePaid');touch();render();notify('Descripción recompuesta con las fichas. Revisa antes de generar.');}catch(error){notify(error.message);}return;}
  if(action==='apply' && state.proposal){scene.art.prompt=state.proposal.prompt;scene.art.avoid=state.proposal.avoid;state.proposal=null;clearRequestApproval(state,'approvePaid');touch();render();return;}
  if(action==='discard'){state.proposal=null;render();return;}
  if(action==='detach'){scene.art.assetId='';scene.art.fileName='';delete scene.art.jobId;touch();render();return;}
  if(action==='download') {
    const request={schemaVersion:'image-request/1',sceneId:scene.id,provider:scene.art.provider,prompt:scene.art.prompt || imagePrompt(imageInput(scene,project)),avoid:scene.art.avoid,aspectRatio:project.format,direction:imageInput(scene,project),status:'not-submitted'};
    const url=URL.createObjectURL(new Blob([JSON.stringify(request,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='tailorstudio-image-request.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
  }
  if(state.busy)return;state.busy=true;stop();refreshShot(id);
  try {
    if(action==='connect'){const response=await fetch('/api/llm/models');const data=await response.json();if(!response.ok)throw new Error(data.error);state.models=data.models;state.model=state.models.includes(state.model)?state.model:(state.models[0] || '');if(!state.model)throw new Error('No hay modelos locales descargados.');}
    if(action==='refine'){if(!state.model)throw new Error('Conecta un modelo de Ollama.');const response=await fetch('/api/image-direction',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input:imageInput(scene,project),model:state.model}),signal:AbortSignal.timeout(125000)});const data=await response.json();if(!response.ok)throw new Error(data.error);state.proposal=validateImageDirection(data.proposal);}
  }catch(error){state.error=error.name==='TimeoutError'?'La dirección visual tardó demasiado. Comprueba Ollama.':error.message;}finally{state.busy=false;refreshShot(id);}
}
async function hydrateImages() {
  const ids=[...new Set(projects.flatMap(p=>p.scenes.map(s=>s.art?.assetId)).filter(Boolean))];
  for(const id of ids){try{const file=await readImage(id);if(file)imageUrls.set(id,URL.createObjectURL(file));}catch{notify('No se pudo recuperar una imagen de la biblioteca local.');}}
  if(view==='projects')render();else if(document.querySelector('#stage'))draw();
}
function assistantInput() {const a=assistant(),p=current();return {idea:a.idea,audience:a.audience,tone:a.tone,duration:Number(a.duration),format:p.format,locale:p.locale};}
function assistantPanel() {
  const a=assistant();
  return `<section class="panel assistant-panel"><div class="section-title"><div><p class="eyebrow">DE LA IDEA AL STORYBOARD</p><h2>¿Lo pensamos juntos?</h2></div><div>${a.previous?'<button class="text-button" data-action="undo-brief">Deshacer aplicación</button>':''}<span class="tag-inline">Ollama · Modelo local</span></div></div><p class="muted">Cuenta tu idea. El asistente propondrá el briefing y las escenas con sujeto, acción, estilo, encuadre y luz. Tú revisas y decides.</p><label>La idea que quieres contar<textarea data-assistant="idea" maxlength="3000" rows="3" placeholder="Quiero presentar mi estudio creativo en un vídeo breve…">${esc(a.idea)}</textarea></label><div class="two-col"><label>Público<textarea rows="2" maxlength="1000" data-assistant="audience">${esc(a.audience)}</textarea></label><label>Tono<input data-assistant="tone" maxlength="200" value="${esc(a.tone)}"></label></div><div class="two-col"><label>Duración total (5–120 segundos)<input type="number" min="5" max="120" step="1" data-assistant="duration" value="${a.duration}"></label><label>Modelo instalado<select data-assistant="model"><option value="">Selecciona un modelo</option>${a.models.map(m=>`<option value="${esc(m)}" ${m===a.model?'selected':''}>${esc(m)}</option>`).join('')}</select></label></div><div class="assistant-actions"><button class="secondary" data-action="connect-llm" ${a.busy?'disabled':''}>Conectar con Ollama</button><button class="primary" data-action="generate-brief" ${a.busy || !a.model?'disabled':''}>${a.busy?'Preparando propuesta…':'✦ Proponer briefing y escenas'}</button><span class="muted">${esc(a.status)}</span></div><p class="field-note">Se envían solo estos campos, el formato y el idioma a Ollama en este Mac. No se envían archivos ni claves. OpenAI y Claude se podrán añadir como proveedores.</p><p class="assistant-error" role="status">${esc(a.error)}</p><details><summary>Usar otro asistente manualmente</summary><p class="field-note">Descarga las instrucciones y pégalas en Claude, ChatGPT u otro LLM. Después pega su respuesta JSON para revisarla aquí.</p><button class="secondary" data-action="download-prompt">↓ Descargar instrucciones</button><label>Respuesta JSON<textarea rows="5" maxlength="30000" data-assistant="importText">${esc(a.importText)}</textarea></label><button class="secondary" data-action="review-json">Revisar respuesta</button></details>${a.proposal?proposalPanel(a.proposal):''}</section>`;
}
function proposalPanel(p) {
  return `<section class="proposal"><p class="eyebrow">PROPUESTA · PENDIENTE DE TU REVISIÓN</p><h3 data-user-content>${esc(p.name)}</h3><p data-user-content>${esc(p.objective)}</p><p><strong>Público:</strong> <span data-user-content>${esc(p.audience)}</span></p>${p.scenes.map((s,i)=>`<article><h4>${i+1}. <span data-user-content>${esc(s.title)}</span> <small>${s.duration} s</small></h4><p data-user-content>${esc(s.narration)}</p><dl>${[['subject','Sujeto'],['action','Acción'],['style','Estilo'],['camera','Encuadre'],['light','Luz']].map(([key,label])=>`<dt>${label}</dt><dd data-user-content>${esc(s[key])}</dd>`).join('')}</dl></article>`).join('')}<p><strong>Dirección musical:</strong> <span data-user-content>${esc(p.musicPrompt)}</span></p>${p.assumptions.length?`<h4>Supuestos para revisar</h4><ul>${p.assumptions.map(v=>`<li data-user-content>${esc(v)}</li>`).join('')}</ul>`:''}${p.questions.length?`<h4>Preguntas abiertas</h4><ul>${p.questions.map(v=>`<li data-user-content>${esc(v)}</li>`).join('')}</ul>`:''}<p class="field-note">Aplicar sustituye el briefing y las escenas actuales. Puedes deshacer esta aplicación mientras mantengas abierta la página. Después podrás editar cada campo.</p><div class="assistant-actions"><button class="primary" data-action="apply-brief">Aplicar propuesta</button><button class="secondary" data-action="discard-brief">Descartar propuesta</button></div></section>`;
}
function refreshAssistant(id) {if(currentId===id && view==='brief' && briefMode==='project')render();}
async function assistantAction(action) {
  const a=assistant(),id=currentId;
  const input=assistantInput();a.error='';
  if(action==='undo-brief' && a.previous) {Object.assign(current(),a.previous);a.previous=null;touch();render();notify('Se ha restaurado el proyecto anterior.');return;}
  if(action==='apply-brief' && a.proposal) {
    a.previous=structuredClone(current());const proposal=a.proposal;
    Object.assign(current(),{name:proposal.name,objective:proposal.objective,audience:proposal.audience,scenes:proposal.scenes.map(s=>({...s,id:crypto.randomUUID()}))});
    current().audio={...settings(),prompt:proposal.musicPrompt};a.proposal=null;selected=0;touch();render();notify('Propuesta aplicada. Puedes editarla o deshacer la aplicación.');return;
  }
  if(action==='discard-brief'){a.proposal=null;render();return;}
  if(action==='connect-llm') {
    if(a.busy)return;a.busy=true;a.status='Buscando modelos locales…';refreshAssistant(id);
    try {const response=await fetch('/api/llm/models');const data=await response.json();if(!response.ok)throw new Error(data.error);a.models=data.models;a.model=a.models.includes(a.model)?a.model:(a.models[0] || '');a.status=a.models.length?'Conectado a Ollama':'No hay modelos locales descargados.';}
    catch(error){a.status='Sin conectar';a.error=error.message;}finally{a.busy=false;refreshAssistant(id);}return;
  }
  if(!validBriefInput(input)){a.error='Escribe una idea de al menos 10 caracteres y una duración entera de 5 a 120 segundos.';render();return;}
  if(action==='download-prompt') {
    const url=URL.createObjectURL(new Blob([briefingPrompt(input)],{type:'text/plain;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='tailorstudio-briefing-prompt.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
  }
  if(action==='review-json'){try{a.proposal=validateProposal(JSON.parse(a.importText),input.duration);}catch(error){a.error=error instanceof SyntaxError?'Pega únicamente el objeto JSON de la respuesta, sin bloques Markdown.':error.message;}render();return;}
  if(action==='generate-brief') {
    if(a.busy || !a.model)return;a.busy=true;a.status='Ollama está redactando…';refreshAssistant(id);
    try {const response=await fetch('/api/briefing',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input,model:a.model}),signal:AbortSignal.timeout(125000)});const data=await response.json();if(!response.ok)throw new Error(data.error);a.proposal=validateProposal(data.proposal,input.duration);a.status='Propuesta lista para revisar';}
    catch(error){a.error=error.name==='TimeoutError'?'La generación tardó demasiado. Comprueba Ollama antes de repetir.':error.message;a.status='No se generó una propuesta válida';}finally{a.busy=false;refreshAssistant(id);}
  }
}
function canUndoLibrary(kind,sceneId){return libraryUndo?.projectId===currentId && libraryUndo.kind===kind && libraryUndo.sceneId===sceneId && libraryUndo.matches();}
async function undoSavedResource(){
 if(!libraryUndo || libraryUndo.projectId!==currentId || !libraryUndo.matches())throw new Error('El recurso ha cambiado. Selecciona de nuevo el que quieras utilizar.');
 const undo=libraryUndo,project=current();stop();await undo.undo();if(libraryUndo===undo)libraryUndo=null;project.updatedAt=new Date().toISOString();save();if(currentId===project.id)render();notify('Se ha restaurado el recurso anterior.');
}
async function chooseSavedResource(kind){
 const project=current(),scene=kind==='visual'?project.scenes[selected]:null;stop();
 await openMediaLibrary({kinds:kind==='visual'?['image','video']:[kind],format:project.format,translate:translateText,onSelect:async item=>{
  if(currentId!==project.id || (scene && !project.scenes.includes(scene)))throw new Error('El proyecto ha cambiado. Abre otra vez la biblioteca.');
  const response=await fetch(item.fileUrl,{method:'HEAD'});if(!response.ok)throw new Error('El recurso ya no está disponible en esta instalación.');
  if(scene){
   const before=structuredClone({art:scene.art,visual:scene.visual});
   if(item.kind==='image'){scene.art={...artSettings(scene),assetId:'',fileName:`scene-${item.id}.png`,jobId:item.id};delete scene.art.videoJobId;}
   else scene.art={...artSettings(scene),videoJobId:item.id};
   scene.visual={...visualSettings(scene,project.scenes.indexOf(scene)),template:'image'};
   const applied=JSON.stringify({art:scene.art,visual:scene.visual});
   libraryUndo={projectId:project.id,kind,sceneId:scene.id,matches:()=>JSON.stringify({art:scene.art,visual:scene.visual})===applied,undo:async()=>{if(before.art===undefined)delete scene.art;else scene.art=before.art;if(before.visual===undefined)delete scene.visual;else scene.visual=before.visual;}};
  }else{
   const previous=mixer.get(project.id,kind),oldId=project.audio?.[`${kind}JobId`],oldSource=project.audio?.source;
   let oldFile;if(previous){const blob=await (await fetch(previous.url)).blob();oldFile=new File([blob],previous.name,{type:blob.type});}
   const applied=await audioStudio.attach(project,kind,item.id);
   project.audio={...(project.audio || defaultAudio()),[`${kind}JobId`]:item.id};if(kind==='music')project.audio.source='Eleven Music / Runway';
   libraryUndo={projectId:project.id,kind,sceneId:undefined,matches:()=>project.audio?.[`${kind}JobId`]===item.id && mixer.get(project.id,kind)?.url===applied.url,undo:async()=>{if(oldFile)await mixer.attach(project.id,kind,oldFile);else if(oldId)await audioStudio.attach(project,kind,oldId);else mixer.remove(project.id,kind);if(oldId)project.audio[`${kind}JobId`]=oldId;else delete project.audio[`${kind}JobId`];if(kind==='music' && project.audio.source==='Eleven Music / Runway')project.audio.source=oldSource || defaultAudio().source;}};
  }
  project.updatedAt=new Date().toISOString();save();render();notify('Recurso reutilizado. Revisa el encuadre, el ritmo y el sonido.');
 }});
}
function audioPanel(p) {
  const a=settings();
  const trackPanel=(kind,label)=>{
    const track=mixer.get(p.id,kind), volume=kind==='music'?'musicVolume':'voiceVolume';
    return `<article class="audio-track"><div class="section-title"><h3>${label}</h3>${track?`<button class="text-button" data-audio-remove="${kind}">Quitar</button>`:''}</div><p class="audio-filename" ${track?'data-user-content':''}>${track ? `${esc(track.name)} · ${track.duration.toFixed(1)} s` : 'Sin archivo seleccionado'}</p><label class="upload-label">${track?'Cambiar archivo':'＋ Seleccionar audio'}<input type="file" data-audio-file="${kind}" accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.webm"></label><label>Volumen <output id="${volume}-value">${Math.round(a[volume]*100)} %</output><input type="range" min="0" max="1" step="0.01" data-audio-setting="${volume}" value="${a[volume]}"></label></article>`;
  };
  return `<section class="panel audio-panel"><div class="section-title"><div><p class="eyebrow">BANDA SONORA</p><h2>Voz y música, a tu ritmo.</h2></div><a class="secondary" href="https://suno.com/create" target="_blank" rel="noopener noreferrer">Abrir Suno ↗</a></div><p class="muted">Genera voz y música por API o importa tus archivos. Escucha cada propuesta y decide qué incorporar al proyecto.</p><div class="reuse-resource"><button class="secondary" data-library="voice">Elegir locución guardada</button><button class="secondary" data-library="music">Elegir música guardada</button>${canUndoLibrary('voice') || canUndoLibrary('music')?'<button class="text-button" data-library-undo>Deshacer último recurso</button>':''}</div><details class="audio-new-generation" data-disclosure="audio-new-generation"><summary>Generar audio nuevo</summary>${audioStudio.panel(p)}</details><div class="two-col">${trackPanel('voice','Locución')}${trackPanel('music','Música de fondo')}</div><div class="audio-options"><label><input type="checkbox" data-audio-setting="loop" ${a.loop?'checked':''}> Repetir música hasta el final</label><label><input type="checkbox" data-audio-setting="duck" ${a.duck?'checked':''}> Bajar música durante la locución</label><label>Fundido de entrada y salida<select data-audio-setting="fade">${[0,0.5,1,2,3,5].map(n=>`<option value="${n}" ${a.fade===n?'selected':''}>${n} s</option>`).join('')}</select></label></div><details><summary>Preparar la música</summary><label>Procedencia<select data-audio-setting="source">${['Suno','Eleven Music / Runway','Otra herramienta','Biblioteca musical','Música propia'].map(v=>`<option ${a.source===v?'selected':''}>${v}</option>`).join('')}</select></label><label>Descripción para crear la música<textarea rows="3" maxlength="3000" data-audio-setting="prompt">${esc(a.prompt)}</textarea></label><p class="field-note">La descripción se guarda con el proyecto. Puedes copiarla en tu herramienta de música.</p></details><p class="field-note">Los audios importados duran durante esta sesión. Los generados y aplicados se recuperan del servidor local al volver. El JSON guarda referencias, no los archivos de audio.</p></section>`;
}
function formatTime(seconds) { return `${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`; }
function draw() {
  const p=current(),state=sceneAt(p,position),stage=document.querySelector('#stage');if(!stage)return;
  paintScene(stage,p,state.index,state.progress,matchMedia('(prefers-reduced-motion: reduce)').matches,imageUrls.get(p.scenes[state.index].art?.assetId) || (sourceImageJob(p.scenes[state.index])?`/api/image/jobs/${sourceImageJob(p.scenes[state.index])}/file`:''),playing);
  document.querySelector('#clock').textContent=formatTime(position);
  document.querySelector('#scrubber').value=position;
  const cursor=document.querySelector('.timeline-playhead');if(cursor)cursor.style.left=`${position/totalDuration(p)*100}%`;
  document.querySelectorAll('[data-timeline-scene]').forEach((node,i)=>node.classList.toggle('is-playing',i===state.index));
  document.querySelector('#playing-label').textContent=`${translateText('Escena')} ${String(state.index+1).padStart(2,'0')} · ${translateText(TEMPLATES.find(t=>t.id===visualSettings(p.scenes[state.index],state.index).template).name)}`;
  const master=document.querySelector('.master-progress');if(master)master.style.width=`${position/totalDuration(p)*100}%`;
}
function tick(now) {
  if (!playing) return;
  position = Math.min(totalDuration(current()), position + (now-lastTime)/1000); lastTime = now; draw(); syncAudio();
  if (position >= totalDuration(current())) { stop(); updatePlay(); } else frame = requestAnimationFrame(tick);
}
function updatePlay() { const b=document.querySelector('#play-button'); b.textContent=playing?'Ⅱ':'▶'; b.setAttribute('aria-label',translateText(playing?'Pausar':'Reproducir')); }
document.addEventListener('click',event=>{const summary=event.target.closest('summary'),el=summary?.parentElement;if(el?.matches('details[data-disclosure]'))disclosureStates.set(currentId+':'+el.dataset.disclosure,!el.open);});
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if(b.hasAttribute('data-history-open')){projectHistory.open().catch(error=>notify(error.message));return;}
  if(b.dataset.pendingKind){try{openPending(b.dataset.pendingKind,Number(b.dataset.pendingIndex));}catch(error){notify(error.message);}return;}
  if(b.dataset.library){chooseSavedResource(b.dataset.library).catch(error=>notify(error.message));return;}
  if(b.hasAttribute('data-library-undo')){undoSavedResource().catch(error=>notify(error.message));return;}
  if(b.dataset.briefMode){stop();briefMode=b.dataset.briefMode;render();return;}
  if(b.dataset.animation){animationAction(b.dataset.animation);return;}
  if(b.dataset.inspector){stop();inspectorTab=b.dataset.inspector;render();return;}
  if(b.dataset.artAction){artAction(b.dataset.artAction);return;}
  if (b.dataset.audioRemove) { stop(); mixer.remove(current().id,b.dataset.audioRemove);if(current().audio)delete current().audio[`${b.dataset.audioRemove}JobId`];touch();render(); return; }
  if (b.dataset.view) return go(b.dataset.view);
  if (b.dataset.open) { currentId=b.dataset.open; selected=0;return resumeProject(); }
  if (b.dataset.select !== undefined) { stop();selected=Number(b.dataset.select);position=sceneStart(current(),selected)+.65;return render(); }
  if(b.dataset.timelineScene!==undefined){stop();const index=Number(b.dataset.timelineScene);position=sceneStart(current(),index)+.01;if(view==='scenes'){selected=index;render();}else{draw();updatePlay();}syncAudio(true);return;}
  if(b.dataset.template || b.dataset.palette){stop();const scene=current().scenes[selected];scene.visual=visualSettings(scene,selected);if(b.dataset.template)scene.visual.template=b.dataset.template;if(b.dataset.palette)scene.visual.palette=b.dataset.palette;position=sceneStart(current(),selected)+Math.min(1.2,scene.duration*.5);touch();render();return;}
  const action=b.dataset.action;
  if(action==='production-cost'){stop();openProductionCost({project:structuredClone(current()),t:translateText,localize}).catch(error=>notify(error.message));return;}
  if(action==='visual-references'){try{editVisualReferences();}catch(error){notify(error.message);}return;}
  if(action==='review-shot'){try{reviewSelectedShot();}catch(error){notify(error.message);}return;}
  if(action==='revise-scene'){try{reviseSelectedScene();}catch(error){notify(error.message);}return;}
  if(['connect-llm','generate-brief','apply-brief','discard-brief','download-prompt','review-json','undo-brief'].includes(action)) {assistantAction(action);return;}
  if (action==='create') { const p=createProject(); projects.unshift(p); currentId=p.id; selected=0; save(); go('brief'); }
  if (action==='continue') return resumeProject();
  if (action==='scenes' || action==='preview') go(action);
  if(action==='move-left' || action==='move-right'){const next=selected+(action==='move-left'?-1:1);if(next>=0 && next<current().scenes.length){stop();const scenes=current().scenes;[scenes[selected],scenes[next]]=[scenes[next],scenes[selected]];selected=next;position=sceneStart(current(),selected)+.65;touch();render();}return;}
  if (action==='add' && current().scenes.length<50) { current().scenes.push(newScene()); selected=current().scenes.length-1;position=sceneStart(current(),selected)+.65;stop(); touch(); render(); }
  if (action==='remove' && current().scenes.length>1) { current().scenes.splice(selected,1); selected=Math.max(0,selected-1);position=sceneStart(current(),selected)+.65;stop(); touch(); render(); }
  if (action==='play') { if (playing) stop(); else { if(position>=totalDuration(current())) position=0; playing=true; lastTime=performance.now(); syncAudio(true); frame=requestAnimationFrame(tick); } updatePlay(); }
  if (action==='restart') { stop(); position=0; syncAudio(true); draw(); updatePlay(); }
  if(action==='subtitles'){stop();try{openSubtitles(current(),translateText);}catch(error){notify(error.message);}return;}
  if (action==='export-draft') {if(supportsNativeRender(current())){stop();openNativeRender({project:current(),getTrack:kind=>mixer.get(currentId,kind),translate:translateText,onFallback:()=>exportDraft(),onFix:issue=>{if(issue.fix==='audio'){disclosureStates.set(currentId+':audio',true);go('preview');audioStudio.hydrate([current()]);}else{selected=issue.scene || 0;inspectorTab=issue.tab || 'photo';go('scenes');}}}).catch(error=>notify(error.message));}else exportDraft();return; }
  if (action==='download') {
    const blob=new Blob([JSON.stringify({schemaVersion:'studio-project/1',project:current()},null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob), a=document.createElement('a'); a.href=url; a.download='tailorstudio-project.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000); notify('Proyecto descargado.');
  }
});
document.addEventListener('input', e => {
  const el=e.target;
  if(!app.contains(el))return;
  if(el.hasAttribute('data-animation-prompt')){const scene=current().scenes[selected];videoState(scene).prompt=el.value;invalidateVideoConsent(scene);return;}
  if(el.hasAttribute('data-animation-confirm')){recordRequestApproval(videoState(current().scenes[selected]),'confirmed',videoConsentContext(current().scenes[selected],current(),videoState(current().scenes[selected])),el.checked);refreshAnimation(current().scenes[selected].id);return;}
  if(el.hasAttribute('data-animation-motion')){const scene=current().scenes[selected];videoState(scene).motion=el.value;invalidateVideoConsent(scene);return;}
  if(el.hasAttribute('data-checkpoint')){const scene=current().scenes[selected];shotState(scene).checkpoint=el.value;invalidateImageConsent(scene);return;}
  if(el.hasAttribute('data-paid-consent')){recordRequestApproval(shotState(current().scenes[selected]),'approvePaid',imageGenerationRequest(current().scenes[selected],current(),shotState(current().scenes[selected]),imageProviders),el.checked);render();return;}
  if(el.hasAttribute('data-shot-model')){shotState(current().scenes[selected]).model=el.value;return;}
  if(el.dataset.artField){const scene=current().scenes[selected];if(!scene.art)scene.art=artSettings(scene);scene.art[el.dataset.artField]=['positionX','positionY'].includes(el.dataset.artField)?Number(el.value):el.value;invalidateImageConsent(scene);const output=el.closest('label')?.querySelector('output');if(output)output.textContent=`${el.value} %`;touch();draw();if(el.dataset.artField==='provider')refreshShot(scene.id);return;}
  if(el.dataset.visualItem!==undefined){const scene=current().scenes[selected];scene.visual=visualSettings(scene,selected);scene.visual.items[Number(el.dataset.visualItem)]=el.value;touch();draw();return;}
  if(el.dataset.assistant){assistant()[el.dataset.assistant]=el.value;return;}
  if (el.id==='scrubber') { stop(); position=Number(el.value); syncAudio(true); draw(); updatePlay(); return; }
  if (el.dataset.audioSetting) { const key=el.dataset.audioSetting; if(!current().audio)current().audio=defaultAudio(); current().audio[key]=el.type==='checkbox'?el.checked:['musicVolume','voiceVolume','fade'].includes(key)?Number(el.value):el.value; const output=document.getElementById(`${key}-value`); if(output)output.textContent=`${Math.round(Number(el.value)*100)} %`; touch();syncAudio();return; }
  const key=el.dataset.key; if (!key || !current()) return;
  const target=el.dataset.scene==='true'?current().scenes[selected]:current();
  if (key==='duration') { if(!el.validity.valid || el.value==='') return; target[key]=Number(el.value); }
  else target[key]=el.value;
  touch();
  if(view==='scenes' && key!=='duration')draw();
});
document.addEventListener('change', e => { if(e.target.dataset.key==='duration') { stop();e.target.value=current().scenes[selected].duration;position=sceneStart(current(),selected)+Math.min(.65,current().scenes[selected].duration*.5);render(); } });
document.querySelector('.brand').addEventListener('click', e => {e.preventDefault();go('projects');});
setupLanguage(()=>{stop();render();});
render();
if(!storageBlocked)projectHistory.schedule(projects);

document.addEventListener('change', async e => {
  const kind=e.target.dataset.audioFile;
  if(!kind || !e.target.files[0])return;
  const id=current().id, file=e.target.files[0];stop();if(document.querySelector('#play-button'))updatePlay();notify('Leyendo audio…');
  e.target.disabled=true;
  try { await mixer.attach(id,kind,file);if(projects.find(p=>p.id===id).audio)delete projects.find(p=>p.id===id).audio[`${kind}JobId`];if(!projects.find(p=>p.id===id).audio)projects.find(p=>p.id===id).audio=defaultAudio();save();if(currentId===id && view==='preview')render();notify('Audio listo. Pulsa reproducir para escuchar la mezcla.'); }
  catch(error) {notify(error.message);}
  finally {e.target.disabled=false;e.target.value='';}
});

hydrateImages();
audioStudio.hydrate(projects);
for(const project of projects)for(const scene of project.scenes)if(scene.art?.jobId)pollImageJob(project,scene,shotState(scene));
document.addEventListener('change',async e=>{
  if(!e.target.hasAttribute('data-scene-image') || !e.target.files[0])return;
  const project=current(),scene=project.scenes[selected],file=e.target.files[0];stop();if(document.querySelector('#play-button'))updatePlay();notify('Guardando imagen local…');e.target.disabled=true;
  try{const asset=await saveImage(file);imageUrls.set(asset.id,URL.createObjectURL(file));scene.art={...artSettings(scene),assetId:asset.id,fileName:file.name};delete scene.art.videoJobId;scene.visual={...visualSettings(scene,selected),template:'image'};project.updatedAt=new Date().toISOString();save();if(currentId===project.id && view==='scenes')render();notify('Imagen guardada e incorporada a la escena.');}
  catch(error){notify(error.message);}finally{e.target.disabled=false;e.target.value='';}
});

document.addEventListener('change',e=>{if(e.target.dataset.artField==='provider'){shotState(current().scenes[selected]).approvePaid=false;render();}});

for(const project of projects)for(const scene of project.scenes)if(scene.art?.videoTaskId)pollVideo(scene,videoState(scene));

let exporting=false;
async function exportDraft(){
 if(exporting)return;
 stop();updatePlay();exporting=true;
 const project=structuredClone(current());let controller=new AbortController(),resultUrl,mp4Url;
 const dialog=document.createElement('dialog');dialog.className='export-dialog';dialog.setAttribute('aria-labelledby','export-title');
 dialog.innerHTML=`<div class="export-dialog-heading"><div><p class="eyebrow">MONTAJE LOCAL</p><h2 id="export-title">Exportar borrador WebM</h2></div><button class="secondary" id="export-cancel">Cancelar</button></div><p class="field-note">Composición simplificada a 720p. Se incluyen los archivos de audio cargados; el texto de locución no se sintetiza. Mantén esta pestaña visible. No consume APIs.</p><canvas id="export-canvas" aria-label="Vista del borrador de exportación"></canvas><div class="export-progress"><progress max="1" value="0"></progress><output>0 %</output></div><p id="export-status" role="status">Preparando recursos…</p><div class="export-actions"><a id="export-download" class="secondary" hidden>Descargar vídeo WebM</a><button id="export-mp4" class="primary" hidden>Preparar MP4</button><a id="export-mp4-download" class="primary" hidden>Descargar vídeo MP4</a></div><p id="export-mp4-note" class="field-note" hidden>El MP4 conserva la composición del borrador. La conversión se procesa en este servidor local con FFmpeg, sin APIs de pago.</p>`;
 document.body.append(dialog);localize(dialog);dialog.showModal();
 const cancel=dialog.querySelector('#export-cancel');
 cancel.onclick=()=>{if(exporting)controller.abort();else dialog.close();};
 dialog.addEventListener('cancel',event=>{if(exporting){event.preventDefault();controller.abort();}});
 dialog.addEventListener('close',()=>{if(resultUrl)URL.revokeObjectURL(resultUrl);if(mp4Url)URL.revokeObjectURL(mp4Url);dialog.remove();},{once:true});
 const status=dialog.querySelector('#export-status');
 dialog.querySelector('canvas').hidden=true;dialog.querySelector('.export-progress').hidden=true;
 try{
  const tracks=['voice','music'].map(kind=>{const track=mixer.get(project.id,kind);return track?{kind,url:track.url}:null;});
  const report=await inspectExport(project,{signal:controller.signal,getTrack:kind=>mixer.get(project.id,kind)});
  status.textContent=translateText(report.blockers.length?'Revisa los recursos indicados antes de exportar.':'Revisa el resumen e inicia la exportación cuando quieras.');
  if(!await confirmExport(report,{dialog,signal:controller.signal,translate:translateText,onFix:issue=>{
   if(issue.fix==='audio'){disclosureStates.set(project.id+':audio',true);go('preview');audioStudio.hydrate([current()]);}
   else{selected=issue.scene || 0;inspectorTab=issue.tab || 'photo';go('scenes');}
  }}))return;
  dialog.querySelector('canvas').hidden=false;dialog.querySelector('.export-progress').hidden=false;
  const result=await recordDraft(project,{canvas:dialog.querySelector('canvas'),tracks,signal:controller.signal,onProgress:progress=>{
   dialog.querySelector('progress').value=progress;dialog.querySelector('output').textContent=`${Math.round(progress*100)} %`;
   if(status.dataset.recording!=='true'){status.dataset.recording='true';status.textContent=translateText('Grabando el borrador…');}
  }});
  resultUrl=URL.createObjectURL(result.blob);const link=dialog.querySelector('#export-download');link.href=resultUrl;link.download=`tailorstudio-${project.name.replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,70) || 'draft'}.webm`;link.hidden=false;
  status.textContent=translateText('Borrador listo. Descárgalo para conservarlo.');
  const mp4Button=dialog.querySelector('#export-mp4');mp4Button.hidden=false;dialog.querySelector('#export-mp4-note').hidden=false;
  mp4Button.onclick=async()=>{
   if(exporting)return;controller=new AbortController();exporting=true;mp4Button.disabled=true;cancel.textContent=translateText('Cancelar');status.textContent=translateText('Convirtiendo a MP4…');dialog.querySelector('progress').removeAttribute('value');
   try{
    if(result.blob.size>100*1024*1024)throw new Error('El borrador debe ocupar entre 32 bytes y 100 MB.');
    const response=await fetch('/api/export/mp4',{method:'POST',headers:{'Content-Type':'video/webm'},body:result.blob,signal:controller.signal});
    if(!response.ok){const data=await response.json();throw new Error(data.error || 'No se pudo convertir el borrador a MP4. Conserva el WebM y revisa el archivo.');}
    mp4Url=URL.createObjectURL(await response.blob());const mp4Link=dialog.querySelector('#export-mp4-download');mp4Link.href=mp4Url;mp4Link.download=link.download.replace(/\.webm$/,'.mp4');mp4Link.hidden=false;mp4Button.hidden=true;
    status.textContent=translateText('MP4 listo. Descárgalo para conservarlo.');
   }catch(error){status.textContent=translateText(error.name==='AbortError'?'Conversión cancelada.':error.message);mp4Button.disabled=false;}
   finally{exporting=false;dialog.querySelector('progress').value=1;cancel.textContent=translateText('Cerrar');}
  };
 }catch(error){status.textContent=translateText(error.name==='AbortError'?'Exportación cancelada.':error.message);}
 finally{exporting=false;cancel.textContent=translateText('Cerrar');}
}

document.addEventListener('change',async event=>{
 if(!event.target.hasAttribute('data-project-import'))return;const file=event.target.files?.[0];if(!file)return;
 try{if(file.size>250000)throw new Error('El proyecto JSON supera el límite de 250 KB.');const p=importProject(await file.text());stop();projects.unshift(p);currentId=p.id;selected=0;save();go('preview');await hydrateImages();await audioStudio.hydrate([p]);notify('Proyecto importado como copia. Revisa los medios antes de exportar.');}
 catch(error){notify(error.message);}
});
