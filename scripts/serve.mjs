import {manualProjectCost} from './manual-cost.mjs';
import {productionCost} from '../studio/production-cost.js';
import {createChristmasProduction} from './christmas-production.mjs';
import {createNativeRenderer,readNativeForm} from './native-render.mjs';
import {createReadStream} from 'node:fs';
import {createProjectHistory} from './project-history.mjs';
import {listMediaLibrary} from './media-library.mjs';
import {inspectMediaFile} from './media-inspection.mjs';
import {createMediaOrchestrator} from './agentic/media.mjs';
import {initializeAgentic,agenticEngine,proposalProject} from './agentic/service.mjs';
import {audioStatus,submitAudio,getAudioJob,getAudioFile,recoverAudioJobs} from './audio-provider.mjs';
import {serveMp4} from './export-mp4.mjs';
import {inspectConnections} from './provider-connections.mjs';
import {mediaRange} from './media-range.mjs';
import {inspectVideoProvider,submitComparison,submitVideoJob,getVideoJob,getVideoFile,recoverVideoJobs} from './video-provider.mjs';
import {inspectProviders,submitImageJob,getImageJob,imageFile,recoverImageJobs} from './image-providers.mjs';
import { generateImageDirection } from './art-api.mjs';
import { checkOrigin, readJson, listModels, generateBrief } from './briefing-api.mjs';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = new URL('../studio/', import.meta.url);
const files = new Set(['generation-consent.js','generation-attribution.js','manual-cost-ui.js','production-cost-ui.js','production-cost.js','shot-review.js','shot-review-ui.js','visual-references.js','visual-references-ui.js','scene-revision.js','scene-revision-ui.js','christmas.html','christmas-production.js','subtitles.js', 'native-render.js', 'native-render-plan.js', 'project-history.js', 'media-library.js', 'export-readiness.js', 'production-readiness.js', 'theme.js', 'theme.css', 'agentic-flow.js', 'agentic-media.js', 'agentic-edit.js', 'agentic-ui.js', 'project-import.js', 'narration-timing.js', 'narration-timing-ui.js', 'voice-previews.js', 'audio-generation.js', 'audio-ui.js', 'export.js', 'export-plan.js', 'home.html', 'home.css', 'home.js', 'media/coastal-hero.mp4', 'media/coastal-poster.jpg', 'media/donde-nacen-las-ideas.mp4', 'media/openai-editorial.jpg', 'media/gemini-editorial.jpg', 'media/runway-motion.mp4', 'media/runway-poster.jpg', 'index.html', 'i18n.js', 'app.js', 'model.js', 'audio.js', 'briefing.js', 'motion.js', 'art.js', 'assets.js', 'video.js', 'style.css']);
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', jpg: 'image/jpeg', mp4: 'video/mp4' };
const media=await createMediaOrchestrator({directory:fileURLToPath(new URL('../outputs/agentic/',import.meta.url)),getRun:id=>agenticEngine().get(id),adapters:{image:{submit:submitImageJob,get:getImageJob,file:imageFile},voice:{submit:submitAudio,get:getAudioJob,file:getAudioFile},music:{submit:submitAudio,get:getAudioJob,file:getAudioFile},video:{submit:submitComparison,get:getVideoJob,file:getVideoFile}}});
const projectHistory=await createProjectHistory({directory:fileURLToPath(new URL('../outputs/projects/',import.meta.url))});
const nativeRenderer=await createNativeRenderer({directory:fileURLToPath(new URL('../outputs/renders/',import.meta.url))});
const christmas=await createChristmasProduction({directory:fileURLToPath(new URL('../outputs/christmas2026/',import.meta.url)),outputRoot:fileURLToPath(new URL('../outputs/',import.meta.url)),manifestPath:fileURLToPath(new URL('../docs/creative/teaser-navidad-2026.project.json',import.meta.url)),authorizationPath:fileURLToPath(new URL('../.runtime/teaser-authorization.json',import.meta.url))});
let generating = false;
const json = (res, status, value) => { res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}); res.end(JSON.stringify(value)); };
const server = http.createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const name = path === '/' ? 'home.html' : ['/studio','/studio/'].includes(path) ? 'index.html' : path.slice(1);
  if (name.startsWith('api/')) {
    try {
      checkOrigin(req);
      if(name==='api/christmas-production/project' && req.method==='GET')return json(res,200,await christmas.montageProject());
      if(name==='api/christmas-production/film' && ['GET','HEAD'].includes(req.method)){const info=await christmas.filmInfo(),range=mediaRange(req.headers.range,info.size);if(range.status===416){res.writeHead(416,{'Content-Range':`bytes */${info.size}`});return res.end();}const headers={'Content-Type':'video/mp4','Content-Length':range.end-range.start+1,'Accept-Ranges':'bytes','Cache-Control':'no-store','Content-Disposition':'inline; filename="la-maquina-de-los-suenos.mp4"'};if(range.status===206)headers['Content-Range']=`bytes ${range.start}-${range.end}/${info.size}`;res.writeHead(range.status,headers);if(req.method==='HEAD')return res.end();const stream=createReadStream(info.path,{start:range.start,end:range.end});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());return stream.pipe(res);}
      if(name==='api/christmas-production' && req.method==='GET')return json(res,200,await christmas.status());
      if(name==='api/christmas-production' && req.method==='POST'){const body=await readJson(req);if(!body || Object.keys(body).some(k=>k!=='action'))return json(res,400,{error:'Solicitud no válida.'});if(body.action==='render')return json(res,202,{montage:await christmas.render()});if(body.action==='review-frames')return json(res,200,await christmas.reviewFrames());await christmas.submit(body.action);return json(res,202,await christmas.status());}
      if(name==='api/native-render/jobs' && req.method==='POST'){const controller=new AbortController();res.on('close',()=>{if(!res.writableEnded)controller.abort();});return json(res,202,{job:await nativeRenderer.submit(await readNativeForm(req),{signal:controller.signal})});}
      if(name==='api/native-render/jobs' && req.method==='GET')return json(res,200,{jobs:await nativeRenderer.list(new URL(req.url,'http://localhost').searchParams.get('projectId') || '')});
      const renderRoute=name.match(/^api\/native-render\/jobs\/([0-9a-f-]+)(?:\/(cancel|file|preview))?$/);
      if(renderRoute){const [,id,action]=renderRoute;
       if(!action && req.method==='GET')return json(res,200,{job:await nativeRenderer.get(id)});
       if(action==='cancel' && req.method==='POST'){await readJson(req);return json(res,200,{job:await nativeRenderer.cancel(id)});}
       if(['file','preview'].includes(action) && ['GET','HEAD'].includes(req.method)){const info=await nativeRenderer.fileInfo(id),range=mediaRange(req.headers.range,info.size);if(range.status===416){res.writeHead(416,{'Content-Range':`bytes */${info.size}`});return res.end();}const headers={'Content-Type':'video/mp4','Content-Length':range.end-range.start+1,'Accept-Ranges':'bytes','Cache-Control':'no-store','Content-Disposition':`${action==='preview'?'inline':'attachment'}; filename="tailorstudio-hd-${id}.mp4"`};if(range.status===206)headers['Content-Range']=`bytes ${range.start}-${range.end}/${info.size}`;res.writeHead(range.status,headers);if(req.method==='HEAD')return res.end();const stream=createReadStream(info.path,{start:range.start,end:range.end});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());return stream.pipe(res);}
      }
      if(name==='api/project-history' && req.method==='GET')return json(res,200,{projects:projectHistory.projects()});
      const historyRoute=name.match(/^api\/project-history\/([0-9a-f-]+)(?:\/(versions)(?:\/(\d+))?)?$/);
      if(historyRoute){const [,id,versions,revision]=historyRoute;
       if(req.method==='GET' && !versions)return json(res,200,projectHistory.latest(id));
       if(req.method==='GET' && versions && !revision)return json(res,200,{versions:projectHistory.versions(id)});
       if(req.method==='GET' && revision)return json(res,200,projectHistory.version(id,Number(revision)));
       if(req.method==='POST' && versions && !revision)return json(res,200,projectHistory.save(id,await readJson(req,300000)));
      }
      if(name==='api/library' && req.method==='GET'){const query=new URL(req.url,'http://localhost').searchParams,offset=query.get('offset') || '0';if(!/^\d{1,4}$/.test(offset))return json(res,400,{error:'Consulta de biblioteca no válida.'});return json(res,200,await listMediaLibrary(query.get('kind'),Number(offset)));}
      const fileCheck=name.match(/^api\/(image|video|audio)\/jobs\/([0-9a-f-]+)\/file$/);
      if(fileCheck && req.method==='HEAD'){const info=await inspectMediaFile(fileCheck[1],fileCheck[2]);res.writeHead(200,{'Content-Type':info.mime,'Content-Length':info.size,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});return res.end();}
      const assemblyRun=name.match(/^api\/agentic\/runs\/([0-9a-f-]+)\/assembly$/);
      if(assemblyRun && req.method==='POST')return json(res,200,await media.assemble(assemblyRun[1],await readJson(req)));
      const manualCost=name.match(/^api\/manual-cost\/([0-9a-f-]+)$/);
      if(manualCost && req.method==='GET')return json(res,200,await manualProjectCost(manualCost[1]));
      const costRun=name.match(/^api\/agentic\/runs\/([0-9a-f-]+)\/cost$/);
      if(costRun && req.method==='GET'){agenticEngine().get(costRun[1]);return json(res,200,{...productionCost(media.list(costRun[1]),costRun[1]),asOf:new Date().toISOString()});}
      const mediaRun=name.match(/^api\/agentic\/runs\/([0-9a-f-]+)\/media$/);
      if(mediaRun && req.method==='GET')return json(res,200,{operations:media.list(mediaRun[1])});
      if(mediaRun && req.method==='POST')return json(res,200,{operation:media.prepare(mediaRun[1],await readJson(req))});
      const mediaOp=name.match(/^api\/agentic\/media\/([0-9a-f-]+)(?:\/(submit|review))?$/);
      if(mediaOp){const [,id,action]=mediaOp;
       if(!action && req.method==='GET')return json(res,200,{operation:await media.refresh(id)});
       if(action==='submit' && req.method==='POST')return json(res,202,{operation:await media.submit(id,await readJson(req))});
       if(action==='review' && req.method==='POST')return json(res,200,{operation:media.review(id,await readJson(req))});
      }
      if(name==='api/agentic/status' && req.method==='GET')return json(res,200,agenticEngine().info());
      if(name==='api/agentic/runs' && req.method==='GET')return json(res,200,{runs:agenticEngine().list(new URL(req.url,'http://localhost').searchParams.get('projectId') || '')});
      if(name==='api/agentic/runs' && req.method==='POST')return json(res,202,{run:agenticEngine().create(await readJson(req))});
      const agentRoute=name.match(/^api\/agentic\/runs\/([0-9a-f-]+)(?:\/(approve|revise|cancel|project))?$/);
      if(agentRoute){const [,id,action]=agentRoute;
       if(req.method==='GET' && !action)return json(res,200,{run:agenticEngine().get(id)});
       if(req.method==='GET' && action==='project')return json(res,200,proposalProject(agenticEngine().get(id)));
       if(req.method==='POST' && action==='revise')return json(res,200,{run:await agenticEngine().revise(id,await readJson(req,128000))});
       if(req.method==='POST' && action==='approve')return json(res,202,{run:await agenticEngine().approve(id,await readJson(req))});
       if(req.method==='POST' && action==='cancel'){await readJson(req);return json(res,200,{run:agenticEngine().cancel(id)});}
      }

      if(name==='api/audio/provider' && req.method==='GET')return json(res,200,await audioStatus());
      if(name==='api/audio/jobs' && req.method==='POST')return json(res,202,{job:await submitAudio(await readJson(req))});
      const audioRoute=name.match(/^api\/audio\/jobs\/([0-9a-f-]+)(\/file)?$/);
      if(audioRoute && req.method==='GET'){
        if(!audioRoute[2])return json(res,200,{job:await getAudioJob(audioRoute[1])});
        const {bytes,mime}=await getAudioFile(audioRoute[1]),range=mediaRange(req.headers.range,bytes.length);
        if(range.status===416){res.writeHead(416,{'Content-Range':`bytes */${bytes.length}`});return res.end();}
        const headers={'Content-Type':mime,'Content-Length':range.end-range.start+1,'Accept-Ranges':'bytes','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
        if(range.status===206)headers['Content-Range']=`bytes ${range.start}-${range.end}/${bytes.length}`;
        res.writeHead(range.status,headers);return res.end(bytes.subarray(range.start,range.end+1));
      }
      if(name==='api/export/mp4' && req.method==='POST')return await serveMp4(req,res);
      if(name==='api/connections' && req.method==='GET')return json(res,200,{providers:await inspectConnections()});
      if(name==='api/video/provider' && req.method==='GET')return json(res,200,await inspectVideoProvider());
      if(name==='api/video/comparison' && req.method==='POST')return json(res,202,{job:await submitComparison(await readJson(req))});
      if(name==='api/video/jobs' && req.method==='POST')return json(res,202,{job:await submitVideoJob(await readJson(req))});
      const videoRoute=name.match(/^api\/video\/jobs\/([0-9a-f-]+)(\/file)?$/);
      if(videoRoute && req.method==='GET'){
        if(videoRoute[2]){const bytes=await getVideoFile(videoRoute[1]),range=mediaRange(req.headers.range,bytes.length);if(range.status===416){res.writeHead(416,{'Content-Range':`bytes */${bytes.length}`});return res.end();}const headers={'Content-Type':'video/mp4','Content-Length':range.end-range.start+1,'Cache-Control':'no-store','Accept-Ranges':'bytes'};if(range.status===206)headers['Content-Range']=`bytes ${range.start}-${range.end}/${bytes.length}`;res.writeHead(range.status,headers);return res.end(bytes.subarray(range.start,range.end+1));}
        return json(res,200,{job:await getVideoJob(videoRoute[1])});
      }
      if(name==='api/image/providers' && req.method==='GET')return json(res,200,await inspectProviders());
      if(name==='api/image/jobs' && req.method==='POST')return json(res,202,{job:await submitImageJob(await readJson(req))});
      const imageRoute=name.match(/^api\/image\/jobs\/([0-9a-f-]+)(\/file)?$/);
      if(imageRoute && req.method==='GET'){
        if(imageRoute[2]){const bytes=await imageFile(imageRoute[1]);res.writeHead(200,{'Content-Type':'image/png','Cache-Control':'no-store'});return res.end(bytes);}
        return json(res,200,{job:await getImageJob(imageRoute[1])});
      }
      if (name==='api/llm/models' && req.method==='GET') return json(res,200,{models:await listModels()});
      if (['api/briefing','api/image-direction'].includes(name) && req.method==='POST') {
        if(generating)return json(res,409,{error:'Ya hay una propuesta en generación. Espera a que termine.'});
        const body=await readJson(req);generating=true;
        try { return json(res,200,{proposal:await (name==='api/briefing'?generateBrief(body):generateImageDirection(body))}); } finally {generating=false;}
      }
      return json(res,404,{error:'Ruta no disponible.'});
    } catch(error) { return json(res,error.status || 500,{error:error.status?error.message:'No se pudo completar la solicitud.'}); }
  }
  if (!files.has(name)) { res.writeHead(404); res.end('Not found'); return; }
  try {
    const data = await readFile(new URL(name, root));
    if(name.endsWith('.mp4')){
      const range=mediaRange(req.headers.range,data.length);
      if(range.status===416){res.writeHead(416,{'Content-Range':`bytes */${data.length}`});return res.end();}
      const headers={'Content-Type':'video/mp4','Content-Length':range.end-range.start+1,'Accept-Ranges':'bytes','Cache-Control':'no-store'};
      if(range.status===206)headers['Content-Range']=`bytes ${range.start}-${range.end}/${data.length}`;
      res.writeHead(range.status,headers);return res.end(data.subarray(range.start,range.end+1));
    }
    const type=types[name.split('.').pop()];
    res.writeHead(200, { 'Content-Type': type.startsWith('text/')?`${type}; charset=utf-8`:type, 'Cache-Control': 'no-store' });
    res.end(data);
  } catch { res.writeHead(500); res.end('No se pudo cargar la aplicación.'); }
});
await initializeAgentic();
await recoverAudioJobs();
await recoverImageJobs();
await recoverVideoJobs();
server.listen(Number(process.env.PORT || 3000), '127.0.0.1', () => console.log(`tAilorStudio · http://localhost:${server.address().port} · ${fileURLToPath(root)}`));
