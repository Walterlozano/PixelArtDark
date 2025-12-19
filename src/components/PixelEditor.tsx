import { useState, useCallback, useRef, useEffect } from 'react';
import { PixelCanvas, PixelData } from './PixelCanvas';
import { ToolPanel } from './ToolPanel';
import { ColorPanel } from './ColorPanel';
import { TabSystem, ProjectTab } from './TabSystem';
import { SpotifyPlayer } from './SpotifyPlayer';
import { DraggablePanel } from './DraggablePanel';
import { ZoomPanel } from './ZoomPanel';
import { ExportMenu } from './ExportMenu';
import { Gallery } from './Gallery';
import { CommunityForum } from './CommunityForum';
import { Settings } from './Settings';
import { CanvasSizePanel } from './CanvasSizePanel';
import { PalettePanel } from './PalettePanel';
import { LayerPanel } from './LayerPanel';
import { ShadingPanel } from './ShadingPanel';
import { AnimationPanel, Frame } from './AnimationPanel';
import { KeyboardShortcuts } from './KeyboardShortcuts';
import { AIAssistant } from './AIAssistant';
import { PublishModal } from './PublishModal';
import { projectId } from '../utils/supabase/info';
import { saveDesign as saveDesignToDB } from '../utils/supabase/database';
import {
  Image, Save, Trash2, Upload, Download, Moon, Sun, Coffee, Users, Settings as SettingsIcon,
  Undo2, Redo2, Eye, EyeOff, Lightbulb, Sparkles, Play, Film, LogOut, Keyboard,
  Music, Layers, GraduationCap, Zap, Database
} from 'lucide-react';

interface PixelEditorProps {
  accessToken: string;
  onLogout: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  onAdminPanelOpen?: () => void;
}

type Tool = 'brush' | 'eraser' | 'fill' | 'line' | 'rect' | 'circle' | 'eyedropper';
type SymmetryMode = 'none' | 'horizontal' | 'vertical' | 'both';

export function PixelEditor({ accessToken, onLogout, isDarkMode, onToggleTheme, onAdminPanelOpen }: PixelEditorProps) {
  const [canvasWidth, setCanvasWidth] = useState(32);
  const [canvasHeight, setCanvasHeight] = useState(32);
  const [pixelSize, setPixelSize] = useState(16);
  const [currentColor, setCurrentColor] = useState('#8b7ab8');
  const [currentTool, setCurrentTool] = useState<Tool>('brush');
  const [pixelData, setPixelData] = useState<PixelData>({});
  const [symmetryMode, setSymmetryMode] = useState<SymmetryMode>('none');
  const [designName, setDesignName] = useState('Untitled Legend');
  const [isSaving, setIsSaving] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [showSpotify, setShowSpotify] = useState(false);
  const [showAnimation, setShowAnimation] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [animationFrames, setAnimationFrames] = useState<Frame[]>([]);
  const [animationFPS, setAnimationFPS] = useState(8);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [showCommunityForum, setShowCommunityForum] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Professional Mode Toggle
  const [isProfessionalMode, setIsProfessionalMode] = useState(false);

  // Reference image and layers - MUST BE BEFORE TAB SYSTEM
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [referenceOpacity, setReferenceOpacity] = useState(0.5);
  const [showReference, setShowReference] = useState(true);

  // Undo/Redo history - MUST BE BEFORE TAB SYSTEM
  const [history, setHistory] = useState<PixelData[]>([{}]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const isDrawingRef = useRef(false);
  const previousPixelDataRef = useRef<PixelData>({});

  // Refs for keyboard shortcuts to avoid recreating functions
  const historyRef = useRef<PixelData[]>([{}]);
  const historyIndexRef = useRef(0);

  // Update refs when state changes
  useEffect(() => {
    historyRef.current = history;
    historyIndexRef.current = historyIndex;
  }, [history, historyIndex]);

  // Tab System for multiple projects
  const [tabs, setTabs] = useState<ProjectTab[]>([{
    id: '1',
    name: 'Untitled Legend',
    pixelData: {},
    canvasWidth: 32,
    canvasHeight: 32,
    pixelSize: 16,
    currentColor: '#8b7ab8',
    symmetryMode: 'none',
    referenceImage: null,
    referenceOpacity: 0.5,
    showReference: true,
    history: [{}],
    historyIndex: 0,
    isModified: false
  }]);
  const [activeTabId, setActiveTabId] = useState('1');

  // Get active tab
  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  // Track if we're syncing from tab (to prevent infinite loop)
  const isSyncingFromTab = useRef(false);

  // Sync current state with active tab
  useEffect(() => {
    if (activeTab && !isSyncingFromTab.current) {
      isSyncingFromTab.current = true;
      setPixelData(activeTab.pixelData);
      setCanvasWidth(activeTab.canvasWidth);
      setCanvasHeight(activeTab.canvasHeight);
      setPixelSize(activeTab.pixelSize);
      setCurrentColor(activeTab.currentColor);
      setSymmetryMode(activeTab.symmetryMode);
      setReferenceImage(activeTab.referenceImage);
      setReferenceOpacity(activeTab.referenceOpacity);
      setShowReference(activeTab.showReference);
      setHistory(activeTab.history);
      setHistoryIndex(activeTab.historyIndex);
      setDesignName(activeTab.name);
      setTimeout(() => {
        isSyncingFromTab.current = false;
      }, 0);
    }
  }, [activeTabId]);

  // Update tab when local state changes (but not when syncing from tab)
  useEffect(() => {
    if (!isSyncingFromTab.current && activeTabId) {
      setTabs(prevTabs => {
        // Find the current tab
        const currentTab = prevTabs.find(t => t.id === activeTabId);
        if (!currentTab) return prevTabs;

        // Only update if there are actual changes (excluding history to prevent loops)
        const hasChanges = 
          JSON.stringify(currentTab.pixelData) !== JSON.stringify(pixelData) ||
          currentTab.canvasWidth !== canvasWidth ||
          currentTab.canvasHeight !== canvasHeight ||
          currentTab.pixelSize !== pixelSize ||
          currentTab.currentColor !== currentColor ||
          currentTab.symmetryMode !== symmetryMode ||
          currentTab.referenceImage !== referenceImage ||
          currentTab.referenceOpacity !== referenceOpacity ||
          currentTab.showReference !== showReference ||
          currentTab.name !== designName;

        if (!hasChanges) return prevTabs;

        // Update the tab
        return prevTabs.map(tab => 
          tab.id === activeTabId
            ? {
                ...tab,
                pixelData,
                canvasWidth,
                canvasHeight,
                pixelSize,
                currentColor,
                symmetryMode,
                referenceImage,
                referenceOpacity,
                showReference,
                history,
                historyIndex,
                name: designName,
                isModified: true
              }
            : tab
        );
      });
    }
  }, [pixelData, canvasWidth, canvasHeight, pixelSize, currentColor, symmetryMode, 
      referenceImage, referenceOpacity, showReference, designName, activeTabId]);

  // Create new tab
  const createNewTab = () => {
    const newId = String(Math.max(...tabs.map(t => Number(t.id))) + 1);
    const newTab: ProjectTab = {
      id: newId,
      name: `Untitled ${newId}`,
      pixelData: {},
      canvasWidth: 32,
      canvasHeight: 32,
      pixelSize: 16,
      currentColor: '#8b7ab8',
      symmetryMode: 'none',
      referenceImage: null,
      referenceOpacity: 0.5,
      showReference: true,
      history: [{}],
      historyIndex: 0,
      isModified: false
    };
    setTabs([...tabs, newTab]);
    setActiveTabId(newId);
  };

  // Close tab
  const closeTab = (tabId: string) => {
    if (tabs.length === 1) return; // Don't close last tab
    
    const tab = tabs.find(t => t.id === tabId);
    if (tab?.isModified) {
      if (!confirm(`¿Cerrar "${tab.name}" sin guardar?`)) {
        return;
      }
    }

    const newTabs = tabs.filter(t => t.id !== tabId);
    setTabs(newTabs);
    
    if (activeTabId === tabId) {
      setActiveTabId(newTabs[0].id);
    }
  };

  const colorPalette = [
    // Dark Fantasy Palette - Sin duplicados
    '#0a0e1a', '#1a1625', '#2a1f3d', '#3a2f4d', '#4a3f5c', '#5a4f6c',
    '#8b7ab8', '#a89bc9', '#c5b5da', '#e5d5ea', '#f5f0e8', '#d4c5b9',
    '#c9a961', '#a98951', '#896941', '#694931', '#4a3a2a', '#3a2a1a',
    '#8b3a3a', '#6b2a2a', '#ab4a4a', '#cb5a5a', '#4a5a3a', '#5a6a4a',
    '#3a4a5a', '#4a5a6a', '#5a3a4a', '#6a4a5a', '#7a5a6a', '#4a3a5a',
    '#2a4a3a', '#3a5a4a', '#4a6a5a', '#2a3a4a', '#6a5a4a', '#1a2a3a'
  ];

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      const canvas = document.createElement('canvas');
      const size = 4;
      canvas.width = canvasWidth * size;
      canvas.height = canvasHeight * size;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        ctx.fillStyle = '#0a0e1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        Object.entries(pixelData).forEach(([key, color]) => {
          const [x, y] = key.split(',').map(Number);
          ctx.fillStyle = color;
          ctx.fillRect(x * size, y * size, size, size);
        });
      }

      const thumbnail = canvas.toDataURL();

      // Use Supabase database directly
      const result = await saveDesignToDB(
        designName,
        pixelData,
        canvasWidth,
        canvasHeight,
        thumbnail
      );

      if (result.success) {
        alert('⚔ LEYENDA GUARDADA!');
      } else {
        console.error('Error saving design:', result.error);
        alert('⚠ ERROR AL GUARDAR: ' + result.error);
      }
    } catch (error) {
      console.error('Error saving design:', error);
      alert('⚠ ERROR AL GUARDAR');
    } finally {
      setIsSaving(false);
    }
  }, [canvasWidth, canvasHeight, pixelData, designName]);

  const handleClear = () => {
    if (confirm('⚔ ¿BORRAR TODO EL LIENZO?')) {
      setPixelData({});
    }
  };

  const handleLoadDesign = (design: any) => {
    setPixelData(design.pixelData);
    setCanvasWidth(design.width);
    setCanvasHeight(design.height);
    setDesignName(design.name);
    setShowGallery(false);
  };

  // Zoom functions
  const zoomIn = () => setPixelSize(prev => Math.min(prev + 2, 32));
  const zoomOut = () => setPixelSize(prev => Math.max(prev - 2, 4));
  const zoomReset = () => setPixelSize(16);

  // Undo/Redo functions - Using refs to avoid recreating on every state change
  const undo = useCallback(() => {
    const currentIndex = historyIndexRef.current;
    const currentHistory = historyRef.current;
    
    if (currentIndex > 0) {
      setHistoryIndex(currentIndex - 1);
      setPixelData(currentHistory[currentIndex - 1]);
    }
  }, []); // No dependencies - uses refs

  const redo = useCallback(() => {
    const currentIndex = historyIndexRef.current;
    const currentHistory = historyRef.current;
    
    if (currentIndex < currentHistory.length - 1) {
      setHistoryIndex(currentIndex + 1);
      setPixelData(currentHistory[currentIndex + 1]);
    }
  }, []); // No dependencies - uses refs

  // Keyboard shortcuts - MUST BE AFTER undo/redo definitions
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input field
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      // Ctrl/Cmd + Z = Undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }

      // Ctrl/Cmd + Shift + Z = Redo
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'z') {
        e.preventDefault();
        redo();
        return;
      }

      // Ctrl/Cmd + S = Save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
        return;
      }

      // Tool shortcuts
      switch (e.key.toLowerCase()) {
        case 'b':
          setCurrentTool('brush');
          break;
        case 'e':
          setCurrentTool('eraser');
          break;
        case 'g':
          setCurrentTool('fill');
          break;
        case 'i':
          setCurrentTool('eyedropper');
          break;
        case 'l':
          setCurrentTool('line');
          break;
        case 'r':
          setCurrentTool('rect');
          break;
        case 'o':
          setCurrentTool('circle');
          break;
        case '+':
        case '=':
          e.preventDefault();
          setPixelSize(prev => Math.min(prev + 2, 32));
          break;
        case '-':
        case '_':
          e.preventDefault();
          setPixelSize(prev => Math.max(prev - 2, 4));
          break;
        case '0':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            setPixelSize(16); // Reset zoom
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, handleSave]);

  // Update history on pixel data change
  useEffect(() => {
    if (!isDrawingRef.current) {
      return;
    }

    if (historyIndex < history.length - 1) {
      setHistory(prev => prev.slice(0, historyIndex + 1));
    }

    setHistory(prev => [...prev, pixelData]);
    setHistoryIndex(prev => prev + 1);
  }, [pixelData]);

  return (
    <div className="h-screen flex flex-col bg-background relative overflow-hidden">
      {/* Mystical Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0" style={{
          background: isDarkMode 
            ? 'radial-gradient(circle at 20% 80%, rgba(139, 122, 184, 0.08) 0%, transparent 50%)'
            : 'radial-gradient(circle at 20% 80%, rgba(107, 79, 155, 0.05) 0%, transparent 50%)'
        }}></div>
        <div className="absolute inset-0" style={{
          background: isDarkMode
            ? 'radial-gradient(circle at 80% 20%, rgba(201, 169, 97, 0.05) 0%, transparent 50%)'
            : 'radial-gradient(circle at 80% 20%, rgba(201, 169, 97, 0.08) 0%, transparent 50%)'
        }}></div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/30 to-transparent"></div>
      </div>

      {/* Top Bar */}
      <div className="relative z-10 h-16 bg-card border-b-4 border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <svg width="32" height="32" viewBox="0 0 64 64">
            <rect x="16" y="32" width="32" height="24" fill="#4a3a2a"/>
            <rect x="14" y="30" width="36" height="4" fill="#3a2a1a"/>
            <rect x="18" y="36" width="28" height="16" fill="#6a5a4a"/>
            <rect x="20" y="56" width="24" height="4" fill="#2a1a0a"/>
            <rect x="48" y="36" width="4" height="12" fill="#4a3a2a"/>
            <rect x="52" y="38" width="4" height="8" fill="#4a3a2a"/>
            <rect x="20" y="34" width="24" height="4" fill="#4a2f5a"/>
          </svg>
          <div className="flex flex-col">
            <span className="text-[#c9a961] text-sm leading-tight">DREAMPIXELS</span>
            <span className="text-[#7a7288] text-[8px] leading-tight">⚔ PIXEL ART FORGE</span>
          </div>
          
          <div className="w-px h-8 bg-border mx-2" />
          
          {/* Left side buttons */}
          <button 
            onClick={() => setShowCommunityForum(!showCommunityForum)} 
            className="pixel-btn pixel-btn-primary pixel-btn-small flex items-center gap-2"
          >
            <Users className="w-3 h-3" />
            FORO
          </button>
          <button 
            onClick={() => setShowPublishModal(!showPublishModal)} 
            className="pixel-btn pixel-btn-accent pixel-btn-small flex items-center gap-2"
          >
            <Upload className="w-3 h-3" />
            PUBLICAR
          </button>
          <button 
            onClick={() => setShowSettings(!showSettings)} 
            className="pixel-btn pixel-btn-secondary pixel-btn-icon"
            title="Configuracion"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={undo}
            disabled={historyIndex === 0}
            className="pixel-btn pixel-btn-secondary pixel-btn-icon"
            title="Deshacer (Ctrl+Z)"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button 
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
            className="pixel-btn pixel-btn-secondary pixel-btn-icon"
            title="Rehacer (Ctrl+Shift+Z)"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <div className="w-px h-8 bg-border mx-1" />
          {onAdminPanelOpen && (
            <>
              <button 
                onClick={onAdminPanelOpen}
                className="pixel-btn pixel-btn-accent pixel-btn-small flex items-center gap-2"
                title="Panel de Administracion"
              >
                <Database className="w-3 h-3" />
                ADMIN
              </button>
              <div className="w-px h-8 bg-border mx-1" />
            </>
          )}
          <button 
            onClick={onToggleTheme}
            className="pixel-btn pixel-btn-secondary pixel-btn-icon"
            title={isDarkMode ? "Modo Claro" : "Modo Oscuro"}
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button onClick={handleSave} disabled={isSaving} className="pixel-btn pixel-btn-accent pixel-btn-small flex items-center gap-2">
            <Save className="w-3 h-3" />
            GUARDAR
          </button>
          <button onClick={() => setShowAnimation(!showAnimation)} className="pixel-btn pixel-btn-purple pixel-btn-small flex items-center gap-2">
            <Film className="w-3 h-3" />
            ANIMAR
          </button>
          <button onClick={() => setShowAI(!showAI)} className="pixel-btn pixel-btn-primary pixel-btn-small flex items-center gap-2">
            <Sparkles className="w-3 h-3" />
            IA
          </button>
          <button onClick={() => setShowGallery(!showGallery)} className="pixel-btn pixel-btn-purple pixel-btn-small flex items-center gap-2">
            <Image className="w-3 h-3" />
            GALERIA
          </button>
          <button onClick={onLogout} className="pixel-btn pixel-btn-danger pixel-btn-small flex items-center gap-2">
            <LogOut className="w-3 h-3" />
            SALIR
          </button>
        </div>
      </div>

      {/* Tab Bar - Multi-project system */}
      <TabSystem
        tabs={tabs}
        activeTabId={activeTabId}
        onTabChange={setActiveTabId}
        onTabClose={closeTab}
        onNewTab={createNewTab}
        isDarkMode={isDarkMode}
      />

      <div className="flex-1 flex overflow-hidden relative z-10">
        {/* Left Sidebar - Más ancha y espaciosa */}
        <div className={`w-64 ${isDarkMode ? 'bg-[#1a1625] border-[#4a3f5c]' : 'bg-[#e5d5ea] border-[#a89bc9]'} border-r-4 flex flex-col p-4 gap-4 overflow-y-auto`}>
          
          {/* MODE TOGGLE - Prominente arriba */}
          <div className="pixel-panel p-3 bg-gradient-to-r from-[#4a3f5c] to-[#2a1f3d]">
            <div className="text-[10px] text-[#c9a961] mb-2 text-center font-bold">MODO DE EDICION</div>
            <button
              onClick={() => setIsProfessionalMode(!isProfessionalMode)}
              className={`w-full py-3 px-4 transition-all border-3 flex items-center justify-center gap-2 ${
                isProfessionalMode
                  ? 'bg-[#8b7ab8] border-[#c9a961] text-[#0a0e1a] glow-purple'
                  : 'bg-[#2a1f3d] border-[#4a3f5c] text-[#d4c5b9] hover:border-[#8b7ab8]'
              }`}
            >
              {isProfessionalMode ? (
                <>
                  <GraduationCap className="w-5 h-5" />
                  <span className="text-[10px] font-bold">PROFESIONAL</span>
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5" />
                  <span className="text-[10px] font-bold">BASICO</span>
                </>
              )}
            </button>
            <div className="mt-2 text-center text-[7px] text-[#7a7288]">
              {isProfessionalMode
                ? '💫 Todas las herramientas avanzadas'
                : '⚡ Herramientas esenciales'}
            </div>
          </div>

          {/* Canvas Size Controls */}
          <div className="pixel-panel">
            <CanvasSizePanel
              canvasWidth={canvasWidth}
              canvasHeight={canvasHeight}
              onWidthChange={setCanvasWidth}
              onHeightChange={setCanvasHeight}
            />
          </div>

          {/* Tools Section */}
          <div className="pixel-panel">
            <ToolPanel
              currentTool={currentTool}
              onToolChange={setCurrentTool}
              isProfessionalMode={isProfessionalMode}
            />
          </div>

          {/* Zoom Controls */}
          <div className="pixel-panel">
            <ZoomPanel
              pixelSize={pixelSize}
              onZoomIn={zoomIn}
              onZoomOut={zoomOut}
              onZoomReset={zoomReset}
              onPixelSizeChange={setPixelSize}
              isProfessionalMode={isProfessionalMode}
            />
          </div>

          {/* Symmetry - Only in professional mode */}
          {isProfessionalMode && (
            <div className="pixel-panel p-3">
              <div className="text-[10px] text-[#c9a961] mb-3 text-center font-bold">SIMETRIA</div>
              <button
                onClick={() => setSymmetryMode(symmetryMode === 'none' ? 'both' : 'none')}
                className={`tool-btn w-full h-12 ${symmetryMode !== 'none' ? 'active' : ''}`}
              >
                <span className="text-[9px]">{symmetryMode === 'none' ? 'OFF' : 'ON'}</span>
              </button>
            </div>
          )}

          {/* Current Color + Custom Picker */}
          <div className="pixel-panel">
            <ColorPanel
              currentColor={currentColor}
              onColorChange={setCurrentColor}
            />
          </div>

          {/* Color Palette */}
          <div className="pixel-panel">
            <PalettePanel
              colorPalette={colorPalette}
              currentColor={currentColor}
              onColorSelect={setCurrentColor}
            />
          </div>

          {/* Clear Button */}
          <button onClick={handleClear} className="pixel-btn pixel-btn-danger w-full flex items-center justify-center gap-2 py-3">
            <Trash2 className="w-4 h-4" />
            <span className="text-[10px]">LIMPIAR</span>
          </button>

          {/* Canvas Preview */}
          <div className="pixel-panel p-3 mt-auto">
            <div className="text-[10px] text-[#c9a961] mb-3 text-center font-bold">PREVIEW</div>
            <div className="w-full aspect-square bg-[#0a0e1a] border-3 border-[#4a3f5c] flex items-center justify-center p-2">
              <canvas
                width={canvasWidth}
                height={canvasHeight}
                ref={(canvas) => {
                  if (canvas) {
                    const ctx = canvas.getContext('2d');
                    if (ctx) {
                      ctx.fillStyle = '#0a0e1a';
                      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
                      Object.entries(pixelData).forEach(([key, color]) => {
                        const [x, y] = key.split(',').map(Number);
                        ctx.fillStyle = color;
                        ctx.fillRect(x, y, 1, 1);
                      });
                    }
                  }
                }}
                className="w-full h-full"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
            <div className="mt-2 text-center text-[8px] text-[#7a7288]">
              {Object.keys(pixelData).length} pixels
            </div>
          </div>
        </div>

        {/* Main Canvas Area */}
        <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
          <div className="relative">
            <PixelCanvas
              width={canvasWidth}
              height={canvasHeight}
              pixelSize={pixelSize}
              currentColor={currentColor}
              tool={currentTool}
              pixelData={pixelData}
              onPixelDataChange={setPixelData}
              onColorPick={setCurrentColor}
              symmetryMode={symmetryMode}
              onDrawingStart={() => isDrawingRef.current = true}
              onDrawingEnd={() => isDrawingRef.current = false}
              referenceImage={referenceImage}
              referenceOpacity={referenceOpacity}
              showReference={showReference}
            />
          </div>
        </div>

        {showSpotify && (
          <div className="absolute top-20 right-4 z-20">
            <SpotifyPlayer onClose={() => setShowSpotify(false)} />
          </div>
        )}

        {showAI && (
          <div className="absolute top-20 right-4 z-20 w-80">
            <AIAssistant
              onGenerateDesign={setPixelData}
              canvasWidth={canvasWidth}
              canvasHeight={canvasHeight}
              onClose={() => setShowAI(false)}
            />
          </div>
        )}

        {showGallery && (
          <div className="absolute top-20 right-4 z-20 w-96">
            <Gallery
              accessToken={accessToken}
              onLoadDesign={handleLoadDesign}
              onClose={() => setShowGallery(false)}
            />
          </div>
        )}

        {showAnimation && (
          <div className="absolute top-20 right-4 z-20">
            <AnimationPanel
              currentPixelData={pixelData}
              onLoadFrame={setPixelData}
              canvasWidth={canvasWidth}
              canvasHeight={canvasHeight}
              onClose={() => setShowAnimation(false)}
              onFramesChange={(frames, fps) => {
                setAnimationFrames(frames);
                setAnimationFPS(fps);
              }}
            />
          </div>
        )}

        {/* Right Sidebar - Professional Mode Panels (Fixed) */}
        {!showSpotify && !showAI && !showGallery && !showAnimation && isProfessionalMode && (
          <div className={`w-64 ${isDarkMode ? 'bg-[#1a1625] border-[#4a3f5c]' : 'bg-[#e5d5ea] border-[#a89bc9]'} border-l-4 flex flex-col p-4 gap-4 overflow-y-auto`}>
            
            {/* Shading Panel */}
            <div className="pixel-panel">
              <div className="p-3 border-b-2 border-[#4a3f5c] mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#c9a961]" />
                <div className="text-[10px] text-[#c9a961] font-bold">SOMBREADO</div>
              </div>
              <div className="p-3">
                <ShadingPanel
                  canvasWidth={canvasWidth}
                  canvasHeight={canvasHeight}
                  currentColor={currentColor}
                  pixelData={pixelData}
                  onApplyShading={setPixelData}
                />
              </div>
            </div>

            {/* Layers Panel */}
            <div className="pixel-panel">
              <div className="p-3 border-b-2 border-[#4a3f5c] mb-2 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#c9a961]" />
                <div className="text-[10px] text-[#c9a961] font-bold">CAPAS</div>
              </div>
              <div className="p-3">
                <LayerPanel
                  referenceImage={referenceImage}
                  referenceOpacity={referenceOpacity}
                  onReferenceImageChange={setReferenceImage}
                  onOpacityChange={setReferenceOpacity}
                  showReference={showReference}
                  onToggleReference={() => setShowReference(!showReference)}
                />
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Export Menu - Full Screen Modal */}
      {showExportMenu && (
        <ExportMenu
          pixelData={pixelData}
          canvasWidth={canvasWidth}
          canvasHeight={canvasHeight}
          frames={animationFrames}
          fps={animationFPS}
          onClose={() => setShowExportMenu(false)}
        />
      )}

      {/* Keyboard Shortcuts Modal */}
      {showKeyboardShortcuts && (
        <KeyboardShortcuts onClose={() => setShowKeyboardShortcuts(false)} />
      )}

      {/* Community Forum - Full Screen Modal */}
      {showCommunityForum && (
        <CommunityForum
          accessToken={accessToken}
          onClose={() => setShowCommunityForum(false)}
          onLoadDesign={handleLoadDesign}
        />
      )}

      {/* Publish Modal - Full Screen Modal */}
      {showPublishModal && (
        <PublishModal
          accessToken={accessToken}
          pixelData={pixelData}
          canvasWidth={canvasWidth}
          canvasHeight={canvasHeight}
          onClose={() => setShowPublishModal(false)}
          onSuccess={() => {
            setShowPublishModal(false);
            alert('⚔ PUBLICADO! Revisa el FORO para ver tu creacion.');
          }}
        />
      )}

      {/* Settings Modal - Full Screen Modal */}
      {showSettings && (
        <SettingsPanel
          onClose={() => setShowSettings(false)}
          isDarkMode={isDarkMode}
          onToggleTheme={onToggleTheme}
        />
      )}

      {/* Bottom Bar */}
      <div className={`relative z-10 h-12 ${isDarkMode ? 'bg-[#1a1625] border-[#4a3f5c]' : 'bg-[#e5d5ea] border-[#a89bc9]'} border-t-4 flex items-center justify-between px-4`}>
        <div className={`flex items-center gap-4 text-[8px] ${isDarkMode ? 'text-[#d4c5b9]' : 'text-[#2a1f3d]'}`}>
          <span>📐 {canvasWidth} × {canvasHeight} PX</span>
          <span>🎨 PIXELES: {Object.keys(pixelData).length}</span>
          <span>🔍 ZOOM: {Math.round((pixelSize / 16) * 100)}%</span>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setShowKeyboardShortcuts(true)} className="pixel-btn pixel-btn-secondary pixel-btn-small flex items-center gap-2">
            <Keyboard className="w-3 h-3" />
            ATAJOS
          </button>
          <button onClick={() => setShowSpotify(!showSpotify)} className="pixel-btn pixel-btn-primary pixel-btn-small flex items-center gap-2">
            <Music className="w-3 h-3" />
            MUSICA
          </button>
          <button onClick={() => setShowExportMenu(!showExportMenu)} className="pixel-btn pixel-btn-accent pixel-btn-small flex items-center gap-2">
            <Download className="w-3 h-3" />
            EXPORTAR
          </button>
        </div>
      </div>
    </div>
  );
}