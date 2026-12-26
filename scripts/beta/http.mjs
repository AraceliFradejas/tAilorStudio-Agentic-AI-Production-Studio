import {mailPreviews,isLocalMailPreview} from './mail-preview.mjs';
import {mediaRange} from '../media-range.mjs';
import {Readable} from 'node:stream';
import {readFile} from 'node:fs/promises';
const assets=new Map([['/invitations.js',['invitations.js','text/javascript']],['/footer.js',['footer.js','text/javascript']],['/footer.css',['footer.css','text/css']],['/community.js',['community.js','text/javascript']],['/mail-preview',['mail-preview.html','text/html']],['/mail-preview.js',['mail-preview.js','text/javascript']],['/mail-preview.css',['mail-preview.css','text/css']],['/',['index.html','text/html']],['/sign-in',['auth.html','text/html']],['/sign-up',['auth.html','text/html']],['/invite',['auth.html','text/html']],['/workspace',['auth.html','text/html']],['/landing.js',['landing.js','text/javascript']],['/landing.css',['landing.css','text/css']],['/media/coastal-hero.mp4',['../media/coastal-hero.mp4','video/mp4']],['/media/coastal-poster.jpg',['../media/coastal-poster.jpg','image/jpeg']],['/beta.js',['beta.js','text/javascript']],['/beta.css',['beta.css','text/css']],['/theme.js',['../theme.js','text/javascript']]]);
for(const name of ['clerk','mongodb','langgraph','googlegemini','ollama','elevenlabs'])assets.set('/marks/'+name+'.svg',['marks/'+name+'.svg','image/svg+xml']);
// Clerk Protect needs these vendor endpoints to verify browsers; keep them off public pages.
export function betaContentSecurityPolicy(frontend='',authentication=false){
 const api=authentication&&frontend?` ${new URL(frontend).origin}`:'';
 const script=authentication?' https://challenges.cloudflare.com https://*.protect.clerk.com':'';
 const connect=authentication?' https://*.protect.clerk.com:* https://clerk-telemetry.com':'';
 const frame=authentication?' https://challenges.cloudflare.com https://*.protect.clerk.com':'';
 return `default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; script-src 'self'${api}${script}; style-src 'self' 'unsafe-inline'; img-src 'self' data:${authentication?' https://img.clerk.com':''}; connect-src 'self'${api}${connect}; frame-src 'self'${api}${frame}; worker-src 'self'${authentication?' blob:':''}`;
}
export function betaNodeHandler({config,api}){
 return async(req,res)=>{
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'DENY'};
  try{
   if(req.headers.host!==new URL(config.origin).host){res.writeHead(403,headers);return res.end('Origen no permitido.');}
   const url=new URL(req.url,config.origin);
   if(url.origin!==config.origin){res.writeHead(403,headers);return res.end('Origen no permitido.');}
   if(['/mail-preview','/mail-preview.js','/mail-preview.css','/api/beta/mail-preview'].includes(url.pathname)){
    const origin=req.headers.origin;
    if(!isLocalMailPreview(config,req)||!['GET','HEAD'].includes(req.method)||(origin&&origin!==config.origin)||req.headers['sec-fetch-site']==='cross-site'){res.writeHead(404,headers);return res.end('Not found');}
    if(url.pathname==='/api/beta/mail-preview'){
     res.writeHead(200,{...headers,'Content-Type':'application/json; charset=utf-8'});
     return res.end(req.method==='HEAD'?undefined:JSON.stringify({mode:'preview',sendingEnabled:false,previews:mailPreviews(config.origin,url.searchParams.get('language'))}));
    }
   }
   if(url.pathname.startsWith('/api/')){
    const request=new Request(url,{method:req.method,headers:req.headers,...(!['GET','HEAD'].includes(req.method)?{body:Readable.toWeb(req),duplex:'half'}:{})});
    const response=await api(request);res.writeHead(response.status,{...headers,...Object.fromEntries(response.headers)});return res.end(Buffer.from(await response.arrayBuffer()));
   }
   if(!['GET','HEAD'].includes(req.method) || !assets.has(url.pathname)){res.writeHead(404,headers);return res.end('Not found');}
   const [file,type]=assets.get(url.pathname);let bytes=await readFile(new URL('../../studio/beta/'+file,import.meta.url));
   if(type==='text/html'){const footer=await readFile(new URL('../../studio/beta/footer.html',import.meta.url),'utf8');bytes=Buffer.from(bytes.toString('utf8').replace('<!--SITE_FOOTER-->',footer));}
   if(type==='video/mp4'){const range=mediaRange(req.headers.range,bytes.length);if(range.status===416){res.writeHead(416,{...headers,'Content-Range':`bytes */${bytes.length}`});return res.end();}res.writeHead(range.status,{...headers,'Content-Type':type,'Accept-Ranges':'bytes','Content-Length':range.end-range.start+1,...(range.status===206?{'Content-Range':`bytes ${range.start}-${range.end}/${bytes.length}`}:{})});return res.end(req.method==='HEAD'?undefined:bytes.subarray(range.start,range.end+1));}
   res.writeHead(200,{...headers,'Content-Type':type+'; charset=utf-8','Content-Length':bytes.length,'Content-Security-Policy':betaContentSecurityPolicy(config.frontend,['/sign-in','/sign-up','/workspace','/invite'].includes(url.pathname))});return res.end(req.method==='HEAD'?undefined:bytes);
  }catch{res.writeHead(503,headers);res.end('La beta no está disponible. Inténtalo más tarde.');}
 };
}
