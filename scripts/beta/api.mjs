import {BetaError} from './config.mjs';
const response=(status,body)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function body(request){
 if(!request.headers.get('content-type')?.startsWith('application/json'))throw new BetaError(415,'Se requiere JSON.');
 const reader=request.body?.getReader();let size=0,chunks=[];
 if(!reader)throw new BetaError(400,'Solicitud no válida.');
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>260000){await reader.cancel();throw new BetaError(413,'El proyecto supera el tamaño admitido.');}chunks.push(value);}return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch(e){if(e instanceof BetaError)throw e;throw new BetaError(400,'Solicitud no válida.');}
}
const exact=(value,keys)=>value && !Array.isArray(value) && typeof value==='object' && Object.keys(value).every(k=>keys.includes(k));
export function createBetaApi({config,authenticate,store}){
 return async request=>{
  try{
   const url=new URL(request.url),path=url.pathname;
   if(url.origin!==config.origin)throw new BetaError(403,'Origen no permitido.');
   const origin=request.headers.get('origin');
   if((origin && origin!==config.origin) || request.headers.get('sec-fetch-site')==='cross-site' || (!['GET','HEAD'].includes(request.method) && origin!==config.origin))throw new BetaError(403,'Origen no permitido.');
   if(path==='/api/beta/config' && request.method==='GET')return response(200,{ready:config.ready,authReady:config.authReady,storageReady:config.storageReady,publishableKey:config.publishableKey,frontend:config.frontend});
   const projectRoute=path.match(/^\/api\/beta\/projects\/([0-9a-f-]{36})$/);
   const known=path==='/api/beta/me' && request.method==='GET' || path==='/api/beta/projects' && ['GET','POST'].includes(request.method) || projectRoute && ['GET','PATCH'].includes(request.method);
   if(!known)throw new BetaError(404,'Ruta no disponible en esta beta.');
   const actor=await authenticate(request);
   if(path==='/api/beta/me')return response(200,{userId:actor.userId,admin:actor.admin,generationEnabled:false});
   const projects=await store.projects();
   if(path==='/api/beta/projects'){
    if(request.method==='GET')return response(200,{projects:await projects.list(actor)});
    const input=await body(request);if(!exact(input,['project']))throw new BetaError(400,'Solicitud no válida.');
    return response(201,await projects.create(actor,input.project));
   }
   if(request.method==='GET')return response(200,await projects.get(actor,projectRoute[1]));
   const input=await body(request);if(!exact(input,['name','baseRevision']))throw new BetaError(400,'Solicitud no válida.');
   return response(200,await projects.rename(actor,projectRoute[1],input));
  }catch(e){return response(e instanceof BetaError?e.status:503,{error:e instanceof BetaError?e.message:'No se pudo completar la solicitud. Inténtalo más tarde.',...(e instanceof BetaError && e.code?{code:e.code}:{})});}
 };
}
