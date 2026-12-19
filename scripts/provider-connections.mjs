export async function inspectConnections(fetcher=fetch,env=process.env){
 const definitions=[
  {id:'openai',name:'OpenAI',key:env.OPENAI_API_KEY,url:'https://api.openai.com/v1/models',headers:key=>({Authorization:`Bearer ${key}`}),model:env.IMAGE_API_MODEL},
  {id:'gemini',name:'Gemini',key:env.GEMINI_API_KEY,url:'https://generativelanguage.googleapis.com/v1beta/models',headers:key=>({'x-goog-api-key':key}),model:env.GEMINI_IMAGE_MODEL},
  {id:'claude',name:'Claude',key:env.ANTHROPIC_API_KEY,url:'https://api.anthropic.com/v1/models',headers:key=>({'x-api-key':key,'anthropic-version':'2023-06-01'})}
 ];
 return Promise.all(definitions.map(async d=>{
  if(!d.key)return {id:d.id,name:d.name,state:'missing',message:'Falta la clave en .env.'};
  try{const response=await fetcher(d.url,{headers:d.headers(d.key),signal:AbortSignal.timeout(15000)});if(!response.ok)return {id:d.id,name:d.name,state:'error',message:`No se pudo validar el acceso (HTTP ${response.status}).`};const data=await response.json();const models=(data.data || data.models || []).map(m=>(m.id || m.name || '').replace(/^models\//,''));return {id:d.id,name:d.name,state:'connected',model:d.model || null,modelListed:d.model?models.includes(d.model):null,message:'Acceso al catálogo validado. No confirma saldo ni permiso de generación.'};}
  catch{return {id:d.id,name:d.name,state:'error',message:'No se pudo conectar; no se ha generado contenido.'};}
 }));
}
