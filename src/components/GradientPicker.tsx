import { useState } from 'react';
import { Paintbrush, Droplet } from 'lucide-react';

interface GradientPickerProps {
  onGradientApply: (type: 'linear-h' | 'linear-v' | 'radial', color1: string, color2: string) => void;
  currentColor: string;
}

export function GradientPicker({ onGradientApply, currentColor }: GradientPickerProps) {
  const [gradientType, setGradientType] = useState<'linear-h' | 'linear-v' | 'radial'>('linear-h');
  const [color1, setColor1] = useState(currentColor);
  const [color2, setColor2] = useState('#ffffff');

  const handleApply = () => {
    onGradientApply(gradientType, color1, color2);
  };

  const getGradientPreview = () => {
    switch (gradientType) {
      case 'linear-h':
        return `linear-gradient(to right, ${color1}, ${color2})`;
      case 'linear-v':
        return `linear-gradient(to bottom, ${color1}, ${color2})`;
      case 'radial':
        return `radial-gradient(circle, ${color1}, ${color2})`;
    }
  };

  return (
    <div className="space-y-3">
      {/* Gradient Type */}
      <div>
        <label className="text-[8px] text-[#d4c5b9] mb-2 block">TIPO:</label>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => setGradientType('linear-h')}
            className={`tool-btn p-2 flex flex-col items-center gap-1 ${gradientType === 'linear-h' ? 'active' : ''}`}
          >
            <div className="w-full h-6 rounded" style={{ background: 'linear-gradient(to right, #8b7ab8, #c9a961)' }}></div>
            <span className="text-[6px]">H</span>
          </button>
          <button
            onClick={() => setGradientType('linear-v')}
            className={`tool-btn p-2 flex flex-col items-center gap-1 ${gradientType === 'linear-v' ? 'active' : ''}`}
          >
            <div className="w-full h-6 rounded" style={{ background: 'linear-gradient(to bottom, #8b7ab8, #c9a961)' }}></div>
            <span className="text-[6px]">V</span>
          </button>
          <button
            onClick={() => setGradientType('radial')}
            className={`tool-btn p-2 flex flex-col items-center gap-1 ${gradientType === 'radial' ? 'active' : ''}`}
          >
            <div className="w-full h-6 rounded" style={{ background: 'radial-gradient(circle, #8b7ab8, #c9a961)' }}></div>
            <span className="text-[6px]">R</span>
          </button>
        </div>
      </div>

      {/* Color 1 */}
      <div>
        <label className="text-[8px] text-[#d4c5b9] mb-1 block">C1:</label>
        <div className="flex gap-2">
          <input
            type="color"
            value={color1}
            onChange={(e) => setColor1(e.target.value)}
            className="w-12 h-8 cursor-pointer border-3 border-[#4a3f5c]"
          />
          <input
            type="text"
            value={color1}
            onChange={(e) => {
              const value = e.target.value;
              if (/^#[0-9A-F]{6}$/i.test(value)) {
                setColor1(value);
              }
            }}
            className="flex-1 px-2 py-1 bg-[#2a1f3d] border-3 border-[#4a3f5c] text-[#d4c5b9] text-[8px] focus:border-[#8b7ab8] outline-none uppercase"
            maxLength={7}
          />
        </div>
      </div>

      {/* Color 2 */}
      <div>
        <label className="text-[8px] text-[#d4c5b9] mb-1 block">C2:</label>
        <div className="flex gap-2">
          <input
            type="color"
            value={color2}
            onChange={(e) => setColor2(e.target.value)}
            className="w-12 h-8 cursor-pointer border-3 border-[#4a3f5c]"
          />
          <input
            type="text"
            value={color2}
            onChange={(e) => {
              const value = e.target.value;
              if (/^#[0-9A-F]{6}$/i.test(value)) {
                setColor2(value);
              }
            }}
            className="flex-1 px-2 py-1 bg-[#2a1f3d] border-3 border-[#4a3f5c] text-[#d4c5b9] text-[8px] focus:border-[#8b7ab8] outline-none uppercase"
            maxLength={7}
          />
        </div>
      </div>

      {/* Preview */}
      <div>
        <label className="text-[8px] text-[#d4c5b9] mb-1 block">VISTA PREVIA:</label>
        <div 
          className="w-full h-16 border-4 border-[#4a3f5c]"
          style={{ background: getGradientPreview() }}
        ></div>
      </div>

      {/* Apply Button */}
      <button
        onClick={handleApply}
        className="pixel-btn pixel-btn-accent w-full py-2 flex items-center justify-center gap-1"
      >
        <Paintbrush className="w-3 h-3" />
        <span className="text-[8px]">APLICAR</span>
      </button>

      <div className="text-[7px] text-[#7a7288] text-center leading-tight">
        Llena todo el canvas con degradado
      </div>
    </div>
  );
}