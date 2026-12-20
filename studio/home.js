import {readLanguage,writeLanguage} from './i18n.js';
let storage;try{storage=localStorage;}catch{}
const picker=document.querySelector('#language');
// Keep the Spanish markup so intentional line breaks survive language changes.
const messages=[...document.querySelectorAll('[data-en]')].map(element=>({element,es:element.innerHTML,en:element.dataset.en}));
const attributes=['aria-label','alt'];
const labels=attributes.flatMap(attribute=>[...document.querySelectorAll(`[data-en-${attribute==='aria-label'?'aria':attribute}]`)].map(element=>({element,attribute,es:element.getAttribute(attribute),en:element.getAttribute(`data-en-${attribute==='aria-label'?'aria':attribute}`)})));
const film=document.querySelector('#hero-film'),toggle=document.querySelector('#film-toggle'),filmState=document.querySelector('#film-state');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const steps={
 es:[
 ['Briefing y guion','Define qué merece ser contado.','Público, objetivo, mensaje y duración. Prepara la estructura y revisa una propuesta con tu LLM local antes de aplicarla.','gemini-editorial.jpg','01 — BRIEF'],
 ['Dirección visual','Cada plano empieza con una decisión.','Sujeto, acción, estilo, encuadre y luz. Escribe una dirección concreta para dar coherencia a tus escenas.','openai-editorial.jpg','02 — DIRECT'],
 ['OpenAI / Google Gemini','Una dirección. Distintas miradas.','Genera una imagen, revisa su composición y aplícala cuando encaje con tu historia. Cada envío de pago requiere autorización.','openai-editorial.jpg','03 — CREATE'],
 ['Runway / Voz y música','Busca el movimiento que cuenta algo.','Compara Gen-4 Turbo y Gen-4.5, genera o importa voz y música, revisa la mezcla y exporta un borrador de tu historia.','openai-editorial.jpg','04 — MOTION']
 ],
 en:[
 ['Brief & script','Find what’s worth telling.','Audience, objective, message and duration. Shape the structure and review a proposal from your local LLM before applying it.','gemini-editorial.jpg','01 — BRIEF'],
 ['Art direction','Every shot starts with a decision.','Subject, action, style, framing and lighting. Write a clear direction to keep your scenes coherent.','openai-editorial.jpg','02 — DIRECT'],
 ['OpenAI / Google Gemini','One direction. Different perspectives.','Generate an image, review the composition and apply it when it fits your story. Each paid submission requires approval.','openai-editorial.jpg','03 — CREATE'],
 ['Runway / Voice and music','Find motion that tells a story.','Compare Gen-4 Turbo and Gen-4.5, generate or import voice and music, review the mix and export a draft of your story.','openai-editorial.jpg','04 — MOTION']
 ]
};
let language=readLanguage(storage),activeStep=0;
function renderStep(){
 const [status,title,description,image,frame]=steps[language][activeStep];
 document.querySelector('#workflow-status').textContent=status;
 document.querySelector('#workflow-title').textContent=title;
 document.querySelector('#workflow-description').textContent=description;
 document.querySelector('#workflow-image').src=`/media/${image}`;
 document.querySelector('#workflow-frame').textContent=frame;
 for(const button of document.querySelectorAll('[data-step]')){const active=Number(button.dataset.step)===activeStep;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));}
}
function renderFilmState(){
 const playing=!film.paused;
 toggle.setAttribute('aria-pressed',String(playing));
 filmState.textContent=language==='en'?(playing?'Pause motion':'Play motion'):(playing?'Pausar movimiento':'Reproducir movimiento');
}
function render(){
 document.documentElement.lang=language;picker.value=language;
 document.title=language==='en'?'tAilorStudio · Imagine. Direct. Create.':'tAilorStudio · Imagina. Dirige. Crea.';
 document.querySelector('meta[name="description"]').content=language==='en'?'Your creative direction, with OpenAI, Gemini, Runway and Ollama. Explore the tAilorStudio local production prototype.':'Tu dirección creativa, con OpenAI, Gemini, Runway y Ollama. Explora el prototipo local de producción tAilorStudio.';
 for(const message of messages){if(language==='es')message.element.innerHTML=message.es;else message.element.textContent=message.en;}
 for(const message of labels)message.element.setAttribute(message.attribute,message[language]);
 renderStep();renderFilmState();
}
render();
picker.addEventListener('change',()=>{language=writeLanguage(storage,picker.value);render();});
for(const button of document.querySelectorAll('[data-step]'))button.addEventListener('click',()=>{activeStep=Number(button.dataset.step);renderStep();});
film.addEventListener('play',renderFilmState);film.addEventListener('pause',renderFilmState);
toggle.addEventListener('click',async()=>{if(!film.paused)film.pause();else try{await film.play();}catch{renderFilmState();}});
if(!reducedMotion.matches)film.play().catch(()=>renderFilmState());
reducedMotion.addEventListener('change',event=>{if(event.matches)film.pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause();});

const storyDialog=document.querySelector('#story-dialog'),storyFilm=document.querySelector('#story-film');
let resumeHero=false;
document.querySelector('#story-open').addEventListener('click',()=>{
 resumeHero=!film.paused;film.pause();storyDialog.showModal();
 storyFilm.src='/media/donde-nacen-las-ideas.mp4';storyFilm.currentTime=0;
 storyFilm.play().catch(()=>{}); // Native controls remain available if playback is blocked.
});
document.querySelector('#story-close').addEventListener('click',()=>storyDialog.close());
storyDialog.addEventListener('click',event=>{if(event.target===storyDialog){const r=storyDialog.getBoundingClientRect();if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)storyDialog.close();}});
storyDialog.addEventListener('close',()=>{
 storyFilm.pause();storyFilm.removeAttribute('src');storyFilm.load();
 if(resumeHero && !document.hidden && !reducedMotion.matches)film.play().catch(()=>{});
 resumeHero=false;
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)storyFilm.pause();});
