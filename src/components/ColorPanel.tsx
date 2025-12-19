interface ColorPanelProps {
  currentColor: string;
  onColorChange: (color: string) => void;
}

export function ColorPanel({ currentColor, onColorChange }: ColorPanelProps) {
  return (
    <div className="p-3">
      <div className="text-[10px] text-[#c9a961] mb-3 text-center font-bold">COLOR ACTUAL</div>
      <div className="flex flex-col gap-3">
        <div className="w-full h-20 border-4 border-[#4a3f5c] glow-purple" style={{ backgroundColor: currentColor }}></div>
        
        {/* Custom Color Picker */}
        <div className="relative">
          <label className="text-[8px] text-[#d4c5b9] mb-2 block">SELECTOR LIBRE:</label>
          <input
            type="color"
            value={currentColor}
            onChange={(e) => onColorChange(e.target.value)}
            className="w-full h-10 cursor-pointer border-3 border-[#4a3f5c] bg-[#2a1f3d] hover:border-[#8b7ab8] transition-colors"
            style={{
              borderRadius: 0,
            }}
          />
        </div>

        {/* Hex Input */}
        <div className="relative">
          <label className="text-[8px] text-[#d4c5b9] mb-1 block">CODIGO HEX:</label>
          <input
            type="text"
            value={currentColor}
            onChange={(e) => {
              const value = e.target.value;
              if (/^#[0-9A-F]{6}$/i.test(value)) {
                onColorChange(value);
              }
            }}
            className="w-full px-2 py-1 bg-[#2a1f3d] border-3 border-[#4a3f5c] text-[#d4c5b9] text-[10px] focus:border-[#8b7ab8] outline-none uppercase"
            placeholder="#8b7ab8"
            maxLength={7}
          />
        </div>
      </div>
    </div>
  );
}
