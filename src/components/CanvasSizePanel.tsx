import { Maximize2 } from 'lucide-react';

interface CanvasSizePanelProps {
  canvasWidth: number;
  canvasHeight: number;
  onWidthChange: (width: number) => void;
  onHeightChange: (height: number) => void;
}

export function CanvasSizePanel({ 
  canvasWidth, 
  canvasHeight, 
  onWidthChange, 
  onHeightChange 
}: CanvasSizePanelProps) {
  return (
    <div className="p-3">
      <div className="text-[10px] text-[#c9a961] mb-3 text-center font-bold flex items-center justify-center gap-2">
        <Maximize2 className="w-3 h-3" />
        TAMANO CANVAS
      </div>
      <div className="space-y-3">
        <div>
          <label className="text-[8px] text-[#d4c5b9] mb-1 block">ANCHO: {canvasWidth}px</label>
          <input
            type="range"
            min="16"
            max="128"
            step="8"
            value={canvasWidth}
            onChange={(e) => onWidthChange(Number(e.target.value))}
            className="w-full h-2 bg-[#2a1f3d] appearance-none cursor-pointer"
            style={{ accentColor: '#8b7ab8' }}
          />
          <div className="flex justify-between text-[6px] text-[#7a7288] mt-1">
            <span>16px</span>
            <span>128px</span>
          </div>
        </div>
        <div>
          <label className="text-[8px] text-[#d4c5b9] mb-1 block">ALTO: {canvasHeight}px</label>
          <input
            type="range"
            min="16"
            max="128"
            step="8"
            value={canvasHeight}
            onChange={(e) => onHeightChange(Number(e.target.value))}
            className="w-full h-2 bg-[#2a1f3d] appearance-none cursor-pointer"
            style={{ accentColor: '#8b7ab8' }}
          />
          <div className="flex justify-between text-[6px] text-[#7a7288] mt-1">
            <span>16px</span>
            <span>128px</span>
          </div>
        </div>
        <div className="text-center text-[8px] text-[#c9a961] p-2 bg-[#2a1f3d] border-2 border-[#4a3f5c]">
          {canvasWidth} x {canvasHeight}
        </div>
      </div>
    </div>
  );
}
