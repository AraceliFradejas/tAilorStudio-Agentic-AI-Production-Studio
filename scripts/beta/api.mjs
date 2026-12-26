import {BetaError} from './config.mjs';
const response=(status,body)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function body(request,limit=260000){
 if(!request.headers.get('content-type')?.startsWith('application/json'))throw new BetaError(415,'Se requiere JSON.');
 const reader=request.body?.getReader();let size=0,chunks=[];
 if(!reader)throw new BetaError(400,'Solicitud no válida.');
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();throw new BetaError(413,'El proyecto supera el tamaño admitido.');}chunks.push(value);}return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch(e){if(e instanceof BetaError)throw e;throw new BetaError(400,'Solicitud no válida.');}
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
   const invitationRoute=path.match(/^\/api\/beta\/invitations(?:\/([0-9a-f-]{36}))?$/);
   if(invitationRoute||path==='/api/beta/invitations/accept'){
    if(!config.communityEnabled)throw new BetaError(503,'Las invitaciones no están habilitadas.');
    if(path==='/api/beta/invitations/accept'&&request.method==='POST'){
     const input=await body(request,1000);if(!exact(input,['token']))throw new BetaError(400,'Solicitud no válida.');
     const identity=await authenticate.identity(request);return response(200,await (await store.invitations()).accept(input.token,identity));
    }
    const actor=await authenticate(request);if(!actor.admin)throw new BetaError(403,'Acceso reservado a administración.');
    const repo=await store.invitations();
    if(invitationRoute&&!invitationRoute[1]){
     if(request.method==='GET')return response(200,{items:await repo.list()});
     if(request.method==='POST'){const input=await body(request,1000);if(!exact(input,['applicationId'])||typeof input.applicationId!=='string'||!/^([0-9a-f-]{36})$/.test(input.applicationId))throw new BetaError(400,'Solicitud no válida.');return response(201,await repo.issue(input.applicationId));}
    }
    if(invitationRoute?.[1]&&request.method==='DELETE')return response(200,await repo.revoke(invitationRoute[1]));
    throw new BetaError(404,'Ruta no disponible.');
   }
   const communityRoute=path.match(/^\/api\/beta\/community(?:\/([0-9a-f-]{36}))?$/);
   if(path==='/api/beta/community/public'&&request.method==='GET'){
    if(!config.communityEnabled)return response(200,{items:[],enabled:false});
    const repository=await store.community();return response(200,{items:await repository.published(),enabled:true});
   }
   if(communityRoute){
    if(!config.communityEnabled)throw new BetaError(503,'Las aportaciones todavía no están habilitadas.');
    if(request.method==='POST'&&!communityRoute[1]){
     const input=await body(request,14000);let actor;
     if(input?.kind==='testimonial'){actor=await authenticate(request);const projects=await store.projects();if(!(await projects.list(actor)).length)throw new BetaError(403,'Prueba primero la biblioteca de proyectos para valorar la beta.');}
     const repository=await store.community();return response(202,await repository.submit(input,actor));
    }
    if(request.method==='GET'&&!communityRoute[1]||request.method==='PATCH'&&communityRoute[1]){
     const actor=await authenticate(request);if(!actor.admin)throw new BetaError(403,'Acceso reservado a administración.');
     const repository=await store.community();return response(200,request.method==='GET'?{items:await repository.list()}:await repository.moderate(communityRoute[1],await body(request,2000)));
    }
    throw new BetaError(404,'Ruta no disponible.');
   }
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
