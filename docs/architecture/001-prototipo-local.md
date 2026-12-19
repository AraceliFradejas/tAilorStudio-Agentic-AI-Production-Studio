# Decisión 001 · Prototipo local de la experiencia de estudio

Fecha: 19 de diciembre de 2026.

Se implementa el primer recorrido con HTML, CSS y módulos JavaScript, servido por Node.js sin dependencias. El objetivo es verificar la experiencia de proyectos, briefing, escenas y previsualización antes de instalar motores de vídeo o desarrollar servicios de proveedores.

Esta entrega sustituye temporalmente la propuesta de comenzar con Next.js: no necesita descarga de paquetes ni servicios externos para ejecutar el código. Google Fonts es una mejora visual opcional con fallback del sistema. El prototipo no constituye todavía la arquitectura final de la plataforma.

El modelo de proyectos y los cálculos de tiempo se separan de la interfaz en `studio/model.js`. El almacenamiento local usa una clave versionada. Si los datos guardados no se pueden leer o validar, se abre un ejemplo temporal sin sobrescribirlos; puede descargarse una copia de la sesión.

El formato descargado `studio-project/1` contiene el briefing y la dirección visual. Es distinto del manifiesto inicial `1.0`, orientado a producción. El ejemplo de la aplicación es un fixture propio: todavía no se carga desde `projects/first-motion/manifest.json`. Antes de integrar un renderizador se definirá y validará una conversión única desde el proyecto editable al manifiesto de producción.

La aplicación no interpreta la dirección visual con un modelo ni genera recursos. La vista previa muestra animación tipográfica y subtítulos de referencia. No contiene claves, autenticación ni llamadas a proveedores de generación.

Siguiente etapa: revisar la experiencia con Araceli, completar importación y validación del contrato de proyecto y evaluar la integración de voz y render en procesos separados. La migración a React/TypeScript se decidirá al consolidar componentes y persistencia de la plataforma.
