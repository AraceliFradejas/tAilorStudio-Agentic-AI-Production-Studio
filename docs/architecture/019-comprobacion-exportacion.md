# 019 · Comprobación antes de exportar

Estado: implementado localmente. Autora: Araceli Fradejas Muñoz.

Exportar borrador WebM ahora abre una comprobación y un resumen antes de empezar a grabar. Se valida el contrato del proyecto, duración de hasta 120 segundos, imágenes del navegador y recursos aplicados del servidor local. Los recursos compartidos se consultan una sola vez por comprobación. El usuario inicia la grabación expresamente después del resumen.

Las rutas de archivo de imagen, vídeo y audio admiten HEAD. Consultan el estado del trabajo y la existencia y tamaño del archivo, sin leer sus bytes ni ejecutar proveedores. Las referencias y extensiones admitidas se validan antes de acceder al disco. Estas consultas mantienen la comprobación de origen del servidor local.

La voz y la música son opcionales. Una pista ya cargada en la mezcla sigue siendo utilizable aunque se haya retirado el archivo de disco durante la sesión. Si una pista aplicada todavía no está cargada, se bloquea el inicio y se ofrece revisar audio. Los recursos visuales que no se pueden recuperar ofrecen abrir su escena. La comprobación de duración abre Guion; un problema de imagen abre Imagen / IA.

Se avisa cuando hay narración escrita sin pista de voz, voz silenciada o una locución más larga que la pieza. Continuar con esos avisos exige reconocerlos. No se sintetiza voz durante la exportación. La opción de música sigue siendo voluntaria.

Es una comprobación de disponibilidad y configuración, no un análisis de coherencia, derechos, consentimiento, calidad artística ni compatibilidad completa de códecs. La carga y decodificación del exportador conservan sus propios errores. Un recurso puede cambiar después de la comprobación. La vista previa y el render simplificado siguen teniendo diferencias; no se ha implementado render profesional ni alineación por palabra.

Validación: nueve pruebas nuevas para piezas silenciosas, recursos compartidos, archivos locales y remotos ausentes, pistas aplicadas o cargadas, avisos de voz, límites y cancelación, y metadatos de archivos sin lectura de bytes. Total actual: 121 pruebas. En Chrome se comprobó Donde nacen las ideas con tres escenas, voz y música; se inició y completó la grabación WebM y la conversión local MP4, quedando ambos enlaces de descarga disponibles. Se reutilizaron los medios existentes, sin nuevas generaciones ni gasto de APIs. Esto no sustituye la prueba pendiente de una nueva producción completa desde operaciones aceptadas del recorrido.
