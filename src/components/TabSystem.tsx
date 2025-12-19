import { X, Plus } from 'lucide-react';
import { PixelData } from './PixelCanvas';

export interface ProjectTab {
  id: string;
  name: string;
  pixelData: PixelData;
  canvasWidth: number;
  canvasHeight: number;
  pixelSize: number;
  currentColor: string;
  symmetryMode: 'none' | 'horizontal' | 'vertical' | 'both';
  referenceImage: string | null;
  referenceOpacity: number;
  showReference: boolean;
  history: PixelData[];
  historyIndex: number;
  isModified: boolean;
}

interface TabSystemProps {
  tabs: ProjectTab[];
  activeTabId: string;
  onTabChange: (tabId: string) => void;
  onTabClose: (tabId: string) => void;
  onNewTab: () => void;
  isDarkMode: boolean;
}

export function TabSystem({
  tabs,
  activeTabId,
  onTabChange,
  onTabClose,
  onNewTab,
  isDarkMode
}: TabSystemProps) {
  const handleCloseTab = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    onTabClose(tabId);
  };

  return (
    <div className={`relative z-10 h-10 ${isDarkMode ? 'bg-[#0a0e1a] border-[#4a3f5c]' : 'bg-[#d4c5b9] border-[#a89bc9]'} border-b-3 flex items-center overflow-x-auto`}>
      <div className="flex items-center h-full">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              h-full px-4 flex items-center gap-2 border-r-2 transition-colors relative group
              ${tab.id === activeTabId
                ? isDarkMode
                  ? 'bg-[#1a1625] border-[#8b7ab8] text-[#c9a961]'
                  : 'bg-[#e5d5ea] border-[#8b7ab8] text-[#4a3f5c]'
                : isDarkMode
                  ? 'bg-[#0a0e1a] border-[#2a1f3d] text-[#7a7288] hover:bg-[#1a1625] hover:text-[#d4c5b9]'
                  : 'bg-[#d4c5b9] border-[#a89bc9] text-[#4a3f5c] hover:bg-[#e5d5ea]'
              }
            `}
          >
            <span className="text-[10px] font-mono max-w-[120px] truncate">
              {tab.name}
              {tab.isModified && ' •'}
            </span>
            
            {tabs.length > 1 && (
              <button
                onClick={(e) => handleCloseTab(e, tab.id)}
                className={`
                  p-0.5 rounded transition-all opacity-0 group-hover:opacity-100
                  ${isDarkMode
                    ? 'hover:bg-[#cb5a5a] hover:text-white'
                    : 'hover:bg-[#cb5a5a] hover:text-white'
                  }
                `}
                title="Cerrar"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </button>
        ))}
        
        {/* New Tab Button */}
        <button
          onClick={onNewTab}
          className={`
            h-full px-3 flex items-center justify-center border-r-2 transition-colors
            ${isDarkMode
              ? 'bg-[#0a0e1a] border-[#2a1f3d] text-[#7a7288] hover:bg-[#1a1625] hover:text-[#8b7ab8]'
              : 'bg-[#d4c5b9] border-[#a89bc9] text-[#4a3f5c] hover:bg-[#e5d5ea] hover:text-[#8b7ab8]'
            }
          `}
          title="Nuevo Proyecto (Ctrl+N)"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
