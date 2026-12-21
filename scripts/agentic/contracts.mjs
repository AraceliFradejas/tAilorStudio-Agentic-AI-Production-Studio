import {BRIEF_SCHEMA,validateProposal} from '../../studio/briefing.js';
export const POLICY_VERSION='text-pilot/1';
export const STAGES=['brief','script','visual'];
export const FIXTURES={
 'coastal-studio':{label:'Estudio costero ficticio',idea:'Presentación de un estudio creativo ficticio sobre la costa al amanecer. Una creadora adulta ficticia, vista de espaldas, transforma una idea en planos sobre una mesa. No representa a ninguna persona real ni contiene material personal.',audience:'Personas interesadas en procesos creativos',tone:'Cinematográfico, cálido y claro'},
 'project-atlas':{label:'Atlas: proyecto ficticio',idea:'Presentación de Atlas, un proyecto de demostración ficticio para organizar ideas en tarjetas. Mostrar problema, organización visual y resultado esperado con diagramas y formas abstractas. No atribuir usuarios, métricas o resultados reales al proyecto.',audience:'Visitantes de un portfolio de proyectos',tone:'Editorial, didáctico y claro'}
};
const text=maxLength=>({type:'string',minLength:1,maxLength});
const strings={type:'array',maxItems:5,items:text(300)};
export const SCHEMAS={
 brief:{type:'object',additionalProperties:false,required:['name','objective','audience','tone','message','assumptions','questions'],properties:{name:text(120),objective:text(700),audience:text(300),tone:text(200),message:text(300),assumptions:strings,questions:strings}},
 script:BRIEF_SCHEMA,
 visual:{type:'object',additionalProperties:false,required:['style','palette','continuity','shots'],properties:{style:text(500),palette:text(300),continuity:text(700),shots:{type:'array',minItems:1,maxItems:8,items:{type:'object',additionalProperties:false,required:['sceneIndex','prompt','avoid','camera','light'],properties:{sceneIndex:{type:'integer',minimum:0,maximum:7},prompt:text(1800),avoid:text(500),camera:text(400),light:text(400)}}}}}
};
export function validateSchema(value,schema){
 if(schema.type==='object'){
  if(!value || Array.isArray(value) || typeof value!=='object' || Object.keys(value).some(k=>!Object.hasOwn(schema.properties,k)) || schema.required.some(k=>!Object.hasOwn(value,k)))throw new Error('Salida de especialista incompatible con su contrato.');
  for(const [key,item] of Object.entries(value))validateSchema(item,schema.properties[key]);
 }else if(schema.type==='array'){
  if(!Array.isArray(value) || value.length<(schema.minItems || 0) || value.length>schema.maxItems)throw new Error('Lista de especialista no válida.');
  value.forEach(item=>validateSchema(item,schema.items));
 }else if(schema.type==='string'){
  if(typeof value!=='string' || value.length>schema.maxLength || value.trim().length<(schema.minLength || 0))throw new Error('Texto de especialista no válido.');
 }else if(schema.type==='integer' && (!Number.isInteger(value) || value<schema.minimum || value>schema.maximum))throw new Error('Número de especialista no válido.');
 return structuredClone(value);
}
export function validateArtifact(stage,value,run){
 const result=validateSchema(value,SCHEMAS[stage]);
 if(stage==='script')return validateProposal(result,15);
 if(stage==='visual' && (result.shots.length!==run.artifacts.script.value.scenes.length || result.shots.some((shot,i)=>shot.sceneIndex!==i)))throw new Error('La dirección visual no corresponde a las escenas aprobadas.');
 return result;
}
export function assertPilot(run){
 if(run.policyVersion!==POLICY_VERSION || !Object.hasOwn(FIXTURES,run.scenario) || !['es-ES','en-US'].includes(run.locale))throw new Error('Política no disponible: operación bloqueada.');
}
export function authorizeCapability(run,capability){assertPilot(run);if(capability!=='local.text')throw new Error('Herramienta no permitida en el piloto textual.');}
