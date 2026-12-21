import {SqliteSaver} from '@langchain/langgraph-checkpoint-sqlite';
import {mkdir,chmod} from 'node:fs/promises';
import {join} from 'node:path';
import {isProject} from '../studio/model.js';
import {ApiError} from './briefing-api.mjs';
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
export async function createProjectHistory({directory,maxVersions=200,maxBytes=100*1024*1024}={}){
 await mkdir(directory,{recursive:true,mode:0o700});const path=join(directory,'history.sqlite'),db=SqliteSaver.fromConnString(path).db;await chmod(path,0o600);db.pragma('journal_mode = WAL');db.pragma('synchronous = FULL');db.pragma('busy_timeout = 5000');
 db.exec('CREATE TABLE IF NOT EXISTS project_versions (project_id TEXT NOT NULL, revision INTEGER NOT NULL, saved_at TEXT NOT NULL, name TEXT NOT NULL, payload TEXT NOT NULL, bytes INTEGER NOT NULL, PRIMARY KEY(project_id,revision))');
 const validate=id=>{if(!uuid.test(id))throw new ApiError(400,'Proyecto no válido para el historial.');};
 const latestRow=id=>db.prepare('SELECT * FROM project_versions WHERE project_id=? ORDER BY revision DESC LIMIT 1').get(id);
 const result=row=>({revision:row.revision,savedAt:row.saved_at,project:JSON.parse(row.payload)});
 return {
  latest(id){validate(id);const row=latestRow(id);if(!row)throw new ApiError(404,'No hay copia guardada de este proyecto.');return result(row);},
  projects(){return db.prepare('SELECT project_id AS id,name,saved_at AS savedAt,revision FROM project_versions v WHERE revision=(SELECT max(revision) FROM project_versions WHERE project_id=v.project_id) ORDER BY saved_at DESC LIMIT 200').all();},
  versions(id){validate(id);return db.prepare('SELECT revision,saved_at AS savedAt,name,bytes FROM project_versions WHERE project_id=? ORDER BY revision DESC LIMIT 200').all(id);},
  version(id,revision){validate(id);if(!Number.isInteger(revision) || revision<1)throw new ApiError(400,'Versión no válida.');const row=db.prepare('SELECT * FROM project_versions WHERE project_id=? AND revision=?').get(id,revision);if(!row)throw new ApiError(404,'No se encuentra la versión guardada.');return result(row);},
  save(id,body){validate(id);if(!body || Object.keys(body).some(k=>!['baseRevision','project'].includes(k)) || !Number.isInteger(body.baseRevision) || body.baseRevision<0 || !isProject(body.project) || body.project.id!==id)throw new ApiError(400,'La copia del proyecto no es válida.');
   const payload=JSON.stringify(body.project),bytes=Buffer.byteLength(payload);if(bytes>249000)throw new ApiError(413,'El proyecto supera el tamaño de las copias locales.');
   return db.transaction(()=>{
    const latest=latestRow(id);if(latest?.payload===payload)return result(latest);
    if((latest?.revision || 0)!==body.baseRevision)throw new ApiError(409,'Hay otra versión guardada. Revisa las copias antes de continuar.');
    if((latest?.revision || 0)>=maxVersions || db.prepare('SELECT coalesce(sum(bytes),0) AS n FROM project_versions').get().n+bytes>maxBytes)throw new ApiError(409,'Se alcanzó el límite local de copias. Conserva también un JSON descargado.');
    if(!latest && db.prepare('SELECT count(DISTINCT project_id) AS n FROM project_versions').get().n>=200)throw new ApiError(409,'Se alcanzó el límite de proyectos con copia local.');
    const revision=(latest?.revision || 0)+1,savedAt=new Date().toISOString();db.prepare('INSERT INTO project_versions VALUES (?,?,?,?,?,?)').run(id,revision,savedAt,body.project.name,payload,bytes);
    return {revision,savedAt,project:JSON.parse(payload)};
   }).immediate();
  },
  close(){db.close();}
 };
}
