# 017 · Una tarea visible por etapa

Estado: implementado localmente. Autora: Araceli Fradejas Muñoz.

La pantalla de Briefing separa dos vistas: Mi idea y Equipo creativo · Piloto. La primera muestra nombre, mensaje y público, con un botón para continuar a las escenas. Formato e idioma quedan plegados. La ayuda con Ollama se abre expresamente, evitando mostrar tres formas de redactar el briefing a la vez. La elección de vista se mantiene en la sesión; no altera el proyecto.

El equipo conserva su mapa de ejecución real. Solo la propuesta actual queda abierta; las anteriores se pueden desplegar. Ajustes del recorrido, historial y datos de ejecución permanecen disponibles bajo sus apartados. La configuración se abre si no hay recorrido y se pliega al recuperar uno existente, salvo elección expresa del usuario. Los avisos editoriales de la propuesta actual permanecen visibles cuando existen.

En producción, contenido y coste siguen visibles antes de autorizar. El JSON técnico pasa a un desplegable y los resultados aceptados se pueden abrir. Preparar nuevos recursos queda plegado cuando ya existen operaciones. Las selecciones de montaje no aparecen hasta tener una imagen aceptada por plano; antes se explica el requisito. En Vista previa, el panel de voz y música se abre bajo Ajustar voz y música.

Los desplegables elegidos por el usuario se conservan durante la sesión y por proyecto frente a actualizaciones de pantalla. Las consultas de los agentes no reconstruyen el formulario Mi idea mientras se escribe en él. No se modifican contratos, presupuestos ni requisitos de aprobación, y no se ejecutan modelos al cambiar entre las vistas.

Validación: sintaxis y suite existente de 108 pruebas. En Chrome se comprobaron la pantalla esencial y el acceso al equipo, con la propuesta actual y los ajustes plegables. La simplificación es una iteración de diseño; sigue pendiente medir el recorrido completo con personas usuarias, tanto en móvil como en escritorio.
