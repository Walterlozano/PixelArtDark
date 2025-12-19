# 🏗️ Arquitectura de DreamPixels

## 📐 Arquitectura Actual

DreamPixels utiliza una arquitectura moderna de 3 capas completamente basada en Supabase:

```
┌─────────────────────────────────────┐
│  Frontend (React + TypeScript)      │
│  - Components                        │
│  - UI/UX                             │
│  - Client-side logic                 │
└─────────────┬───────────────────────┘
              │
              │ Supabase Client SDK
              │
┌─────────────▼───────────────────────┐
│  Supabase Platform                  │
│  ┌─────────────────────────────┐    │
│  │ PostgreSQL Database         │    │
│  │ - designs table             │    │
│  │ - community_posts table     │    │
│  │ - likes table               │    │
│  │ - Row Level Security (RLS)  │    │
│  └─────────────────────────────┘    │
│  ┌─────────────────────────────┐    │
│  │ Authentication              │    │
│  │ - User management           │    │
│  │ - Session handling          │    │
│  │ - JWT tokens                │    │
│  └─────────────────────────────┘    │
└─────────────────────────────────────┘
```

## 🔄 Evolución de la Arquitectura

### Version 1.0 (Antigua)
```
Frontend → Edge Functions → KV Store
          ↓
       Auth (Supabase)
```

**Problemas**:
- ❌ Dependencia de Edge Functions desplegadas
- ❌ Sistema de fallback a localStorage complejo
- ❌ Doble mantenimiento (código frontend + backend)
- ❌ Latencia adicional por pasar por Edge Functions
- ❌ Debugging más difícil

### Version 2.0 (Actual)
```
Frontend → Supabase Client → PostgreSQL + Auth
```

**Ventajas**:
- ✅ Comunicación directa con la base de datos
- ✅ Sin dependencias de Edge Functions
- ✅ Código más simple y mantenible
- ✅ Menor latencia
- ✅ RLS automático para seguridad
- ✅ Debugging más fácil
- ✅ Escalabilidad mejorada

## 📦 Componentes Principales

### Frontend (`/components`)

#### Editor Core
- **PixelEditor.tsx**: Componente principal que orquesta todo
- **PixelCanvas.tsx**: Canvas de dibujo interactivo
- **ToolPanel.tsx**: Panel de herramientas de dibujo
- **ColorPanel.tsx**: Selector de colores

#### Funcionalidades Avanzadas
- **AnimationPanel.tsx**: Sistema de frames y animaciones
- **LayerPanel.tsx**: Sistema de capas
- **ShadingPanel.tsx**: Herramientas de sombreado
- **TabSystem.tsx**: Múltiples proyectos simultáneos
- **AIAssistant.tsx**: Asistente de IA para dibujo

#### Almacenamiento y Comunidad
- **Gallery.tsx**: Galería personal de diseños
- **CommunityForum.tsx**: Foro público
- **PublishModal.tsx**: Publicar diseños

#### Integraciones
- **SpotifyPlayer.tsx**: Reproductor de Spotify
- **ExportMenu.tsx**: Exportación en múltiples formatos

### Database Layer (`/utils/supabase`)

#### database.ts
Funciones principales de acceso a datos:

**Diseños Personales**:
```typescript
saveDesign(name, pixelData, width, height, thumbnail)
getDesigns()
deleteDesign(designId)
```

**Comunidad**:
```typescript
publishPost(title, description, pixelData, width, height, thumbnail)
getCommunityPosts(filter: 'recent' | 'popular' | 'trending')
toggleLike(postId)
incrementViews(postId)
```

**Autenticación**:
```typescript
signUp(email, password, name)
// signIn se maneja directamente en LoginPage.tsx con supabase.auth
```

#### client.ts
Cliente de Supabase configurado y exportado para uso en toda la app.

#### info.tsx
Información del proyecto (projectId, publicAnonKey) inyectada automáticamente.

### Database Schema (`/supabase/schema.sql`)

#### Tabla: `designs`
```sql
id          uuid PRIMARY KEY
user_id     uuid REFERENCES auth.users
name        text
pixel_data  jsonb
width       integer
height      integer
thumbnail   text
created_at  timestamptz
updated_at  timestamptz
```

**Índices**:
- `designs_user_id_idx` - Para búsquedas rápidas por usuario
- `designs_updated_at_idx` - Para ordenar por fecha

**RLS Policies**:
- Users can view their own designs
- Users can insert their own designs
- Users can update their own designs
- Users can delete their own designs

#### Tabla: `community_posts`
```sql
id          uuid PRIMARY KEY
user_id     uuid REFERENCES auth.users
user_email  text
title       text
description text
pixel_data  jsonb
width       integer
height      integer
thumbnail   text
likes       integer DEFAULT 0
views       integer DEFAULT 0
created_at  timestamptz
updated_at  timestamptz
```

**Índices**:
- `community_posts_user_id_idx` - Por usuario
- `community_posts_created_at_idx` - Por fecha
- `community_posts_likes_idx` - Por likes (para filtro popular)

**RLS Policies**:
- Anyone authenticated can view posts
- Users can insert their own posts
- Users can update their own posts
- Users can delete their own posts

#### Tabla: `likes`
```sql
id          uuid PRIMARY KEY
user_id     uuid REFERENCES auth.users
post_id     uuid REFERENCES community_posts
created_at  timestamptz
UNIQUE(user_id, post_id)
```

**Constraint**:
- Un usuario solo puede dar 1 like por publicación

**Índices**:
- `likes_user_id_idx` - Por usuario
- `likes_post_id_idx` - Por post

**RLS Policies**:
- Users can view all likes
- Users can insert their own likes
- Users can delete their own likes

## 🔐 Seguridad

### Row Level Security (RLS)

Todas las tablas tienen RLS habilitado, lo que significa:

1. **Aislamiento automático**: Los usuarios solo ven sus propios datos en `designs`
2. **Compartición controlada**: Todos pueden ver `community_posts`, pero solo editar los propios
3. **Integridad de datos**: No se pueden manipular likes de otros usuarios

### Ejemplo de Política RLS
```sql
CREATE POLICY "Users can view their own designs"
  ON designs FOR SELECT
  USING (auth.uid() = user_id);
```

Esta política asegura que cuando un usuario hace:
```typescript
await supabase.from('designs').select('*')
```

Automáticamente solo recibe sus propios diseños, **sin necesidad de filtrar manualmente**.

### Autenticación

- **JWT Tokens**: Supabase maneja sesiones con JWT
- **Sesiones persistentes**: Las sesiones se mantienen entre recargas
- **Logout seguro**: Invalidación de tokens
- **Email confirmación**: Configurado para auto-confirmar (no requiere email server)

## 🚀 Flujo de Datos

### Guardar un Diseño

```
Usuario dibuja en canvas
      ↓
Presiona "GUARDAR"
      ↓
Se abre diálogo para nombre
      ↓
Frontend llama saveDesign()
      ↓
database.ts verifica autenticación
      ↓
Supabase Client inserta en tabla designs
      ↓
RLS verifica que user_id = auth.uid()
      ↓
PostgreSQL guarda el registro
      ↓
Supabase devuelve el diseño guardado
      ↓
Frontend muestra confirmación
```

### Publicar en Comunidad

```
Usuario dibuja en canvas
      ↓
Presiona "PUBLICAR"
      ↓
Se abre PublishModal
      ↓
Usuario llena título y descripción
      ↓
Presiona "PUBLICAR"
      ↓
Frontend genera thumbnail
      ↓
Frontend llama publishPost()
      ↓
database.ts verifica autenticación
      ↓
Supabase Client inserta en community_posts
      ↓
RLS verifica que user_id = auth.uid()
      ↓
PostgreSQL guarda la publicación
      ↓
Supabase devuelve la publicación
      ↓
Frontend cierra modal y muestra confirmación
```

### Ver Foro de la Comunidad

```
Usuario abre Community Forum
      ↓
Frontend llama getCommunityPosts('recent')
      ↓
database.ts hace 2 queries en paralelo:
  1. SELECT * FROM community_posts ORDER BY created_at DESC
  2. SELECT post_id FROM likes WHERE user_id = current_user
      ↓
RLS permite ver todas las publicaciones
RLS solo permite ver likes del usuario
      ↓
database.ts combina resultados
      ↓
Agrega flag user_liked a cada post
      ↓
Devuelve array de posts
      ↓
Frontend renderiza la lista
```

### Dar Like

```
Usuario presiona corazón
      ↓
Frontend llama toggleLike(postId)
      ↓
database.ts verifica si ya existe like:
  - SELECT FROM likes WHERE user_id AND post_id
      ↓
Si existe:
  - DELETE like
  - UPDATE post SET likes = likes - 1
Si no existe:
  - INSERT like
  - UPDATE post SET likes = likes + 1
      ↓
RLS verifica permisos en cada operación
      ↓
Devuelve nuevo estado (liked, likes count)
      ↓
Frontend actualiza UI inmediatamente
```

## 📊 Optimizaciones

### Índices de Base de Datos

Todos los índices están optimizados para las queries más comunes:

1. **Búsqueda de diseños por usuario**: `designs_user_id_idx`
2. **Ordenar por fecha**: `designs_updated_at_idx`, `community_posts_created_at_idx`
3. **Ordenar por popularidad**: `community_posts_likes_idx`
4. **Verificar likes**: `likes_user_id_idx`, `likes_post_id_idx`

### Queries Optimizadas

**Trending Posts** (filtro de tendencias):
```sql
SELECT * FROM community_posts
WHERE created_at >= NOW() - INTERVAL '7 days'
ORDER BY likes DESC
```

**User's Liked Posts** (verificar likes del usuario):
```sql
SELECT post_id FROM likes
WHERE user_id = current_user_id
```

### Formato de Datos

**pixel_data** se almacena como JSONB:
```json
{
  "0,0": "#8b7ab8",
  "1,0": "#c9a961",
  "0,1": "#ffffff"
}
```

Ventajas de JSONB:
- ✅ Búsquedas eficientes
- ✅ Indexación posible
- ✅ Compresión automática
- ✅ Validación de estructura

## 🔧 Edge Functions (Minimal)

El servidor Edge Function (`/supabase/functions/server/index.tsx`) ahora solo provee:

1. **Health check**: `/make-server-96e4fb31/health`
   - Verificar que el servidor esté activo
   - Usado para monitoreo

**Nota**: Las Edge Functions ya NO se usan para:
- ❌ Guardar/obtener diseños
- ❌ Publicar en comunidad
- ❌ Likes/vistas
- ❌ Autenticación (excepto signup si se quisiera usar el endpoint)

Todo eso ahora se hace directamente desde el frontend con el cliente de Supabase.

## 🎯 Beneficios de la Arquitectura Actual

### Para el Usuario
- ⚡ **Más rápido**: Sin latencia de Edge Functions
- 🔒 **Más seguro**: RLS automático
- 📱 **Multi-dispositivo**: Acceso desde cualquier lugar
- 🔄 **Sincronización**: Datos siempre actualizados

### Para el Desarrollador
- 🛠️ **Más simple**: Menos código que mantener
- 🐛 **Más fácil de debuggear**: Logs claros en console
- 📈 **Más escalable**: PostgreSQL es altamente escalable
- 🚀 **Más rápido de desarrollar**: Sin necesidad de desplegar backend

### Para el Sistema
- 💪 **Más robusto**: Base de datos relacional vs KV store
- 🔍 **Más flexible**: Queries complejas posibles
- 📊 **Más analizable**: Datos estructurados
- 🔐 **Más seguro**: RLS en capa de base de datos

## 📈 Escalabilidad

### Capacidad Actual (Plan Gratuito de Supabase)
- 500 MB de base de datos
- 1 GB de transferencia de archivos
- 50,000 usuarios activos mensuales
- 500,000 edge function invocations (aunque ya no se usan mucho)

### Plan de Crecimiento
Si la app crece, es fácil escalar:
1. Upgrade al plan Pro de Supabase ($25/mes)
2. Índices adicionales para queries específicas
3. Caching con React Query
4. CDN para thumbnails (si se guardaran como archivos)

## 🧪 Testing

### Verificar la Arquitectura

1. **Test de Autenticación**:
   ```
   1. Registrarse
   2. Verificar que se cree el usuario en Supabase
   3. Login con credenciales
   4. Verificar que se obtenga el token
   ```

2. **Test de RLS**:
   ```
   1. Usuario A guarda un diseño
   2. Usuario B no debe verlo en su galería
   3. Usuario A debe verlo en su galería
   ```

3. **Test de Comunidad**:
   ```
   1. Usuario A publica un diseño
   2. Usuario B debe verlo en el foro
   3. Usuario B puede dar like
   4. Usuario A ve el like incrementado
   ```

## 📚 Referencias

- [Supabase Docs](https://supabase.com/docs)
- [PostgreSQL JSONB](https://www.postgresql.org/docs/current/datatype-json.html)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase Auth](https://supabase.com/docs/guides/auth)

---

**Arquitectura diseñada para simplicidad, velocidad y seguridad.** 🏗️⚡🔒
