# ❓ Preguntas Frecuentes (FAQ) - DreamPixels

## 🚨 Configuración Inicial

### ⚠️ ¿Por qué veo el error "Could not find the table 'public.designs'"?

Este error significa que **las tablas de la base de datos no están creadas**.

**Solución**:
1. Abre el archivo `/SUPABASE_SETUP.sql`
2. Copia todo el contenido
3. Ve a [app.supabase.com](https://app.supabase.com)
4. Abre el **SQL Editor**
5. Pega el script y haz clic en **Run**
6. Recarga la aplicación

**Opción fácil**: Inicia sesión y sigue la guía automática que aparece en pantalla.

### ¿Por qué no funciona la aplicación después de iniciar sesión?

Si ves errores al guardar o publicar, probablemente no ejecutaste el script SQL en Supabase.

**Verifica**:
1. Ve a Supabase > Table Editor
2. Debes ver 3 tablas: `designs`, `community_posts`, `likes`
3. Si no existen, ejecuta el script de `/SUPABASE_SETUP.sql`

### ¿Dónde encuentro el script SQL?

El script SQL completo está en el archivo `/SUPABASE_SETUP.sql` en la raíz del proyecto. También puedes copiarlo desde la guía de configuración que aparece automáticamente en la app.

## 🚀 General

### ¿Qué es DreamPixels?
DreamPixels es una aplicación web completa de pixel art que te permite crear arte píxel por píxel, guardarlo en la nube, y compartirlo con una comunidad de artistas.

### ¿Es gratis?
Sí, DreamPixels es completamente gratis. Solo necesitas crear una cuenta para empezar.

### ¿Necesito descargar algo?
No, DreamPixels funciona 100% en tu navegador. No necesitas instalar nada.

### ¿En qué navegadores funciona?
DreamPixels funciona en:
- ✅ Chrome / Edge (recomendado)
- ✅ Firefox
- ✅ Safari
- ✅ Opera

### ¿Funciona en móviles?
La aplicación está optimizada para desktop. En móviles puede funcionar pero la experiencia no es óptima.

## 🔐 Cuenta y Autenticación

### ¿Cómo creo una cuenta?
1. Haz clic en **REGISTRO**
2. Ingresa tu email y contraseña (mínimo 6 caracteres)
3. Opcionalmente agrega tu nombre
4. Haz clic en **ENTRAR AL REINO**

### ¿Por qué necesito una cuenta?
Necesitas una cuenta para:
- 💾 Guardar tus diseños en la nube
- 🌐 Publicar en el foro de la comunidad
- ❤️ Dar likes a publicaciones
- 📱 Sincronizar entre dispositivos

### ¿Puedo usar DreamPixels sin cuenta?
Puedes dibujar en el canvas, pero no podrás guardar, publicar ni acceder a la comunidad.

### ¿Olvidé mi contraseña?
Actualmente no hay recuperación de contraseña. Si olvidaste tu contraseña, tendrás que crear una nueva cuenta.

### ¿Puedo cambiar mi contraseña?
No en esta versión. Esta funcionalidad se agregará en futuras actualizaciones.

### ¿Mis datos están seguros?
Sí. DreamPixels usa:
- 🔒 Supabase para almacenamiento seguro
- 🔒 Row Level Security (RLS) para proteger tus datos
- 🔒 JWT tokens para autenticación
- 🔒 HTTPS para todas las comunicaciones

## 💾 Guardar y Cargar

### ¿Dónde se guardan mis diseños?
Tus diseños se guardan en una base de datos PostgreSQL en la nube (Supabase).

### ¿Cuántos diseños puedo guardar?
Ilimitados (dentro del límite del plan gratuito de Supabase: 500MB).

### ¿Puedo acceder a mis diseños desde otro dispositivo?
Sí, solo inicia sesión con el mismo email y contraseña.

### ¿Qué pasa si cierro el navegador sin guardar?
Perderás tu trabajo. **Siempre guarda antes de cerrar**.

### ¿Hay autoguardado?
No, debes guardar manualmente con el botón **GUARDAR**.

### ¿Puedo editar un diseño guardado?
Sí:
1. Abre la **GALERÍA**
2. Haz clic en el diseño
3. Se carga en el canvas
4. Edita y guarda de nuevo

### ¿Puedo renombrar un diseño?
No directamente. Deberías guardarlo con un nombre nuevo y eliminar el antiguo.

### ¿Cómo elimino un diseño?
1. Abre la **GALERÍA**
2. Pasa el mouse sobre el diseño
3. Haz clic en el botón de basura 🗑️
4. Confirma la eliminación

## 🌐 Foro de la Comunidad

### ¿Cómo publico en el foro?
1. Dibuja tu arte
2. Haz clic en **PUBLICAR**
3. Agrega título y descripción
4. Haz clic en **PUBLICAR**

### ¿Quién puede ver mis publicaciones?
Todos los usuarios autenticados pueden ver tus publicaciones.

### ¿Puedo eliminar una publicación?
Actualmente no hay forma de eliminar publicaciones. Esta funcionalidad se agregará pronto.

### ¿Puedo editar una publicación?
No, las publicaciones no se pueden editar después de publicadas.

### ¿Cuántos likes puedo dar?
Puedes dar 1 like por publicación. No hay límite en cuántas publicaciones puedes likear.

### ¿Puedo quitar un like?
Sí, haz clic de nuevo en el corazón ❤️ para quitar tu like.

### ¿Qué son las "vistas"?
Cada vez que haces clic en una publicación para ver sus detalles, se incrementa el contador de vistas.

### ¿Puedo cargar un diseño de la comunidad?
Sí:
1. Haz clic en una publicación
2. Botón **CARGAR EN CANVAS**
3. Se carga en tu canvas para que puedas editarlo

### ¿Qué significa "Tendencias"?
Muestra las publicaciones de los últimos 7 días con más engagement (likes + vistas).

### ¿Cómo funciona "Populares"?
Muestra todas las publicaciones ordenadas por número de likes (de más a menos).

## 🎨 Herramientas de Dibujo

### ¿Cuál es la diferencia entre Modo Básico y Profesional?

**Modo Básico** 🌟:
- 4 herramientas esenciales
- Ideal para principiantes
- Interfaz simple

**Modo Profesional** ⚡:
- 7 herramientas completas
- Panel de capas
- Panel de sombreado
- Simetría avanzada
- Para usuarios avanzados

### ¿Cómo cambio entre modos?
Haz clic en el botón **MODO BÁSICO** / **MODO PRO** en la parte superior de la interfaz.

### ¿Qué hace cada herramienta?

- **Pincel** 🖌️ - Dibuja píxel por píxel
- **Borrador** 🧹 - Borra píxeles
- **Relleno** 🪣 - Rellena áreas conectadas del mismo color
- **Cuentagotas** 💧 - Copia un color del canvas
- **Línea** ➖ - Dibuja líneas rectas (Modo Pro)
- **Rectángulo** ⬜ - Dibuja rectángulos (Modo Pro)
- **Círculo** ⭕ - Dibuja círculos (Modo Pro)

### ¿Cómo uso la simetría?
1. Haz clic en **SIMETRIA**
2. Selecciona:
   - Horizontal ↔️
   - Vertical ↕️
   - Ambas ➕
3. Dibuja en un lado, se replica automáticamente

### ¿Qué es el panel de sombreado?
Genera automáticamente sombras en tu diseño basándose en una fuente de luz virtual.

### ¿Cómo funcionan las capas?
Las capas te permiten organizar tu dibujo en niveles separados, como hojas transparentes apiladas.

## 🎬 Animaciones

### ¿Cómo creo una animación?
1. Abre el panel **ANIMACION** 🎬
2. Dibuja el primer frame
3. **AGREGAR FRAME**
4. Dibuja el siguiente frame
5. Repite para cada frame
6. **REPRODUCIR** para ver la animación

### ¿Qué es FPS?
Frames Per Second (cuadros por segundo). Controla la velocidad de tu animación.
- **1-4 FPS**: Muy lento
- **8 FPS**: Velocidad normal
- **12-30 FPS**: Rápido/Fluido

### ¿Cuántos frames puedo tener?
No hay límite técnico, pero más frames = archivo GIF más pesado.

### ¿Cómo exporto una animación?
1. Crea tu animación
2. Panel **EXPORTAR**
3. **EXPORTAR GIF**
4. Se descarga como archivo .gif

## 📤 Exportación

### ¿En qué formatos puedo exportar?
- **PNG** - Imagen estática
- **SVG** - Vectorial (escalable sin perder calidad)
- **GIF** - Animación

### ¿Qué es el "multiplicador" en PNG?
Controla el tamaño de la imagen exportada:
- **1x**: Tamaño original (16x16 = 16x16px)
- **5x**: 5 veces más grande (16x16 = 80x80px)
- **10x**: 10 veces más grande (16x16 = 160x160px)

### ¿Por qué mi PNG se ve pixelado al agrandar?
Es normal en pixel art. Usa un multiplicador más alto para exportar a mayor resolución.

### ¿Para qué sirve SVG?
SVG es un formato vectorial. Se puede escalar infinitamente sin perder calidad. Ideal para logos o diseños que necesitan diferentes tamaños.

## 🎵 Integraciones

### ¿Cómo conecto Spotify?
1. Haz clic en **SPOTIFY** 🎵
2. Autoriza la conexión
3. CLIENT ID ya está configurado: `fb960c2caead4b6180f7dc5cda669d1a`

### ¿El Asistente de IA es gratis?
No, requiere una API key de OpenAI (de pago). Si no tienes API key, el asistente no funcionará.

### ¿Cómo funciona la IA?
Describes lo que quieres dibujar y la IA dibuja directamente en el canvas (no solo sugerencias).

## 🎯 Canvas y Configuración

### ¿Qué tamaños de canvas puedo usar?
De 8x8 hasta 128x128 píxeles.

### ¿Cómo cambio el tamaño del canvas?
1. Panel **TAMAÑO** 📐
2. Ajusta ancho y alto
3. **APLICAR**

### ¿Pierdo mi dibujo al cambiar el tamaño?
Depende:
- Si **agrandes**: Se mantiene y hay más espacio
- Si **reduzcas**: Se recorta lo que queda fuera

### ¿Qué es el "tamaño de píxel"?
Es el zoom visual. No afecta el tamaño real del canvas, solo cómo lo ves.

### ¿Puedo deshacer cambios?
Sí:
- **Deshacer**: Ctrl/Cmd + Z
- **Rehacer**: Ctrl/Cmd + Shift + Z

### ¿Cuántos pasos de undo tengo?
Ilimitados mientras tengas la pestaña abierta. Si recargas la página, pierdes el historial.

## 🎨 Colores y Paletas

### ¿Cómo elijo un color?
- Haz clic en el panel de colores
- O usa el selector de gradientes
- O usa el cuentagotas para copiar del canvas

### ¿Qué son las paletas predefinidas?
Conjuntos de colores que van bien juntos:
- Fantasy
- Retro Gaming
- Cyberpunk
- Pastel Dreams
- etc.

### ¿Puedo crear mis propias paletas?
No en esta versión. Esta funcionalidad se agregará en el futuro.

### ¿Cómo uso el gradiente?
1. Panel **GRADIENTE** 🎨
2. Selecciona dos colores
3. Elige cuántos pasos
4. Se genera un gradiente suave

## ⚙️ Tabs y Proyectos

### ¿Qué son los tabs?
Permiten trabajar en múltiples diseños al mismo tiempo sin cerrar uno para abrir otro.

### ¿Cuántos tabs puedo tener abiertos?
No hay límite, pero demasiados pueden hacer lenta la aplicación.

### ¿Los tabs se guardan automáticamente?
No, cada tab es independiente. Debes guardar cada uno manualmente.

### ¿Qué significa el asterisco (*) en el tab?
Indica que hay cambios sin guardar en ese proyecto.

## 🐛 Problemas y Errores

### ❌ Error: "Usuario no autenticado"
**Solución**:
1. Verifica que hayas iniciado sesión
2. Si sí, cierra sesión y vuelve a entrar
3. Puede que tu sesión haya expirado

### ❌ Error: "relation does not exist"
**Solución**:
1. Las tablas de la base de datos no están creadas
2. Ve a Supabase SQL Editor
3. Ejecuta el script de `/supabase/schema.sql`

### ❌ Error: "permission denied"
**Solución**:
1. RLS no está configurado correctamente
2. Ve a Supabase > Authentication > Policies
3. Verifica que las políticas estén habilitadas

### ❌ No veo mis diseños guardados
**Soluciones**:
- ¿Usaste el mismo email para login?
- Espera unos segundos (puede estar cargando)
- Haz clic en GALERÍA para refrescar
- Verifica tu conexión a internet

### ❌ El canvas está negro y no puedo dibujar
**Soluciones**:
- Refresca la página (F5)
- Verifica que hayas seleccionado una herramienta
- Verifica que no tengas un color negro con opacidad 0

### ❌ Los atajos de teclado no funcionan
**Soluciones**:
- Haz clic en el canvas primero para dar focus
- Verifica que no estés escribiendo en un input
- Algunos navegadores pueden bloquear ciertos atajos

### ❌ La exportación no descarga
**Soluciones**:
- Verifica que tu navegador permita descargas
- Desactiva bloqueadores de pop-ups
- Prueba con otro navegador

## 🌓 Tema Claro/Oscuro

### ¿Cómo cambio el tema?
Haz clic en el botón **☀️/🌙** en la esquina superior derecha.

### ¿Cuál es el tema por defecto?
Oscuro (dark fantasy).

### ¿Se guarda mi preferencia?
Sí, se guarda en localStorage y se mantiene entre sesiones.

## 📊 Límites y Restricciones

### ¿Hay límite de diseños guardados?
Teóricamente ilimitados, pero el plan gratuito de Supabase tiene 500MB totales.

### ¿Hay límite de publicaciones?
No hay límite específico de publicaciones.

### ¿Cuánto espacio ocupa un diseño?
Depende del tamaño y complejidad:
- 16x16 simple: ~1-2 KB
- 64x64 complejo: ~10-20 KB
- 128x128 muy complejo: ~50-100 KB

Con 500MB podrías guardar miles de diseños.

### ¿Hay límite de likes?
No, puedes dar likes ilimitados (1 por publicación).

### ¿Hay límite de vistas?
No, las vistas se cuentan automáticamente sin límite.

## 🔮 Futuras Funcionalidades

### ¿Qué viene en futuras versiones?

**Próximamente**:
- [ ] Recuperación de contraseña
- [ ] Editar/eliminar publicaciones
- [ ] Sistema de comentarios
- [ ] Búsqueda en el foro
- [ ] Categorías/tags
- [ ] Notificaciones

**En el futuro**:
- [ ] Perfiles de usuario
- [ ] Seguidores/Following
- [ ] Colaboración en tiempo real
- [ ] Más formatos de exportación
- [ ] Importar imágenes para trazar

## 📞 Soporte

### ¿Dónde puedo reportar bugs?
Por ahora, documenta el error:
- Qué estabas haciendo
- Qué error apareció
- En qué navegador
- Revisa la consola (F12) para errores

### ¿Hay documentación técnica?
Sí:
- `/SETUP_ONLINE.md` - Setup y configuración
- `/ARQUITECTURA.md` - Arquitectura técnica
- `/README.md` - Documentación principal
- `/GUIA_RAPIDA.md` - Guía rápida de uso

### ¿Puedo contribuir al proyecto?
DreamPixels es un proyecto de demostración. No acepta contribuciones externas por ahora.

## 💡 Tips y Trucos

### Para Mejores Resultados
- 🎨 Empieza con canvas pequeños para aprender
- 🎨 Usa referencias (busca pixel art en internet)
- 🎨 Practica con formas simples antes de complejas
- 🎨 Experimenta con paletas predefinidas
- 🎨 Guarda frecuentemente

### Para Compartir Mejor Arte
- 📤 Usa títulos descriptivos e interesantes
- 📤 Agrega descripciones que cuenten la historia
- 📤 Publica trabajos terminados, no sketches
- 📤 Sé activo en la comunidad (da likes, aprende de otros)

### Atajos Que Debes Conocer
- `Ctrl/Cmd + Z` - Tu mejor amigo (deshacer)
- `Ctrl/Cmd + S` - Guarda frecuentemente
- `B, E, F, I` - Cambiar herramientas rápidamente
- Ver todos en el panel de **KEYBOARD** ⌨️

---

## 🎉 ¿Listo para Empezar?

Si todavía tienes dudas:
1. Revisa `/GUIA_RAPIDA.md` para un tutorial paso a paso
2. Consulta `/SETUP_ONLINE.md` si tienes problemas técnicos
3. Experimenta y aprende haciendo

**¡Happy Pixel Art!** ⚔✨