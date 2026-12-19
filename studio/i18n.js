// Interface messages only. Creative content and stored field values are never translated.
export const LANGUAGE_KEY='tailorstudio.ui-language.v1';
export const UI_LANGUAGES=Object.freeze([{id:'es',label:'Castellano'},{id:'en',label:'English'}]);
export function normalizeLanguage(value){return value==='en'?'en':'es';}
export function readLanguage(storage){try{return normalizeLanguage(storage.getItem(LANGUAGE_KEY));}catch{return 'es';}}
export function writeLanguage(storage,value){const language=normalizeLanguage(value);try{storage.setItem(LANGUAGE_KEY,language);}catch{}return language;}
let language='es';
export function getLanguage(){return language;}
const EN=new Map(Object.entries({
 'Voz y música, a tu ritmo.':'Voice and music, at your pace.',
 'Crea tu música en Suno u otro servicio, descarga el audio e impórtalo aquí. También puedes cargar una locución.':'Create music in Suno or another service, download the audio and import it here. You can also load a narration file.',
 'Cambiar archivo':'Change file','Repetir música hasta el final':'Loop music until the end','Bajar música durante la locución':'Lower music during narration','Fundido de entrada y salida':'Fade in and out','Preparar la música':'Prepare the music','Procedencia':'Source',
 'Otra herramienta':'Another tool','Biblioteca musical':'Music library','Música propia':'My own music','Descripción para crear la música':'Music generation description',
 'La descripción se guarda con el proyecto. Puedes copiarla en tu herramienta de música.':'The description is saved with the project. You can copy it into your music tool.',
 'Los archivos permanecen solo durante esta sesión de la página: vuelve a seleccionarlos al recargar. Los ajustes sí se guardan. No se suben archivos ni se generan canciones desde aquí. La descarga JSON no incluye el audio.':'Files remain available only during this page session: select them again after reloading. Settings are saved. Files are not uploaded and songs are not generated here. The JSON download does not include audio.',
 'Ollama está redactando…':'Ollama is writing…','Propuesta lista para revisar':'Proposal ready for review','No se generó una propuesta válida':'No valid proposal was generated',
 'Pega únicamente el objeto JSON de la respuesta, sin bloques Markdown.':'Paste only the JSON response object, without Markdown blocks.',
 'La generación tardó demasiado. Comprueba Ollama antes de repetir.':'Generation took too long. Check Ollama before trying again.',
 'La dirección visual tardó demasiado. Comprueba Ollama.':'Visual direction took too long. Check Ollama.',
 'No se pudo abrir la biblioteca local de imágenes.':'The local image library could not be opened.',
 'Selecciona una imagen JPG, PNG o WebP.':'Select a JPG, PNG or WebP image.','La imagen supera el límite de 15 MB.':'The image exceeds the 15 MB limit.',
 'No se puede utilizar esta imagen. Prueba otra de menos de 40 megapíxeles.':'This image cannot be used. Try another image under 40 megapixels.',
 'No se pudo guardar la imagen en el navegador.':'The image could not be saved in the browser.','El guardado de la imagen se canceló.':'Saving the image was cancelled.','No se pudo recuperar la imagen.':'The image could not be retrieved.',
 'El modelo no devolvió una dirección visual válida.':'The model did not return valid visual direction.',
 'No se pudo obtener una dirección visual válida de Ollama.':'Valid visual direction could not be obtained from Ollama.',
 'Se reinició el servidor. Comprueba ComfyUI antes de repetir.':'The server restarted. Check the provider before trying again.',
 'El almacenamiento no está disponible o contiene datos incompatibles. Puedes descargar tu proyecto; no se han sobrescrito los datos anteriores.':'Storage is unavailable or contains incompatible data. Download your project; previous data has not been overwritten.',
 'tAilorStudio · Tu estudio creativo':'tAilorStudio · Your creative studio',
 'tAilorStudio · Proyectos':'tAilorStudio · Projects',
 'Idioma de la interfaz':'Interface language',
 'Navegación principal':'Main navigation',
 'El estudio de Araceli':"Araceli’s studio",'Espacio personal':'Personal workspace','Mi estudio':'My studio','TU ESTUDIO':'YOUR STUDIO',
 'Proyectos':'Projects','Escenas':'Scenes','Vista previa':'Preview','LABORATORIO CREATIVO':'CREATIVE LAB',
 'Una idea propia.':'An idea of my own.','Muchas historias por contar.':'Many stories to tell.','Autora y directora':'Creator and director',
 'Guardado en este navegador':'Saved in this browser',
 'TU ESPACIO DE PRODUCCIÓN':'YOUR PRODUCTION WORKSPACE','Tu estudio creativo.':'Your creative studio.',
 'El espacio donde tus ideas empiezan a tomar forma.':'Where your ideas begin to take shape.',
 'Nuevo proyecto':'New project','TU VISIÓN. TU DIRECCIÓN.':'YOUR VISION. YOUR DIRECTION.',
 'Dirige la historia.':'Direct the story.','Cuida cada plano.':'Craft every shot.',
 'Del primer briefing al último detalle.':'From the first brief to the final detail.',
 'Da forma a tus imágenes, encuentra el ritmo':'Shape your images, find the rhythm',
 'y construye algo que merezca ser contado.':'and create something worth sharing.',
 'Continuar en el estudio':'Continue in the studio','Crear mi primera historia':'Create my first story',
 'Dirección':'Direction','Producción':'Production','EN TU ESTUDIO':'IN YOUR STUDIO',
 'IMAGINA EL SIGUIENTE PLANO':'IMAGINE THE NEXT SHOT','IDEA → IMAGEN → MOVIMIENTO':'IDEA → IMAGE → MOTION',
 'TU ARCHIVO CREATIVO':'YOUR CREATIVE LIBRARY','En desarrollo':'In progress','La próxima historia':'The next story',
 'Todo empieza con una idea':'It all starts with an idea','CREADO POR ARACELI FRADEJAS MUÑOZ':'CREATED BY ARACELI FRADEJAS MUÑOZ',
 'DIRIGIDO POR TU IMAGINACIÓN':'DIRECTED BY YOUR IMAGINATION','escena':'scene','escenas':'scenes',
 'ESTUDIO DE PRODUCCIÓN':'PRODUCTION STUDIO','Construye tu próxima escena.':'Build your next scene.',
 'Vista de producción ↗':'Production view ↗','Escena':'Scene','INSPECTOR':'INSPECTOR','Eliminar':'Delete',
 'Guion':'Script','Diseño':'Design','Imagen / IA':'Image / AI','Propiedades de escena':'Scene properties',
 'Texto en pantalla':'On-screen text','Duración (s)':'Duration (s)','Formato':'Format','Locución':'Narration',
 'Intención y dirección de la escena':'Scene intent and direction','Sujeto':'Subject','Acción':'Action','Estilo':'Style','Encuadre':'Framing','Luz':'Lighting',
 'DALE FORMA A TU ESCENA':'SHAPE YOUR SCENE','Elegir composición →':'Choose composition →','Dirigir y generar imagen →':'Direct and generate an image →',
 'LIENZO EN VIVO':'LIVE CANVAS','Abrir vista de producción ↗':'Open production view ↗','Editar escenas ↗':'Edit scenes ↗',
 'Reproducir':'Play','Pausar':'Pause','Posición de reproducción':'Playback position','Reiniciar':'Restart',
 'MONTAJE':'TIMELINE','TIEMPO':'TIME','Visual':'Visual','Música':'Music',
 'Sin locución · importa tu audio en Vista previa':'No narration · import audio in Preview',
 'Sin música · importa una pista de Suno u otra fuente':'No music · import a track from Suno or another source',
 'Diseño de la escena':'Scene design','Elige una composición':'Choose a composition','Paleta':'Palette',
 'Imagen cinematográfica':'Cinematic image','Idea en expansión':'Expanding idea','Proceso en movimiento':'Process in motion','Foco editorial':'Editorial focus','Cierre de marca':'Brand signature',
 'Imagen de escena con encuadre y movimiento de cámara suave.':'Scene image with framing and gentle camera movement.',
 'Órbitas, tipografía y una entrada con profundidad.':'Orbits, typography and an entrance with depth.',
 'Tres pasos conectados con apariciones escalonadas.':'Three connected steps with staggered entrances.',
 'Composición partida con una tarjeta protagonista.':'Split composition with a featured card.',
 'Una firma visual con anillos y título central.':'A visual signature with rings and a central title.',
 'Salvia':'Sage','Ámbar':'Amber','Iris':'Iris','← Mover antes':'← Move earlier','Mover después →':'Move later →',
 'DIRECCIÓN DE FOTOGRAFÍA':'PHOTOGRAPHY DIRECTION','De la escena a la imagen.':'From scene to image.',
 'Ollama → Prompt → Imagen':'Ollama → Prompt → Image',
 'Elige el tratamiento visual. Ollama puede afinar la descripción; el generador de imágenes se conecta por separado.':'Choose the visual treatment. Ollama can refine the description; the image generator connects separately.',
 'Tratamiento / realismo':'Treatment / realism','Tipo de plano':'Shot type','Óptica de referencia':'Lens reference','Enfoque y profundidad de campo':'Focus and depth of field',
 'Fotografía realista':'Realistic photography','Realismo cinematográfico':'Cinematic realism','Ilustración editorial':'Editorial illustration','Render 3D estilizado':'Stylised 3D render',
 'Luz natural lateral suave':'Soft natural side light','Hora dorada a contraluz':'Golden-hour backlight','Estudio con luz difusa':'Diffused studio light','Luz dramática de bajo contraste':'Low-contrast dramatic light','Neón nocturno':'Night-time neon',
 'Sujeto nítido, fondo desenfocado':'Sharp subject, blurred background','Enfoque profundo en toda la escena':'Deep focus across the scene','Foco selectivo en un detalle':'Selective focus on a detail',
 '35 mm · Contexto y entorno':'35 mm · Context and surroundings','50 mm · Perspectiva natural':'50 mm · Natural perspective','85 mm · Retrato y detalle':'85 mm · Portrait and detail',
 'Plano general':'Wide shot','Plano medio':'Medium shot','Primer plano':'Close-up','Plano detalle':'Detail shot','Frontal, encuadre fijo':'Front-facing, fixed framing','Fondo oscuro, contraste alto':'Dark background, high contrast',
 'Acercamiento suave':'Gentle push-in','Desplazamiento lateral':'Lateral pan','Sin movimiento':'No movement',
 'Modelo de dirección':'Direction model','Selecciona un modelo':'Select a model','Conectar Ollama':'Connect Ollama','Componer descripción':'Compose description','Preparando…':'Preparing…','Afinar con el LLM':'Refine with the LLM',
 'Dirección propuesta · para revisar':'Proposed direction · for review','Evitar:':'Avoid:','Usar esta descripción':'Use this description','Descartar':'Discard',
 'Prompt de imagen':'Image prompt','Qué evitar':'What to avoid','Compón una descripción o pide al LLM que la prepare.':'Compose a description or ask the LLM to prepare one.',
 'Ficha técnica de generación':'Generation details','Descargar ficha de generación':'Download generation details',
 'La luz y la óptica son indicaciones creativas sujetas al resultado del modelo.':'Lighting and lens references are creative instructions interpreted by the model.',
 'Imagen de la escena':'Scene image','No se encuentra el archivo local. Vuelve a seleccionarlo.':'The local file could not be found. Select it again.',
 'Importa una imagen generada o un recurso propio.':'Import a generated image or your own asset.','Seleccionar imagen':'Select image','Quitar de la escena':'Remove from scene',
 'Movimiento de la imagen':'Image movement','Encuadre horizontal':'Horizontal framing','Encuadre vertical':'Vertical framing',
 'JPG, PNG o WebP hasta 15 MB. Se guarda en la biblioteca de este navegador y se recupera al recargar. El JSON guarda la referencia, sin incluir el archivo.':'JPG, PNG or WebP up to 15 MB. Stored in this browser’s library and restored on reload. JSON stores the reference, not the file.',
 'Generar imagen en tAilorStudio':'Generate an image in tAilorStudio','Conectado':'Connected','Sin conectar':'Not connected','Motor de imagen':'Image provider',
 'Comprueba los motores disponibles antes de generar.':'Check available providers before generating.',
 'Ollama ayuda a preparar la dirección visual. OpenAI o Gemini generan la imagen.':'Ollama helps prepare visual direction. OpenAI or Gemini generates the image.',
 'Comprobar conexiones':'Check connections','Generando imagen…':'Generating image…','Generar imagen':'Generate image',
 'Imagen generada pendiente de revisión':'Generated image awaiting review','Revisa la imagen antes de sustituir la actual.':'Review the image before replacing the current one.',
 'Usar en esta escena':'Use in this scene','Descargar PNG':'Download PNG','PRUEBA DE CALIDAD · API':'QUALITY COMPARISON · API',
 'Una imagen, dos acabados.':'One image, two approaches.',
 'Aprueba primero la imagen: rostros, manos, luz y composición. Una imagen con defectos no está lista para animarse.':'Approve the image first: faces, hands, lighting and composition. An image with defects is not ready to animate.',
 'Comprobar conexión API':'Check API connection',
 'Gen-4 Turbo · 0,25 USD y Gen-4.5 · 0,60 USD. Dos clips de 5 s con la misma acción y semilla. La semilla no garantiza movimientos idénticos entre modelos.':'Gen-4 Turbo · USD 0.25 and Gen-4.5 · USD 0.60. Two 5-second clips with the same action and seed. The seed does not guarantee identical movement between models.',
 'Acción y cámara':'Action and camera','Comprueba la conexión para ver la configuración de Runway.':'Check the connection to see your Runway configuration.',
 'Autorizo enviar esta imagen y acción a Runway: 0,85 USD estimados, antes de impuestos.':'I authorise sending this image and action to Runway: an estimated USD 0.85 before tax.',
 'Comparar los dos modelos · 0,85 USD':'Compare both models · USD 0.85','Usar este clip de 5 s':'Use this 5-second clip','Descargar MP4':'Download MP4','Volver a la imagen fija':'Return to the still image',
 '01 / DEFINE TU HISTORIA':'01 / DEFINE YOUR STORY','Dale intención a tu idea.':'Give your idea a purpose.','Un buen vídeo empieza por saber qué quieres contar.':'A good video starts with knowing what you want to say.',
 'Briefing del proyecto':'Project brief','Nombre del proyecto':'Project name','¿Qué quieres comunicar?':'What do you want to communicate?','¿A quién te diriges?':'Who is your audience?',
 'Idioma del proyecto':'Project language','Castellano':'Castellano','Español':'Spanish','Diseñar las escenas →':'Design the scenes →','Empieza por el propósito.':'Start with the purpose.',
 'Piensa en una sola idea que tu audiencia deba recordar al terminar el vídeo.':'Think of one idea your audience should remember after watching the video.',
 'Tu proyecto':'Your project','Puedes cambiar estos detalles durante la producción.':'You can change these details during production.',
 'DE LA IDEA AL STORYBOARD':'FROM IDEA TO STORYBOARD','¿Lo pensamos juntos?':'Let’s think it through.',
 'Ollama · Modelo local':'Ollama · Local model',
 'Cuenta tu idea. El asistente propondrá el briefing y las escenas con sujeto, acción, estilo, encuadre y luz. Tú revisas y decides.':'Describe your idea. The assistant will propose a brief and scenes with subject, action, style, framing and lighting. You review and decide.',
 'La idea que quieres contar':'The idea you want to share','Quiero presentar mi estudio creativo en un vídeo breve…':'I want to introduce my creative studio in a short video…',
 'Público':'Audience','Tono':'Tone','Duración total (5–120 segundos)':'Total duration (5–120 seconds)','Modelo instalado':'Installed model','Conectar con Ollama':'Connect to Ollama','Preparando propuesta…':'Preparing proposal…','Proponer briefing y escenas':'Propose brief and scenes',
 'Se envían solo estos campos, el formato y el idioma a Ollama en este Mac. No se envían archivos ni claves. OpenAI y Claude se podrán añadir como proveedores.':'Only these fields, the format and the project language are sent to Ollama on this Mac. No files or keys are sent. OpenAI and Claude can be added as providers later.',
 'Usar otro asistente manualmente':'Use another assistant manually',
 'Descarga las instrucciones y pégalas en Claude, ChatGPT u otro LLM. Después pega su respuesta JSON para revisarla aquí.':'Download the instructions and paste them into Claude, ChatGPT or another LLM. Then paste its JSON response here for review.',
 'Descargar instrucciones':'Download instructions','Respuesta JSON':'JSON response','Revisar respuesta':'Review response',
 'PROPUESTA · PENDIENTE DE TU REVISIÓN':'PROPOSAL · AWAITING YOUR REVIEW','Público:':'Audience:','Dirección musical:':'Music direction:',
 'Supuestos para revisar':'Assumptions to review','Preguntas abiertas':'Open questions',
 'Aplicar sustituye el briefing y las escenas actuales. Puedes deshacer esta aplicación mientras mantengas abierta la página. Después podrás editar cada campo.':'Applying replaces the current brief and scenes. You can undo while this page remains open, then edit each field.',
 'Aplicar propuesta':'Apply proposal','Descartar propuesta':'Discard proposal','Deshacer aplicación':'Undo application',
 '03 / EXPLORA EL RESULTADO':'03 / EXPLORE THE RESULT','Dirige el ritmo de tu historia.':'Direct the rhythm of your story.','Descargar proyecto JSON':'Download project JSON',
 'Vista previa animada':'Animated preview','Plantilla local · Audio importable':'Local template · Importable audio','Voz · VoiceStudio':'Voice · VoiceStudio',
 'Pendiente de integración':'Integration pending','Exportación · HyperFrames':'Export · HyperFrames',
 'El JSON conserva el briefing y las escenas. La exportación de vídeo aún no está disponible.':'JSON preserves the brief and scenes. Full video export is not yet available.',
 'BANDA SONORA':'SOUNDTRACK','Voz y música para tu historia.':'Voice and music for your story.','Banda sonora':'Soundtrack','Voz y música':'Voice and music',
 'Voz / locución':'Voice / narration','Voz':'Voice','Música de fondo':'Background music','Quitar':'Remove','Seleccionar audio':'Select audio',
 'Volumen':'Volume','Volumen de voz':'Voice volume','Volumen de música':'Music volume','Sin archivo seleccionado':'No file selected',
 'Repetir música':'Loop music','Bajar música durante la voz':'Lower music during narration','Fundido':'Fade','Sin fundido':'No fade',
 'Preparar música en Suno':'Prepare music in Suno','Abrir Suno ↗':'Open Suno ↗','Origen de la música':'Music source','Descripción musical':'Music description',
 'API configurada. Generación facturable; requiere autorización en la app.':'API configured. Generation is billable and requires authorisation in the app.',
 'Configura OPENAI_API_KEY e IMAGE_API_MODEL en .env y reinicia el servidor.':'Set OPENAI_API_KEY and IMAGE_API_MODEL in .env and restart the server.',
 'Gemini genera una imagen a 1K. La disponibilidad y cuota se verifican al enviar.':'Gemini generates one 1K image. Availability and quota are checked when submitting.',
 'Runway configurado; disponibilidad y saldo se comprobarán al enviar.':'Runway is configured; availability and balance will be checked when submitting.',
 'Falta configurar RUNWAY_API_KEY en .env.':'Set RUNWAY_API_KEY in .env.',
 'Imagen lista para revisar.':'Image ready for review.','Clip listo para revisar.':'Clip ready for review.',
 'Imagen de Gemini recuperada de su registro, sin nueva generación.':'Gemini image recovered from its log without another generation.',
 'Compara rostros, gestos y fluidez. Elige el plano que quieras conservar.':'Compare faces, gestures and fluidity. Choose the shot you want to keep.',
 'Comparación incompleta. Se conservan los clips disponibles; no hay reintentos automáticos.':'Comparison incomplete. Available clips are preserved; there are no automatic retries.',
 'Trabajo registrado.':'Job registered.','Estado de conexiones actualizado.':'Connection status updated.',
 'Cambios guardados en este navegador.':'Changes saved in this browser.',
 'Imagen aplicada a la escena.':'Image applied to the scene.',
 'Comprobando motores…':'Checking providers…','Comprobando modelo…':'Checking model…','Registrando animación…':'Registering animation…','Enviando una solicitud…':'Submitting a request…',
 'No hay modelos locales descargados.':'No local models are installed.','Conecta un modelo de Ollama.':'Connect an Ollama model.','Conecta primero un motor de imagen.':'Connect an image provider first.',
 'Buscando modelos locales…':'Looking for local models…','Conectado a Ollama':'Connected to Ollama','Guardando imagen local…':'Saving image locally…','Imagen guardada e incorporada a la escena.':'Image saved and added to the scene.',
 'No se pudo recuperar el archivo generado.':'The generated file could not be retrieved.','No se pudo recuperar una imagen de la biblioteca local.':'An image could not be restored from the local library.',
 'Audio listo. Pulsa reproducir para escuchar la mezcla.':'Audio ready. Press play to hear the mix.',
 'El archivo supera el límite de 50 MB.':'The file exceeds the 50 MB limit.','Selecciona un archivo MP3, WAV, OGG, M4A, AAC, FLAC o WebM.':'Select an MP3, WAV, OGG, M4A, AAC, FLAC or WebM file.',
 'No se pudo leer el audio a tiempo.':'Audio could not be read in time.','El audio no tiene una duración válida.':'The audio duration is invalid.',
 'El navegador no puede reproducir este archivo. Prueba con MP3 o WAV.':'The browser cannot play this file. Try MP3 or WAV.',
 'No se pudo reproducir una de las pistas de audio.':'One of the audio tracks could not be played.','El navegador no pudo iniciar el audio. Pulsa reproducir de nuevo.':'The browser could not start audio. Press play again.',
 'Se ha restaurado el proyecto anterior.':'The previous project has been restored.',
 'Propuesta aplicada. Puedes editarla o deshacer la aplicación.':'Proposal applied. You can edit it or undo the application.',
 'Escribe una idea de al menos 10 caracteres y una duración entera de 5 a 120 segundos.':'Enter an idea of at least 10 characters and a whole-number duration from 5 to 120 seconds.',
 'La respuesta del modelo no cumple el formato o la duración. Puedes ajustar la idea e intentarlo de nuevo.':'The model response does not match the format or duration. Adjust the idea and try again.',
 'No se pudo conectar con Ollama. Abre Ollama en este Mac y comprueba que tienes un modelo local descargado.':'Could not connect to Ollama. Open Ollama on this Mac and check that a local model is installed.',
 'La comparación superaría el límite de presupuesto configurado en .env. No se ha enviado ninguna solicitud.':'The comparison would exceed the budget configured in .env. No request has been sent.',
 'Se superaría el presupuesto total de imágenes en .env. No se ha enviado la solicitud.':'The total image budget in .env would be exceeded. The request has not been sent.',
 'La API ha rechazado la clave configurada.':'The API rejected the configured key.','La API ha rechazado la solicitud por cuota o límite.':'The API rejected the request due to a quota or limit.',
 'No se pudo confirmar el resultado. No se reintentará automáticamente; revisa el proveedor antes de repetir.':'The result could not be confirmed. There will be no automatic retry; check the provider before trying again.',
 'No se pudieron leer los datos locales. Trabajas con un ejemplo temporal; descarga tus cambios para conservarlos.':'Local data could not be read. You are using a temporary example; download your changes to keep them.',
 'No se pudo guardar. Descarga el proyecto para conservar tus cambios.':'Could not save. Download the project to keep your changes.'
}));
const patterns=[
 [/^(\d+) (escena|escenas)$/,m=>`${m[1]} ${m[2]==='escena'?'scene':'scenes'}`],
 [/^PROYECTO (\d+)$/,m=>`PROJECT ${m[1]}`],
 [/^(\d+) escenas · guardadas en este dispositivo$/,m=>`${m[1]} scenes · saved on this device`],
 [/^(\d+) escenas · (\d+) segundos$/,m=>`${m[1]} scenes · ${m[2]} seconds`],
 [/^Escena (\d+)$/,m=>`Scene ${m[1]}`],
 [/^Tarjeta (\d+)$/,m=>`Card ${m[1]}`],
 [/^Ir a escena (\d+): (.*)$/,m=>`Go to scene ${m[1]}: ${m[2]}`],
 [/^Trabajo ([\w-]+)$/,m=>`Job ${m[1]}`],
 [/^Reservado en imágenes: ([\d.]+) USD\.$/,m=>`Reserved for images: USD ${m[1]}.`],
 [/^Reservado en este proyecto: ([\d.]+) USD\.$/,m=>`Reserved for this project: USD ${m[1]}.`],
 [/^(.*?) · ([\d.]+) USD estimados$/,m=>`${m[1]} · estimated USD ${m[2]}`],
 [/^Autorizo enviar este prompt a (.*?) para generar una imagen\. Reserva de presupuesto: 0,50 USD por intento; no es una tarifa exacta\.$/,m=>`I authorise sending this prompt to ${m[1]} to generate an image. Budget reservation: USD 0.50 per attempt; this is not an exact price.`],
 [/^Una imagen por solicitud, sin reintentos\. OpenAI: calidad baja; Gemini: 1K\. Límite acumulado de imágenes: ([\d.]+) USD\. Los intentos fallidos mantienen su reserva hasta verificar el cargo\.$/,m=>`One image per request, no retries. OpenAI: low quality; Gemini: 1K. Cumulative image limit: USD ${m[1]}. Failed attempts keep their reservation until charges are verified.`],
 [/^Límites locales: ([\d.]+) USD por proyecto y ([\d.]+) USD en total\. Los intentos fallidos también reservan presupuesto hasta comprobar la factura\. Tarifas de referencia: 19\/12\/2026\.$/,m=>`Local limits: USD ${m[1]} per project and USD ${m[2]} in total. Failed attempts also reserve budget until the invoice is checked. Reference rates: 19 Dec 2026.`],
 [/^Generando (.*?)…$/,m=>`Generating ${m[1]}…`],
 [/^Gemini rechazó la generación \(HTTP (\d+)\)\. Comprueba modelo, acceso y cuota antes de repetir\.$/,m=>`Gemini rejected generation (HTTP ${m[1]}). Check the model, access and quota before trying again.`],
 [/^Runway rechazó la solicitud \((\d+)\)\. Comprueba la cuenta antes de repetir\.$/,m=>`Runway rejected the request (${m[1]}). Check the account before trying again.`],
 [/^(.+) No se repetirá la solicitud automáticamente\.$/,m=>`${translateText(m[1],'en')} The request will not be retried automatically.`],
 [/^No se pudo consultar el trabajo: (.*)$/,m=>`Could not check the job: ${translateText(m[1],'en')}`]
];
export function translateText(value,target=language){
 if(target!=='en' || typeof value!=='string')return value;
 const content=value.trim();if(!content)return value;
 let translated=EN.get(content);
 if(translated===undefined){for(const [pattern,format] of patterns){const match=content.match(pattern);if(match){translated=format(match);break;}}}
 if(translated===undefined){const match=content.match(/^([＋✦↓↺◈≋♫]\s*)(.+)$/);if(match){const body=translateText(match[2],'en');if(body!==match[2])translated=match[1]+body;}}
 return translated===undefined?value:value.slice(0,value.indexOf(content))+translated+value.slice(value.indexOf(content)+content.length);
}
const originals=new WeakMap(),attributes=new WeakMap();
const excluded='[data-user-content],textarea,script,style,#stage,#clock,#playing-label';
export function localize(root=document,target=language){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
 while((node=walker.nextNode())){
  const parent=node.parentElement;if(!parent || parent.closest(excluded))continue;
  const before=originals.get(node),source=before && node.nodeValue===before.output?before.source:node.nodeValue;
  // A translated option must keep its original value, including legacy options without value="".
  if(parent.tagName==='OPTION' && !parent.hasAttribute('value'))parent.setAttribute('value',parent.textContent);
  const output=translateText(source,target);originals.set(node,{source,output});if(output!==node.nodeValue)node.nodeValue=output;
 }
 const elements=[...(root.matches?.('[aria-label],[placeholder],[title],[alt]')?[root]:[]),...root.querySelectorAll('[aria-label],[placeholder],[title],[alt]')];
 for(const element of elements){if(element.closest('[data-user-content],#stage'))continue;const saved=attributes.get(element) || {};
  for(const name of ['aria-label','placeholder','title','alt']){if(!element.hasAttribute(name))continue;const current=element.getAttribute(name),before=saved[name],source=before && current===before.output?before.source:current,output=translateText(source,target);saved[name]={source,output};if(output!==current)element.setAttribute(name,output);}
  attributes.set(element,saved);
 }
}
export function setupLanguage(onChange){
 let storage;try{storage=localStorage;}catch{}
 language=readLanguage(storage);document.documentElement.lang=language;
 const selector=document.querySelector('[data-ui-language]');selector.value=language;
 const title='tAilorStudio · Tu estudio creativo';document.title=translateText(title);
 selector.addEventListener('change',()=>{language=writeLanguage(storage,selector.value);document.documentElement.lang=language;document.title=translateText(title);onChange();localize(document);});
 let queued=false;
 const observer=new MutationObserver(records=>{
  if(!records.some(r=>{const el=r.target.nodeType===1?r.target:r.target.parentElement;return !el?.closest(excluded);}))return;
  if(queued)return;queued=true;queueMicrotask(()=>{queued=false;localize(document);});
 });
 observer.observe(document.body,{childList:true,subtree:true,characterData:true});
 localize(document);
 return observer;
}
