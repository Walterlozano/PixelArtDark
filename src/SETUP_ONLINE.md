# 🚀 DreamPixels - Configuración para Despliegue Online

Esta guía te ayudará a configurar DreamPixels para que funcione completamente online con Supabase.

## ⚠️ IMPORTANTE

**La aplicación NO funcionará hasta que ejecutes el script SQL en Supabase.**

Si intentas usar la app sin configurar la base de datos, verás errores como:
```
Error: Could not find the table 'public.designs' in the schema cache
```

## 📋 Pre-requisitos

1. Una cuenta de Supabase (gratis en [supabase.com](https://supabase.com))
2. Tu proyecto ya debe estar conectado a Supabase
3. Debes tener acceso al SQL Editor de Supabase

## 🗄️ Paso 1: Configurar la Base de Datos

### Opción A: Usando el Archivo SQL (Recomendado)

1. Abre el archivo `/SUPABASE_SETUP.sql` en este proyecto
2. Copia **TODO** el contenido (Ctrl/Cmd + A, luego Ctrl/Cmd + C)
3. Ve a tu proyecto de Supabase en [app.supabase.com](https://app.supabase.com)
4. Abre el **SQL Editor** (en el menú lateral izquierdo)
5. Pega el script copiado (Ctrl/Cmd + V)
6. Haz clic en **Run** (o presiona Ctrl/Cmd + Enter) para ejecutar
7. ¡Espera a que termine! Deberías ver mensajes de éxito en la consola

### Opción B: Usando la Interfaz de la App

Si prefieres no copiar/pegar manualmente:

1. Inicia sesión en DreamPixels
2. Si las tablas no existen, verás automáticamente la **Guía de Configuración**
3. Sigue las instrucciones en pantalla:
   - Copia el script SQL con el botón "COPIAR"
   - Abre Supabase con el botón "ABRIR SUPABASE"
   - Pega y ejecuta el script en el SQL Editor
   - Vuelve a la app y haz clic en "VERIFICAR DE NUEVO"
4. Cuando todas las tablas estén creadas, haz clic en "EMPEZAR A CREAR"

### ¿Qué se crea?

El script SQL crea automáticamente:
- ✅ Tabla `designs` - Para almacenar los diseños personales
- ✅ Tabla `community_posts` - Para las publicaciones del foro
- ✅ Tabla `likes` - Para los likes en las publicaciones
- ✅ Índices para búsquedas rápidas
- ✅ Políticas de seguridad (Row Level Security)
- ✅ Triggers para actualizar timestamps automáticamente

### Verificar las Tablas

1. Ve a **Table Editor** en Supabase (menú lateral)
2. Deberías ver las 3 tablas recién creadas:
   - 📁 `designs` (con columnas: id, user_id, name, pixel_data, width, height, thumbnail, created_at, updated_at)
   - 📁 `community_posts` (con columnas: id, user_id, user_email, title, description, pixel_data, width, height, thumbnail, likes, views, created_at, updated_at)
   - 📁 `likes` (con columnas: id, user_id, post_id, created_at)
3. Haz clic en cada tabla para ver su estructura

## 🔐 Paso 2: Verificar Row Level Security (RLS)

Las políticas de seguridad ya fueron creadas automáticamente con el script SQL.

Para verificar:
1. Ve a **Authentication > Policies** en Supabase
2. Deberías ver políticas para cada tabla
3. Asegúrate de que **RLS esté habilitado** para las 3 tablas

## ✅ Paso 3: Probar la Aplicación

¡Listo! La aplicación ya está conectada a Supabase. Ahora:

1. **Crea una cuenta** en la aplicación (botón REGISTRO)
2. **Inicia sesión** con tu email y contraseña
3. **Crea un diseño** en el canvas
4. **Guarda tu diseño** (botón GUARDAR)
5. **Abre la galería** (botón GALERÍA) para ver tus diseños
6. **Publica en el foro** (botón PUBLICAR) para compartir con la comunidad

## 🎨 Funcionalidades Disponibles

Una vez configurado, tendrás acceso a:

### ✨ Galería Personal
- Guardar diseños ilimitados en la nube
- Cargar diseños guardados
- Eliminar diseños
- Sincronización automática entre dispositivos
- Miniaturas generadas automáticamente

### 🌐 Foro de la Comunidad
- Ver publicaciones de otros usuarios
- Filtrar por:
  - 🕐 **Recientes** - Últimas publicaciones
  - 🔥 **Populares** - Más likes de todos los tiempos
  - 📈 **Tendencias** - Más engagement en los últimos 7 días
- Dar likes a publicaciones (1 por usuario)
- Contador de vistas automático
- Cargar diseños de la comunidad en tu canvas
- Ver detalles completos de cada publicación

### 📤 Publicar
- Compartir tus creaciones con la comunidad
- Añadir título y descripción
- Preview antes de publicar
- Miniatura automática

## 🚨 Solución de Problemas

### Error: "relation [tabla] does not exist"
- **Causa**: Las tablas no se han creado
- **Solución**: 
  1. Ve al SQL Editor en Supabase
  2. Ejecuta el script completo de `/supabase/schema.sql`
  3. Verifica que aparezcan las 3 tablas en Table Editor

### Error: "permission denied for table [tabla]"
- **Causa**: RLS no está configurado correctamente
- **Solución**: 
  1. Ve a Table Editor en Supabase
  2. Para cada tabla (designs, community_posts, likes):
     - Haz clic en la tabla
     - Verifica que RLS esté **Enabled**
  3. Ve a Authentication > Policies
  4. Verifica que existan políticas para cada tabla

### Error: "new row violates row-level security policy"
- **Causa**: No estás autenticado o la sesión expiró
- **Solución**: 
  1. Haz clic en el botón de logout
  2. Vuelve a iniciar sesión
  3. Intenta guardar/publicar nuevamente

### No se muestran diseños en la galería
- **Causa**: No tienes diseños guardados
- **Solución**: Crea y guarda tu primer diseño usando el botón GUARDAR

### No se muestran publicaciones en el foro
- **Causa**: Nadie ha publicado aún
- **Solución**: Sé el primero en publicar usando el botón PUBLICAR

### Error al iniciar sesión: "Invalid login credentials"
- **Causa**: Email o contraseña incorrectos
- **Solución**: 
  - Verifica que estés usando el email correcto
  - Si olvidaste tu contraseña, crea una cuenta nueva
  - Asegúrate de que la contraseña tenga al menos 6 caracteres

## 📊 Estructura de Datos

### Tabla `designs`
```sql
- id (uuid): ID único del diseño (auto-generado)
- user_id (uuid): ID del usuario propietario (automático)
- name (text): Nombre del diseño
- pixel_data (jsonb): Datos de los píxeles en formato JSON
- width (integer): Ancho del canvas
- height (integer): Alto del canvas
- thumbnail (text): Imagen en base64 (miniatura)
- created_at (timestamp): Fecha de creación (automático)
- updated_at (timestamp): Última actualización (automático)
```

### Tabla `community_posts`
```sql
- id (uuid): ID único del post (auto-generado)
- user_id (uuid): ID del usuario autor (automático)
- user_email (text): Email del autor (automático)
- title (text): Título de la publicación
- description (text): Descripción (opcional)
- pixel_data (jsonb): Datos de los píxeles en formato JSON
- width (integer): Ancho del canvas
- height (integer): Alto del canvas
- thumbnail (text): Imagen en base64 (miniatura)
- likes (integer): Número de likes (default: 0)
- views (integer): Número de vistas (default: 0)
- created_at (timestamp): Fecha de publicación (automático)
- updated_at (timestamp): Última actualización (automático)
```

### Tabla `likes`
```sql
- id (uuid): ID único (auto-generado)
- user_id (uuid): ID del usuario (automático)
- post_id (uuid): ID del post
- created_at (timestamp): Fecha del like (automático)
- UNIQUE(user_id, post_id): Un like por usuario por post
```

## 🎯 Próximos Pasos

Después de configurar la base de datos:

1. **Crea diseños** - Experimenta con todas las herramientas
2. **Guarda regularmente** - Usa el botón GUARDAR
3. **Comparte** - Publica tus mejores creaciones en el foro
4. **Explora** - Descubre las creaciones de otros artistas
5. **Dale like** - Apoya a la comunidad

## 💡 Consejos

- **Backup regular**: Exporta tus diseños favoritos como PNG
- **Nombres descriptivos**: Usa nombres claros para tus diseños
- **Thumbnails**: Se generan automáticamente al guardar
- **Performance**: Las tablas tienen índices para búsquedas rápidas
- **Seguridad**: RLS asegura que cada usuario solo vea/modifique sus datos
- **Privacidad**: Tus diseños personales son privados, solo las publicaciones son públicas

## 🌟 Arquitectura del Sistema

### Sistema Actual (100% Supabase Directo)
```
Frontend (React + TypeScript)
    ↓
Supabase Client
    ↓
PostgreSQL Database (Supabase)
    ├── Tablas: designs, community_posts, likes
    ├── Row Level Security (RLS)
    └── Auth integrado
```

### Ventajas
- ✅ **Datos persistentes** - Almacenados en la nube
- ✅ **Multi-dispositivo** - Accede desde cualquier lugar
- ✅ **Sin Edge Functions** - Arquitectura simplificada
- ✅ **Base de datos relacional** - Escalable y robusta
- ✅ **Seguridad automática** - RLS protege tus datos
- ✅ **Tiempo real** - Cambios instantáneos
- ✅ **Sin configuración compleja** - Solo ejecuta el SQL

### Diferencias con el Sistema Anterior

#### Antes (localStorage + Edge Functions)
- ❌ Datos solo en el navegador local
- ❌ Requería desplegar Edge Functions
- ❌ Sistema de fallback complejo
- ❌ Datos no sincronizados entre dispositivos

#### Ahora (Supabase Directo)
- ✅ Datos en la nube, accesibles desde cualquier lugar
- ✅ Sin necesidad de Edge Functions para diseños/comunidad
- ✅ Arquitectura simple y directa
- ✅ Sincronización automática entre dispositivos

## 🔧 Información Técnica

### Conexión a la Base de Datos
La aplicación usa el cliente de Supabase directamente desde el frontend:
- Archivo: `/utils/supabase/client.ts` - Cliente de Supabase
- Archivo: `/utils/supabase/database.ts` - Funciones de base de datos

### Funciones Disponibles
```typescript
// Diseños
- saveDesign() - Guardar un nuevo diseño
- getDesigns() - Obtener todos tus diseños
- deleteDesign() - Eliminar un diseño

// Comunidad
- publishPost() - Publicar en la comunidad
- getCommunityPosts() - Obtener publicaciones (con filtros)
- toggleLike() - Dar/quitar like
- incrementViews() - Incrementar vistas

// Autenticación
- signUp() - Crear cuenta
- signIn() - Iniciar sesión (en LoginPage.tsx)
```

### Seguridad (Row Level Security)
Cada tabla tiene políticas que aseguran:
- ✅ Solo puedes ver tus propios diseños
- ✅ Solo puedes modificar/eliminar tus propios diseños
- ✅ Todos pueden ver publicaciones de la comunidad
- ✅ Solo puedes editar/eliminar tus propias publicaciones
- ✅ Solo puedes dar 1 like por publicación

## 📞 Soporte

Si tienes problemas:

1. **Revisa los logs**:
   - Abre las DevTools del navegador (F12)
   - Ve a la pestaña **Console**
   - Busca mensajes de error en rojo

2. **Verifica Supabase**:
   - Ve a [app.supabase.com](https://app.supabase.com)
   - Abre **Table Editor**
   - Verifica que las tablas existan

3. **Verifica autenticación**:
   - Asegúrate de estar logged in
   - Si hay problemas, haz logout y login nuevamente

4. **Verifica RLS**:
   - Ve a **Authentication > Policies**
   - Asegúrate de que todas las políticas estén habilitadas

---

**¡Listo!** Tu aplicación DreamPixels ahora funciona completamente online con Supabase. 🎉

**Happy Pixel Art!** ⚔✨