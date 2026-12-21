import { BRIEF_SCHEMA, BRIEF_INSTRUCTIONS, validBriefInput, validateProposal } from '../studio/briefing.js';
const base='http://127.0.0.1:11434';
export class ApiError extends Error { constructor(status,message){super(message);this.status=status;} }
export function checkOrigin(req) {
  if(!/^localhost:\d+$|^127\.0\.0\.1:\d+$/.test(req.headers.host || ''))throw new ApiError(403,'Host no permitido.');
  if(req.headers.origin && ![`http://${req.headers.host}`].includes(req.headers.origin))throw new ApiError(403,'Origen no permitido.');
  if(req.headers['sec-fetch-site']==='cross-site')throw new ApiError(403,'Origen no permitido.');
}
export async function readJson(req,limit=16000) {
  if(!req.headers['content-type']?.startsWith('application/json'))throw new ApiError(415,'Se requiere JSON.');
  const chunks=[];let size=0;for await(const chunk of req){const bytes=Buffer.from(chunk);size+=bytes.length;if(size>limit)throw new ApiError(413,'El JSON supera el límite de esta operación.');chunks.push(bytes);}
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw new ApiError(400,'JSON no válido.');}
}
export async function listModels(fetcher=fetch) {
  try{
    const response=await fetcher(`${base}/api/tags`,{signal:AbortSignal.timeout(3000)});
    if(!response.ok)throw new Error();
    const result=await response.json();
    return (result.models || []).map(m=>m.name).filter(name=>typeof name==='string' && !name.includes(':cloud') && !name.endsWith('-cloud')).slice(0,40);
  }catch{throw new ApiError(503,'No se pudo conectar con Ollama. Abre Ollama en este Mac y comprueba que tienes un modelo local descargado.');}
}
export async function generateBrief(body, fetcher=fetch) {
  if(!validBriefInput(body?.input) || typeof body.model!=='string' || body.model.length>200)throw new ApiError(400,'Revisa idea, duración, idioma y modelo.');
  const models=await listModels(fetcher);
  if(!models.includes(body.model))throw new ApiError(400,'Selecciona un modelo local instalado en Ollama.');
  let result;
  try{
    const response=await fetcher(`${base}/api/chat`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:body.model,stream:false,format:BRIEF_SCHEMA,messages:[{role:'system',content:BRIEF_INSTRUCTIONS},{role:'user',content:JSON.stringify(body.input)}],options:{temperature:0.4,num_predict:5000}}),signal:AbortSignal.timeout(120000)});
    if(!response.ok)throw new ApiError(502,'Ollama no pudo generar la propuesta con ese modelo. Prueba otro modelo local.');
    result=await response.json();
  }catch(error){if(error instanceof ApiError)throw error;throw new ApiError(504,'Ollama no respondió a tiempo. Prueba con un modelo más pequeño o una idea más breve.');}
  try{return validateProposal(JSON.parse(result.message.content),body.input.duration);}catch(error){throw new ApiError(502,error.message.startsWith('La respuesta')?error.message:'El modelo no devolvió un JSON válido. Prueba otro modelo.');}
}
