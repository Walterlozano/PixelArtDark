import { X, Command, Paintbrush, ZoomIn, Save } from 'lucide-react';

interface KeyboardShortcutsProps {
  onClose: () => void;
}

export function KeyboardShortcuts({ onClose }: KeyboardShortcutsProps) {
  const shortcuts = [
    { category: 'HERRAMIENTAS', icon: Paintbrush, items: [
      { key: 'B', action: 'Pincel' },
      { key: 'E', action: 'Borrador' },
      { key: 'G', action: 'Relleno' },
      { key: 'I', action: 'Gotero' },
      { key: 'L', action: 'Linea' },
      { key: 'R', action: 'Rectangulo' },
      { key: 'O', action: 'Circulo' },
    ]},
    { category: 'ZOOM', icon: ZoomIn, items: [
      { key: '+', action: 'Acercar' },
      { key: '-', action: 'Alejar' },
      { key: 'Ctrl + 0', action: 'Restablecer zoom' },
    ]},
    { category: 'ACCIONES', icon: Save, items: [
      { key: 'Ctrl + Z', action: 'Deshacer' },
      { key: 'Ctrl + Shift + Z', action: 'Rehacer' },
      { key: 'Ctrl + S', action: 'Guardar diseno' },
    ]},
  ];

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="pixel-panel w-full max-w-md">
        <div className="pixel-panel-header flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Command className="w-4 h-4" />
            <span>ATAJOS DE TECLADO</span>
          </div>
          <button onClick={onClose} className="hover:text-[#c9a961] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
          {shortcuts.map((section, idx) => {
            const Icon = section.icon;
            return (
              <div key={idx} className="pixel-panel p-3">
                <div className="flex items-center gap-2 mb-3">
                  <Icon className="w-3 h-3 text-[#c9a961]" />
                  <div className="text-[10px] text-[#c9a961] font-bold">{section.category}</div>
                </div>
                <div className="space-y-2">
                  {section.items.map((shortcut, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-[9px] text-[#d4c5b9]">{shortcut.action}</span>
                      <kbd className="px-2 py-1 bg-[#2a1f3d] border-2 border-[#4a3f5c] text-[8px] text-[#8b7ab8] font-mono">
                        {shortcut.key}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          <div className="text-[8px] text-[#7a7288] p-3 bg-[#1a1625] border-2 border-[#4a3f5c] text-center">
            Los atajos estan inspirados en Photoshop, Figma y otras herramientas de diseno profesionales.
          </div>
        </div>

        <div className="p-4 border-t-3 border-[#4a3f5c]">
          <button
            onClick={onClose}
            className="pixel-btn pixel-btn-secondary w-full"
          >
            CERRAR
          </button>
        </div>
      </div>
    </div>
  );
}