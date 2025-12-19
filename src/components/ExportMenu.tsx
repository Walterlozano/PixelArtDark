import { useState } from 'react';
import { X, Download } from 'lucide-react';
import { PixelData } from './PixelCanvas';

interface Frame {
  id: string;
  pixelData: PixelData;
  name: string;
}

interface ExportMenuProps {
  onClose: () => void;
  pixelData: PixelData;
  canvasWidth: number;
  canvasHeight: number;
  frames?: Frame[];
  fps?: number;
}

export function ExportMenu({ onClose, pixelData, canvasWidth, canvasHeight, frames = [], fps = 8 }: ExportMenuProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportScale, setExportScale] = useState(10);

  const renderFrameToCanvas = (frameData: PixelData, scale: number): HTMLCanvasElement => {
    const canvas = document.createElement('canvas');
    canvas.width = canvasWidth * scale;
    canvas.height = canvasHeight * scale;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return canvas;

    ctx.fillStyle = '#0a0e1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    Object.entries(frameData).forEach(([key, color]) => {
      const [x, y] = key.split(',').map(Number);
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    });

    return canvas;
  };

  // STATIC IMAGE EXPORTS
  const exportAsPNG = () => {
    setIsExporting(true);
    try {
      const canvas = renderFrameToCanvas(pixelData, exportScale);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pixel_art_${canvasWidth}x${canvasHeight}_${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
        alert('✅ PNG EXPORTADO!');
      });
    } catch (error) {
      console.error('Error exporting PNG:', error);
      alert('❌ ERROR AL EXPORTAR PNG');
    } finally {
      setIsExporting(false);
    }
  };

  const exportAsJPG = () => {
    setIsExporting(true);
    try {
      const canvas = renderFrameToCanvas(pixelData, exportScale);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pixel_art_${canvasWidth}x${canvasHeight}_${Date.now()}.jpg`;
        a.click();
        URL.revokeObjectURL(url);
        alert('✅ JPG EXPORTADO!');
      }, 'image/jpeg', 0.95);
    } catch (error) {
      console.error('Error exporting JPG:', error);
      alert('❌ ERROR AL EXPORTAR JPG');
    } finally {
      setIsExporting(false);
    }
  };

  const exportAsSVG = () => {
    setIsExporting(true);
    try {
      const scale = 10;
      let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvasWidth * scale}" height="${canvasHeight * scale}" shape-rendering="crispEdges">`;
      svg += `<rect width="100%" height="100%" fill="#0a0e1a"/>`;
      
      Object.entries(pixelData).forEach(([key, color]) => {
        const [x, y] = key.split(',').map(Number);
        svg += `<rect x="${x * scale}" y="${y * scale}" width="${scale}" height="${scale}" fill="${color}"/>`;
      });
      
      svg += '</svg>';

      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pixel_art_${canvasWidth}x${canvasHeight}_${Date.now()}.svg`;
      a.click();
      URL.revokeObjectURL(url);
      alert('✅ SVG EXPORTADO!');
    } catch (error) {
      console.error('Error exporting SVG:', error);
      alert('❌ ERROR AL EXPORTAR SVG');
    } finally {
      setIsExporting(false);
    }
  };

  // ANIMATION EXPORTS
  const exportAnimationAsPNGSequence = async () => {
    if (frames.length === 0) {
      alert('❌ NO HAY FRAMES PARA EXPORTAR');
      return;
    }

    setIsExporting(true);
    try {
      const JSZip = (await import('jszip@3.10.1')).default;
      const zip = new JSZip();
      const folder = zip.folder('animation_frames');

      if (!folder) {
        throw new Error('No se pudo crear la carpeta');
      }

      for (let i = 0; i < frames.length; i++) {
        const canvas = renderFrameToCanvas(frames[i].pixelData, exportScale);
        const blob = await new Promise<Blob>((resolve) => {
          canvas.toBlob((b) => resolve(b!), 'image/png');
        });
        
        const frameNumber = String(i + 1).padStart(3, '0');
        folder.file(`frame_${frameNumber}.png`, blob);
      }

      const info = `Animation Info
Total Frames: ${frames.length}
FPS: ${fps}
Duration: ${(frames.length / fps).toFixed(2)}s
Canvas Size: ${canvasWidth}x${canvasHeight}px
Scale: ${exportScale}x
Export Date: ${new Date().toLocaleString()}
`;
      folder.file('animation_info.txt', info);

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `animation_frames_${Date.now()}.zip`;
      a.click();
      URL.revokeObjectURL(url);

      alert(`✅ ${frames.length} FRAMES EXPORTADOS!`);
    } catch (error) {
      console.error('Error exporting PNG sequence:', error);
      alert('❌ ERROR AL EXPORTAR');
    } finally {
      setIsExporting(false);
    }
  };

  const exportAnimationAsGIF = async () => {
    if (frames.length === 0) {
      alert('❌ NO HAY FRAMES PARA EXPORTAR');
      return;
    }

    setIsExporting(true);
    try {
      // Usar método alternativo: crear un APNG o sugerir herramientas externas
      // Por ahora, exportamos los frames y damos instrucciones
      
      const shouldContinue = confirm(
        '🎬 EXPORTACION GIF\n\n' +
        'Por limitaciones del navegador, exportaremos los frames como PNG.\n\n' +
        'OPCIONES PARA CREAR GIF:\n' +
        '1. Usar ezgif.com (online, gratis)\n' +
        '2. Usar Photoshop/GIMP\n' +
        '3. Usar FFmpeg (comando)\n\n' +
        '¿Exportar frames ahora?'
      );

      if (!shouldContinue) {
        setIsExporting(false);
        return;
      }

      // Exportar como PNG sequence
      await exportAnimationAsPNGSequence();
      
      // Dar instrucciones adicionales
      setTimeout(() => {
        alert(
          '✅ FRAMES EXPORTADOS!\n\n' +
          '📖 COMO CREAR GIF:\n\n' +
          '1. Ve a ezgif.com/maker\n' +
          '2. Sube los frames PNG\n' +
          `3. Configura delay: ${Math.round(1000 / fps)}ms\n` +
          '4. Click "Make a GIF!"\n\n' +
          'O usa: ffmpeg -framerate ' + fps + ' -i frame_%03d.png output.gif'
        );
      }, 500);

    } catch (error) {
      console.error('Error exporting GIF:', error);
      alert('❌ ERROR AL EXPORTAR');
    } finally {
      setIsExporting(false);
    }
  };

  const exportAnimationAsSpriteSheet = () => {
    if (frames.length === 0) {
      alert('❌ NO HAY FRAMES PARA EXPORTAR');
      return;
    }

    setIsExporting(true);
    try {
      const padding = 2;
      const columns = Math.ceil(Math.sqrt(frames.length));
      const rows = Math.ceil(frames.length / columns);
      
      const frameWidth = canvasWidth * exportScale;
      const frameHeight = canvasHeight * exportScale;
      
      const canvas = document.createElement('canvas');
      canvas.width = (frameWidth + padding) * columns - padding;
      canvas.height = (frameHeight + padding) * rows - padding;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#0a0e1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      frames.forEach((frame, index) => {
        const col = index % columns;
        const row = Math.floor(index / columns);
        const x = col * (frameWidth + padding);
        const y = row * (frameHeight + padding);
        
        const frameCanvas = renderFrameToCanvas(frame.pixelData, exportScale);
        ctx.drawImage(frameCanvas, x, y);
      });

      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `spritesheet_${columns}x${rows}_${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
        
        alert(`✅ SPRITE SHEET EXPORTADO!\n${columns}x${rows} grid, ${frames.length} frames`);
      });
    } catch (error) {
      console.error('Error exporting sprite sheet:', error);
      alert('❌ ERROR AL EXPORTAR SPRITE SHEET');
    } finally {
      setIsExporting(false);
    }
  };

  const hasAnimation = frames.length > 0;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="pixel-panel w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="pixel-panel-header flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            <span>📦 EXPORTAR PROYECTO</span>
          </div>
          <button onClick={onClose} className="hover:text-[#c9a961] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 flex flex-col gap-4 overflow-y-auto flex-1">
          {/* Scale Control */}
          <div className="pixel-panel p-3">
            <div className="text-[8px] text-[#c9a961] mb-3">🔍 ESCALA DE EXPORTACION</div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="1"
                max="20"
                value={exportScale}
                onChange={(e) => setExportScale(Number(e.target.value))}
                className="flex-1 h-2 bg-[#2a1f3d] appearance-none cursor-pointer"
                style={{ accentColor: '#8b7ab8' }}
              />
              <div className="text-[10px] text-[#d4c5b9] font-bold min-w-[60px] text-right">
                {exportScale}x
              </div>
            </div>
            <div className="flex justify-between text-[6px] text-[#7a7288] mt-1">
              <span>1x ({canvasWidth}x{canvasHeight})</span>
              <span>20x ({canvasWidth * 20}x{canvasHeight * 20})</span>
            </div>
            <div className="mt-2 p-2 bg-[#2a1f3d] border-2 border-[#4a3f5c] text-[8px] text-center text-[#c9a961]">
              SALIDA: {canvasWidth * exportScale} x {canvasHeight * exportScale} px
            </div>
          </div>

          {/* Static Image Section */}
          <div className="pixel-panel p-3">
            <div className="text-[8px] text-[#c9a961] mb-3">🖼️ IMAGEN ESTATICA</div>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={exportAsPNG}
                disabled={isExporting}
                className="pixel-btn pixel-btn-accent py-3 disabled:opacity-50"
              >
                <div className="text-[8px]">
                  <div className="mb-1">📄 PNG</div>
                  <div className="text-[6px] opacity-70">Sin perdida</div>
                </div>
              </button>

              <button
                onClick={exportAsJPG}
                disabled={isExporting}
                className="pixel-btn pixel-btn-accent py-3 disabled:opacity-50"
              >
                <div className="text-[8px]">
                  <div className="mb-1">🖼️ JPG</div>
                  <div className="text-[6px] opacity-70">Comprimido</div>
                </div>
              </button>

              <button
                onClick={exportAsSVG}
                disabled={isExporting}
                className="pixel-btn pixel-btn-accent py-3 disabled:opacity-50"
              >
                <div className="text-[8px]">
                  <div className="mb-1">⚡ SVG</div>
                  <div className="text-[6px] opacity-70">Vectorial</div>
                </div>
              </button>
            </div>
          </div>

          {/* Animation Section */}
          <div className="pixel-panel p-3">
            <div className="flex items-center justify-between mb-3">
              <div className="text-[8px] text-[#c9a961]">🎬 ANIMACION</div>
              {hasAnimation && (
                <div className="text-[6px] text-[#7a7288]">
                  {frames.length} frames • {fps} FPS
                </div>
              )}
            </div>
            
            {hasAnimation ? (
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={exportAnimationAsPNGSequence}
                  disabled={isExporting}
                  className="pixel-btn pixel-btn-purple py-3 disabled:opacity-50"
                >
                  <div className="text-[8px]">
                    <div className="mb-1">📁 ZIP</div>
                    <div className="text-[6px] opacity-70">PNG Seq</div>
                  </div>
                </button>

                <button
                  onClick={exportAnimationAsGIF}
                  disabled={isExporting}
                  className="pixel-btn pixel-btn-purple py-3 disabled:opacity-50"
                >
                  <div className="text-[8px]">
                    <div className="mb-1">🎞️ GIF</div>
                    <div className="text-[6px] opacity-70">+ Tutorial</div>
                  </div>
                </button>

                <button
                  onClick={exportAnimationAsSpriteSheet}
                  disabled={isExporting}
                  className="pixel-btn pixel-btn-purple py-3 disabled:opacity-50"
                >
                  <div className="text-[8px]">
                    <div className="mb-1">🗂️ SHEET</div>
                    <div className="text-[6px] opacity-70">Sprite</div>
                  </div>
                </button>
              </div>
            ) : (
              <div className="p-4 bg-[#2a1f3d] border-2 border-[#4a3f5c] text-center">
                <p className="text-[8px] text-[#7a7288]">
                  ⚠️ No hay animacion creada
                </p>
                <p className="text-[6px] text-[#7a7288] mt-1">
                  Crea frames en el panel de ANIMACION
                </p>
              </div>
            )}
          </div>

          {/* Status */}
          {isExporting && (
            <div className="p-3 bg-[#2a1f3d] border-3 border-[#8b7ab8] text-center">
              <div className="text-[10px] text-[#c9a961] animate-pulse">
                ⏳ EXPORTANDO...
              </div>
            </div>
          )}

          {/* Info */}
          <div className="text-[8px] text-[#7a7288] p-2 bg-[#1a1625] border-2 border-[#4a3f5c]">
            💡 TIP: Usa escalas altas (10x-20x) para mejor calidad. PNG para transparencia, JPG para tamaño reducido, SVG para escalado infinito.
          </div>
        </div>

        {/* Close Button */}
        <div className="p-4 border-t-3 border-[#4a3f5c]">
          <button
            onClick={onClose}
            className="pixel-btn pixel-btn-secondary w-full"
            disabled={isExporting}
          >
            CERRAR
          </button>
        </div>
      </div>
    </div>
  );
}