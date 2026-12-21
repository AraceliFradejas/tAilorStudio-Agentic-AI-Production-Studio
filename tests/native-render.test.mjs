import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {demoProject} from '../studio/model.js';
import {artSettings} from '../studio/art.js';
import {nativeRenderPlan} from '../studio/native-render-plan.js';
import {createNativeRenderer,encodeNative,probeNative} from '../scripts/native-render.mjs';
const exec=promisify(execFile);
test('el fundido opcional conserva los tiempos de corte y mezcla ambos planos sin acortar la pieza',async t=>{
 try{await exec('ffmpeg',['-version']);}catch{t.skip('FFmpeg no instalado');return;}
 const dir=await mkdtemp(join(tmpdir(),'tailor-fade-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const sources=[];
 for(const color of ['red','blue']){const path=join(dir,color+'.mp4');await exec('ffmpeg',['-v','error','-f','lavfi','-i',`color=c=${color}:s=320x180:r=24`,'-t','2','-c:v','libx264',path]);sources.push({path,type:'video',duration:2});}
 const scene={duration:2,frames:48,art:{positionX:50,positionY:50,movement:'Fijo'}};
 const plan={width:320,height:180,fps:24,frames:96,duration:4,transition:.375,scenes:[scene,scene],audio:{voiceVolume:0,musicVolume:0}};
 const output=join(dir,'fade.mp4');await encodeNative(plan,sources,{},output);
 const info=await probeNative(output);assert.equal(Number(info.format.duration),4);assert.equal(info.streams[0].nb_frames,'96');
 const pixel=await exec('ffmpeg',['-v','error','-ss','2.18','-i',output,'-vf','scale=1:1,format=rgb24','-frames:v','1','-f','rawvideo','pipe:1'],{encoding:'buffer'});
 assert.ok(pixel.stdout[0]>25 && pixel.stdout[2]>25,'Ambos colores deben estar presentes durante el fundido.');
});
function project(){const p=demoProject();p.scenes=p.scenes.slice(0,2);for(const s of p.scenes){s.duration=1;s.visual={template:'image',palette:'sage',items:['a','b','c']};s.art={...artSettings(s),assetId:crypto.randomUUID()};}return p;}
function form(p){const f=new FormData();f.set('manifest',JSON.stringify({project:p,showText:false}));p.scenes.forEach((s,i)=>f.set(`scene-${i}`,new Blob(['image']), 'input'));return f;}
const probe=async()=>({streams:[{codec_type:'video',codec_name:'png',width:100,height:100}]});
test('el render nativo conserva duración acumulada y rechaza composiciones gráficas',()=>{const p=project();p.scenes.forEach(s=>s.duration=1.13);const before=JSON.stringify(p),plan=nativeRenderPlan(p);assert.equal(plan.frames,54);assert.equal(plan.duration,2.25);assert.equal(plan.scenes.reduce((n,s)=>n+s.frames,0),54);assert.equal(JSON.stringify(p),before);p.format='9:16';assert.equal(nativeRenderPlan(p).height,1920);p.scenes[0].visual.template='flow';assert.throws(()=>nativeRenderPlan(p),/WebM/);});
test('el render rechaza cargas extra y permite cancelar sin entregar un resultado tardío',async t=>{const directory=await mkdtemp(join(tmpdir(),'tailor-native-'));let release,started;const began=new Promise(r=>started=r);const renderer=await createNativeRenderer({directory,probe,encode:async(p,s,a,out)=>{started();await new Promise(r=>release=r);await writeFile(out,Buffer.alloc(64));}});t.after(async()=>{release?.();await renderer.close();await rm(directory,{recursive:true,force:true});});const bad=form(project());bad.set('path','/etc/passwd');await assert.rejects(renderer.submit(bad),/no admitidos/);const job=await renderer.submit(form(project()));await began;await assert.rejects(renderer.submit(form(project())),/otro render/);await renderer.cancel(job.id);release();await renderer.idle();assert.equal((await renderer.get(job.id)).state,'cancelled');await assert.rejects(renderer.file(job.id),/no está listo/);});
test('el reinicio conserva el estado interrumpido sin volver a codificar',async t=>{const directory=await mkdtemp(join(tmpdir(),'tailor-native-'));const id=crypto.randomUUID(),projectId=crypto.randomUUID();await writeFile(join(directory,id+'.json'),JSON.stringify({id,projectId,createdAt:new Date().toISOString(),state:'running'}));let calls=0;const renderer=await createNativeRenderer({directory,encode:()=>calls++});t.after(async()=>{await renderer.close();await rm(directory,{recursive:true,force:true});});assert.equal((await renderer.get(id)).state,'interrupted');assert.equal(calls,0);assert.equal((await renderer.list(projectId)).length,1);});
test('FFmpeg compone imagen, clip, títulos y dos pistas en un MP4 1080p verificable',async t=>{try{await exec('ffmpeg',['-version']);await exec('ffprobe',['-version']);}catch{t.skip('FFmpeg/FFprobe no instalados');return;}const dir=await mkdtemp(join(tmpdir(),'tailor-native-'));t.after(()=>rm(dir,{recursive:true,force:true}));const image=join(dir,'image.png'),overlay=join(dir,'overlay.png'),video=join(dir,'clip.mp4'),audio=join(dir,'audio.wav'),output=join(dir,'output.mp4');await exec('ffmpeg',['-v','error','-f','lavfi','-i','color=c=red:s=320x180','-frames:v','1',image]);await exec('ffmpeg',['-v','error','-f','lavfi','-i','color=c=black@0.2:s=1920x1080,format=rgba','-frames:v','1',overlay]);await exec('ffmpeg',['-v','error','-f','lavfi','-i','color=c=blue:s=320x180:r=24','-t','1','-c:v','libx264',video]);await exec('ffmpeg',['-v','error','-f','lavfi','-i','sine=frequency=440:duration=1','-c:a','pcm_s16le',audio]);const p=project(),plan=nativeRenderPlan(p),values=[];await encodeNative(plan,[{path:image,type:'image',overlay},{path:video,type:'video',duration:1,overlay}],{voice:{path:audio,duration:1},music:{path:audio,duration:1}},output,{onProgress:v=>values.push(v)});const info=await probeNative(output);assert.equal(info.streams.find(s=>s.codec_type==='video').nb_frames,'48');assert.equal(info.streams.find(s=>s.codec_type==='video').width,1920);assert.equal(info.streams.find(s=>s.codec_type==='audio').codec_name,'aac');assert.ok(values.length);assert.ok((await readFile(output)).length>1000);});
