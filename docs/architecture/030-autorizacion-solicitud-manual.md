# 030 · Autorización manual ligada a la solicitud actual

Estado: implementado en la interfaz local. Autora: Araceli Fradejas Muñoz.

La autorización manual de imagen y comparación de vídeo se vincula ahora a una representación exacta de la solicitud en memoria, además de la casilla visible. Antes se conservaba como un booleano. Un cambio posterior de contenido, proveedor, formato, atribución o imagen aplicada podía dejar marcada una autorización anterior en la interfaz.

## Construcción y consumo

El editor utiliza el mismo constructor normalizado para revisar la autorización y construir el cuerpo que envía. En imagen incluye proveedor, prompt efectivo, exclusiones, formato, atribución local y checkpoint. En vídeo incluye origen generado, acción, movimiento, formato, proyecto y atribución; el contexto de autorización también conserva la referencia de la imagen aplicada del navegador.

Marcar la casilla guarda esta representación en el estado efímero del editor. La comparación debe coincidir al preparar el envío. El controlador consume la autorización antes del primer `await` de la solicitud; sin coincidencia, se detiene y pide revisar y autorizar otra vez. Un booleano antiguo por sí solo no autoriza. Un segundo intento requiere otra decisión, aunque el contenido sea igual.

Editar prompts o exclusiones, cambiar proveedor, aplicar otra descripción o cambiar el movimiento invalida la casilla correspondiente. La edición de texto actualiza el control sin reconstruir el textarea que tiene el foco. Cambiar el proveedor vuelve a dibujar su panel para que el nombre de la autorización corresponda al proveedor actual. Las comprobaciones previas al envío cubren también cambios detectados al volver a un plano, incluido formato o recurso aplicado. Las casillas se deshabilitan mientras el trabajo está en curso.

La autorización no se guarda en el JSON del proyecto ni se traslada a las copias. Las aprobaciones del piloto agéntico conservan su propio contrato de versiones en servidor. El audio manual ya desmarca su autorización al editar los campos y la consume antes del envío; no se ha sustituido ese recorrido.

## Dirección de movimiento

El borrador inicial de vídeo deja de describir una mujer con una compañera para cualquier imagen. Se prepara con la acción y cámara de la escena, y una alternativa neutra si faltan. Conserva sujetos, objetos, materiales y luz sin inventar personas. El texto se limita a mil caracteres y utiliza el idioma del proyecto para su explicación predeterminada.

«Usar dirección de este plano» permite recomponer ese borrador expresamente y revoca su autorización. No ejecuta un LLM, consulta a un proveedor ni modifica un clip. Un borrador personalizado existente no se sobrescribe automáticamente cuando cambia la dirección del plano.

```mermaid
flowchart TD
  A[Contenido y recurso actuales] --> B[Revisión humana y casilla]
  B --> C[Guardar representación en memoria]
  C --> D{La solicitud sigue coincidiendo}
  D -->|No| E[Desmarcar y volver a revisar]
  D -->|Sí| F[Consumir autorización antes del envío]
  F --> G[Validaciones y límites existentes del servidor]
  G --> H[Trabajo pendiente de revisión]
  H --> I[Otro intento exige nueva autorización]
```

## Validación

La suite completa contiene 182 pruebas correctas. Las cuatro nuevas comprueban cambios de contenido, proveedor, exclusiones, formato, checkpoint y atribución; cambio de imagen aplicada aunque conserve el nombre; consumo único; rechazo de booleanos antiguos; y dirección de movimiento neutra y acotada.

En Chrome se marcó la autorización de imagen y se cambió una exclusión: quedó desmarcada. Se restauró el texto original. También se comprobó la revocación al editar la acción del vídeo y al pasar de Gemini a OpenAI. Se restauraron la dirección predeterminada y el proveedor Gemini, dejando ambas casillas desmarcadas. No se pulsaron botones de generación, no se consumieron APIs y no se modificaron los medios navideños aprobados.

## Límites

Es un control de coherencia y autorización en la interfaz, no una frontera de seguridad para clientes arbitrarios. Las rutas manuales siguen validando sus parámetros, confirmaciones y presupuestos en servidor; no reciben un permiso firmado ni una autorización persistente por versión. No se ha añadido autenticación, protección multiusuario, verificación de identidad, consentimiento sobre personas o detección de deepfakes.

La referencia de imagen identifica el recurso, no verifica sus bytes. El contexto no bloquea cambios de configuración en servidor que el navegador todavía desconozca. La calidad del movimiento y el cumplimiento de la dirección necesitan revisión del resultado real. No se han realizado generaciones nuevas para medir esa calidad en esta entrega.
