import { useRef, useEffect, useState } from 'react';

export interface PixelData {
  [key: string]: string; // "x,y" -> color
}

interface PixelCanvasProps {
  width: number;
  height: number;
  pixelSize: number;
  currentColor: string;
  tool: 'brush' | 'eraser' | 'fill' | 'line' | 'rect' | 'circle' | 'eyedropper';
  pixelData: PixelData;
  onPixelDataChange: (data: PixelData) => void;
  onColorPick?: (color: string) => void;
  symmetryMode?: 'none' | 'horizontal' | 'vertical' | 'both';
  onDrawingStart?: () => void;
  onDrawingEnd?: () => void;
  referenceImage?: string | null;
  referenceOpacity?: number;
  showReference?: boolean;
}

export function PixelCanvas({
  width,
  height,
  pixelSize,
  currentColor,
  tool,
  pixelData,
  onPixelDataChange,
  onColorPick,
  symmetryMode = 'none',
  onDrawingStart,
  onDrawingEnd,
  referenceImage = null,
  referenceOpacity = 0.5,
  showReference = true
}: PixelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const referenceCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lineStart, setLineStart] = useState<{ x: number; y: number } | null>(null);

  // Draw reference image
  useEffect(() => {
    if (referenceImage && referenceCanvasRef.current && showReference) {
      const canvas = referenceCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = referenceOpacity;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
      };
      img.src = referenceImage;
    } else if (referenceCanvasRef.current) {
      const canvas = referenceCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [referenceImage, referenceOpacity, showReference, width, height, pixelSize]);

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas first
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // If there's NO reference image visible, draw solid white background
    // If there IS a reference image, use transparent checkerboard
    if (!referenceImage || !showReference) {
      // SOLID WHITE BACKGROUND - for normal drawing without reference
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw solid grid
      ctx.strokeStyle = '#e0e0e0';
      ctx.lineWidth = 1;
    } else {
      // TRANSPARENT CHECKERBOARD - for drawing over reference image
      const checkerSize = pixelSize;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if ((x + y) % 2 === 0) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
          } else {
            ctx.fillStyle = 'rgba(200, 200, 200, 0.1)';
          }
          ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
        }
      }
      
      // Draw semi-transparent grid
      ctx.strokeStyle = 'rgba(160, 160, 160, 0.3)';
      ctx.lineWidth = 1;
    }
    
    // Draw grid lines
    for (let x = 0; x <= width; x++) {
      ctx.beginPath();
      ctx.moveTo(x * pixelSize, 0);
      ctx.lineTo(x * pixelSize, height * pixelSize);
      ctx.stroke();
    }

    for (let y = 0; y <= height; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * pixelSize);
      ctx.lineTo(width * pixelSize, y * pixelSize);
      ctx.stroke();
    }

    // Draw pixels
    Object.entries(pixelData).forEach(([key, color]) => {
      const [x, y] = key.split(',').map(Number);
      ctx.fillStyle = color;
      ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
    });
  };

  useEffect(() => {
    drawCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pixelData, width, height, pixelSize, referenceImage, showReference]);

  const getPixelCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / pixelSize);
    const y = Math.floor((e.clientY - rect.top) / pixelSize);

    if (x >= 0 && x < width && y >= 0 && y < height) {
      return { x, y };
    }
    return null;
  };

  const setPixel = (x: number, y: number, color: string) => {
    const newData = { ...pixelData };
    const key = `${x},${y}`;
    
    if (color === 'transparent') {
      delete newData[key];
    } else {
      newData[key] = color;
    }

    // Apply symmetry
    if (symmetryMode === 'horizontal' || symmetryMode === 'both') {
      const mirrorX = width - 1 - x;
      const mirrorKey = `${mirrorX},${y}`;
      if (color === 'transparent') {
        delete newData[mirrorKey];
      } else {
        newData[mirrorKey] = color;
      }
    }

    if (symmetryMode === 'vertical' || symmetryMode === 'both') {
      const mirrorY = height - 1 - y;
      const mirrorKey = `${x},${mirrorY}`;
      if (color === 'transparent') {
        delete newData[mirrorKey];
      } else {
        newData[mirrorKey] = color;
      }
    }

    if (symmetryMode === 'both') {
      const mirrorX = width - 1 - x;
      const mirrorY = height - 1 - y;
      const mirrorKey = `${mirrorX},${mirrorY}`;
      if (color === 'transparent') {
        delete newData[mirrorKey];
      } else {
        newData[mirrorKey] = color;
      }
    }

    onPixelDataChange(newData);
  };

  const floodFill = (startX: number, startY: number, targetColor: string, fillColor: string) => {
    if (targetColor === fillColor) return;

    const stack = [{ x: startX, y: startY }];
    const newData = { ...pixelData };
    const visited = new Set<string>();

    while (stack.length > 0) {
      const { x, y } = stack.pop()!;
      const key = `${x},${y}`;

      if (visited.has(key)) continue;
      if (x < 0 || x >= width || y < 0 || y >= height) continue;

      const currentColor = pixelData[key] || 'transparent';
      if (currentColor !== targetColor) continue;

      visited.add(key);

      if (fillColor === 'transparent') {
        delete newData[key];
      } else {
        newData[key] = fillColor;
      }

      stack.push({ x: x + 1, y });
      stack.push({ x: x - 1, y });
      stack.push({ x, y: y + 1 });
      stack.push({ x, y: y - 1 });
    }

    onPixelDataChange(newData);
  };

  const drawLine = (x0: number, y0: number, x1: number, y1: number) => {
    const newData = { ...pixelData };
    
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;

    let x = x0;
    let y = y0;

    while (true) {
      const key = `${x},${y}`;
      if (currentColor === 'transparent') {
        delete newData[key];
      } else {
        newData[key] = currentColor;
      }

      if (x === x1 && y === y1) break;

      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        x += sx;
      }
      if (e2 < dx) {
        err += dx;
        y += sy;
      }
    }

    onPixelDataChange(newData);
  };

  const drawRect = (x0: number, y0: number, x1: number, y1: number) => {
    const newData = { ...pixelData };
    const minX = Math.min(x0, x1);
    const maxX = Math.max(x0, x1);
    const minY = Math.min(y0, y1);
    const maxY = Math.max(y0, y1);

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        const key = `${x},${y}`;
        if (currentColor === 'transparent') {
          delete newData[key];
        } else {
          newData[key] = currentColor;
        }
      }
    }

    onPixelDataChange(newData);
  };

  const drawCircle = (cx: number, cy: number, x1: number, y1: number) => {
    const newData = { ...pixelData };
    const radius = Math.round(Math.sqrt((x1 - cx) ** 2 + (y1 - cy) ** 2));

    for (let x = cx - radius; x <= cx + radius; x++) {
      for (let y = cy - radius; y <= cy + radius; y++) {
        if (x >= 0 && x < width && y >= 0 && y < height) {
          const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
          if (dist <= radius) {
            const key = `${x},${y}`;
            if (currentColor === 'transparent') {
              delete newData[key];
            } else {
              newData[key] = currentColor;
            }
          }
        }
      }
    }

    onPixelDataChange(newData);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getPixelCoords(e);
    if (!coords) return;

    onDrawingStart?.();

    if (tool === 'eyedropper') {
      const color = pixelData[`${coords.x},${coords.y}`] || '#ffffff';
      onColorPick?.(color);
      onDrawingEnd?.();
      return;
    }

    if (tool === 'fill') {
      const targetColor = pixelData[`${coords.x},${coords.y}`] || 'transparent';
      floodFill(coords.x, coords.y, targetColor, currentColor);
      onDrawingEnd?.();
      return;
    }

    if (tool === 'line' || tool === 'rect' || tool === 'circle') {
      setLineStart(coords);
      setIsDrawing(true);
      return;
    }

    setIsDrawing(true);
    const color = tool === 'eraser' ? 'transparent' : currentColor;
    setPixel(coords.x, coords.y, color);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const coords = getPixelCoords(e);
    if (!coords) return;

    if (tool === 'brush' || tool === 'eraser') {
      const color = tool === 'eraser' ? 'transparent' : currentColor;
      setPixel(coords.x, coords.y, color);
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const coords = getPixelCoords(e);
    if (!coords || !lineStart) {
      setIsDrawing(false);
      setLineStart(null);
      onDrawingEnd?.();
      return;
    }

    if (tool === 'line') {
      drawLine(lineStart.x, lineStart.y, coords.x, coords.y);
    } else if (tool === 'rect') {
      drawRect(lineStart.x, lineStart.y, coords.x, coords.y);
    } else if (tool === 'circle') {
      drawCircle(lineStart.x, lineStart.y, coords.x, coords.y);
    }

    setIsDrawing(false);
    setLineStart(null);
    onDrawingEnd?.();
  };

  return (
    <div className="relative inline-block">
      {/* Reference layer (bottom) */}
      <canvas
        ref={referenceCanvasRef}
        width={width * pixelSize}
        height={height * pixelSize}
        className="absolute top-0 left-0"
        style={{ 
          imageRendering: 'pixelated',
          pointerEvents: 'none',
          zIndex: 1,
          opacity: showReference && referenceImage ? 1 : 0,
        }}
      />
      {/* Drawing layer (top) */}
      <canvas
        ref={canvasRef}
        width={width * pixelSize}
        height={height * pixelSize}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          setIsDrawing(false);
          setLineStart(null);
          onDrawingEnd?.();
        }}
        className="cursor-crosshair relative block"
        style={{ 
          imageRendering: 'pixelated',
          border: '6px solid #4a3f5c',
          boxShadow: '8px 8px 0px rgba(0, 0, 0, 0.8), 0 0 30px rgba(139, 122, 184, 0.3)',
          zIndex: 2,
          backgroundColor: 'transparent'
        }}
      />
    </div>
  );
}