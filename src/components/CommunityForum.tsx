import { useState, useEffect } from 'react';
import { X, Heart, MessageCircle, Eye, User, Calendar, Search, TrendingUp, Clock, Users } from 'lucide-react';
import { getCommunityPosts, toggleLike, incrementViews } from '../utils/supabase/database';
import forumBg from 'figma:asset/2c4c197ab9e2b4f490e30e2cddadc2d080d87ca0.png';

interface CommunityPost {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  pixelData: any;
  width: number;
  height: number;
  likes: number;
  views: number;
  user_email: string;
  created_at: string;
  user_liked?: boolean;
}

interface CommunityForumProps {
  accessToken: string;
  onClose: () => void;
  onLoadDesign?: (design: any) => void;
}

export function CommunityForum({ accessToken, onClose, onLoadDesign }: CommunityForumProps) {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);
  const [filter, setFilter] = useState<'recent' | 'popular' | 'trending'>('recent');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadPosts();
  }, [filter]);

  const loadPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getCommunityPosts(filter);
      
      if (result.success && result.posts) {
        setPosts(result.posts);
      } else {
        console.error('Error loading posts:', result.error);
        if (result.error?.includes('Could not find')) {
          setError('Base de datos no configurada. Por favor, recarga la pagina.');
        } else {
          setError(result.error || 'Error al cargar publicaciones');
        }
        setPosts([]);
      }
    } catch (error) {
      console.error('Error loading posts:', error);
      setError('Error al cargar publicaciones');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const result = await toggleLike(postId);
    
    if (result.success) {
      setPosts(posts.map(post => 
        post.id === postId 
          ? { ...post, likes: result.likes || post.likes, user_liked: result.liked }
          : post
      ));
      
      if (selectedPost && selectedPost.id === postId) {
        setSelectedPost({ ...selectedPost, likes: result.likes || selectedPost.likes, user_liked: result.liked });
      }
    }
  };

  const handlePostClick = async (post: CommunityPost) => {
    setSelectedPost(post);
    
    // Increment views
    const result = await incrementViews(post.id);
    
    if (result.success) {
      setPosts(posts.map(p => 
        p.id === post.id 
          ? { ...p, views: result.views || p.views }
          : p
      ));
      
      setSelectedPost({ ...post, views: result.views || post.views });
    }
  };

  const handleLoadToCanvas = () => {
    if (selectedPost && onLoadDesign) {
      onLoadDesign({
        pixelData: selectedPost.pixelData,
        width: selectedPost.width,
        height: selectedPost.height,
        name: selectedPost.title
      });
      onClose();
    }
  };

  const generatePreview = (pixelData: any, width: number, height: number): string => {
    const canvas = document.createElement('canvas');
    const size = 4;
    canvas.width = width * size;
    canvas.height = height * size;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return '';

    ctx.fillStyle = '#0a0e1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    Object.entries(pixelData).forEach(([key, color]) => {
      const [x, y] = key.split(',').map(Number);
      ctx.fillStyle = color as string;
      ctx.fillRect(x * size, y * size, size, size);
    });

    return canvas.toDataURL();
  };

  const filteredPosts = posts.filter(post => 
    post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-6xl h-[90vh] bg-[#0a0e1a] border-4 border-[#8b7ab8] flex flex-col relative overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url(${forumBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            imageRendering: 'pixelated'
          }}
        />

        {/* Header */}
        <div className="relative z-10 bg-[#1a1625] border-b-4 border-[#4a3f5c] p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Users className="w-6 h-6 text-[#c9a961]" />
              <div>
                <h2 className="text-[#c9a961] text-sm">⚔ FORO DE LA COMUNIDAD</h2>
                <p className="text-[#7a7288] text-[8px]">GALERIA DE LEYENDAS PIXEL ART</p>
              </div>
            </div>
            <button onClick={onClose} className="text-[#8b7ab8] hover:text-[#c9a961] transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Filters */}
          <div className="flex gap-2 items-center">
            <div className="flex gap-2 flex-1">
              <button
                onClick={() => setFilter('recent')}
                className={`pixel-btn pixel-btn-small ${filter === 'recent' ? 'pixel-btn-primary' : 'pixel-btn-secondary'}`}
              >
                <Clock className="w-3 h-3 mr-1" />
                RECIENTES
              </button>
              <button
                onClick={() => setFilter('popular')}
                className={`pixel-btn pixel-btn-small ${filter === 'popular' ? 'pixel-btn-primary' : 'pixel-btn-secondary'}`}
              >
                <TrendingUp className="w-3 h-3 mr-1" />
                POPULARES
              </button>
              <button
                onClick={() => setFilter('trending')}
                className={`pixel-btn pixel-btn-small ${filter === 'trending' ? 'pixel-btn-primary' : 'pixel-btn-secondary'}`}
              >
                <Heart className="w-3 h-3 mr-1" />
                TENDENCIAS
              </button>
            </div>

            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-3 h-3 text-[#7a7288]" />
              <input
                type="text"
                placeholder="Buscar creaciones..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#0a0e1a] border-3 border-[#4a3f5c] text-[#d4c5b9] text-[10px] focus:border-[#8b7ab8] transition-colors"
                style={{ fontFamily: 'Arial, sans-serif' }}
              />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="relative z-10 flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-[#8b7ab8] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-[#7a7288] text-[10px]">CARGANDO LEYENDAS...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Users className="w-16 h-16 text-[#4a3f5c] mx-auto mb-4" />
                <p className="text-[#7a7288] text-[10px]">{error}</p>
              </div>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Users className="w-16 h-16 text-[#4a3f5c] mx-auto mb-4" />
                <p className="text-[#7a7288] text-[10px]">NO HAY PUBLICACIONES AUN</p>
                <p className="text-[#7a7288] text-[8px] mt-2">SE EL PRIMERO EN COMPARTIR TU ARTE!</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-[#1a1625] border-3 border-[#4a3f5c] hover:border-[#8b7ab8] transition-all cursor-pointer group"
                  onClick={() => handlePostClick(post)}
                >
                  {/* Thumbnail */}
                  <div className="aspect-square bg-[#0a0e1a] p-4 border-b-3 border-[#4a3f5c] flex items-center justify-center">
                    {post.thumbnail ? (
                      <img
                        src={post.thumbnail}
                        alt={post.title}
                        className="w-full h-full object-contain"
                        style={{ imageRendering: 'pixelated' }}
                      />
                    ) : (
                      <img
                        src={generatePreview(post.pixelData, post.width, post.height)}
                        alt={post.title}
                        className="w-full h-full object-contain"
                        style={{ imageRendering: 'pixelated' }}
                      />
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-3">
                    <h3 className="text-[#c9a961] text-[10px] mb-1 truncate">{post.title}</h3>
                    {post.description && (
                      <p className="text-[#7a7288] text-[8px] mb-2 line-clamp-2">{post.description}</p>
                    )}
                    
                    {/* Meta */}
                    <div className="flex items-center justify-between text-[7px] text-[#7a7288]">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        <span>{post.user_email.split('@')[0]}</span>
                      </div>
                      <span>{post.width}×{post.height}px</span>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-3 mt-2 pt-2 border-t-2 border-[#4a3f5c]">
                      <button
                        onClick={(e) => handleLike(post.id, e)}
                        className={`flex items-center gap-1 text-[8px] transition-colors ${
                          post.user_liked ? 'text-[#cb5a5a]' : 'text-[#7a7288] hover:text-[#cb5a5a]'
                        }`}
                      >
                        <Heart className={`w-3 h-3 ${post.user_liked ? 'fill-current' : ''}`} />
                        {post.likes}
                      </button>
                      <div className="flex items-center gap-1 text-[#7a7288] text-[8px]">
                        <Eye className="w-3 h-3" />
                        {post.views}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detail Modal */}
        {selectedPost && (
          <div className="absolute inset-0 z-20 bg-black/90 flex items-center justify-center p-8">
            <div className="bg-[#1a1625] border-4 border-[#8b7ab8] max-w-4xl w-full max-h-full overflow-y-auto">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-[#c9a961] text-sm mb-2">{selectedPost.title}</h3>
                    <div className="flex items-center gap-4 text-[8px] text-[#7a7288]">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {selectedPost.user_email.split('@')[0]}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(selectedPost.created_at).toLocaleDateString()}
                      </div>
                      <span>{selectedPost.width}×{selectedPost.height}px</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedPost(null)}
                    className="text-[#8b7ab8] hover:text-[#c9a961]"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Image */}
                <div className="bg-[#0a0e1a] border-3 border-[#4a3f5c] p-8 mb-4 flex items-center justify-center">
                  {selectedPost.thumbnail ? (
                    <img
                      src={selectedPost.thumbnail}
                      alt={selectedPost.title}
                      className="max-w-full max-h-[400px]"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  ) : (
                    <img
                      src={generatePreview(selectedPost.pixelData, selectedPost.width, selectedPost.height)}
                      alt={selectedPost.title}
                      className="max-w-full max-h-[400px]"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  )}
                </div>

                {/* Description */}
                {selectedPost.description && (
                  <div className="mb-4">
                    <h4 className="text-[#c9a961] text-[10px] mb-2">DESCRIPCION</h4>
                    <p className="text-[#d4c5b9] text-[9px]">{selectedPost.description}</p>
                  </div>
                )}

                {/* Stats */}
                <div className="flex items-center gap-4 mb-4">
                  <button
                    onClick={(e) => handleLike(selectedPost.id, e)}
                    className={`flex items-center gap-2 py-2 px-4 border-3 text-[10px] transition-colors ${
                      selectedPost.user_liked
                        ? 'bg-[#8b3a3a] border-[#cb5a5a] text-[#f5f0e8]'
                        : 'bg-[#2a1f3d] border-[#4a3f5c] text-[#d4c5b9] hover:border-[#8b7ab8]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${selectedPost.user_liked ? 'fill-current' : ''}`} />
                    {selectedPost.likes} LIKES
                  </button>
                  <div className="flex items-center gap-2 text-[#7a7288] text-[10px]">
                    <Eye className="w-4 h-4" />
                    {selectedPost.views} VISTAS
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={handleLoadToCanvas}
                    className="pixel-btn pixel-btn-primary flex-1"
                  >
                    CARGAR EN CANVAS
                  </button>
                  <button
                    onClick={() => setSelectedPost(null)}
                    className="pixel-btn pixel-btn-secondary"
                  >
                    CERRAR
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}