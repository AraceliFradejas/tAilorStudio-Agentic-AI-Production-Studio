# 033 · Presentación cinematográfica y acceso independiente

26/12/2026. Implementado y comprobado en la beta local.

La raíz pública presenta el producto con un hero de vídeo, una franja animada de tecnologías y tres etapas del proceso creativo. No carga Clerk ni consulta la API de cuentas. Reutiliza únicamente el vídeo costero y su póster ya existentes; no hay generación nueva ni consumo de APIs de medios.

```mermaid
flowchart LR
  H[Home pública /] --> I[Entrar /sign-in]
  H --> R[Crear cuenta /sign-up]
  I --> C[Clerk]
  R --> C
  C --> G[Validar sesión e invitación en backend]
  G --> W[Biblioteca /workspace]
  W --> M[(Proyectos privados en Atlas)]
```

Registro e inicio de sesión tienen direcciones distintas y componentes oficiales separados, con retorno a `/workspace`. Una sesión sin invitación no obtiene la biblioteca; registrarse no concede acceso. La biblioteca redirige al acceso si no hay sesión. Los controles de propietario, origen y capacidad permanecen en la API.

La interfaz pública tiene castellano e inglés y conserva la preferencia clara, oscura o del sistema. El formulario del proveedor sigue en su idioma predeterminado; su localización está pendiente. El vídeo permite pausa, respeta la preferencia de movimiento reducido y el ahorro de datos al arrancar, y se pausa al ocultar la pestaña. El carrusel tiene pausa explícita y deja las marcas estáticas con movimiento reducido. Su duplicado visual no se repite en el árbol accesible.

Las marcas identifican tecnologías usadas en el estudio local o en la base de la beta, sin sugerir patrocinio. La página explica que la generación no está habilitada todavía en la beta. Los iconos disponibles proceden de Simple Icons; OpenAI y Runway aparecen como texto, sin inventar sus logotipos. Véanse las [atribuciones](../licenses/technology-marks.md).

El servidor utiliza una lista cerrada de archivos públicos, con soporte de rangos y HEAD para el único vídeo del hero. No sirve `outputs`, secretos, medios privados ni endpoints del estudio local.

Validación: sintaxis y 196 pruebas correctas. La prueba HTTP del adaptador comprueba las páginas públicas y de acceso, ausencia del formulario y del script de cuentas en la home, archivos prohibidos, iconos, vídeo parcial, HEAD y rangos inválidos. En Chrome se han observado reproducción del hero, páginas reales de entrada y registro, enlaces cruzados locales, cambio ES/EN, pausa del carrusel y modo claro/oscuro. No se ha registrado una cuenta durante esta revisión ni desplegado en Vercel.

Referencia del proveedor: [componentes JavaScript de Clerk](https://clerk.com/docs/js-frontend/reference/components/authentication/sign-up).
