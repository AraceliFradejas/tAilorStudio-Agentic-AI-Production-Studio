import {randomBytes,randomUUID,createHash} from 'node:crypto';
import {BetaError} from './config.mjs';
const hash=value=>createHash('sha256').update(value).digest('hex');
const tokenPattern=/^[A-Za-z0-9_-]{43}$/;
const safeProjection={_id:0,tokenHash:0};
export function createInvitationRepository(collection,applications,config,{now=()=>new Date()}={}){
 async function expire(){await collection.updateMany({status:'pending',active:true,expiresAt:{$lte:now()}},{$set:{status:'expired',active:false,updatedAt:now()}});}
 async function insertSeat(doc){for(let slot=0;slot<5;slot++){try{await collection.insertOne({...doc,slot});return slot;}catch(e){if(e.code!==11000)throw e;if(doc.applicationId&&await collection.findOne({applicationId:doc.applicationId,active:true}))throw new BetaError(409,'Ya existe una invitación activa para esta solicitud. Revócala antes de crear otra.');if(doc.userId&&await collection.findOne({userId:doc.userId,active:true}))return null;}}throw new BetaError(409,'Las cinco plazas de esta beta están ocupadas o reservadas.');}
 return {
  async ensureIndexes(){
   await collection.createIndex({slot:1},{unique:true,partialFilterExpression:{active:true}});
   await collection.createIndex({tokenHash:1},{unique:true,sparse:true});
   await collection.createIndex({userId:1},{unique:true,partialFilterExpression:{active:true,userId:{$exists:true}}});
   await collection.createIndex({applicationId:1},{unique:true,partialFilterExpression:{active:true,applicationId:{$exists:true}}});
   await expire();
   await collection.updateMany({source:'config',userId:{$nin:[...config.allowed]},active:true},{$set:{active:false,status:'revoked',updatedAt:now()}});
   for(const userId of config.allowed){if(!await collection.findOne({userId,active:true}))await insertSeat({id:randomUUID(),userId,source:'config',active:true,status:'accepted',createdAt:now(),updatedAt:now()});}
  },
  async issue(applicationId){
   await expire();const app=await applications.findOne({id:applicationId,kind:'beta',status:'selected',expiresAt:{$gt:now()}});
   if(!app)throw new BetaError(409,'Selecciona primero una solicitud vigente.');
   const token=randomBytes(32).toString('base64url'),date=now(),id=randomUUID(),expiresAt=new Date(date.getTime()+7*86400000);
   await insertSeat({id,applicationId,source:'invitation',email:app.email,language:app.language,status:'pending',active:true,tokenHash:hash(token),expiresAt,createdAt:date,updatedAt:date});
   return {id,status:'pending',expiresAt,link:config.origin+'/invite#token='+token,emailSent:false};
  },
  async list(){await expire();return collection.find({source:'invitation'},{projection:safeProjection}).sort({createdAt:-1}).limit(50).toArray();},
  async accept(token,identity){
   if(typeof token!=='string'||!tokenPattern.test(token))throw new BetaError(400,'Invitación no válida.');
   const invite=await collection.findOne({tokenHash:hash(token)});
   if(!invite||!invite.active||!['pending','accepted'].includes(invite.status))throw new BetaError(410,'La invitación no está disponible.');
   if(!identity?.email||invite.email!==identity.email.toLowerCase())throw new BetaError(403,'Inicia sesión con el correo al que pertenece esta invitación.','INVITE_EMAIL');
   if(invite.status==='accepted'){if(invite.userId!==identity.userId)throw new BetaError(403,'Esta invitación ya fue utilizada.');return {accessGranted:true};}
   if(invite.expiresAt<=now())throw new BetaError(410,'La invitación ha caducado.');
   const app=await applications.findOne({id:invite.applicationId,status:'selected',kind:'beta',expiresAt:{$gt:now()}});if(!app)throw new BetaError(409,'La solicitud ya no está seleccionada.');
   let result;try{result=await collection.findOneAndUpdate({id:invite.id,status:'pending',active:true,expiresAt:{$gt:now()}},{$set:{status:'accepted',userId:identity.userId,acceptedAt:now(),updatedAt:now()}},{returnDocument:'after'});}catch(e){if(e.code===11000)throw new BetaError(409,'Esta cuenta ya tiene una plaza activa.');throw e;}
   if(!result)throw new BetaError(409,'La invitación ha cambiado. Vuelve a comprobar su estado.');
   return {accessGranted:true};
  },
  async member(identity){return Boolean(await collection.findOne({source:'invitation',status:'accepted',active:true,userId:identity.userId,email:identity.email}));},
  async revoke(id){const result=await collection.findOneAndUpdate({id,source:'invitation',active:true},{$set:{status:'revoked',active:false,updatedAt:now()}},{returnDocument:'after',projection:safeProjection});if(!result)throw new BetaError(404,'Invitación no disponible.');return {revoked:true};}
 };
}
