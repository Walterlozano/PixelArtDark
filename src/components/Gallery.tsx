import { useState, useEffect } from 'react';
import { Image, Loader2, Trash2, X } from 'lucide-react';
import { getDesigns, deleteDesign, Design as DBDesign } from '../utils/supabase/database';
import { PixelData } from './PixelCanvas';

interface Design {
  id: string;
  name: string;
  pixelData: PixelData;
  width: number;
  height: number;
  thumbnail: string;
  createdAt: string;
  updatedAt: string;
}

interface GalleryProps {
  accessToken: string;
  onLoadDesign: (design: Design) => void;
  onClose: () => void;
}

export function Gallery({ accessToken, onLoadDesign, onClose }: GalleryProps) {
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDesigns = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getDesigns();
      
      if (result.success && result.designs) {
        // Convert database format to component format
        const convertedDesigns: Design[] = result.designs.map(d => ({
          id: d.id,
          name: d.name,
          pixelData: d.pixel_data,
          width: d.width,
          height: d.height,
          thumbnail: d.thumbnail,
          createdAt: d.created_at,
          updatedAt: d.updated_at
        }));
        setDesigns(convertedDesigns);
      } else {
        console.error('Error fetching designs:', result.error);
        if (result.error?.includes('Could not find')) {
          setError('Base de datos no configurada. Por favor, recarga la pagina.');
        } else {
          setError(result.error || 'Error al cargar diseños');
        }
      }
    } catch (error) {
      console.error('Error fetching designs:', error);
      setError('Error al cargar diseños');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDesigns();
  }, []);

  const handleDelete = async (designId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm('⚔ ¿ELIMINAR ESTA LEYENDA?')) return;

    try {
      const result = await deleteDesign(designId);
      
      if (result.success) {
        setDesigns(designs.filter(d => d.id !== designId));
      } else {
        console.error('Error deleting design:', result.error);
        alert('⚠ ERROR AL ELIMINAR');
      }
    } catch (error) {
      console.error('Error deleting design:', error);
      alert('⚠ ERROR AL ELIMINAR');
    }
  };

  const generateThumbnail = (pixelData: PixelData, width: number, height: number): string => {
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
      ctx.fillStyle = color;
      ctx.fillRect(x * size, y * size, size, size);
    });

    return canvas.toDataURL();
  };

  return (
    <div className="pixel-panel max-h-[600px] flex flex-col">
      <div className="pixel-panel-header flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Image className="w-4 h-4" />
          <span>📜 GALERÍA ({designs.length})</span>
        </div>
        <button onClick={onClose} className="hover:text-[#c9a961] transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 overflow-y-auto flex-1">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-[#8b7ab8]" />
          </div>
        ) : error ? (
          <div className="text-center py-8 text-[#7a7288] text-[8px]">
            <p>⚠ {error}</p>
          </div>
        ) : designs.length === 0 ? (
          <div className="text-center py-8 text-[#7a7288] text-[8px]">
            <p>⚔ NO HAY LEYENDAS</p>
            <p className="mt-2">FORJA Y GUARDA TU PRIMERA CREACIÓN</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {designs.map((design) => (
              <div
                key={design.id}
                className="relative group cursor-pointer border-4 border-[#4a3f5c] hover:border-[#8b7ab8] transition-all overflow-hidden bg-[#0a0e1a]"
                onClick={() => onLoadDesign(design)}
              >
                <div className="aspect-square p-2 flex items-center justify-center">
                  {design.thumbnail ? (
                    <img
                      src={design.thumbnail}
                      alt={design.name}
                      className="w-full h-full object-contain"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  ) : (
                    <img
                      src={generateThumbnail(design.pixelData, design.width, design.height)}
                      alt={design.name}
                      className="w-full h-full object-contain"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  )}
                </div>
                <div className="p-2 bg-[#1a1625] border-t-3 border-[#4a3f5c]">
                  <p className="text-[8px] text-[#d4c5b9] truncate">
                    {design.name}
                  </p>
                  <p className="text-[6px] text-[#c9a961]">
                    {design.width}×{design.height} PX
                  </p>
                </div>
                <button
                  onClick={(e) => handleDelete(design.id, e)}
                  className="absolute top-1 right-1 p-1 bg-[#8b3a3a] text-[#f5f0e8] border-2 border-[#6b2a2a] opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#9b4a4a]"
                  title="ELIMINAR"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}