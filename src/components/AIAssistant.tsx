import { useState } from 'react';
import { Sparkles, Loader2, X } from 'lucide-react';
import { PixelData } from './PixelCanvas';

interface AIAssistantProps {
  onGenerateDesign: (pixelData: PixelData) => void;
  canvasWidth: number;
  canvasHeight: number;
  onClose: () => void;
}

export function AIAssistant({ onGenerateDesign, canvasWidth, canvasHeight, onClose }: AIAssistantProps) {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const presets = [
    { name: 'DRAGÓN', icon: '🐉', pattern: 'dragon' },
    { name: 'ESPADA', icon: '⚔️', pattern: 'sword' },
    { name: 'CASTILLO', icon: '🏰', pattern: 'castle' },
    { name: 'CALDERO', icon: '🪄', pattern: 'cauldron' },
    { name: 'GEMA', icon: '💎', pattern: 'gem' },
    { name: 'CRÁNEO', icon: '💀', pattern: 'skull' },
    { name: 'CORONA', icon: '👑', pattern: 'crown' },
    { name: 'LUNA', icon: '🌙', pattern: 'moon' },
  ];

  const generatePattern = (pattern: string): PixelData => {
    const pixels: PixelData = {};
    const centerX = Math.floor(canvasWidth / 2);
    const centerY = Math.floor(canvasHeight / 2);

    switch (pattern) {
      case 'dragon':
        // Dragon head
        for (let dy = -3; dy <= 2; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            if (Math.abs(dx) + Math.abs(dy) < 5) {
              pixels[`${centerX + dx},${centerY + dy}`] = '#8b3a3a';
            }
          }
        }
        pixels[`${centerX - 2},${centerY - 2}`] = '#c9a961';
        pixels[`${centerX + 2},${centerY - 2}`] = '#c9a961';
        pixels[`${centerX},${centerY}`] = '#4a3a2a';
        break;

      case 'sword':
        // Blade
        for (let dy = -6; dy < 0; dy++) {
          pixels[`${centerX},${centerY + dy}`] = '#d4c5b9';
          if (dy > -6) {
            pixels[`${centerX - 1},${centerY + dy}`] = '#a89bc9';
            pixels[`${centerX + 1},${centerY + dy}`] = '#a89bc9';
          }
        }
        // Guard
        for (let dx = -3; dx <= 3; dx++) {
          pixels[`${centerX + dx},${centerY}`] = '#c9a961';
        }
        // Handle
        for (let dy = 1; dy <= 3; dy++) {
          pixels[`${centerX},${centerY + dy}`] = '#4a3a2a';
        }
        // Pommel
        pixels[`${centerX},${centerY + 4}`] = '#c9a961';
        pixels[`${centerX - 1},${centerY + 4}`] = '#c9a961';
        pixels[`${centerX + 1},${centerY + 4}`] = '#c9a961';
        break;

      case 'castle':
        // Towers
        for (let dy = -5; dy <= 0; dy++) {
          pixels[`${centerX - 4},${centerY + dy}`] = '#4a3f5c';
          pixels[`${centerX + 4},${centerY + dy}`] = '#4a3f5c';
        }
        // Main wall
        for (let dy = -3; dy <= 1; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            pixels[`${centerX + dx},${centerY + dy}`] = '#2a1f3d';
          }
        }
        // Gate
        pixels[`${centerX},${centerY}`] = '#0a0e1a';
        pixels[`${centerX},${centerY + 1}`] = '#0a0e1a';
        // Flags
        pixels[`${centerX - 4},${centerY - 6}`] = '#8b3a3a';
        pixels[`${centerX + 4},${centerY - 6}`] = '#8b3a3a';
        break;

      case 'cauldron':
        // Cauldron body
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (Math.abs(dx) + Math.abs(dy) < 5) {
              pixels[`${centerX + dx},${centerY + dy}`] = '#2a1f3d';
            }
          }
        }
        // Potion
        for (let dx = -2; dx <= 2; dx++) {
          pixels[`${centerX + dx},${centerY - 1}`] = '#8b7ab8';
        }
        // Bubbles
        pixels[`${centerX - 1},${centerY - 3}`] = '#a89bc9';
        pixels[`${centerX + 1},${centerY - 4}`] = '#c5b5da';
        break;

      case 'gem':
        // Diamond shape
        const gemColors = ['#8b7ab8', '#a89bc9', '#c5b5da'];
        pixels[`${centerX},${centerY - 3}`] = gemColors[2];
        for (let dx = -1; dx <= 1; dx++) {
          pixels[`${centerX + dx},${centerY - 2}`] = gemColors[1];
        }
        for (let dx = -2; dx <= 2; dx++) {
          pixels[`${centerX + dx},${centerY - 1}`] = gemColors[0];
        }
        for (let dx = -2; dx <= 2; dx++) {
          pixels[`${centerX + dx},${centerY}`] = gemColors[1];
        }
        for (let dx = -1; dx <= 1; dx++) {
          pixels[`${centerX + dx},${centerY + 1}`] = gemColors[0];
        }
        pixels[`${centerX},${centerY + 2}`] = gemColors[1];
        break;

      case 'skull':
        // Skull outline
        for (let dy = -3; dy <= 0; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (Math.abs(dx) + Math.abs(dy + 1) < 4) {
              pixels[`${centerX + dx},${centerY + dy}`] = '#d4c5b9';
            }
          }
        }
        // Eyes
        pixels[`${centerX - 2},${centerY - 2}`] = '#0a0e1a';
        pixels[`${centerX + 2},${centerY - 2}`] = '#0a0e1a';
        pixels[`${centerX - 2},${centerY - 1}`] = '#0a0e1a';
        pixels[`${centerX + 2},${centerY - 1}`] = '#0a0e1a';
        // Nose
        pixels[`${centerX},${centerY}`] = '#0a0e1a';
        break;

      case 'crown':
        // Crown base
        for (let dx = -4; dx <= 4; dx++) {
          pixels[`${centerX + dx},${centerY}`] = '#c9a961';
        }
        // Crown points
        pixels[`${centerX - 3},${centerY - 1}`] = '#c9a961';
        pixels[`${centerX - 3},${centerY - 2}`] = '#c9a961';
        pixels[`${centerX},${centerY - 1}`] = '#c9a961';
        pixels[`${centerX},${centerY - 2}`] = '#c9a961';
        pixels[`${centerX},${centerY - 3}`] = '#c9a961';
        pixels[`${centerX + 3},${centerY - 1}`] = '#c9a961';
        pixels[`${centerX + 3},${centerY - 2}`] = '#c9a961';
        // Gems
        pixels[`${centerX - 3},${centerY - 3}`] = '#8b7ab8';
        pixels[`${centerX},${centerY - 4}`] = '#8b3a3a';
        pixels[`${centerX + 3},${centerY - 3}`] = '#8b7ab8';
        break;

      case 'moon':
        // Moon circle
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            if (dx * dx + dy * dy <= 16) {
              pixels[`${centerX + dx},${centerY + dy}`] = '#d4c5b9';
            }
          }
        }
        // Craters
        pixels[`${centerX - 1},${centerY - 2}`] = '#a89bc9';
        pixels[`${centerX + 2},${centerY}`] = '#a89bc9';
        pixels[`${centerX},${centerY + 2}`] = '#7a7288';
        break;

      default:
        const colors = ['#8b7ab8', '#4a3f5c', '#c9a961', '#2a1f3d', '#8b3a3a'];
        let colorIndex = 0;
        for (let y = 0; y < canvasHeight; y++) {
          for (let x = 0; x < canvasWidth; x++) {
            const hash = (x * 31 + y * 37) % 100;
            if (hash < 30) {
              pixels[`${x},${y}`] = colors[colorIndex % colors.length];
              colorIndex++;
            }
          }
        }
    }

    return pixels;
  };

  const handleGenerate = async (pattern: string) => {
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    const generatedPixels = generatePattern(pattern);
    onGenerateDesign(generatedPixels);
    setIsGenerating(false);
    setPrompt('');
  };

  return (
    <div className="pixel-panel">
      <div className="pixel-panel-header flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <span>✨ IA MÍSTICA</span>
        </div>
        <button onClick={onClose} className="hover:text-[#c9a961] transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-3">
        <div>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="INVOCA TU DISEÑO..."
            className="w-full pixel-input"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && prompt.trim()) {
                handleGenerate(prompt);
              }
            }}
          />
        </div>

        <button
          onClick={() => prompt.trim() && handleGenerate(prompt)}
          disabled={isGenerating || !prompt.trim()}
          className="w-full pixel-btn pixel-btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              CONJURANDO...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              CONJURAR
            </>
          )}
        </button>

        <div className="pt-3 border-t-3 border-[#4a3f5c]">
          <p className="text-[8px] text-[#c9a961] mb-2">⚗ HECHIZOS RÁPIDOS:</p>
          <div className="grid grid-cols-2 gap-2">
            {presets.map((preset) => (
              <button
                key={preset.pattern}
                onClick={() => handleGenerate(preset.pattern)}
                disabled={isGenerating}
                className="pixel-btn pixel-btn-secondary pixel-btn-small disabled:opacity-50 flex items-center gap-2 justify-center"
              >
                <span>{preset.icon}</span>
                <span className="text-[6px]">{preset.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
