import {artSettings,imageInput,imagePrompt} from './art.js';
import {sourceImageJob} from './video.js';
export function imageGenerationRequest(scene,project,state={},providers={}){
 const a=artSettings(scene);
 return {provider:a.provider,prompt:a.prompt || imagePrompt(imageInput(scene,project)),avoid:a.avoid,format:project.format,attribution:{version:'manual-attribution/1',projectId:project.id,sceneId:scene.id},checkpoint:state.checkpoint || providers?.local?.models?.[0] || ''};
}
export function videoGenerationRequest(scene,project,state){
 return {attribution:{version:'manual-attribution/1',projectId:project.id,sceneId:scene.id},sourceImageJobId:sourceImageJob(scene),motion:state.motion,format:project.format,projectId:project.id,prompt:state.prompt};
}
export function videoConsentContext(scene,project,state){return {request:videoGenerationRequest(scene,project,state),appliedImage:{assetId:scene.art?.assetId || '',fileName:scene.art?.fileName || ''}};}
export function clearRequestApproval(state,flag){state[flag]=false;delete state.approvedRequest;}
export function recordRequestApproval(state,flag,request,approved){clearRequestApproval(state,flag);if(approved){state[flag]=true;state.approvedRequest=JSON.stringify(request);}}
export function requestApproved(state,flag,request){return state[flag]===true && state.approvedRequest===JSON.stringify(request);}
export function consumeRequestApproval(state,flag,request){const approved=requestApproved(state,flag,request);clearRequestApproval(state,flag);return approved;}
export function defaultMotionPrompt(scene,locale='es-ES'){
 const english=locale?.startsWith('en'),fallback=english?'Gentle continuous motion consistent with the source image.':'Movimiento suave y continuo, coherente con la imagen de origen.';
 const action=(scene.action?.trim() || fallback).slice(0,600),camera=(scene.camera?.trim() || (english?'Stable camera.':'Cámara estable.')).slice(0,200);
 return `${action}\n${english?'Camera':'Cámara'}: ${camera}\n${english?'Preserve subjects, objects, materials and lighting from the image. Avoid distortions and new elements.':'Conserva sujetos, objetos, materiales e iluminación de la imagen. Evita deformaciones y elementos nuevos.'}`.slice(0,1000);
}
