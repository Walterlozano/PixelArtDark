import { useState, useEffect } from 'react';
import { Music, Play, Pause, SkipForward, SkipBack, X, Search, Volume2, List } from 'lucide-react';

const SPOTIFY_CLIENT_ID = 'fb960c2caead4b6180f7dc5cda669d1a';

interface SpotifyPlayerProps {
  onClose: () => void;
}

interface Track {
  id: string;
  name: string;
  artists: { name: string }[];
  album: {
    images: { url: string }[];
  };
  uri: string;
}

interface Playlist {
  id: string;
  name: string;
  images: { url: string }[];
  tracks: { total: number };
  uri: string;
}

export function SpotifyPlayer({ onClose }: SpotifyPlayerProps) {
  const [activeTab, setActiveTab] = useState<'player' | 'search' | 'playlists'>('player');
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [volume, setVolume] = useState(50);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState(false);

  useEffect(() => {
    // Check for token in URL hash (after redirect)
    const hash = window.location.hash;
    if (hash) {
      const params = new URLSearchParams(hash.substring(1));
      const token = params.get('access_token');
      const expiresIn = params.get('expires_in');
      
      if (token) {
        setAccessToken(token);
        const expiresAt = Date.now() + (parseInt(expiresIn || '3600') * 1000);
        localStorage.setItem('spotify_token', token);
        localStorage.setItem('spotify_token_expires', expiresAt.toString());
        window.history.replaceState({}, document.title, window.location.pathname);
        setTokenError(false);
      }
    } else {
      // Check for stored token
      const stored = localStorage.getItem('spotify_token');
      const expiresAt = localStorage.getItem('spotify_token_expires');
      
      if (stored && expiresAt) {
        if (Date.now() < parseInt(expiresAt)) {
          setAccessToken(stored);
          setTokenError(false);
        } else {
          // Token expired
          localStorage.removeItem('spotify_token');
          localStorage.removeItem('spotify_token_expires');
          setTokenError(true);
        }
      }
    }
  }, []);

  const handleLogin = () => {
    const redirectUri = window.location.origin + window.location.pathname;
    const scopes = [
      'user-read-playback-state',
      'user-modify-playback-state',
      'user-read-currently-playing',
      'streaming',
      'user-read-email',
      'user-read-private',
      'playlist-read-private',
      'playlist-read-collaborative'
    ];
    
    const authUrl = `https://accounts.spotify.com/authorize?` +
      `client_id=${SPOTIFY_CLIENT_ID}&` +
      `response_type=token&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=${encodeURIComponent(scopes.join(' '))}&` +
      `show_dialog=true`;

    window.location.href = authUrl;
  };

  const handleLogout = () => {
    setAccessToken(null);
    localStorage.removeItem('spotify_token');
    localStorage.removeItem('spotify_token_expires');
    setCurrentTrack(null);
    setIsPlaying(false);
    setTokenError(false);
  };

  const handleApiError = (error: any) => {
    console.error('Spotify API Error:', error);
    if (error.status === 401) {
      setTokenError(true);
      handleLogout();
    }
  };

  const togglePlayback = async () => {
    if (!accessToken) return;

    try {
      const endpoint = isPlaying ? 'pause' : 'play';
      const response = await fetch(`https://api.spotify.com/v1/me/player/${endpoint}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      
      if (response.status === 401) {
        handleApiError({ status: 401 });
        return;
      }

      if (response.status === 404) {
        alert('No se encontro un dispositivo activo. Abre Spotify en tu telefono o computadora.');
        return;
      }

      setIsPlaying(!isPlaying);
    } catch (error) {
      console.error('Error toggling playback:', error);
    }
  };

  const skipTrack = async (direction: 'next' | 'previous') => {
    if (!accessToken) return;

    try {
      const response = await fetch(`https://api.spotify.com/v1/me/player/${direction}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (response.status === 401) {
        handleApiError({ status: 401 });
        return;
      }

      setTimeout(() => getCurrentTrack(), 500);
    } catch (error) {
      console.error('Error skipping track:', error);
    }
  };

  const getCurrentTrack = async () => {
    if (!accessToken) return;

    try {
      const response = await fetch('https://api.spotify.com/v1/me/player/currently-playing', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (response.status === 401) {
        handleApiError({ status: 401 });
        return;
      }

      if (response.ok && response.status !== 204) {
        const data = await response.json();
        setCurrentTrack(data.item);
        setIsPlaying(data.is_playing);
      }
    } catch (error) {
      console.error('Error getting current track:', error);
    }
  };

  const searchTracks = async () => {
    if (!accessToken || !searchQuery.trim()) return;

    try {
      const response = await fetch(
        `https://api.spotify.com/v1/search?q=${encodeURIComponent(searchQuery)}&type=track&limit=10`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      if (response.status === 401) {
        handleApiError({ status: 401 });
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.tracks.items);
      }
    } catch (error) {
      console.error('Error searching tracks:', error);
    }
  };

  const playTrack = async (uri: string) => {
    if (!accessToken) return;

    try {
      const response = await fetch('https://api.spotify.com/v1/me/player/play', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          uris: [uri]
        })
      });

      if (response.status === 401) {
        handleApiError({ status: 401 });
        return;
      }

      if (response.status === 404) {
        alert('No se encontro un dispositivo activo. Abre Spotify en tu telefono o computadora.');
        return;
      }

      if (response.ok || response.status === 204) {
        setIsPlaying(true);
        setTimeout(() => getCurrentTrack(), 500);
      }
    } catch (error) {
      console.error('Error playing track:', error);
    }
  };

  const getUserPlaylists = async () => {
    if (!accessToken) return;

    try {
      const response = await fetch('https://api.spotify.com/v1/me/playlists?limit=20', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (response.status === 401) {
        handleApiError({ status: 401 });
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setPlaylists(data.items);
      }
    } catch (error) {
      console.error('Error getting playlists:', error);
    }
  };

  const playPlaylist = async (uri: string) => {
    if (!accessToken) return;

    try {
      const response = await fetch('https://api.spotify.com/v1/me/player/play', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          context_uri: uri
        })
      });

      if (response.status === 401) {
        handleApiError({ status: 401 });
        return;
      }

      if (response.status === 404) {
        alert('No se encontro un dispositivo activo. Abre Spotify en tu telefono o computadora.');
        return;
      }

      if (response.ok || response.status === 204) {
        setIsPlaying(true);
        setTimeout(() => getCurrentTrack(), 500);
      }
    } catch (error) {
      console.error('Error playing playlist:', error);
    }
  };

  const setVolumeLevel = async (newVolume: number) => {
    if (!accessToken) return;

    try {
      await fetch(`https://api.spotify.com/v1/me/player/volume?volume_percent=${newVolume}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      setVolume(newVolume);
    } catch (error) {
      console.error('Error setting volume:', error);
    }
  };

  useEffect(() => {
    if (accessToken) {
      getCurrentTrack();
      const interval = setInterval(getCurrentTrack, 5000);
      return () => clearInterval(interval);
    }
  }, [accessToken]);

  useEffect(() => {
    if (accessToken && activeTab === 'playlists' && playlists.length === 0) {
      getUserPlaylists();
    }
  }, [accessToken, activeTab]);

  return (
    <div className="w-96 pixel-panel max-h-[600px] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b-3 border-[#4a3f5c] bg-[#2a1f3d]">
        <div className="flex items-center gap-2">
          <Music className="w-5 h-5 text-[#c9a961]" />
          <span className="text-[#c9a961] text-[10px] font-bold">SPOTIFY PLAYER</span>
        </div>
        <button onClick={onClose} className="text-[#d4c5b9] hover:text-[#c9a961] transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b-3 border-[#4a3f5c]">
        <button
          onClick={() => setActiveTab('player')}
          className={`pixel-tab flex-1 ${activeTab === 'player' ? 'active' : ''}`}
        >
          <Play className="w-3 h-3 inline-block mr-1" />
          PLAYER
        </button>
        <button
          onClick={() => setActiveTab('search')}
          className={`pixel-tab flex-1 ${activeTab === 'search' ? 'active' : ''}`}
          disabled={!accessToken}
        >
          <Search className="w-3 h-3 inline-block mr-1" />
          BUSCAR
        </button>
        <button
          onClick={() => setActiveTab('playlists')}
          className={`pixel-tab flex-1 ${activeTab === 'playlists' ? 'active' : ''}`}
          disabled={!accessToken}
        >
          <List className="w-3 h-3 inline-block mr-1" />
          LISTAS
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Player Tab */}
        {activeTab === 'player' && (
          <div>
            {!accessToken || tokenError ? (
              <div>
                {/* Large Icon Area */}
                <div className="spotify-icon-area mb-4">
                  <Music className="w-24 h-24 text-[#c9a961] mb-4" style={{
                    filter: 'drop-shadow(0 0 10px rgba(201, 169, 97, 0.5))'
                  }} />
                  <div className="text-center relative z-10">
                    <p className="text-[10px] text-[#c9a961] font-bold mb-1">MUSICA EPICA</p>
                    <p className="text-[8px] text-[#d4c5b9]">PARA TUS AVENTURAS</p>
                  </div>
                </div>

                {tokenError && (
                  <div className="mb-3 p-2 bg-[#8b3a3a] border-2 border-[#ab4a4a] text-center">
                    <p className="text-[8px] text-[#f5f0e8]">⚠ Token expirado. Reconecta Spotify.</p>
                  </div>
                )}

                <button onClick={handleLogin} className="w-full pixel-btn pixel-btn-primary flex items-center justify-center gap-2 mb-2">
                  <Music className="w-4 h-4" />
                  CONECTAR SPOTIFY
                </button>

                <p className="text-[8px] text-[#7a7288] text-center">
                  MUSICA DE BATALLA MIENTRAS FORJAS TU ARTE
                </p>
                
                <div className="mt-4 p-3 bg-[#2a1f3d] border-2 border-[#4a3f5c] text-[7px] text-[#8b7ab8]">
                  <p className="mb-2">📌 INSTRUCCIONES:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Abre Spotify en tu dispositivo</li>
                    <li>Reproduce cualquier cancion</li>
                    <li>Conecta desde aqui para controlar</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div>
                {/* Current Track */}
                {currentTrack ? (
                  <div className="mb-4">
                    <div className="aspect-square bg-[#0a0e1a] border-3 border-[#4a3f5c] mb-3 overflow-hidden">
                      {currentTrack.album?.images?.[0]?.url ? (
                        <img 
                          src={currentTrack.album.images[0].url} 
                          alt={currentTrack.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Music className="w-16 h-16 text-[#4a3f5c]" />
                        </div>
                      )}
                    </div>
                    <div className="p-3 bg-[#2a1f3d] border-3 border-[#4a3f5c]">
                      <p className="text-[9px] text-[#d4c5b9] font-bold mb-1 truncate">
                        {currentTrack.name}
                      </p>
                      <p className="text-[8px] text-[#c9a961] truncate">
                        {currentTrack.artists?.map((a: any) => a.name).join(', ')}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mb-4 p-8 bg-[#2a1f3d] border-3 border-[#4a3f5c] text-center">
                    <Music className="w-12 h-12 text-[#4a3f5c] mx-auto mb-2" />
                    <p className="text-[8px] text-[#7a7288]">No hay reproduccion activa</p>
                    <p className="text-[7px] text-[#7a7288] mt-1">Reproduce algo en Spotify</p>
                  </div>
                )}

                {/* Controls */}
                <div className="flex items-center justify-center gap-3 mb-4">
                  <button
                    onClick={() => skipTrack('previous')}
                    className="pixel-btn pixel-btn-secondary pixel-btn-icon hover:glow-purple"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    onClick={togglePlayback}
                    className="pixel-btn pixel-btn-primary pixel-btn-icon glow-purple"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>
                  <button
                    onClick={() => skipTrack('next')}
                    className="pixel-btn pixel-btn-secondary pixel-btn-icon hover:glow-purple"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                {/* Volume Control */}
                <div className="mb-4 p-3 bg-[#2a1f3d] border-3 border-[#4a3f5c]">
                  <div className="flex items-center gap-2 mb-2">
                    <Volume2 className="w-4 h-4 text-[#c9a961]" />
                    <span className="text-[8px] text-[#d4c5b9]">VOLUMEN: {volume}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={(e) => setVolumeLevel(parseInt(e.target.value))}
                    className="w-full h-2 bg-[#0a0e1a] border-2 border-[#4a3f5c] appearance-none cursor-pointer"
                  />
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full pixel-btn pixel-btn-danger pixel-btn-small"
                >
                  DESCONECTAR
                </button>
              </div>
            )}
          </div>
        )}

        {/* Search Tab */}
        {activeTab === 'search' && accessToken && (
          <div>
            <div className="mb-4 flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && searchTracks()}
                placeholder="Buscar canciones..."
                className="flex-1 px-3 py-2 bg-[#0a0e1a] border-3 border-[#4a3f5c] text-[#d4c5b9] text-[9px] focus:border-[#8b7ab8] outline-none"
              />
              <button
                onClick={searchTracks}
                className="pixel-btn pixel-btn-primary pixel-btn-icon"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {searchResults.map((track) => (
                <div
                  key={track.id}
                  onClick={() => playTrack(track.uri)}
                  className="p-2 bg-[#2a1f3d] border-2 border-[#4a3f5c] hover:border-[#8b7ab8] cursor-pointer transition-colors flex items-center gap-2"
                >
                  {track.album?.images?.[2]?.url && (
                    <img
                      src={track.album.images[2].url}
                      alt={track.name}
                      className="w-10 h-10 border-2 border-[#4a3f5c]"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-[8px] text-[#d4c5b9] font-bold truncate">{track.name}</p>
                    <p className="text-[7px] text-[#8b7ab8] truncate">
                      {track.artists?.map((a) => a.name).join(', ')}
                    </p>
                  </div>
                  <Play className="w-3 h-3 text-[#c9a961] flex-shrink-0" />
                </div>
              ))}
              
              {searchResults.length === 0 && searchQuery && (
                <div className="text-center py-8 text-[#7a7288] text-[8px]">
                  <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No se encontraron resultados</p>
                </div>
              )}
              
              {searchResults.length === 0 && !searchQuery && (
                <div className="text-center py-8 text-[#7a7288] text-[8px]">
                  <Search className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Busca tu musica favorita</p>
                  <p className="mt-1">⚔ Musica epica para pixel art</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Playlists Tab */}
        {activeTab === 'playlists' && accessToken && (
          <div>
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  onClick={() => playPlaylist(playlist.uri)}
                  className="p-3 bg-[#2a1f3d] border-2 border-[#4a3f5c] hover:border-[#8b7ab8] cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {playlist.images?.[0]?.url ? (
                      <img
                        src={playlist.images[0].url}
                        alt={playlist.name}
                        className="w-12 h-12 border-2 border-[#4a3f5c]"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-[#0a0e1a] border-2 border-[#4a3f5c] flex items-center justify-center">
                        <List className="w-6 h-6 text-[#4a3f5c]" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-[9px] text-[#d4c5b9] font-bold truncate mb-1">
                        {playlist.name}
                      </p>
                      <p className="text-[7px] text-[#8b7ab8]">
                        {playlist.tracks.total} canciones
                      </p>
                    </div>
                    <Play className="w-4 h-4 text-[#c9a961] flex-shrink-0" />
                  </div>
                </div>
              ))}
              
              {playlists.length === 0 && (
                <div className="text-center py-8 text-[#7a7288] text-[8px]">
                  <List className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No se encontraron playlists</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}