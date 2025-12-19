# ⚔ DreamPixels - Pixel Art Editor

Una aplicación web completa de pixel art con autenticación de usuarios, editor profesional, y comunidad integrada.

## ✨ Características Principales

### 🎨 Editor de Pixel Art Profesional
- **Dos modos de uso**:
  - 🌟 **Modo Básico**: 4 herramientas esenciales (Pincel, Borrador, Relleno, Cuentagotas)
  - ⚡ **Modo Profesional**: 7 herramientas completas + paneles de sombreado y capas
- **Herramientas de dibujo**:
  - Pincel y borrador
  - Relleno (bucket fill)
  - Líneas y formas (rectángulos, círculos)
  - Cuentagotas (color picker)
  - Simetría (horizontal, vertical, ambas)
- **Paneles avanzados**:
  - Sistema de capas
  - Panel de sombreado automático
  - Paletas de colores predefinidas
  - Selector de gradientes
- **Canvas ajustable**: Tamaño personalizable (8x8 hasta 128x128)
- **Sistema de zoom**: Control preciso del nivel de zoom
- **Undo/Redo**: Historial completo de cambios

### 🎬 Sistema de Animaciones
- Crear animaciones frame por frame
- Control de FPS (1-30 fps)
- Preview en tiempo real
- Exportar como GIF animado

### 🤖 Asistente de IA
- IA que dibuja realmente en el canvas
- No solo sugerencias - dibujo automático real
- Integración con OpenAI

### 🎵 Integración con Spotify
- Reproductor de Spotify integrado
- CLIENT ID: `fb960c2caead4b6180f7dc5cda669d1a`
- Crea arte mientras escuchas tu música favorita

### 💾 Sistema de Guardado
- **Galería personal**: Guarda diseños ilimitados en la nube
- **Sincronización**: Accede a tus diseños desde cualquier dispositivo
- **Miniaturas automáticas**: Previews generadas al guardar

### 🌐 Foro de la Comunidad
- Publica y comparte tus creaciones
- Sistema de likes (1 por usuario por publicación)
- Contador de vistas automático
- Filtros:
  - 🕐 Recientes
  - 🔥 Populares
  - 📈 Tendencias
- Carga diseños de la comunidad directamente en tu canvas

### 📤 Exportación
- Exportar como PNG
- Exportar como SVG vectorial
- Exportar animaciones como GIF
- Escala personalizable

### 🎯 Sistema de Tabs
- Múltiples proyectos abiertos simultáneamente
- Cambio rápido entre proyectos
- Indicador de cambios sin guardar

### ⌨️ Atajos de Teclado
- Undo: Ctrl/Cmd + Z
- Redo: Ctrl/Cmd + Shift + Z
- Guardar: Ctrl/Cmd + S
- Y muchos más...

### 🌓 Modo Claro/Oscuro
- Toggle entre tema oscuro y claro
- Tema oscuro tipo "dark fantasy" por defecto
- Persistencia de preferencia

## 🗄️ Tecnologías

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Supabase (PostgreSQL)
- **Base de datos**: 
  - Tablas relacionales: `designs`, `community_posts`, `likes`
  - Row Level Security (RLS)
  - Índices optimizados
- **Autenticación**: Supabase Auth
- **Almacenamiento**: Supabase Database (JSONB para pixel data)

## 🚀 Setup

### ⚠️ IMPORTANTE: Configuración de la Base de Datos

**La aplicación NO funcionará hasta que ejecutes el script SQL en Supabase.**

### Pasos de Instalación

#### 1. Configurar Base de Datos en Supabase

1. Ve a tu proyecto en [app.supabase.com](https://app.supabase.com)
2. Abre el **SQL Editor** (menú lateral izquierdo)
3. Copia el contenido del archivo `/SUPABASE_SETUP.sql`
4. Pega el script en el SQL Editor
5. Haz clic en **Run** (o presiona Ctrl/Cmd + Enter)
6. Verás mensajes de confirmación en la consola

#### 2. Verificar Configuración

1. Ve a **Table Editor** en Supabase
2. Verifica que existan 3 tablas:
   - ✅ `designs` - Diseños guardados de usuarios
   - ✅ `community_posts` - Publicaciones del foro
   - ✅ `likes` - Sistema de likes
3. Ve a **Authentication > Policies**
4. Verifica que RLS (Row Level Security) esté habilitado en todas las tablas

#### 3. Usar la Aplicación

1. **Inicia la app** - Si las tablas no están creadas, verás una guía automática
2. **Crea una cuenta** - Sistema de signup integrado
3. **Inicia sesión**
4. **¡Empieza a crear!** - Todas las funciones estarán disponibles

### 🆘 Solución de Problemas

Si ves errores como "Could not find the table 'public.designs'":
- ✅ Ejecuta el script SQL en Supabase
- ✅ Verifica que las tablas existan en Table Editor
- ✅ Recarga la aplicación

Para más detalles, consulta:
- `/SETUP_ONLINE.md` - Guía detallada de configuración
- `/FAQ.md` - Preguntas frecuentes
- `/ARQUITECTURA.md` - Documentación técnica

## 📁 Estructura del Proyecto

```
/
├── App.tsx                      # Componente principal
├── components/
│   ├── PixelEditor.tsx         # Editor principal
│   ├── PixelCanvas.tsx         # Canvas de dibujo
│   ├── ToolPanel.tsx           # Panel de herramientas
│   ├── ColorPanel.tsx          # Selector de colores
│   ├── Gallery.tsx             # Galería personal
│   ├── CommunityForum.tsx      # Foro de la comunidad
│   ├── PublishModal.tsx        # Modal para publicar
│   ├── AnimationPanel.tsx      # Sistema de animaciones
│   ├── AIAssistant.tsx         # Asistente de IA
│   ├── SpotifyPlayer.tsx       # Reproductor Spotify
│   ├── LayerPanel.tsx          # Sistema de capas
│   ├── ShadingPanel.tsx        # Panel de sombreado
│   ├── TabSystem.tsx           # Sistema de tabs
│   ├── ExportMenu.tsx          # Menú de exportación
│   └── ...                     # Otros componentes
├── utils/
│   └── supabase/
│       ├── client.ts           # Cliente de Supabase
│       ├── database.ts         # Funciones de DB
│       └── info.tsx            # Info del proyecto
├── supabase/
│   ├── schema.sql              # Schema de la BD
│   └── functions/server/       # Edge Functions (minimal)
└── styles/
    └── globals.css             # Estilos globales
```

## 🎨 Interfaz

- **Tema**: Dark fantasy inspirado en juegos retro RPG
- **Tipografía**: Fuente pixel art sin tildes para renderizado perfecto
- **Colores**:
  - Primario: `#8b7ab8` (púrpura místico)
  - Acento: `#c9a961` (dorado)
  - Fondo: `#0a0e1a` / `#1a1625`
- **Efectos**: Glow effects, pixel borders, animaciones sutiles

## 🔒 Seguridad

- **Row Level Security (RLS)**: Protege los datos de cada usuario
- **Políticas de acceso**:
  - Solo puedes ver/editar/eliminar tus propios diseños
  - Todos pueden ver publicaciones de la comunidad
  - Solo puedes editar/eliminar tus propias publicaciones
  - 1 like por usuario por publicación

## 📊 Base de Datos

### Tabla `designs`
- Diseños personales del usuario
- Privados (solo visibles para el propietario)
- Campos: id, user_id, name, pixel_data, width, height, thumbnail, timestamps

### Tabla `community_posts`
- Publicaciones compartidas con la comunidad
- Públicas (visibles para todos los usuarios autenticados)
- Campos: id, user_id, user_email, title, description, pixel_data, width, height, thumbnail, likes, views, timestamps

### Tabla `likes`
- Registro de likes de usuarios en publicaciones
- Constraint: 1 like por usuario por publicación
- Campos: id, user_id, post_id, created_at

## 🎮 Modos de Uso

### Modo Básico 🌟
**Perfecto para principiantes**
- 4 herramientas esenciales
- Interfaz limpia y simple
- Sin paneles flotantes
- Ideal para aprender

### Modo Profesional ⚡
**Para artistas avanzados**
- 7 herramientas completas
- Panel de capas
- Panel de sombreado
- Simetría avanzada
- Todas las funcionalidades

**Toggle**: Botón prominente en la interfaz principal

## 📝 Características Sin Tildes

Para mantener la fuente pixel art perfectamente renderizada, toda la interfaz usa texto sin tildes:
- ❌ ~~Configuración~~ → ✅ CONFIGURACION
- ❌ ~~Animación~~ → ✅ ANIMACION
- ❌ ~~Sesión~~ → ✅ SESION

## 🚧 Roadmap

- [ ] Importar imágenes para trazar
- [ ] Más efectos de sombreado
- [ ] Colaboración en tiempo real
- [ ] Más formatos de exportación
- [ ] Sistema de comentarios en publicaciones
- [ ] Búsqueda avanzada en el foro
- [ ] Categorías/tags para publicaciones

## 📄 Licencia

© 2024 DreamPixels - Pixel Art Forge

---

**¡Empieza a crear tus leyendas pixel art!** ⚔✨

Para más información técnica y troubleshooting, consulta `/SETUP_ONLINE.md`