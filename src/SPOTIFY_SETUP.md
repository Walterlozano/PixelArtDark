# 🎵 Configuracion de Spotify para DreamPixels

## ⚔️ Cliente ID Actual
**CLIENT_ID:** `fb960c2caead4b6180f7dc5cda669d1a`

## 📋 Configuracion en Spotify Developer Dashboard

Para que la integracion funcione correctamente, necesitas configurar tu aplicacion en el [Spotify Developer Dashboard](https://developer.spotify.com/dashboard):

### 1. Accede al Dashboard
1. Ve a: https://developer.spotify.com/dashboard
2. Inicia sesion con tu cuenta de Spotify
3. Encuentra tu aplicacion con el CLIENT_ID: `fb960c2caead4b6180f7dc5cda669d1a`

### 2. Configurar Redirect URIs
En la configuracion de tu aplicacion, necesitas agregar las siguientes **Redirect URIs**:

```
http://localhost:5173/
http://localhost:5173
https://your-production-domain.com/
https://your-production-domain.com
```

**IMPORTANTE:** 
- Agrega AMBAS versiones (con y sin barra final `/`)
- Agrega tanto la URL de desarrollo (localhost) como la de produccion
- Si usas un dominio diferente, agregalo aqui

### 3. Guardar Cambios
- Haz clic en "Save" o "Guardar" en el dashboard
- Los cambios pueden tardar unos minutos en aplicarse

## 🎮 Como Usar Spotify en DreamPixels

### Conectar tu Cuenta:
1. Haz clic en el boton **"MUSICA"** en la barra inferior
2. Haz clic en **"CONECTAR SPOTIFY"**
3. Inicia sesion con tu cuenta de Spotify (requiere Spotify Premium)
4. Autoriza la aplicacion

### Requisitos:
- ✅ Cuenta de Spotify Premium (necesaria para controlar la reproduccion)
- ✅ Tener Spotify abierto en algun dispositivo (app de escritorio, movil, o web)
- ✅ Estar reproduciendo musica en Spotify

### Funcionalidades Disponibles:

#### 📻 **Player Tab**
- Ver la cancion actual que estas reproduciendo
- Controles de Play/Pause
- Saltar a siguiente/anterior cancion
- Control de volumen

#### 🔍 **Buscar Tab**
- Buscar cualquier cancion en Spotify
- Reproducir canciones directamente desde la busqueda
- Ver caratulas de albums

#### 📜 **Listas Tab**
- Ver todas tus playlists de Spotify
- Reproducir playlists completas
- Acceso rapido a tu musica favorita

## 🔧 Solucion de Problemas

### Error: "Invalid client" o "Redirect URI mismatch"
**Solucion:** Verifica que hayas agregado correctamente las Redirect URIs en el Spotify Dashboard.

### Error: "No active device found"
**Solucion:** 
1. Abre la app de Spotify en tu telefono o computadora
2. Reproduce cualquier cancion
3. Vuelve a intentar desde DreamPixels

### Token Expirado
**Solucion:** 
- Los tokens expiran despues de 1 hora
- Simplemente haz clic en "CONECTAR SPOTIFY" nuevamente para renovar

### No puedo controlar la reproduccion
**Solucion:**
- Necesitas Spotify Premium para controlar la reproduccion
- La cuenta gratuita solo permite ver que esta sonando

## 🎨 Integracion con DreamPixels

La musica de Spotify esta diseñada para complementar tu experiencia de pixel art:

- 🎵 Reproduce musica epica mientras creas
- ⚔️ Controla la musica sin salir del editor
- 🎨 Interfaz pixel art coherente con el tema dark fantasy
- 🔮 Gestion de token automatica con expiracion

## 📚 API de Spotify Utilizada

La aplicacion usa los siguientes endpoints de la API de Spotify:

- `GET /v1/me/player/currently-playing` - Obtener cancion actual
- `PUT /v1/me/player/play` - Reproducir
- `PUT /v1/me/player/pause` - Pausar
- `POST /v1/me/player/next` - Siguiente cancion
- `POST /v1/me/player/previous` - Cancion anterior
- `PUT /v1/me/player/volume` - Control de volumen
- `GET /v1/search` - Buscar canciones
- `GET /v1/me/playlists` - Obtener playlists del usuario

## 🛡️ Permisos Solicitados

La aplicacion solicita los siguientes scopes:

- `user-read-playback-state` - Ver estado de reproduccion
- `user-modify-playback-state` - Controlar reproduccion
- `user-read-currently-playing` - Ver cancion actual
- `streaming` - Reproducir musica
- `user-read-email` - Identificar usuario
- `user-read-private` - Informacion basica de perfil
- `playlist-read-private` - Acceder a playlists privadas
- `playlist-read-collaborative` - Acceder a playlists colaborativas

## 🎉 Listo!

Una vez configurado, disfruta de tu musica favorita mientras creas pixel art epico! ⚔️🎨🎵
