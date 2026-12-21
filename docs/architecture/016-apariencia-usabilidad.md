# 016 · Apariencia y jerarquía del estudio

Estado: implementado localmente. Autora: Araceli Fradejas Muñoz.

El usuario puede elegir Oscuro, Claro o Sistema desde el encabezado de la home y del estudio. La preferencia se guarda en `tailorstudio.ui-theme.v1` y es independiente del idioma. Oscuro es el valor inicial para conservar la presentación existente; Sistema sigue la preferencia del dispositivo y sus cambios. Los cambios se comparten entre pestañas del mismo origen.

Un script compartido se ejecuta antes de cargar las hojas de estilo para aplicar la preferencia guardada. Si el almacenamiento no está disponible, los controles funcionan durante la sesión. El tema claro tiene superficies, bordes, texto, controles y estados propios; las fotografías, el hero cinematográfico y el lienzo creativo conservan sus colores. Cambiar tema no modifica proyectos, reproducción, tiempos ni exportaciones.

En Proyectos, importar JSON pasa a un desplegable secundario al final de la página. Crear o continuar un proyecto conserva la prioridad visual. Se mantienen los campos y validaciones de importación.

Validación: sintaxis y suite existente de 108 pruebas; en Chrome se comprobaron el cambio claro/oscuro, los paneles de briefing y la conservación del tema entre estudio y home. Sistema y sincronización entre pestañas se comprobaron con un entorno de navegador simulado. No se afirma una auditoría de accesibilidad completa ni una validación de usabilidad con participantes. La siguiente evaluación debe medir si una persona puede crear un briefing, revisar un resultado y exportar sin ayuda.
