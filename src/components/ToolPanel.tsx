import { Brush, Eraser, PaintBucket, Minus, Circle, Square, Pipette } from 'lucide-react';

type Tool = 'brush' | 'eraser' | 'fill' | 'line' | 'rect' | 'circle' | 'eyedropper';

interface ToolPanelProps {
  currentTool: Tool;
  onToolChange: (tool: Tool) => void;
  isProfessionalMode: boolean;
}

export function ToolPanel({ currentTool, onToolChange, isProfessionalMode }: ToolPanelProps) {
  return (
    <div className="p-3">
      <div className="text-[10px] text-[#c9a961] mb-3 text-center font-bold">HERRAMIENTAS</div>
      <div className="grid grid-cols-3 gap-2">
        {/* BASIC TOOLS - Always visible */}
        <button
          onClick={() => onToolChange('brush')}
          className={`tool-btn ${currentTool === 'brush' ? 'active' : ''}`}
          title="Pincel (B)"
        >
          <Brush className="w-5 h-5" />
        </button>
        <button
          onClick={() => onToolChange('eraser')}
          className={`tool-btn ${currentTool === 'eraser' ? 'active' : ''}`}
          title="Borrador (E)"
        >
          <Eraser className="w-5 h-5" />
        </button>
        <button
          onClick={() => onToolChange('fill')}
          className={`tool-btn ${currentTool === 'fill' ? 'active' : ''}`}
          title="Llenar (G)"
        >
          <PaintBucket className="w-5 h-5" />
        </button>
        <button
          onClick={() => onToolChange('eyedropper')}
          className={`tool-btn ${currentTool === 'eyedropper' ? 'active' : ''}`}
          title="Gotero (I)"
        >
          <Pipette className="w-5 h-5" />
        </button>
        
        {/* PROFESSIONAL TOOLS - Only in professional mode */}
        {isProfessionalMode && (
          <>
            <button
              onClick={() => onToolChange('line')}
              className={`tool-btn ${currentTool === 'line' ? 'active' : ''}`}
              title="Linea (L)"
            >
              <Minus className="w-5 h-5" />
            </button>
            <button
              onClick={() => onToolChange('rect')}
              className={`tool-btn ${currentTool === 'rect' ? 'active' : ''}`}
              title="Rectangulo (R)"
            >
              <Square className="w-5 h-5" />
            </button>
            <button
              onClick={() => onToolChange('circle')}
              className={`tool-btn ${currentTool === 'circle' ? 'active' : ''}`}
              title="Circulo (O)"
            >
              <Circle className="w-5 h-5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
