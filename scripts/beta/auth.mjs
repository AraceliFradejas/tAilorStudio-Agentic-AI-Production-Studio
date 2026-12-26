import {createClerkClient} from '@clerk/backend';
import {BetaError} from './config.mjs';
// Identity and permissions never come from request bodies or unsigned client claims.
export function createBetaAuth(config,{client,member=async()=>false}={}){
 let clerk=client;
 const identity=async request=>{
  if(!config.ready)throw new BetaError(503,'La beta todavía no está configurada.');
  clerk ||= createClerkClient({secretKey:config.secretKey,publishableKey:config.publishableKey});
  let state;
  try{state=await clerk.authenticateRequest(request,{authorizedParties:[config.origin],issuer:config.frontend,acceptsToken:'session_token'});}catch{throw new BetaError(401,'Inicia sesión para continuar.');}
  if(!state.isSignedIn)throw new BetaError(401,'Inicia sesión para continuar.');
  const auth=state.toAuth();
  if(!/^user_[A-Za-z0-9]+$/.test(auth?.userId || '') || !auth.sessionId)throw new BetaError(401,'Inicia sesión para continuar.');
  let user,session;
  try{[user,session]=await Promise.all([clerk.users.getUser(auth.userId),clerk.sessions.getSession(auth.sessionId)]);}catch{throw new BetaError(503,'No se pudo comprobar el acceso. Inténtalo más tarde.');}
  if(session.status!=='active' || session.userId!==auth.userId || user.banned || user.locked)throw new BetaError(403,'Esta cuenta o sesión no tiene acceso.');
  const email=user.emailAddresses?.find(e=>e.id===user.primaryEmailAddressId);
  if(email?.verification?.status!=='verified')throw new BetaError(403,'Verifica tu correo antes de continuar.');
  return Object.freeze({userId:auth.userId,email:typeof email.emailAddress==='string'?email.emailAddress.toLowerCase():''});
 };
 const authenticate=async request=>{const actor=await identity(request);if(!config.allowed.has(actor.userId)&&!await member(actor))throw new BetaError(403,'Tu cuenta todavía no tiene acceso a esta beta privada.');return Object.freeze({userId:actor.userId,admin:config.admins.has(actor.userId)});};
 authenticate.identity=identity;return authenticate;
}
