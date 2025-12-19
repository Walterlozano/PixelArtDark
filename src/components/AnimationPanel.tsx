import { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, Plus, Trash2, Copy, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { PixelData } from './PixelCanvas';

interface Frame {
  id: string;
  pixelData: PixelData;
  name: string;
}

interface AnimationPanelProps {
  currentPixelData: PixelData;
  onLoadFrame: (pixelData: PixelData) => void;
  canvasWidth: number;
  canvasHeight: number;
  onClose: () => void;
  onFramesChange?: (frames: Frame[], fps: number) => void;
}

export function AnimationPanel({ currentPixelData, onLoadFrame, canvasWidth, canvasHeight, onClose, onFramesChange }: AnimationPanelProps) {
  const [frames, setFrames] = useState<Frame[]>([
    { id: '1', pixelData: {}, name: 'Frame 1' }
  ]);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [fps, setFps] = useState(8);
  const [isPlaying, setIsPlaying] = useState(false);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (isPlaying) {
      const interval = 1000 / fps;
      let lastTime = Date.now();

      const animate = () => {
        const now = Date.now();
        if (now - lastTime >= interval) {
          setCurrentFrameIndex((prev) => {
            const next = (prev + 1) % frames.length;
            onLoadFrame(frames[next].pixelData);
            return next;
          });
          lastTime = now;
        }
        animationRef.current = requestAnimationFrame(animate);
      };

      animationRef.current = requestAnimationFrame(animate);

      return () => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };
    }
  }, [isPlaying, fps, frames, onLoadFrame]);

  // Notify parent when frames or fps change
  useEffect(() => {
    if (onFramesChange) {
      onFramesChange(frames, fps);
    }
  }, [frames, fps, onFramesChange]);

  const handleAddFrame = () => {
    const newFrame: Frame = {
      id: Date.now().toString(),
      pixelData: { ...currentPixelData },
      name: `Frame ${frames.length + 1}`
    };
    setFrames([...frames, newFrame]);
    setCurrentFrameIndex(frames.length);
  };

  const handleDuplicateFrame = (index: number) => {
    const frameToDuplicate = frames[index];
    const newFrame: Frame = {
      id: Date.now().toString(),
      pixelData: { ...frameToDuplicate.pixelData },
      name: `${frameToDuplicate.name} (copy)`
    };
    const newFrames = [...frames];
    newFrames.splice(index + 1, 0, newFrame);
    setFrames(newFrames);
  };

  const handleDeleteFrame = (index: number) => {
    if (frames.length === 1) {
      alert('⚠ NECESITAS AL MENOS 1 FRAME');
      return;
    }
    
    const newFrames = frames.filter((_, i) => i !== index);
    setFrames(newFrames);
    
    if (currentFrameIndex >= newFrames.length) {
      setCurrentFrameIndex(newFrames.length - 1);
    }
    
    onLoadFrame(newFrames[currentFrameIndex >= newFrames.length ? newFrames.length - 1 : currentFrameIndex].pixelData);
  };

  const handleSelectFrame = (index: number) => {
    setCurrentFrameIndex(index);
    onLoadFrame(frames[index].pixelData);
  };

  const handleUpdateCurrentFrame = () => {
    const newFrames = [...frames];
    newFrames[currentFrameIndex] = {
      ...newFrames[currentFrameIndex],
      pixelData: { ...currentPixelData }
    };
    setFrames(newFrames);
  };

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentFrameIndex(0);
    onLoadFrame(frames[0].pixelData);
  };

  const handlePrevFrame = () => {
    const prevIndex = currentFrameIndex > 0 ? currentFrameIndex - 1 : frames.length - 1;
    setCurrentFrameIndex(prevIndex);
    onLoadFrame(frames[prevIndex].pixelData);
  };

  const handleNextFrame = () => {
    const nextIndex = (currentFrameIndex + 1) % frames.length;
    setCurrentFrameIndex(nextIndex);
    onLoadFrame(frames[nextIndex].pixelData);
  };

  const generateThumbnail = (pixelData: PixelData): string => {
    const canvas = document.createElement('canvas');
    const size = 2;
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
    <div className="pixel-panel w-96 max-h-[80vh] flex flex-col">
      <div className="pixel-panel-header flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Play className="w-4 h-4" />
          <span>🎬 ANIMACIÓN ({frames.length} FRAMES)</span>
        </div>
        <button onClick={onClose} className="hover:text-[#c9a961] transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 flex flex-col gap-4 overflow-y-auto flex-1">
        {/* Playback Controls */}
        <div className="pixel-panel p-3">
          <div className="text-[8px] text-[#c9a961] mb-2">⚡ CONTROLES</div>
          
          <div className="flex items-center gap-2 mb-3">
            <button
              onClick={handlePrevFrame}
              disabled={isPlaying}
              className="pixel-btn pixel-btn-secondary pixel-btn-small disabled:opacity-50"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>
            
            {!isPlaying ? (
              <button
                onClick={handlePlay}
                className="pixel-btn pixel-btn-primary pixel-btn-small flex-1 flex items-center justify-center gap-1"
              >
                <Play className="w-3 h-3" />
                PLAY
              </button>
            ) : (
              <button
                onClick={handlePause}
                className="pixel-btn pixel-btn-accent pixel-btn-small flex-1 flex items-center justify-center gap-1"
              >
                <Pause className="w-3 h-3" />
                PAUSE
              </button>
            )}
            
            <button
              onClick={handleStop}
              disabled={!isPlaying && currentFrameIndex === 0}
              className="pixel-btn pixel-btn-danger pixel-btn-small disabled:opacity-50"
            >
              <Square className="w-3 h-3" />
            </button>
            
            <button
              onClick={handleNextFrame}
              disabled={isPlaying}
              className="pixel-btn pixel-btn-secondary pixel-btn-small disabled:opacity-50"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          {/* FPS Control */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[8px] text-[#d4c5b9]">FPS: {fps}</label>
              <span className="text-[8px] text-[#7a7288]">{Math.round(1000 / fps)}ms</span>
            </div>
            <input
              type="range"
              min="1"
              max="30"
              value={fps}
              onChange={(e) => setFps(Number(e.target.value))}
              className="w-full h-2 bg-[#2a1f3d] appearance-none cursor-pointer"
              style={{
                accentColor: '#8b7ab8'
              }}
            />
            <div className="flex justify-between text-[6px] text-[#7a7288] mt-1">
              <span>1 FPS</span>
              <span>30 FPS</span>
            </div>
          </div>

          {/* Current Frame Info */}
          <div className="mt-2 p-2 bg-[#2a1f3d] border-2 border-[#4a3f5c] text-[8px] text-center">
            <span className="text-[#c9a961]">FRAME: {currentFrameIndex + 1}/{frames.length}</span>
          </div>
        </div>

        {/* Frame Actions */}
        <div className="flex gap-2">
          <button
            onClick={handleAddFrame}
            className="pixel-btn pixel-btn-primary pixel-btn-small flex-1 flex items-center justify-center gap-1"
          >
            <Plus className="w-3 h-3" />
            NUEVO
          </button>
          <button
            onClick={handleUpdateCurrentFrame}
            className="pixel-btn pixel-btn-accent pixel-btn-small flex-1"
          >
            💾 ACTUALIZAR
          </button>
        </div>

        {/* Frames List */}
        <div className="pixel-panel p-2">
          <div className="text-[8px] text-[#c9a961] mb-2">📽 FRAMES</div>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {frames.map((frame, index) => (
              <div
                key={frame.id}
                className={`relative group p-2 border-3 cursor-pointer transition-all ${
                  index === currentFrameIndex
                    ? 'border-[#8b7ab8] bg-[#2a1f3d]'
                    : 'border-[#4a3f5c] bg-[#1a1625] hover:border-[#6a5a7c]'
                }`}
                onClick={() => handleSelectFrame(index)}
              >
                <div className="flex items-center gap-2">
                  <div className="w-12 h-12 border-2 border-[#4a3f5c] bg-[#0a0e1a] flex-shrink-0">
                    <img
                      src={generateThumbnail(frame.pixelData)}
                      alt={frame.name}
                      className="w-full h-full"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[8px] text-[#d4c5b9] truncate">{frame.name}</p>
                    <p className="text-[6px] text-[#7a7288]">
                      Frame {index + 1} • {Object.keys(frame.pixelData).length} px
                    </p>
                  </div>
                  
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDuplicateFrame(index);
                      }}
                      className="p-1 bg-[#2a1f3d] border-2 border-[#4a3f5c] hover:border-[#8b7ab8] transition-colors"
                      title="Duplicar"
                    >
                      <Copy className="w-3 h-3 text-[#d4c5b9]" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteFrame(index);
                      }}
                      className="p-1 bg-[#8b3a3a] border-2 border-[#6b2a2a] hover:bg-[#9b4a4a] transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 className="w-3 h-3 text-[#f5f0e8]" />
                    </button>
                  </div>
                </div>

                {index === currentFrameIndex && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-[#c9a961]"></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="text-[8px] text-[#7a7288] p-2 bg-[#1a1625] border-2 border-[#4a3f5c]">
          💡 TIP: Dibuja en el canvas y haz clic en "ACTUALIZAR" para guardar cambios en el frame actual
        </div>
      </div>
    </div>
  );
}