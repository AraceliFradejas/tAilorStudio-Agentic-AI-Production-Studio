import {referencesNeedPrompt,sceneReferences} from './visual-references.js';
import {shotReviewState} from './shot-review.js';
import {totalDuration} from './model.js';
import {visualSettings} from './motion.js';
import {sourceImageJob} from './video.js';
// Navigation guidance, not a certificate of creative quality or file availability.
export function projectPendingTasks(project){
 const tasks=[];
 const add=(code,task)=>tasks.push({code,...task});
 if(!['name','objective','audience'].every(key=>project[key]?.trim()))add('brief',{view:'brief',mode:'project',label:'Completar la idea',reason:'Define el nombre, el mensaje y el público para orientar la pieza.'});
 project.scenes.forEach((scene,i)=>{if(!scene.title.trim())add('title',{view:'scenes',scene:i,tab:'script',label:'Revisar el guion',reason:'Hay una escena sin título. Dale intención antes de continuar.'});});
 if(totalDuration(project)>120)add('duration',{view:'scenes',scene:0,tab:'script',label:'Ajustar la duración',reason:'El borrador admite hasta 120 segundos. Reduce la duración de las escenas.'});
 project.scenes.forEach((scene,i)=>{
  const missing=visualSettings(scene,i).template==='image' && !scene.art?.videoJobId && !scene.art?.assetId && !sourceImageJob(scene);
  if(missing && referencesNeedPrompt(project,scene))add('prompt',{view:'scenes',scene:i,tab:'photo',label:'Incorporar las fichas al prompt',reason:'Compón la descripción con las fichas vinculadas antes de generar la imagen.'});
  if(missing)add('image',{view:'scenes',scene:i,tab:'photo',label:'Añadir la imagen del plano',reason:'Una escena cinematográfica todavía no tiene una imagen o un clip aplicado.'});
 });
 project.scenes.forEach((scene,i)=>{
  const state=scene.review && shotReviewState(project,i).status;
  if(state && state!=='accepted')add('review',{view:'scenes',scene:i,tab:'photo',action:'review-shot',label:'Revisar el plano',reason:state==='changes'?'Hay planos con cambios solicitados en la revisión visual.':'Hay revisiones visuales anteriores a los últimos cambios.'});
 });
 return tasks;
}
export function projectReferenceNotices(project){
 return project.scenes.flatMap((scene,i)=>sceneReferences(project,scene).some(r=>r.outdated)?[{view:'scenes',scene:i,tab:'photo',action:'visual-references',label:'Consultar versiones de fichas',reason:'Hay fichas con versiones nuevas. Puedes conservar la versión vinculada.'}]:[]);
}
export function nextProjectTask(project){
 const task=projectPendingTasks(project)[0];
 // Continuation opens the editor; dedicated review actions remain explicit.
 if(task){const {code,action,...navigation}=task;return navigation;}
 return {view:'preview',label:'Revisar la pieza',reason:'Comprueba imagen, ritmo y sonido en la vista previa antes de exportar.'};
}
