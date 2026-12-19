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
const files = new Set(['index.html', 'i18n.js', 'app.js', 'model.js', 'audio.js', 'briefing.js', 'motion.js', 'art.js', 'assets.js', 'video.js', 'style.css']);
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
let generating = false;
const json = (res, status, value) => { res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}); res.end(JSON.stringify(value)); };
const server = http.createServer(async (req, res) => {
  const name = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html';
  if (name.startsWith('api/')) {
    try {
      checkOrigin(req);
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
    res.writeHead(200, { 'Content-Type': `${types[name.split('.').pop()]}; charset=utf-8`, 'Cache-Control': 'no-store' });
    res.end(data);
  } catch { res.writeHead(500); res.end('No se pudo cargar la aplicación.'); }
});
await recoverImageJobs();
await recoverVideoJobs();
server.listen(Number(process.env.PORT || 3000), '127.0.0.1', () => console.log(`tAilorStudio · http://localhost:${server.address().port} · ${fileURLToPath(root)}`));
