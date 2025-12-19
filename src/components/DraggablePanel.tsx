import { useState, useRef, useEffect, ReactNode } from 'react';
import { X, Minimize2, Maximize2, GripHorizontal } from 'lucide-react';

interface DraggablePanelProps {
  id: string;
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  defaultPosition: { x: number; y: number };
  isMinimized: boolean;
  onMinimize: () => void;
  onClose?: () => void;
  position: { x: number; y: number };
  onPositionChange: (position: { x: number; y: number }) => void;
  zIndex: number;
  onFocus: () => void;
}

export function DraggablePanel({
  id,
  title,
  icon,
  children,
  defaultPosition,
  isMinimized,
  onMinimize,
  onClose,
  position,
  onPositionChange,
  zIndex,
  onFocus
}: DraggablePanelProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const panelRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target instanceof HTMLElement && 
        (e.target.closest('button') || e.target.closest('input') || e.target.closest('select'))) {
      return;
    }

    const rect = panelRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
      setIsDragging(true);
      onFocus();
    }
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;

      // Constrain to viewport
      const maxX = window.innerWidth - (panelRef.current?.offsetWidth || 0);
      const maxY = window.innerHeight - (panelRef.current?.offsetHeight || 0);

      onPositionChange({
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY))
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  return (
    <div
      ref={panelRef}
      className={`absolute w-64 ${isDragging ? 'cursor-grabbing' : ''}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        zIndex: zIndex,
        transition: isDragging ? 'none' : 'box-shadow 0.2s'
      }}
      onMouseDown={onFocus}
    >
      {/* Header */}
      <div
        className={`
          pixel-panel p-2 cursor-grab active:cursor-grabbing
          ${isDragging ? 'bg-gradient-to-r from-[#4a3f5c] to-[#2a1f3d]' : 'bg-[#2a1f3d]'}
          border-b-2 border-[#4a3f5c]
        `}
        onMouseDown={handleMouseDown}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GripHorizontal className="w-3 h-3 text-[#7a7288]" />
            {icon}
            <span className="text-[9px] text-[#c9a961] font-bold">{title}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onMinimize}
              className="p-1 hover:bg-[#4a3f5c] transition-colors rounded"
              title={isMinimized ? 'Maximizar' : 'Minimizar'}
            >
              {isMinimized ? (
                <Maximize2 className="w-3 h-3 text-[#8b7ab8]" />
              ) : (
                <Minimize2 className="w-3 h-3 text-[#8b7ab8]" />
              )}
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="p-1 hover:bg-[#cb5a5a] transition-colors rounded"
                title="Cerrar"
              >
                <X className="w-3 h-3 text-[#cb5a5a]" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      {!isMinimized && (
        <div className="pixel-panel border-t-0">
          {children}
        </div>
      )}
    </div>
  );
}
