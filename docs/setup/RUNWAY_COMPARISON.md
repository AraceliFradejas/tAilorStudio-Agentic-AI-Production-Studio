# Comparación de vídeo por API

En el editor, Imagen / IA → Imagen a vídeo, se prepara una comparación de Gen-4 Turbo y Gen-4.5. Ambos reciben la misma imagen aplicada, acción, orientación, semilla y duración de 5 segundos. Semillas iguales no garantizan gestos iguales entre modelos.

Configurar `RUNWAY_API_KEY` en `.env` local (no en el navegador ni en Git) y reiniciar `npm run dev`. La clave requiere cuenta con saldo de API; una suscripción a la aplicación del proveedor no implica saldo de API.

La comparación requiere confirmar el envío de la imagen y el coste estimado de 0,85 USD antes de impuestos. Referencia 19/12/2026: 5 y 12 créditos/segundo; 1 crédito = 0,01 USD. Tarifas: https://docs.dev.runwayml.com/guides/pricing/

El servidor reserva 85 céntimos por comparación en `outputs/videos`, con límites configurables en `.env`: `RUNWAY_PROJECT_LIMIT_USD=1.00` por proyecto y `RUNWAY_TOTAL_LIMIT_USD=1.00` global. Son acumulados sin reinicio mensual; `0` bloquea nuevas comparaciones y un valor inválido también bloquea. Incluye intentos fallidos o ambiguos: no se liberan sin revisar la facturación. Es un control del prototipo local, no un límite de cuenta del proveedor ni un sistema de cobro para una plataforma multiusuario. No borrar los registros para mantener el control. Tampoco cubre cambios de tarifa ni impuestos.

Cada envío se realiza una sola vez. Si el primer modelo falla, no se envía el segundo. Se conserva el identificador de tarea; un reinicio o fallo de consulta no cancela una generación remota ni la reenvía. Los resultados completos se guardan como MP4 local y se pueden aplicar individualmente; aplicar un candidato ajusta la escena a 5 segundos.

La prueba real está pendiente de clave y saldo; las pruebas automatizadas usan respuestas simuladas. El backend local SDXL y SVD sigue disponible, pero el resultado obtenido no alcanza la calidad visual deseada. Antes de comparar vídeo, aprobar una nueva imagen con rostros, luz, anatomía y composición correctos. La integración de imágenes de pago ya preparada usa `OPENAI_API_KEY` y `IMAGE_API_MODEL`; requiere su propia configuración y validación de calidad.
