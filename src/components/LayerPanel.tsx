import { useState, useRef } from 'react';
import { Layers, Upload, Eye, EyeOff, Trash2, Image as ImageIcon } from 'lucide-react';

interface LayerPanelProps {
  referenceImage: string | null;
  referenceOpacity: number;
  onReferenceImageChange: (image: string | null) => void;
  onOpacityChange: (opacity: number) => void;
  showReference: boolean;
  onToggleReference: () => void;
}

export function LayerPanel({
  referenceImage,
  referenceOpacity,
  onReferenceImageChange,
  onOpacityChange,
  showReference,
  onToggleReference
}: LayerPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        onReferenceImageChange(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePaste = async () => {
    try {
      // Check if clipboard API is available
      if (!navigator.clipboard || !navigator.clipboard.read) {
        alert('⚠ API de portapapeles no disponible. Usa SUBIR ARCHIVO.');
        return;
      }

      const clipboardItems = await navigator.clipboard.read();
      for (const item of clipboardItems) {
        for (const type of item.types) {
          if (type.startsWith('image/')) {
            const blob = await item.getType(type);
            const reader = new FileReader();
            reader.onload = (event) => {
              const result = event.target?.result as string;
              onReferenceImageChange(result);
            };
            reader.readAsDataURL(blob);
            return;
          }
        }
      }
      alert('⚠ No hay imagen en el portapapeles');
    } catch (error) {
      console.error('Error pasting image:', error);
      // More user-friendly error message
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        alert('⚠ Permisos bloqueados. Usa SUBIR ARCHIVO en su lugar.');
      } else {
        alert('⚠ Error al pegar. Intenta SUBIR ARCHIVO.');
      }
    }
  };

  const handleRemove = () => {
    if (confirm('¿Eliminar imagen de referencia?')) {
      onReferenceImageChange(null);
    }
  };

  return (
    <div className="space-y-3">
      {/* Layer List */}
      <div className="space-y-2">
        {/* Drawing Layer (always visible) */}
        <div className="flex items-center gap-2 p-2 bg-[#2a1f3d] border-2 border-[#8b7ab8]">
          <div className="flex-shrink-0 w-8 h-8 bg-[#0a0e1a] border-2 border-[#4a3f5c] flex items-center justify-center">
            <ImageIcon className="w-4 h-4 text-[#c9a961]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[8px] text-[#d4c5b9] font-bold">DIBUJO</div>
            <div className="text-[6px] text-[#7a7288]">Principal</div>
          </div>
          <Eye className="w-4 h-4 text-[#8b7ab8] flex-shrink-0" />
        </div>

        {/* Reference Layer */}
        <div className={`flex items-center gap-2 p-2 bg-[#2a1f3d] border-2 ${referenceImage ? 'border-[#4a3f5c]' : 'border-[#3a2f4d]'}`}>
          <div className="flex-shrink-0 w-8 h-8 bg-[#0a0e1a] border-2 border-[#4a3f5c] flex items-center justify-center overflow-hidden">
            {referenceImage ? (
              <img 
                src={referenceImage} 
                alt="Reference" 
                className="w-full h-full object-cover"
                style={{ imageRendering: 'pixelated' }}
              />
            ) : (
              <Upload className="w-4 h-4 text-[#7a7288]" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[8px] text-[#d4c5b9]">REF</div>
            <div className="text-[6px] text-[#7a7288] truncate">
              {referenceImage ? 'Cargada' : 'Sin img'}
            </div>
          </div>
          {referenceImage && (
            <>
              <button
                onClick={onToggleReference}
                className="p-1 hover:bg-[#4a3f5c] transition-colors flex-shrink-0"
                title={showReference ? 'Ocultar' : 'Mostrar'}
              >
                {showReference ? (
                  <Eye className="w-4 h-4 text-[#8b7ab8]" />
                ) : (
                  <EyeOff className="w-4 h-4 text-[#7a7288]" />
                )}
              </button>
              <button
                onClick={handleRemove}
                className="p-1 hover:bg-[#cb5a5a] transition-colors flex-shrink-0"
                title="Eliminar"
              >
                <Trash2 className="w-4 h-4 text-[#cb5a5a]" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Upload Controls */}
      {!referenceImage && (
        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="pixel-btn pixel-btn-primary w-full py-1.5 flex items-center justify-center gap-1"
          >
            <Upload className="w-3 h-3" />
            <span className="text-[8px]">SUBIR</span>
          </button>
          <button
            onClick={handlePaste}
            className="pixel-btn pixel-btn-secondary w-full py-1.5 flex items-center justify-center gap-1"
          >
            <ImageIcon className="w-3 h-3" />
            <span className="text-[8px]">PEGAR</span>
          </button>
        </div>
      )}

      {/* Opacity Control */}
      {referenceImage && showReference && (
        <div>
          <label className="text-[8px] text-[#d4c5b9] mb-2 block">
            OPACIDAD: {Math.round(referenceOpacity * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={referenceOpacity * 100}
            onChange={(e) => onOpacityChange(Number(e.target.value) / 100)}
            className="w-full h-2 bg-[#2a1f3d] appearance-none cursor-pointer"
            style={{ accentColor: '#8b7ab8' }}
          />
          <div className="flex justify-between text-[6px] text-[#7a7288] mt-1">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>
      )}

      {/* Info */}
      <div className="pixel-panel p-2 bg-[#2a1f3d]/50">
        <div className="text-[7px] text-[#7a7288] leading-tight">
          {referenceImage ? (
            <>
              💡 Ajusta opacidad para usar como plantilla.
            </>
          ) : (
            <>
              💡 Sube imagen de referencia.
            </>
          )}
        </div>
      </div>
    </div>
  );
}