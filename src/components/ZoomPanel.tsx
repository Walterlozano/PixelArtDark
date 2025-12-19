import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface ZoomPanelProps {
  pixelSize: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onPixelSizeChange: (size: number) => void;
  isProfessionalMode: boolean;
}

export function ZoomPanel({ 
  pixelSize, 
  onZoomIn, 
  onZoomOut, 
  onZoomReset, 
  onPixelSizeChange,
  isProfessionalMode 
}: ZoomPanelProps) {
  return (
    <div className="p-3">
      <div className="text-[10px] text-[#c9a961] mb-3 text-center font-bold">ZOOM</div>
      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={onZoomOut}
            className="tool-btn flex flex-col items-center justify-center py-2"
            title="Alejar (-)"
          >
            <ZoomOut className="w-4 h-4" />
            <span className="text-[6px] opacity-70 mt-1">-</span>
          </button>
          <button
            onClick={onZoomReset}
            className="tool-btn flex flex-col items-center justify-center py-2"
            title="Restablecer (Ctrl+0)"
          >
            <Maximize2 className="w-4 h-4" />
            <span className="text-[6px] opacity-70 mt-1">0</span>
          </button>
          <button
            onClick={onZoomIn}
            className="tool-btn flex flex-col items-center justify-center py-2"
            title="Acercar (+)"
          >
            <ZoomIn className="w-4 h-4" />
            <span className="text-[6px] opacity-70 mt-1">+</span>
          </button>
        </div>
        <div className="text-center text-[10px] text-[#c9a961] p-2 bg-[#2a1f3d] border-2 border-[#4a3f5c]">
          {Math.round((pixelSize / 16) * 100)}%
        </div>
        
        {/* Advanced Zoom Slider - Only in professional mode */}
        {isProfessionalMode && (
          <>
            <input
              type="range"
              min="4"
              max="32"
              step="2"
              value={pixelSize}
              onChange={(e) => onPixelSizeChange(Number(e.target.value))}
              className="w-full h-2 bg-[#2a1f3d] appearance-none cursor-pointer"
              style={{ accentColor: '#8b7ab8' }}
            />
            <div className="flex justify-between text-[6px] text-[#7a7288]">
              <span>25%</span>
              <span>200%</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
