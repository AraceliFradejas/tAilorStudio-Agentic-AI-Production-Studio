# Decisión 006 · Interfaz en castellano e inglés

Fecha: 19 de diciembre de 2026.

La interfaz admite `es` (Castellano, idioma predeterminado) y `en` (English). El selector está en la cabecera y guarda la preferencia en `tailorstudio.ui-language.v1`. La clave es independiente de los proyectos; si el almacenamiento no está disponible, se puede cambiar de idioma durante la sesión. Al cambiar se actualizan `html.lang`, el título, las etiquetas y la navegación. La reproducción se pausa.

El idioma de proyecto permanece en `project.locale` (`es-ES` o `en-US`) y gobierna las propuestas de briefing. Cambiar la interfaz no modifica ese campo ni traduce contenido creativo: títulos, guiones, narraciones, prompts, propuestas del modelo, nombres de archivo y composición del lienzo conservan su contenido. No se hacen llamadas de traducción ni de generación.

El catálogo se centraliza en `studio/i18n.js`. Para el prototipo se localizan los textos de la interfaz al renderizar y sus actualizaciones asíncronas. Los bloques creativos se marcan con `data-user-content` y los campos de texto y el lienzo quedan excluidos. Se conservan las fuentes originales mediante WeakMap para poder volver a castellano. Las etiquetas visibles de las opciones cambian, pero sus valores guardados permanecen iguales. Los avisos dinámicos de consentimiento y presupuesto conservan importes y condiciones. Los mensajes externos no incluidos en el catálogo se muestran en su idioma original, sin alterar sus detalles.

La observación de cambios excluye el lienzo, el reloj y el indicador de reproducción para no relocalizar la página en cada fotograma. Los controles nativos del navegador, como el selector de archivos, siguen el idioma del sistema/navegador.

Validación: 42 pruebas superadas, incluidas preferencia persistente, importes, textos creativos protegidos y conservación de valores de opciones. Revisión manual en Chrome: portada, briefing, escena, dirección visual, presupuestos y banda sonora en inglés; persistencia tras recargar; vuelta a castellano. Ninguna generación facturable durante la verificación.
