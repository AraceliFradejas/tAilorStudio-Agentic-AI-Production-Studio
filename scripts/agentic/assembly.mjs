import {ApiError} from '../briefing-api.mjs';
import {proposalProject} from './service.mjs';
import {visualSettings} from '../../studio/motion.js';
export async function assembleProject({run,operations,selection,verify}){
 const manifest=proposalProject(run),p=manifest.project;p.name+=run.locale==='es-ES'?' · Montaje':' · Assembly';
 const fail=()=>{throw new ApiError(409,'Selecciona una imagen aceptada por plano y revisa las referencias del montaje.');};
 if(!selection || selection.confirmAssembly!==true || Object.keys(selection).some(k=>!['confirmAssembly','scenes','voiceId','musicId'].includes(k)) || !Array.isArray(selection.scenes) || selection.scenes.length!==p.scenes.length)fail();
 const refs=[],seen=new Set();
 const accepted=(id,kind,scene)=>{const o=operations.find(o=>o.id===id);if(!o || o.runId!==run.id || o.kind!==kind || o.status!=='accepted' || (scene!==undefined && o.scene!==scene) || Object.entries(run.artifacts).some(([s,a])=>o.artifactVersions[s]!==a.version))fail();return o;};
 for(const row of selection.scenes){
  if(!row || Object.keys(row).some(k=>!['scene','imageId','videoId','variantId'].includes(k)) || !Number.isInteger(row.scene) || row.scene<0 || row.scene>=p.scenes.length || seen.has(row.scene))fail();seen.add(row.scene);
  const image=accepted(row.imageId,'image',row.scene),scene=p.scenes[row.scene];await verify(image);
  scene.art={...scene.art,assetId:'',fileName:`scene-${image.jobId}.png`,jobId:image.jobId,provider:image.input.provider};
  scene.visual={...visualSettings(scene,row.scene),template:'image'};refs.push({operationId:image.id,version:image.version,scene:row.scene,kind:'image',jobId:image.jobId});
  if(row.videoId){const video=accepted(row.videoId,'video',row.scene);if(video.sourceId!==image.id || video.sourceVersion!==image.version)fail();
   const job=await verify(video,row.variantId),variant=job.variants?.find(v=>v.id===row.variantId && v.state==='completed');if(!variant)fail();
   scene.art.videoJobId=variant.id;refs.push({operationId:video.id,version:video.version,scene:row.scene,kind:'video',jobId:variant.id});
  }else if(row.variantId)fail();
 }
 for(const kind of ['voice','music'])if(selection[`${kind}Id`]){const op=accepted(selection[`${kind}Id`],kind);await verify(op);p.audio[`${kind}JobId`]=op.jobId;if(kind==='music')p.audio.source='Eleven Music / Runway';refs.push({operationId:op.id,version:op.version,kind,jobId:op.jobId});}
 p.production={...p.production,assemblyVersion:'supervised-assembly/1',media:refs};
 return manifest;
}
