# Voz sincronizada · Escenas, subtítulos y personas hablando

Autora: Araceli Fradejas Muñoz. 20 de diciembre de 2026.

La autora confirmó que quiere ambos modos: narración alineada a las escenas y personas que hablen con sincronización labial. Este documento define el siguiente desarrollo; no anuncia funciones ya terminadas.

## 1. Narración, escenas y subtítulos

Flujo previsto:

1. Guion de locución vinculado a cada escena, con voz e idioma consistentes.
2. Generar/reutilizar la locución de la escena, guardando el texto exacto y los parámetros.
3. Medir su duración real y mostrar diferencias frente a la duración prevista de la escena.
4. Proponer ampliar la escena, ajustar el guion o cambiar velocidad. La autora revisa los cambios; no estirar automáticamente un clip que no encaja.
5. Alinear palabras/segmentos con tiempos mediante un servicio o modelo de alineación verificado. El texto exacto y sus tiempos deben corresponder al audio aprobado.
6. Mostrar subtítulos revisables y exportar SRT/VTT junto con opción de incrustarlos en vídeo.
7. Conservar offsets por escena en la mezcla y en el render final, con pruebas de cambios de escena y de idioma.

No llamar sincronización a repartir duración proporcionalmente entre palabras sin verificar el audio. No regenerar locuciones que no hayan cambiado. La narración actual es una sola pista desde el inicio: esto es un límite conocido, no la implementación de este flujo.

## 2. Persona hablando

Entrada: un retrato adecuado, audio de voz aprobado y la escena de destino. Preferir una sola persona, rostro suficientemente grande, boca visible y encuadre estable. Nuestras imágenes de dos personas no son una buena primera prueba de este modo.

Flujo previsto:

1. Elegir o generar y aprobar un retrato de calidad.
2. Generar y escuchar primero la voz. Cambiar una palabra no debe desencadenar vídeo automáticamente.
3. Mostrar modelo, duración y presupuesto del vídeo con labios sincronizados.
4. Enviar retrato y voz al proveedor elegido y registrar la tarea remota sin reintentos de pago automáticos.
5. Revisar labios, dientes, continuidad de rostro, gestos y ausencia de deformaciones. Si no alcanza el nivel esperado, conservar el resultado sin sustituir el plano aprobado.
6. Incorporar el clip con la voz como pista audible principal. Evitar duplicar la locución al mezclar el vídeo que ya lleva sonido.

Candidato documentado: Runway ofrece `POST /v1/avatar_videos`, con origen de voz de texto o audio y avatares de catálogo/personalizados. Revisar creación y derechos del avatar personalizado, disponibilidad de cuenta y precios antes de implementarlo. No se ha enviado ninguna solicitud ni se ha creado un avatar.

Un vídeo generado de personas gesticulando no equivale a sincronización labial. Los modelos y límites del modo hablando se seleccionarán por su capacidad real de seguir el audio.

## Coste y estado

El presupuesto de 0,10 USD autorizado para probar voz y música **excluye** vídeo con labios sincronizados. Esa prueba necesita presupuesto propio y estimación tras elegir proveedor, retrato y duración. No contratar ni generar por el hecho de documentar este modo.

La salida actual WebM/MP4 compone una pista de voz y otra musical; antes de integrar personas hablando debe resolver la pista de diálogo del clip para evitar duplicados. Este trabajo se hará junto a la unificación del render.

Fuentes: https://docs.dev.runwayml.com/api.md · https://docs.dev.runwayml.com/guides/pricing/
