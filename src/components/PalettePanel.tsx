interface PalettePanelProps {
  currentColor: string;
  onColorSelect: (color: string) => void;
  colorPalette: string[];
}

export function PalettePanel({ currentColor, onColorSelect, colorPalette }: PalettePanelProps) {
  return (
    <div className="p-3">
      <div className="text-[10px] text-[#c9a961] mb-3 text-center font-bold">PALETA</div>
      <div className="grid grid-cols-6 gap-1.5">
        {colorPalette.map((color) => (
          <button
            key={color}
            onClick={() => onColorSelect(color)}
            className={`w-full aspect-square border-2 transition-all hover:scale-110 ${
              currentColor === color 
                ? 'border-[#c9a961] ring-2 ring-[#8b7ab8] ring-offset-2 ring-offset-[#1a1625]' 
                : 'border-[#4a3f5c] hover:border-[#8b7ab8]'
            }`}
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>
    </div>
  );
}
