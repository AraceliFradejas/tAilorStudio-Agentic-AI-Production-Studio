import {totalDuration} from './model.js';
import {visualSettings} from './motion.js';
import {sourceImageJob} from './video.js';
// Navigation guidance, not a certificate of creative quality or file availability.
export function nextProjectTask(project){
 if(!['name','objective','audience'].every(key=>project[key]?.trim()))return {view:'brief',mode:'project',label:'Completar la idea',reason:'Define el nombre, el mensaje y el público para orientar la pieza.'};
 const untitled=project.scenes.findIndex(scene=>!scene.title.trim());
 if(untitled>=0)return {view:'scenes',scene:untitled,tab:'script',label:'Revisar el guion',reason:'Hay una escena sin título. Dale intención antes de continuar.'};
 if(totalDuration(project)>120)return {view:'scenes',scene:0,tab:'script',label:'Ajustar la duración',reason:'El borrador admite hasta 120 segundos. Reduce la duración de las escenas.'};
 const missing=project.scenes.findIndex((scene,index)=>visualSettings(scene,index).template==='image' && !scene.art?.videoJobId && !scene.art?.assetId && !sourceImageJob(scene));
 if(missing>=0)return {view:'scenes',scene:missing,tab:'photo',label:'Añadir la imagen del plano',reason:'Una escena cinematográfica todavía no tiene una imagen o un clip aplicado.'};
 return {view:'preview',label:'Revisar la pieza',reason:'Comprueba imagen, ritmo y sonido en la vista previa antes de exportar.'};
}
