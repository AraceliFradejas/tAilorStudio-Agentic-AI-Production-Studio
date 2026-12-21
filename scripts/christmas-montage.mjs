import {readFile,writeFile,rename,stat,chmod} from 'node:fs/promises';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {ApiError} from './briefing-api.mjs';
import {encodeNative,probeNative} from './native-render.mjs';
import {nativeRenderPlan} from '../studio/native-render-plan.js';
import {naturalNarration,closingNarration} from './christmas-narration.mjs';
const exec=promisify(execFile);

export function christmasMontageProject(project,clips,images,voiceId,musicId){
 const p=structuredClone(project);p.id=randomUUID();p.name='La máquina de los sueños · Montaje navideño';p.updatedAt=new Date().toISOString();
 const paragraphs=naturalNarration.split('\n');paragraphs[7]=closingNarration;
 p.scenes.forEach((scene,i)=>{scene.narration=paragraphs[i];scene.art={...scene.art,assetId:'',fileName:'scene-'+images[i].id+'.png',videoJobId:clips[i].id};});
 p.scenes[7].title='Que el próximo sueño sea el tuyo';p.scenes[7].visual.items=['Que el próximo sueño sea el tuyo','Araceli Fradejas Muñoz',''];
 p.audio={...p.audio,voiceJobId:voiceId,musicJobId:musicId,musicVolume:.38,voiceVolume:1,source:'Partitura orquestal original',loop:false};
 return p;
}

// Local composition only. Provider generation and its budget remain in the production service.
export function createChristmasMontage({directory,outputRoot,project,jobs}){
 const record=join(directory,'montage.json'),output=join(directory,'la-maquina-de-los-suenos.mp4');
 let active,live,preparing=false;
 async function status(){if(active && live)return structuredClone(live);try{return JSON.parse(await readFile(record,'utf8'));}catch(error){if(error.code==='ENOENT')return null;throw error;}}
 async function persist(value){await writeFile(record,JSON.stringify(value,null,2)+'\n',{mode:0o600});}
 async function render(){
  if(active || preparing)throw new ApiError(409,'Hay un montaje en curso.');
  preparing=true;try{
  const previous=await status();if(previous?.state==='completed')return previous;
  const all=jobs(),requireJob=action=>{const job=all.find(j=>j.action===action && j.state==='completed');if(!job)throw new ApiError(409,'Falta completar '+action+'.');return job;};
  const clips=[requireJob('pilot'),...Array.from({length:7},(_,i)=>requireJob('video-'+(i+1)))];
  const images=[requireJob('master'),...Array.from({length:7},(_,i)=>requireJob('image-'+(i+1)))];
  const voice=requireJob('voice-natural'),closing=requireJob('voice-closing'),music=requireJob('music');
  await stat(join(directory,'closing-signature.png'));
  const job={id:randomUUID(),state:'running',progress:0,createdAt:new Date().toISOString(),message:'Montando imagen, narración y música, sin consumo de API.'};
  live=job;
  await persist(job);
  active=(async()=>{try{
   const voiceId=randomUUID(),voicePath=join(outputRoot,'audio',voiceId+'.wav');
   // The original final paragraph starts after the measured pause at 50.779–51.345 s.
   // Preserve the approved performance; replace only that paragraph, at a silent boundary.
   const cut=51.05;
   await exec('ffmpeg',['-v','error','-y','-i',join(outputRoot,'audio',voice.id+'.'+voice.extension),'-i',join(outputRoot,'audio',closing.id+'.'+closing.extension),'-filter_complex',`[0:a]atrim=end=${cut},asetpts=PTS-STARTPTS,afade=t=out:st=${cut-.025}:d=0.025[a];[1:a]asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.015[b];[a][b]concat=n=2:v=0:a=1[out]`,'-map','[out]','-ar','48000','-c:a','pcm_s16le',voicePath],{timeout:30000,maxBuffer:64000});
   await chmod(voicePath,0o600);const info=await probeNative(voicePath),voiceDuration=Number(info.format.duration);
   if(voiceDuration>59.5 || voiceDuration<54)throw new ApiError(422,'Revisa el tiempo del nuevo cierre antes del montaje.');
   const p=christmasMontageProject(project,clips,images,voiceId,music.id),paragraphs=p.scenes.map(s=>s.narration);
   await writeFile(join(outputRoot,'audio',voiceId+'.json'),JSON.stringify({id:voiceId,projectId:p.id,state:'completed',kind:'voice',provider:'local-edit',model:'local-concat',extension:'wav',duration:voiceDuration,reservedCents:0,createdAt:job.createdAt,text:paragraphs.join('\n'),fileUrl:'/api/audio/jobs/'+voiceId+'/file',sourceJobs:[voice.id,closing.id],cutSeconds:cut},null,2),{mode:0o600});
   await writeFile(join(directory,'montage.project.json'),JSON.stringify({schemaVersion:'studio-project/1',project:p},null,2)+'\n',{mode:0o600});
   const plan=nativeRenderPlan(p);plan.transition=.375;
   const sources=clips.map((clip,i)=>({path:join(outputRoot,'videos',clip.id+'.'+clip.extension),type:'video',duration:clip.metadata.duration,...(i===7?{overlay:join(directory,'closing-signature.png')}:{})}));
   const audio={voice:{path:voicePath,duration:voiceDuration},music:{path:join(outputRoot,'audio',music.id+'.'+music.extension),duration:music.metadata.duration}};
   const temporary=join(directory,'montage.tmp.mp4');
   await encodeNative(plan,sources,audio,temporary,{onProgress:value=>{job.progress=value;}});
   await chmod(temporary,0o600);await rename(temporary,output);
   job.state='completed';job.progress=1;job.duration=plan.duration;job.voiceDuration=voiceDuration;job.width=plan.width;job.height=plan.height;job.projectId=p.id;job.fileUrl='/api/christmas-production/film';job.projectUrl='/api/christmas-production/project';job.message='Primer montaje completo listo para revisar.';
  }catch(error){job.state='failed';job.message=error instanceof ApiError?error.message:'No se pudo completar el montaje local.';}finally{job.finishedAt=new Date().toISOString();await persist(job);active=null;}})();
  return job;
  }finally{preparing=false;}
 }
 return {status,render,async idle(){if(active)await active;},async fileInfo(){const job=await status();if(job?.state!=='completed')throw new ApiError(409,'El montaje no está listo.');return {path:output,size:(await stat(output)).size};},async project(){if((await status())?.state!=='completed')throw new ApiError(409,'El montaje no está listo.');return JSON.parse(await readFile(join(directory,'montage.project.json'),'utf8'));}};
}
