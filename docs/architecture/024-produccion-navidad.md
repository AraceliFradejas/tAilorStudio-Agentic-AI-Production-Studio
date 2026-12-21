# 024 · Producción navideña con presupuesto propio

Autora y responsable: Araceli Fradejas Muñoz. Fecha: 21/12/2026.

## Alcance

La pantalla local `/christmas.html` produce un cuento vertical de 60 segundos: imagen maestra, referencia de Arucci como niña exploradora ficticia, siete fotogramas adicionales, ocho clips, voz privada de Arucci y música instrumental original. La protagonista conserva rizos rubios, gafas rojas y abrigo granate; la acompaña un zorro de papel luminoso. La película mantiene el proyecto en secreto y termina con un mensaje aspiracional y la firma de la autora.

Es una producción específica con manifiesto fijo, no un motor general de campañas ni una ampliación de la orquestación agéntica compartida. Utiliza las cuentas API configuradas por la autora y no publica los medios.

```mermaid
flowchart LR
  G[Guion y presupuesto autorizados] --> M[Imagen maestra]
  M --> P[Piloto de 8 segundos]
  M --> C[Referencia ficticia de Arucci]
  C --> F[Siete fotogramas con dos referencias]
  P --> R[Revisión editorial]
  F --> R
  R --> V[Siete clips adicionales]
  G --> A[Voz Arucci y partitura original]
  V --> E[Montaje local de 60 segundos]
  A --> E
  E --> D[Revisión y descarga MP4 9:16]
```

## Control del gasto y trabajos

La autorización privada ignorada por Git vincula la huella del manifiesto, el identificador de Arucci y los máximos aprobados: 1500 créditos Runway y 1500 de ElevenLabs. No modifica los topes históricos de otras pruebas. El cliente elige una acción cerrada; no puede sustituir el prompt, modelo, voz, duración o importe.

SQLite reserva antes del POST en una transacción inmediata, con acción única y hasta tres trabajos simultáneos. Doble clic, recarga y reinicio no vuelven a generar la misma acción. Los trabajos inciertos conservan reserva; el seguimiento usa su identificador existente. No hay reintento automático de POST. Un reinicio con trabajos activos los deja interrumpidos y requiere investigar su estado antes de cualquier intervención.

El coste de voz se reserva conservadoramente por caracteres. Solo se concilian trabajos completados cuyo coste informado coincide exactamente con la anotación privada, tras comprobar el descuento agregado en la suscripción. Se conserva la reserva original como auditoría. Una respuesta sin coste válido o una discrepancia no libera presupuesto. No se compran créditos ni se activan recargas.

El montaje local no llama a proveedores. La pantalla requiere servidor local; no tiene autenticación ni aislamiento multiusuario y no debe exponerse públicamente. La autorización del presupuesto no se puede otorgar desde la interfaz.

## Medios y montaje

- Imágenes: `gpt_image_2_5_flare`, high, 1440 × 2560; primera referencia de máquina y segunda de personaje para los planos restantes.
- Vídeo: `gen4.5`, 720 × 1280, ocho clips con duración total de 60 segundos. La revisión de fotogramas precede a la animación.
- Voz: `eleven_multilingual_v2` directo a ElevenLabs. Tras descartar una interpretación ralentizada a 0,7, la autora aprobó el texto ampliado a velocidad 1,0 (56,796 segundos). El cierre aspiracional se sintetiza por separado para conservar el resto de esa interpretación.
- Música: `eleven_music_v2_5`, 60 segundos instrumentales. La partitura aprobada se reutiliza.
- Montaje: FFmpeg local, 1080 × 1920, H.264, AAC, 24 fps y 60 segundos. La resolución de entrega amplía localmente fuentes 720p; no es una mejora generativa de detalle.
- Fundidos opcionales de 0,375 segundos: se prolonga el final de cada clip con una imagen congelada durante el solape para mantener los cortes nominales y los 60 segundos totales. El exportador general conserva el montaje por cortes cuando no se pide transición.
- Música atenuada durante la narración, fundidos de entrada y salida y limitador de mezcla. La firma final es un PNG local independiente; no se solicita texto incrustado al generador.

La sustitución del último párrafo de voz se hace en una pausa medida a los 51,05 segundos de esta grabación concreta. Es una decisión editorial específica de esta versión, no alineación automática de palabras. El primer montaje completo queda sujeto a revisión de escucha e imagen. No incorpora sincronización labial.

Los archivos privados viven en `outputs/`; las credenciales y autorizaciones, en `.env` y `.runtime/`. Se exporta un proyecto compatible que referencia los medios locales. Las claves y los Voice ID no aparecen en la interfaz ni en documentación pública.

## Verificación

Las pruebas sin API cubren reservas, exclusión de duplicados, límites, autorización del manifiesto, resultados inciertos, conciliación de voz y mezcla visual de un fundido conservando duración y número de fotogramas. FFprobe comprueba los medios generados y el MP4 terminado. Los detalles de la producción real se anotan en el documento creativo; las pruebas automatizadas no gastan saldo.
