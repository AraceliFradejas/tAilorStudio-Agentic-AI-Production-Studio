import {isProject,totalDuration,sceneAt} from './model.js';
import {visualSettings} from './motion.js';
import {sourceImageJob} from './video.js';
export function exportPlan(project){
 if(!isProject(project))throw new Error('El proyecto no es válido para exportar.');
 const duration=totalDuration(project);
 if(duration>120)throw new Error('El borrador admite hasta 120 segundos.');
 const dimensions=project.format==='9:16'?{width:720,height:1280}:{width:1280,height:720};
 return {...dimensions,duration,fps:24,scenes:project.scenes.map((scene,index)=>{
  const visual=visualSettings(scene,index),videoId=scene.art?.videoJobId;
  if(videoId && !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(videoId))throw new Error('Una escena contiene una referencia de vídeo inválida.');
  if(visual.template==='image' && !videoId && !scene.art?.assetId && !sourceImageJob(scene))throw new Error('Añade una imagen a cada escena cinematográfica antes de exportar.');
  return {scene,visual,videoId:visual.template==='image'?videoId:null,imageJob:sourceImageJob(scene)};
 })};
}
export function coverRect(sourceWidth,sourceHeight,width,height,x=50,y=50,zoom=1){
 const scale=Math.max(width/sourceWidth,height/sourceHeight)*zoom,w=sourceWidth*scale,h=sourceHeight*scale;
 return {x:(width-w)*Math.min(1,Math.max(0,x/100)),y:(height-h)*Math.min(1,Math.max(0,y/100)),width:w,height:h};
}
export function exportFrame(project,time){const clamped=Math.max(0,Math.min(time,totalDuration(project)));return {...sceneAt(project,clamped),time:clamped};}
