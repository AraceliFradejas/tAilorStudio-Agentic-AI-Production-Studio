import {randomUUID,createHash} from 'node:crypto';
import {BetaError} from './config.mjs';
const kinds=['beta','idea','question','problem','testimonial'];
const states={beta:['received','reviewing','waitlist','selected','declined'],idea:['received','reviewing','planned','available','closed'],question:['received','reviewing','resolved','closed'],problem:['received','reviewing','resolved','closed'],testimonial:['received','published','hidden']};
const text=(value,max,required=false)=>{if(typeof value!=='string'||value.trim().length>max||(required&&!value.trim())||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value))throw new BetaError(400,'Revisa los campos del formulario.');return value.trim();};
export function communityInput(input,actor){
 if(!input||Array.isArray(input)||typeof input!=='object'||Object.keys(input).some(k=>!['kind','name','email','message','currentWorkflow','feedbackAvailable','language','consent','publishConsent','rating','website'].includes(k)))throw new BetaError(400,'Formulario no válido.');
 if(!kinds.includes(input.kind)||input.consent!==true||input.website)throw new BetaError(400,'Formulario no válido.');
 const value={kind:input.kind,name:text(input.name,100,true),email:text(input.email,254,true).toLowerCase(),message:text(input.message,2000,true),language:input.language==='en'?'en':'es',consentVersion:'community-2026-12-26-v3',publishConsent:['idea','testimonial'].includes(input.kind)&&input.publishConsent===true};
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)||/[\r\n]/.test(value.email))throw new BetaError(400,'Revisa el correo.');
 if(input.kind==='beta'){value.currentWorkflow=text(input.currentWorkflow||'',1000);value.feedbackAvailable=input.feedbackAvailable===true;}
 if(input.kind==='testimonial'){
  if(!actor?.userId)throw new BetaError(401,'Inicia sesión con una cuenta admitida para valorar la beta.');
  if(!Number.isInteger(input.rating)||input.rating<1||input.rating>5)throw new BetaError(400,'Elige una valoración de 1 a 5.');
  value.rating=input.rating;value.userId=actor.userId;
 }
 return value;
}
export function communityPatch(input,kind){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['status','baseRevision'].includes(k))||!states[kind]?.includes(input.status)||!Number.isInteger(input.baseRevision)||input.baseRevision<1)throw new BetaError(400,'Cambio no válido.');
 return input;
}
const digest=value=>createHash('sha256').update(value).digest('hex');
export function createCommunityRepository(collection,buckets,{now=()=>new Date()}={}){
 return {
  async ensureIndexes(){await Promise.all([collection.createIndex({id:1},{unique:true}),collection.createIndex({dedupe:1},{unique:true}),collection.createIndex({expiresAt:1},{expireAfterSeconds:0}),collection.createIndex({kind:1,status:1,createdAt:-1}),buckets.createIndex({expiresAt:1},{expireAfterSeconds:0})]);},
  async submit(input,actor){
   const value=communityInput(input,actor),date=now(),day=date.toISOString().slice(0,10),hour=date.toISOString().slice(0,13),dedupe=digest(`${value.kind}:${value.email}:${day}`);
   // Atomic hourly cap bounds unauthenticated writes across server processes. No client IP is stored.
   try{const budget=await buckets.findOneAndUpdate({_id:hour,count:{$lt:100}},{$inc:{count:1},$setOnInsert:{expiresAt:new Date(date.getTime()+7200000)}},{upsert:true,returnDocument:'after'});if(!budget)throw new BetaError(429,'Inténtalo más tarde.');}catch(e){if(e.code===11000)throw new BetaError(429,'Inténtalo más tarde.');throw e;}
   try{await collection.insertOne({...value,id:randomUUID(),dedupe,status:'received',revision:1,createdAt:date,updatedAt:date,expiresAt:new Date(date.getTime()+90*86400000)});}catch(e){if(e.code!==11000)throw e;}
   // Same acknowledgement for a duplicate; never disclose whether an address has applied.
   return {received:true,emailSent:false};
  },
  async list(){return collection.find({expiresAt:{$gt:now()}},{projection:{_id:0,dedupe:0}}).sort({createdAt:-1}).limit(100).toArray();},
  async moderate(id,input){
   const item=await collection.findOne({id,expiresAt:{$gt:now()}});if(!item)throw new BetaError(404,'Aportación no disponible.');
   communityPatch(input,item.kind);
   if(['published','planned','available'].includes(input.status)&&!item.publishConsent)throw new BetaError(400,'No hay permiso para publicar esta aportación.');
   const result=await collection.findOneAndUpdate({id,revision:input.baseRevision,expiresAt:{$gt:now()}},{$set:{status:input.status,updatedAt:now()},$inc:{revision:1}},{returnDocument:'after',projection:{_id:0,dedupe:0}});
   if(!result)throw new BetaError(409,'Hay una revisión más reciente. Actualiza la lista.');return result;
  },
  async published(){const docs=await collection.find({expiresAt:{$gt:now()},publishConsent:true,$or:[{kind:'testimonial',status:'published'},{kind:'idea',status:{$in:['planned','available']}}]},{projection:{_id:0,id:1,kind:1,name:1,message:1,rating:1,status:1}}).sort({createdAt:-1}).limit(12).toArray();return docs;}
 };
}
