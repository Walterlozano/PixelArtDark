import { useState, useEffect } from 'react';
import { Users, Image, MessageSquare, Heart, Database, RefreshCw, X, Eye } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface AdminStats {
  totalUsers: number;
  totalDesigns: number;
  totalPosts: number;
  totalLikes: number;
}

interface AdminPanelProps {
  accessToken: string;
  onClose: () => void;
}

export function AdminPanel({ accessToken, onClose }: AdminPanelProps) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [designs, setDesigns] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'designs' | 'posts'>('stats');

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-96e4fb31/admin/stats`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to load admin data');
      }

      const data = await response.json();
      setStats(data.stats);
      setUsers(data.users);
      setDesigns(data.designs);
      setPosts(data.posts);
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderCanvas = (pixelData: number[][], width: number, height: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const color = pixelData[y]?.[x];
        if (color) {
          ctx.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    return canvas.toDataURL();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 overflow-y-auto">
      <div className="min-h-screen p-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="bg-[#1a1625] border-4 border-[#c9a961] mb-4">
            <div className="bg-[#2a1f3d] border-b-4 border-[#4a3f5c] p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Database className="w-6 h-6 text-[#c9a961]" />
                <div>
                  <h2 className="text-[#c9a961] text-sm">PANEL DE ADMINISTRACION</h2>
                  <p className="text-[#8b7ab8] text-[9px]">PixelDataAdmin - Control Total</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={loadAdminData}
                  disabled={loading}
                  className="pixel-btn pixel-btn-secondary text-[8px] flex items-center gap-1"
                >
                  <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                  ACTUALIZAR
                </button>
                <button onClick={onClose} className="text-[#8b7ab8] hover:text-[#c9a961] transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b-4 border-[#4a3f5c]">
              <button
                onClick={() => setActiveTab('stats')}
                className={`flex-1 p-3 text-[9px] transition-colors ${
                  activeTab === 'stats'
                    ? 'bg-[#2a1f3d] text-[#c9a961] border-b-4 border-[#c9a961]'
                    : 'bg-[#1a1625] text-[#8b7ab8] hover:bg-[#2a1f3d]'
                }`}
              >
                ESTADISTICAS
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`flex-1 p-3 text-[9px] transition-colors ${
                  activeTab === 'users'
                    ? 'bg-[#2a1f3d] text-[#c9a961] border-b-4 border-[#c9a961]'
                    : 'bg-[#1a1625] text-[#8b7ab8] hover:bg-[#2a1f3d]'
                }`}
              >
                USUARIOS ({users.length})
              </button>
              <button
                onClick={() => setActiveTab('designs')}
                className={`flex-1 p-3 text-[9px] transition-colors ${
                  activeTab === 'designs'
                    ? 'bg-[#2a1f3d] text-[#c9a961] border-b-4 border-[#c9a961]'
                    : 'bg-[#1a1625] text-[#8b7ab8] hover:bg-[#2a1f3d]'
                }`}
              >
                DISENOS ({designs.length})
              </button>
              <button
                onClick={() => setActiveTab('posts')}
                className={`flex-1 p-3 text-[9px] transition-colors ${
                  activeTab === 'posts'
                    ? 'bg-[#2a1f3d] text-[#c9a961] border-b-4 border-[#c9a961]'
                    : 'bg-[#1a1625] text-[#8b7ab8] hover:bg-[#2a1f3d]'
                }`}
              >
                POSTS ({posts.length})
              </button>
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="bg-[#1a1625] border-4 border-[#4a3f5c] p-12 flex flex-col items-center justify-center">
              <div className="w-12 h-12 border-4 border-[#8b7ab8] border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-[#8b7ab8] text-xs">CARGANDO DATOS...</p>
            </div>
          ) : (
            <>
              {/* Stats Tab */}
              {activeTab === 'stats' && stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-[#1a1625] border-4 border-[#4a3f5c] p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-[#2a1f3d] border-3 border-[#8b7ab8] flex items-center justify-center">
                        <Users className="w-6 h-6 text-[#8b7ab8]" />
                      </div>
                      <div>
                        <p className="text-[#8b7ab8] text-[8px]">USUARIOS</p>
                        <p className="text-[#c9a961] text-xl">{stats.totalUsers}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#1a1625] border-4 border-[#4a3f5c] p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-[#2a1f3d] border-3 border-[#8b7ab8] flex items-center justify-center">
                        <Image className="w-6 h-6 text-[#8b7ab8]" />
                      </div>
                      <div>
                        <p className="text-[#8b7ab8] text-[8px]">DISENOS</p>
                        <p className="text-[#c9a961] text-xl">{stats.totalDesigns}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#1a1625] border-4 border-[#4a3f5c] p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-[#2a1f3d] border-3 border-[#8b7ab8] flex items-center justify-center">
                        <MessageSquare className="w-6 h-6 text-[#8b7ab8]" />
                      </div>
                      <div>
                        <p className="text-[#8b7ab8] text-[8px]">POSTS</p>
                        <p className="text-[#c9a961] text-xl">{stats.totalPosts}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#1a1625] border-4 border-[#4a3f5c] p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-[#2a1f3d] border-3 border-[#8b7ab8] flex items-center justify-center">
                        <Heart className="w-6 h-6 text-[#8b7ab8]" />
                      </div>
                      <div>
                        <p className="text-[#8b7ab8] text-[8px]">LIKES TOTALES</p>
                        <p className="text-[#c9a961] text-xl">{stats.totalLikes}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Users Tab */}
              {activeTab === 'users' && (
                <div className="bg-[#1a1625] border-4 border-[#4a3f5c]">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-[#2a1f3d] border-b-4 border-[#4a3f5c]">
                          <th className="text-left p-3 text-[#c9a961] text-[9px]">EMAIL</th>
                          <th className="text-left p-3 text-[#c9a961] text-[9px]">NOMBRE</th>
                          <th className="text-left p-3 text-[#c9a961] text-[9px]">ROL</th>
                          <th className="text-left p-3 text-[#c9a961] text-[9px]">CREADO</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user, index) => (
                          <tr key={user.id} className={`border-b-2 border-[#2a1f3d] ${index % 2 === 0 ? 'bg-[#0a0e1a]' : 'bg-[#1a1625]'}`}>
                            <td className="p-3 text-[#d4c5b9] text-[9px]">{user.email}</td>
                            <td className="p-3 text-[#d4c5b9] text-[9px]">{user.user_metadata?.name || '-'}</td>
                            <td className="p-3 text-[9px]">
                              {user.user_metadata?.role === 'admin' ? (
                                <span className="text-[#c9a961] bg-[#2a1f3d] px-2 py-1 border-2 border-[#c9a961]">ADMIN</span>
                              ) : (
                                <span className="text-[#8b7ab8]">USUARIO</span>
                              )}
                            </td>
                            <td className="p-3 text-[#8b7ab8] text-[9px]">
                              {new Date(user.created_at).toLocaleDateString('es-ES')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Designs Tab */}
              {activeTab === 'designs' && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                  {designs.map((design) => (
                    <div key={design.id} className="bg-[#1a1625] border-4 border-[#4a3f5c] p-3">
                      <div className="aspect-square bg-[#0a0e1a] border-3 border-[#2a1f3d] mb-2 relative overflow-hidden">
                        {design.thumbnail ? (
                          <img src={design.thumbnail} alt={design.name} className="w-full h-full object-contain image-pixelated" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Image className="w-8 h-8 text-[#4a3f5c]" />
                          </div>
                        )}
                      </div>
                      <p className="text-[#d4c5b9] text-[8px] mb-1 truncate">{design.name}</p>
                      <p className="text-[#8b7ab8] text-[7px]">{design.width}x{design.height}</p>
                      <p className="text-[#8b7ab8] text-[7px]">{new Date(design.created_at).toLocaleDateString('es-ES')}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Posts Tab */}
              {activeTab === 'posts' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {posts.map((post) => (
                    <div key={post.id} className="bg-[#1a1625] border-4 border-[#4a3f5c] p-4">
                      <div className="aspect-square bg-[#0a0e1a] border-3 border-[#2a1f3d] mb-3 relative overflow-hidden">
                        {post.thumbnail ? (
                          <img src={post.thumbnail} alt={post.title} className="w-full h-full object-contain image-pixelated" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Image className="w-8 h-8 text-[#4a3f5c]" />
                          </div>
                        )}
                      </div>
                      <h3 className="text-[#c9a961] text-[10px] mb-1 truncate">{post.title}</h3>
                      {post.description && (
                        <p className="text-[#d4c5b9] text-[8px] mb-2 line-clamp-2">{post.description}</p>
                      )}
                      <div className="flex items-center justify-between text-[#8b7ab8] text-[7px]">
                        <span>{post.user_email}</span>
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1">
                            <Heart className="w-3 h-3" />
                            {post.likes}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            {post.views}
                          </span>
                        </div>
                      </div>
                      <p className="text-[#8b7ab8] text-[7px] mt-1">
                        {new Date(post.created_at).toLocaleDateString('es-ES')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
