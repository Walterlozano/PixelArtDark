import { useState } from 'react';
import { Sparkles, Lightbulb, Grid3x3, Droplet } from 'lucide-react';
import { PixelData } from './PixelCanvas';

interface ShadingPanelProps {
  canvasWidth: number;
  canvasHeight: number;
  currentColor: string;
  pixelData: PixelData;
  onApplyShading: (newPixelData: PixelData) => void;
}

type DitheringPattern = 'checkerboard' | 'horizontal' | 'vertical' | 'diagonal' | 'dots';
type ShadingDirection = 'top' | 'bottom' | 'left' | 'right' | 'topleft' | 'topright';

export function ShadingPanel({
  canvasWidth,
  canvasHeight,
  currentColor,
  pixelData,
  onApplyShading
}: ShadingPanelProps) {
  const [ditheringPattern, setDitheringPattern] = useState<DitheringPattern>('checkerboard');
  const [shadingDirection, setShadingDirection] = useState<ShadingDirection>('topleft');
  const [shadingIntensity, setShadingIntensity] = useState(30);

  // Convert hex color to RGB
  const hexToRgb = (hex: string): [number, number, number] => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? [
      parseInt(result[1], 16),
      parseInt(result[2], 16),
      parseInt(result[3], 16)
    ] : [0, 0, 0];
  };

  // Convert RGB to hex
  const rgbToHex = (r: number, g: number, b: number): string => {
    const toHex = (n: number) => {
      const hex = Math.max(0, Math.min(255, Math.round(n))).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  };

  // Darken a color
  const darkenColor = (hex: string, percent: number): string => {
    const [r, g, b] = hexToRgb(hex);
    const factor = 1 - (percent / 100);
    return rgbToHex(r * factor, g * factor, b * factor);
  };

  // Apply dithering pattern
  const applyDithering = () => {
    const newData = { ...pixelData };
    const darkerColor = darkenColor(currentColor, shadingIntensity);

    // Get all pixels with current color
    Object.entries(pixelData).forEach(([key, color]) => {
      if (color === currentColor) {
        const [x, y] = key.split(',').map(Number);
        
        let shouldDither = false;
        
        switch (ditheringPattern) {
          case 'checkerboard':
            shouldDither = (x + y) % 2 === 0;
            break;
          case 'horizontal':
            shouldDither = y % 2 === 0;
            break;
          case 'vertical':
            shouldDither = x % 2 === 0;
            break;
          case 'diagonal':
            shouldDither = (x - y) % 2 === 0;
            break;
          case 'dots':
            shouldDither = (x % 2 === 0 && y % 2 === 0);
            break;
        }

        if (shouldDither) {
          newData[key] = darkerColor;
        }
      }
    });

    onApplyShading(newData);
  };

  // Apply directional shading
  const applyDirectionalShading = () => {
    const newData = { ...pixelData };
    const darkerColor = darkenColor(currentColor, shadingIntensity);

    Object.entries(pixelData).forEach(([key, color]) => {
      if (color === currentColor) {
        const [x, y] = key.split(',').map(Number);
        
        let shouldShade = false;
        
        switch (shadingDirection) {
          case 'top':
            shouldShade = y < canvasHeight / 2;
            break;
          case 'bottom':
            shouldShade = y >= canvasHeight / 2;
            break;
          case 'left':
            shouldShade = x < canvasWidth / 2;
            break;
          case 'right':
            shouldShade = x >= canvasWidth / 2;
            break;
          case 'topleft':
            shouldShade = (x + y) < (canvasWidth + canvasHeight) / 2;
            break;
          case 'topright':
            shouldShade = (canvasWidth - x + y) < (canvasWidth + canvasHeight) / 2;
            break;
        }

        if (shouldShade) {
          newData[key] = darkerColor;
        }
      }
    });

    onApplyShading(newData);
  };

  // Apply outline
  const applyOutline = () => {
    const newData = { ...pixelData };
    const outlineColor = darkenColor(currentColor, 60);

    Object.entries(pixelData).forEach(([key, color]) => {
      if (color === currentColor) {
        const [x, y] = key.split(',').map(Number);
        
        // Check adjacent pixels
        const adjacent = [
          [x - 1, y], [x + 1, y],
          [x, y - 1], [x, y + 1]
        ];

        const hasEmptyAdjacent = adjacent.some(([ax, ay]) => {
          const adjKey = `${ax},${ay}`;
          return !pixelData[adjKey] || pixelData[adjKey] === 'transparent';
        });

        if (hasEmptyAdjacent) {
          newData[key] = outlineColor;
        }
      }
    });

    onApplyShading(newData);
  };

  // Apply highlight
  const applyHighlight = () => {
    const newData = { ...pixelData };
    const [r, g, b] = hexToRgb(currentColor);
    const lighterColor = rgbToHex(
      Math.min(255, r + shadingIntensity * 2),
      Math.min(255, g + shadingIntensity * 2),
      Math.min(255, b + shadingIntensity * 2)
    );

    Object.entries(pixelData).forEach(([key, color]) => {
      if (color === currentColor) {
        const [x, y] = key.split(',').map(Number);
        
        // Apply highlight to top-left corner
        if (x < canvasWidth / 3 && y < canvasHeight / 3) {
          newData[key] = lighterColor;
        }
      }
    });

    onApplyShading(newData);
  };

  return (
    <div className="space-y-3">
      {/* Intensity Control */}
      <div>
        <label className="text-[8px] text-[#d4c5b9] mb-2 block">
          INTENSIDAD: {shadingIntensity}%
        </label>
        <input
          type="range"
          min="10"
          max="80"
          value={shadingIntensity}
          onChange={(e) => setShadingIntensity(Number(e.target.value))}
          className="w-full h-2 bg-[#2a1f3d] appearance-none cursor-pointer"
          style={{ accentColor: '#8b7ab8' }}
        />
      </div>

      {/* Dithering Patterns */}
      <div>
        <div className="flex items-center gap-1 mb-2">
          <Grid3x3 className="w-3 h-3 text-[#d4c5b9]" />
          <label className="text-[8px] text-[#d4c5b9]">PATRON</label>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {(['checkerboard', 'horizontal', 'vertical', 'diagonal', 'dots'] as DitheringPattern[]).map((pattern) => (
            <button
              key={pattern}
              onClick={() => setDitheringPattern(pattern)}
              className={`pixel-btn py-1.5 text-[7px] ${
                ditheringPattern === pattern ? 'pixel-btn-primary' : 'pixel-btn-secondary'
              }`}
            >
              {pattern === 'checkerboard' && '▦'}
              {pattern === 'horizontal' && '≡'}
              {pattern === 'vertical' && '|||'}
              {pattern === 'diagonal' && '⁄'}
              {pattern === 'dots' && '∴'}
            </button>
          ))}
          <button
            onClick={applyDithering}
            className="pixel-btn pixel-btn-primary col-span-3 py-1.5"
          >
            <span className="text-[8px]">APLICAR</span>
          </button>
        </div>
      </div>

      {/* Directional Shading */}
      <div>
        <div className="flex items-center gap-1 mb-2">
          <Lightbulb className="w-3 h-3 text-[#d4c5b9]" />
          <label className="text-[8px] text-[#d4c5b9]">LUZ</label>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {([
            ['topleft', '↖'],
            ['top', '↑'],
            ['topright', '↗'],
            ['left', '←'],
            ['', '●'],
            ['right', '→'],
            ['', ''],
            ['bottom', '↓'],
            ['']
          ] as const).map(([dir, icon], idx) => (
            <button
              key={idx}
              onClick={() => dir && setShadingDirection(dir as ShadingDirection)}
              disabled={!dir}
              className={`pixel-btn py-1.5 text-[12px] ${
                shadingDirection === dir ? 'pixel-btn-primary' : 'pixel-btn-secondary'
              } ${!dir && 'opacity-30 cursor-not-allowed'}`}
            >
              {icon}
            </button>
          ))}
        </div>
        <button
          onClick={applyDirectionalShading}
          className="pixel-btn pixel-btn-primary w-full py-1.5 mt-2"
        >
          <span className="text-[8px]">APLICAR SOMBRA</span>
        </button>
      </div>

      {/* Quick Actions */}
      <div className="space-y-1">
        <button
          onClick={applyOutline}
          className="pixel-btn pixel-btn-secondary w-full py-1.5 flex items-center justify-center gap-1"
        >
          <span className="text-[8px]">CONTORNO</span>
        </button>
        <button
          onClick={applyHighlight}
          className="pixel-btn pixel-btn-secondary w-full py-1.5 flex items-center justify-center gap-1"
        >
          <Droplet className="w-3 h-3" />
          <span className="text-[8px]">BRILLO</span>
        </button>
      </div>

      {/* Info */}
      <div className="pixel-panel p-2 bg-[#2a1f3d]/50">
        <div className="text-[7px] text-[#7a7288] leading-tight">
          💡 Selecciona pixeles del color actual para aplicar efectos.
        </div>
      </div>
    </div>
  );
}