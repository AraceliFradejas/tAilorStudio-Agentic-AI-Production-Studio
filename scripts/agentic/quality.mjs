// Editorial hints only: these checks are not a safety classifier or speech alignment.
export const QUALITY_VERSION='editorial/1';
export function assessQuality(stage,value){
 const issues=[];
 const add=(code,path,message)=>issues.push({id:`${code}:${path}`,code,path,message});
 if(stage==='brief'){
  if(value.objective.trim().length<30)add('brief_detail','objective','Concreta qué debe comprender el público al terminar.');
  if(value.message.trim().length<20)add('message_detail','message','Expresa una idea central más concreta.');
 }
 if(stage==='script')value.scenes.forEach((scene,i)=>{
  const path=`scenes.${i}.narration`,words=scene.narration.match(/[\p{L}\p{N}]+/gu) || [];
  if(!words.length)add('empty_narration',path,'La escena no tiene texto de locución; confirma si debe ser silenciosa.');
  if(/^(se escucha|inicia con|sonido de|sfx\b|we hear|sound of|starts? with)/i.test(scene.narration.trim()))add('sound_direction',path,'La locución parece una indicación sonora; revisa el texto que se dirá.');
  if(words.length/scene.duration>3.2)add('narration_pace',path,'La locución puede ser demasiado larga para la duración de la escena.');
 });
 if(stage==='visual'){
  if(value.continuity.trim().length<35 || /^(biblia[_ ]visual|continuidad|continuity|none|no|n\/a|pendiente|pending)$/i.test(value.continuity.trim()))add('continuity_detail','continuity','Describe reglas concretas para mantener personajes, materiales y luz entre planos.');
  if(value.palette.split(/[,;·\n]/).filter(s=>s.trim()).length<2)add('palette_detail','palette','Indica al menos dos colores o tonos de referencia separados por comas.');
  value.shots.forEach((shot,i)=>{
   if(shot.prompt.trim().length<80)add('shot_detail',`shots.${i}.prompt`,'El prompt de este plano necesita más detalle visual.');
   if(shot.avoid.trim().length<12)add('avoid_detail',`shots.${i}.avoid`,'Especifica qué elementos deben evitarse en este plano.');
   for(const key of ['camera','light'])if(shot[key].trim().length<12)add(`${key}_detail`,`shots.${i}.${key}`,key==='camera'?'Concreta el encuadre o movimiento de cámara.':'Concreta la dirección y el carácter de la luz.');
  });
 }
 return {version:QUALITY_VERSION,issues};
}
