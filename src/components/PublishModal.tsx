import { useState } from 'react';
import { X, Upload, Sparkles } from 'lucide-react';
import { publishPost } from '../utils/supabase/database';
import { PixelData } from './PixelCanvas';

interface PublishModalProps {
  accessToken: string;
  pixelData: PixelData;
  canvasWidth: number;
  canvasHeight: number;
  onClose: () => void;
  onSuccess?: () => void;
}

export function PublishModal({
  accessToken,
  pixelData,
  canvasWidth,
  canvasHeight,
  onClose,
  onSuccess
}: PublishModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);

  const handlePublish = async () => {
    if (!title.trim()) {
      alert('⚠ TITULO REQUERIDO');
      return;
    }

    if (Object.keys(pixelData).length === 0) {
      alert('⚠ EL CANVAS ESTA VACIO');
      return;
    }

    try {
      setIsPublishing(true);
      
      // Create thumbnail
      const canvas = document.createElement('canvas');
      const size = 4;
      canvas.width = canvasWidth * size;
      canvas.height = canvasHeight * size;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        ctx.fillStyle = '#0a0e1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        Object.entries(pixelData).forEach(([key, color]) => {
          const [x, y] = key.split(',').map(Number);
          ctx.fillStyle = color;
          ctx.fillRect(x * size, y * size, size, size);
        });
      }

      const thumbnail = canvas.toDataURL();

      const result = await publishPost(
        title.trim(),
        description.trim(),
        pixelData,
        canvasWidth,
        canvasHeight,
        thumbnail
      );

      if (result.success) {
        if (onSuccess) {
          onSuccess();
        }
      } else {
        console.error('Error publishing:', result.error);
        alert('⚠ ERROR AL PUBLICAR: ' + result.error);
      }
    } catch (error) {
      console.error('Error publishing:', error);
      alert('⚠ ERROR AL PUBLICAR');
    } finally {
      setIsPublishing(false);
    }
  };

  const generatePreview = (): string => {
    const canvas = document.createElement('canvas');
    const size = 4;
    canvas.width = canvasWidth * size;
    canvas.height = canvasHeight * size;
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-2xl bg-[#1a1625] border-4 border-[#8b7ab8]">
        {/* Header */}
        <div className="bg-[#2a1f3d] border-b-4 border-[#4a3f5c] p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-[#c9a961]" />
            <h2 className="text-[#c9a961] text-sm">⚔ PUBLICAR EN LA COMUNIDAD</h2>
          </div>
          <button onClick={onClose} className="text-[#8b7ab8] hover:text-[#c9a961] transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          {/* Preview */}
          <div className="mb-4">
            <label className="block text-[#c9a961] text-[10px] mb-2 uppercase">PREVIEW</label>
            <div className="bg-[#0a0e1a] border-3 border-[#4a3f5c] p-4 flex items-center justify-center">
              <img
                src={generatePreview()}
                alt="Preview"
                className="max-w-full max-h-[200px]"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
            <p className="text-[#7a7288] text-[8px] mt-2 text-center">
              {canvasWidth}×{canvasHeight}px • {Object.keys(pixelData).length} pixels
            </p>
          </div>

          {/* Title */}
          <div className="mb-4">
            <label className="block text-[#c9a961] text-[10px] mb-2 uppercase">✨ Titulo *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nombre de tu creacion..."
              className="w-full p-3 bg-[#0a0e1a] border-3 border-[#4a3f5c] text-[#d4c5b9] text-[10px] focus:border-[#8b7ab8] transition-colors"
              style={{ fontFamily: 'Arial, sans-serif' }}
              maxLength={100}
            />
            <p className="text-[#7a7288] text-[7px] mt-1">{title.length}/100</p>
          </div>

          {/* Description */}
          <div className="mb-4">
            <label className="block text-[#c9a961] text-[10px] mb-2 uppercase">📜 Descripcion</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Cuentanos sobre tu pixel art..."
              rows={4}
              className="w-full p-3 bg-[#0a0e1a] border-3 border-[#4a3f5c] text-[#d4c5b9] text-[10px] focus:border-[#8b7ab8] transition-colors resize-none"
              style={{ fontFamily: 'Arial, sans-serif' }}
              maxLength={500}
            />
            <p className="text-[#7a7288] text-[7px] mt-1">{description.length}/500</p>
          </div>

          {/* Info */}
          <div className="mb-6 p-3 bg-[#2a1f3d] border-3 border-[#4a3f5c]">
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#8b7ab8] flex-shrink-0 mt-0.5" />
              <p className="text-[#d4c5b9] text-[9px]">
                Tu arte sera compartido en el Foro de la Comunidad. Otros usuarios podran verlo, darle like y cargarlo en su canvas para inspirarse.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={handlePublish}
              disabled={isPublishing || !title.trim()}
              className="pixel-btn pixel-btn-accent flex-1 flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4" />
              {isPublishing ? 'PUBLICANDO...' : 'PUBLICAR'}
            </button>
            <button
              onClick={onClose}
              disabled={isPublishing}
              className="pixel-btn pixel-btn-secondary"
            >
              CANCELAR
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
