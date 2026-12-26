export class BetaError extends Error{constructor(status,message,code){super(message);this.status=status;this.code=code;}}
const fail=()=>{throw new BetaError(503,'La beta todavía no está configurada.');};
export function betaConfig(env=process.env){
 let origin,frontend;
 try{origin=new URL(env.BETA_ORIGIN || 'http://localhost:3001');if(origin.username || origin.password || origin.pathname!=='/' || origin.search || origin.hash || (origin.protocol!=='https:' && !(origin.protocol==='http:' && ['localhost','127.0.0.1'].includes(origin.hostname))))fail();}catch{fail();}
 try{if(env.CLERK_FRONTEND_API){frontend=new URL(env.CLERK_FRONTEND_API);if(frontend.protocol!=='https:' || frontend.username || frontend.password || frontend.pathname!=='/' || frontend.search || frontend.hash)fail();}}catch{fail();}
 const ids=value=>(value || '').split(',').map(s=>s.trim()).filter(Boolean);
 const allowed=ids(env.BETA_ALLOWED_USER_IDS),admins=ids(env.BETA_ADMIN_USER_IDS);
 if(allowed.length>5)fail();
 if([...allowed,...admins].some(s=>!/^user_[A-Za-z0-9]+$/.test(s)))fail();
 const database=env.MONGODB_DB || 'tailorstudio_beta';if(!/^[a-zA-Z0-9_-]{1,63}$/.test(database))fail();
 const authReady=Boolean(/^sk_(test|live)_/.test(env.CLERK_SECRET_KEY || '') && /^pk_(test|live)_/.test(env.CLERK_PUBLISHABLE_KEY || '') && frontend);
 return {communityEnabled:origin.protocol==='http:'&&['localhost','127.0.0.1'].includes(origin.hostname),origin:origin.origin,frontend:frontend?.origin || '',publishableKey:authReady?env.CLERK_PUBLISHABLE_KEY:'',secretKey:env.CLERK_SECRET_KEY || '',mongoUri:env.MONGODB_URI || '',database,allowed:new Set(allowed),admins:new Set(admins.filter(id=>allowed.includes(id))),ready:authReady && Boolean(env.MONGODB_URI),authReady,storageReady:Boolean(env.MONGODB_URI)};
}
