import { useState, useEffect } from 'react';
import { 
  X, 
  Palette, 
  Grid3x3, 
  Zap, 
  Eye,
  Download,
  Save,
  User,
  Bell,
  Shield,
  Sparkles
} from 'lucide-react';

interface SettingsProps {
  onClose: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  currentSettings?: UserSettings;
  onSaveSettings?: (settings: UserSettings) => void;
}

export interface UserSettings {
  // Canvas defaults
  defaultCanvasWidth: number;
  defaultCanvasHeight: number;
  defaultPixelSize: number;
  
  // Editor preferences
  showGrid: boolean;
  gridColor: string;
  defaultTool: 'brush' | 'eraser' | 'fill' | 'line' | 'rect' | 'circle' | 'eyedropper';
  autoSaveInterval: number; // minutes
  
  // UI preferences
  theme: 'dark' | 'light';
  compactMode: boolean;
  showTooltips: boolean;
  
  // Export defaults
  defaultExportScale: number;
  defaultExportFormat: 'png' | 'jpg' | 'svg';
  transparentBackground: boolean;
  
  // Privacy
  profilePublic: boolean;
  showInCommunity: boolean;
  allowDownloads: boolean;
}

const defaultSettings: UserSettings = {
  defaultCanvasWidth: 32,
  defaultCanvasHeight: 32,
  defaultPixelSize: 16,
  showGrid: false,
  gridColor: '#4a3f5c',
  defaultTool: 'brush',
  autoSaveInterval: 5,
  theme: 'dark',
  compactMode: false,
  showTooltips: true,
  defaultExportScale: 4,
  defaultExportFormat: 'png',
  transparentBackground: false,
  profilePublic: true,
  showInCommunity: true,
  allowDownloads: true,
};

export function Settings({ 
  onClose, 
  isDarkMode, 
  onToggleTheme,
  currentSettings,
  onSaveSettings 
}: SettingsProps) {
  const [settings, setSettings] = useState<UserSettings>(
    currentSettings || defaultSettings
  );
  const [activeTab, setActiveTab] = useState<'canvas' | 'editor' | 'ui' | 'export' | 'privacy'>('canvas');

  useEffect(() => {
    setSettings(prev => ({ ...prev, theme: isDarkMode ? 'dark' : 'light' }));
  }, [isDarkMode]);

  const handleSave = () => {
    onSaveSettings?.(settings);
    
    // Apply theme
    if (settings.theme === 'dark' && !isDarkMode) {
      onToggleTheme();
    } else if (settings.theme === 'light' && isDarkMode) {
      onToggleTheme();
    }
    
    // Save to localStorage
    localStorage.setItem('dreampixels_settings', JSON.stringify(settings));
    
    alert('⚔ CONFIGURACION GUARDADA!');
    onClose();
  };

  const handleReset = () => {
    if (confirm('¿Restaurar configuracion por defecto?')) {
      setSettings(defaultSettings);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl h-[90vh] bg-card border-4 border-border flex flex-col">
        {/* Header */}
        <div className="p-6 border-b-4 border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-[#8b7ab8] to-[#c9a961] flex items-center justify-center border-3 border-[#4a3f5c]">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-[#c9a961] text-xl font-bold">CONFIGURACION</h2>
                <p className="text-[#7a7288] text-xs">Personaliza tu experiencia de forja</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="pixel-btn pixel-btn-danger pixel-btn-icon"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="w-48 border-r-4 border-border p-4 space-y-2 overflow-y-auto">
            <button
              onClick={() => setActiveTab('canvas')}
              className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 transition-colors ${
                activeTab === 'canvas' 
                  ? 'bg-[#8b7ab8] text-white border-2 border-[#c9a961]' 
                  : 'text-[#d4c5b9] hover:bg-[#2a1f3d] border-2 border-transparent'
              }`}
            >
              <Grid3x3 className="w-4 h-4" />
              Canvas
            </button>
            <button
              onClick={() => setActiveTab('editor')}
              className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 transition-colors ${
                activeTab === 'editor' 
                  ? 'bg-[#8b7ab8] text-white border-2 border-[#c9a961]' 
                  : 'text-[#d4c5b9] hover:bg-[#2a1f3d] border-2 border-transparent'
              }`}
            >
              <Palette className="w-4 h-4" />
              Editor
            </button>
            <button
              onClick={() => setActiveTab('ui')}
              className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 transition-colors ${
                activeTab === 'ui' 
                  ? 'bg-[#8b7ab8] text-white border-2 border-[#c9a961]' 
                  : 'text-[#d4c5b9] hover:bg-[#2a1f3d] border-2 border-transparent'
              }`}
            >
              <Eye className="w-4 h-4" />
              Interfaz
            </button>
            <button
              onClick={() => setActiveTab('export')}
              className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 transition-colors ${
                activeTab === 'export' 
                  ? 'bg-[#8b7ab8] text-white border-2 border-[#c9a961]' 
                  : 'text-[#d4c5b9] hover:bg-[#2a1f3d] border-2 border-transparent'
              }`}
            >
              <Download className="w-4 h-4" />
              Exportar
            </button>
            <button
              onClick={() => setActiveTab('privacy')}
              className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 transition-colors ${
                activeTab === 'privacy' 
                  ? 'bg-[#8b7ab8] text-white border-2 border-[#c9a961]' 
                  : 'text-[#d4c5b9] hover:bg-[#2a1f3d] border-2 border-transparent'
              }`}
            >
              <Shield className="w-4 h-4" />
              Privacidad
            </button>
          </div>

          {/* Settings Panel */}
          <div className="flex-1 p-6 overflow-y-auto">
            {activeTab === 'canvas' && (
              <div className="space-y-6">
                <h3 className="text-[#c9a961] font-bold mb-4">CONFIGURACION DE CANVAS</h3>
                
                <div>
                  <label className="text-sm text-[#d4c5b9] mb-2 block">Ancho por defecto (px):</label>
                  <input
                    type="range"
                    min="16"
                    max="128"
                    step="8"
                    value={settings.defaultCanvasWidth}
                    onChange={(e) => setSettings({ ...settings, defaultCanvasWidth: Number(e.target.value) })}
                    className="w-full"
                  />
                  <div className="text-right text-xs text-[#7a7288] mt-1">{settings.defaultCanvasWidth}px</div>
                </div>

                <div>
                  <label className="text-sm text-[#d4c5b9] mb-2 block">Alto por defecto (px):</label>
                  <input
                    type="range"
                    min="16"
                    max="128"
                    step="8"
                    value={settings.defaultCanvasHeight}
                    onChange={(e) => setSettings({ ...settings, defaultCanvasHeight: Number(e.target.value) })}
                    className="w-full"
                  />
                  <div className="text-right text-xs text-[#7a7288] mt-1">{settings.defaultCanvasHeight}px</div>
                </div>

                <div>
                  <label className="text-sm text-[#d4c5b9] mb-2 block">Zoom inicial:</label>
                  <input
                    type="range"
                    min="4"
                    max="32"
                    step="2"
                    value={settings.defaultPixelSize}
                    onChange={(e) => setSettings({ ...settings, defaultPixelSize: Number(e.target.value) })}
                    className="w-full"
                  />
                  <div className="text-right text-xs text-[#7a7288] mt-1">{Math.round((settings.defaultPixelSize / 16) * 100)}%</div>
                </div>
              </div>
            )}

            {activeTab === 'editor' && (
              <div className="space-y-6">
                <h3 className="text-[#c9a961] font-bold mb-4">PREFERENCIAS DEL EDITOR</h3>
                
                <div>
                  <label className="text-sm text-[#d4c5b9] mb-2 block">Herramienta por defecto:</label>
                  <select
                    value={settings.defaultTool}
                    onChange={(e) => setSettings({ ...settings, defaultTool: e.target.value as any })}
                    className="w-full px-3 py-2 bg-[#2a1f3d] border-3 border-[#4a3f5c] text-[#d4c5b9] text-sm"
                  >
                    <option value="brush">Pincel</option>
                    <option value="eraser">Borrador</option>
                    <option value="fill">Relleno</option>
                    <option value="line">Linea</option>
                    <option value="rect">Rectangulo</option>
                    <option value="circle">Circulo</option>
                    <option value="eyedropper">Gotero</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.showGrid}
                      onChange={(e) => setSettings({ ...settings, showGrid: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-[#d4c5b9]">Mostrar cuadricula</span>
                  </label>
                </div>

                <div>
                  <label className="text-sm text-[#d4c5b9] mb-2 block">Autoguardado cada (minutos):</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={settings.autoSaveInterval}
                    onChange={(e) => setSettings({ ...settings, autoSaveInterval: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-[#2a1f3d] border-3 border-[#4a3f5c] text-[#d4c5b9] text-sm"
                  />
                  <div className="text-xs text-[#7a7288] mt-1">0 = desactivado</div>
                </div>
              </div>
            )}

            {activeTab === 'ui' && (
              <div className="space-y-6">
                <h3 className="text-[#c9a961] font-bold mb-4">INTERFAZ DE USUARIO</h3>
                
                <div>
                  <label className="text-sm text-[#d4c5b9] mb-2 block">Tema:</label>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setSettings({ ...settings, theme: 'dark' })}
                      className={`flex-1 px-4 py-3 border-3 transition-colors ${
                        settings.theme === 'dark'
                          ? 'bg-[#8b7ab8] border-[#c9a961] text-white'
                          : 'bg-[#2a1f3d] border-[#4a3f5c] text-[#d4c5b9] hover:border-[#8b7ab8]'
                      }`}
                    >
                      🌙 Oscuro
                    </button>
                    <button
                      onClick={() => setSettings({ ...settings, theme: 'light' })}
                      className={`flex-1 px-4 py-3 border-3 transition-colors ${
                        settings.theme === 'light'
                          ? 'bg-[#8b7ab8] border-[#c9a961] text-white'
                          : 'bg-[#2a1f3d] border-[#4a3f5c] text-[#d4c5b9] hover:border-[#8b7ab8]'
                      }`}
                    >
                      ☀ Claro
                    </button>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.compactMode}
                      onChange={(e) => setSettings({ ...settings, compactMode: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-[#d4c5b9]">Modo compacto</span>
                  </label>
                  <p className="text-xs text-[#7a7288] mt-1 ml-6">Reduce el espaciado de la interfaz</p>
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.showTooltips}
                      onChange={(e) => setSettings({ ...settings, showTooltips: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-[#d4c5b9]">Mostrar tooltips</span>
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'export' && (
              <div className="space-y-6">
                <h3 className="text-[#c9a961] font-bold mb-4">CONFIGURACION DE EXPORTACION</h3>
                
                <div>
                  <label className="text-sm text-[#d4c5b9] mb-2 block">Escala por defecto:</label>
                  <input
                    type="range"
                    min="1"
                    max="16"
                    value={settings.defaultExportScale}
                    onChange={(e) => setSettings({ ...settings, defaultExportScale: Number(e.target.value) })}
                    className="w-full"
                  />
                  <div className="text-right text-xs text-[#7a7288] mt-1">{settings.defaultExportScale}x</div>
                </div>

                <div>
                  <label className="text-sm text-[#d4c5b9] mb-2 block">Formato por defecto:</label>
                  <select
                    value={settings.defaultExportFormat}
                    onChange={(e) => setSettings({ ...settings, defaultExportFormat: e.target.value as any })}
                    className="w-full px-3 py-2 bg-[#2a1f3d] border-3 border-[#4a3f5c] text-[#d4c5b9] text-sm"
                  >
                    <option value="png">PNG</option>
                    <option value="jpg">JPG</option>
                    <option value="svg">SVG</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.transparentBackground}
                      onChange={(e) => setSettings({ ...settings, transparentBackground: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-[#d4c5b9]">Fondo transparente por defecto</span>
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <h3 className="text-[#c9a961] font-bold mb-4">PRIVACIDAD Y COMUNIDAD</h3>
                
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.profilePublic}
                      onChange={(e) => setSettings({ ...settings, profilePublic: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-[#d4c5b9]">Perfil publico</span>
                  </label>
                  <p className="text-xs text-[#7a7288] mt-1 ml-6">Otros usuarios pueden ver tu perfil</p>
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.showInCommunity}
                      onChange={(e) => setSettings({ ...settings, showInCommunity: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-[#d4c5b9]">Aparecer en rankings</span>
                  </label>
                  <p className="text-xs text-[#7a7288] mt-1 ml-6">Mostrar tus estadisticas en la comunidad</p>
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.allowDownloads}
                      onChange={(e) => setSettings({ ...settings, allowDownloads: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-[#d4c5b9]">Permitir descargas</span>
                  </label>
                  <p className="text-xs text-[#7a7288] mt-1 ml-6">Otros pueden descargar tus diseños publicos</p>
                </div>

                <div className="pixel-panel p-4 bg-[#2a1f3d]/50">
                  <div className="flex items-start gap-2">
                    <Shield className="w-5 h-5 text-[#c9a961] flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-[#d4c5b9]">
                      <p className="mb-2 font-bold">Nota sobre privacidad:</p>
                      <p className="text-[#7a7288]">
                        Tus diseños privados siempre permaneceran privados. Solo los diseños 
                        que publiques explicitamente seran visibles en la comunidad.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t-4 border-border flex items-center justify-between">
          <button
            onClick={handleReset}
            className="pixel-btn pixel-btn-danger px-4 py-2"
          >
            RESTAURAR
          </button>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="pixel-btn pixel-btn-secondary px-6 py-2"
            >
              CANCELAR
            </button>
            <button
              onClick={handleSave}
              className="pixel-btn pixel-btn-accent px-6 py-2 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              GUARDAR
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
