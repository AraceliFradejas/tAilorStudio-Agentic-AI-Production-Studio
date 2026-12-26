import {createInvitationRepository} from './invitations.mjs';
import {createCommunityRepository} from './community.mjs';
import {MongoClient} from 'mongodb';
import {createProjectRepository} from './projects.mjs';
import {BetaError} from './config.mjs';
export function createBetaStore(config){
 let pending,client,communityPending,invitationPending;
 return {async projects(){
  if(!config.mongoUri)throw new BetaError(503,'El almacenamiento de la beta no está configurado.');
  if(!pending)pending=(async()=>{client=new MongoClient(config.mongoUri,{maxPoolSize:5,serverSelectionTimeoutMS:8000,connectTimeoutMS:8000});await client.connect();const repository=createProjectRepository(client.db(config.database).collection('beta_projects'));await repository.ensureIndexes();return repository;})().catch(async()=>{await client?.close().catch(()=>{});pending=null;throw new BetaError(503,'No se pudo conectar con el almacenamiento. Inténtalo más tarde.');});
  return pending;
 },async community(){
  await this.projects();
  if(!communityPending)communityPending=(async()=>{const repository=createCommunityRepository(client.db(config.database).collection('beta_community'),client.db(config.database).collection('beta_community_limits'));await repository.ensureIndexes();return repository;})().catch(()=>{communityPending=null;throw new BetaError(503,'No se pudo abrir la bandeja.');});return communityPending;
 },async invitations(){await this.projects();if(!invitationPending)invitationPending=(async()=>{const db=client.db(config.database),repo=createInvitationRepository(db.collection('beta_invitations'),db.collection('beta_community'),config);await repo.ensureIndexes();return repo;})().catch(()=>{invitationPending=null;throw new BetaError(503,'No se pudo abrir el acceso por invitación.');});return invitationPending;
 },async close(){await pending?.catch(()=>{});await client?.close();}};
}
