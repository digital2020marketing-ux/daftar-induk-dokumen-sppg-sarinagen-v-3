import React, { useState, useRef, useEffect } from 'react';
import { X, FileText, Maximize2, Minimize2, RotateCw } from 'lucide-react';
import { DocumentItem } from '../types';

interface DrivePreviewModalProps {
  document: DocumentItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DrivePreviewModal: React.FC<DrivePreviewModalProps> = ({
  document,
  isOpen,
  onClose
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [rotation, setRotation] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!window.document.fullscreenElement);
    };
    window.document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => window.document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!window.document.fullscreenElement) {
      try {
        if (containerRef.current) {
          await containerRef.current.requestFullscreen();
          // Try to lock orientation to landscape on mobile devices
          if (window.screen && window.screen.orientation && (window.screen.orientation as any).lock) {
            try {
              await (window.screen.orientation as any).lock('landscape');
            } catch (e) {
              console.warn('Orientation lock failed', e);
            }
          }
        }
      } catch (err) {
        console.error("Error attempting to enable fullscreen:", err);
      }
    } else {
      if (window.document.exitFullscreen) {
        await window.document.exitFullscreen();
      }
    }
  };

  if (!isOpen || !document || !document.link) return null;

  // Transform standard Google Drive file links to preview mode:
  // e.g. https://drive.google.com/file/d/1q-law7sCTfP80hh0ueRmXVgWd--Ktkgb/view?usp=sharing
  // -> https://drive.google.com/file/d/1q-law7sCTfP80hh0ueRmXVgWd--Ktkgb/preview
  const getEmbedUrl = (url: string) => {
    if (url.includes('drive.google.com/file/d/')) {
      return url.replace(/\/view(\?.*)?$/, '/preview');
    }
    const folderMatch = url.match(/drive\.google\.com\/drive\/folders\/([a-zA-Z0-9_-]+)/);
    if (folderMatch) {
      return `https://drive.google.com/embeddedfolderview?id=${folderMatch[1]}#grid`;
    }
    return url;
  };

  const previewUrl = getEmbedUrl(document.link);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-6 bg-slate-900/80 backdrop-blur-xs">
      <div 
        ref={containerRef}
        className="bg-slate-900 sm:rounded-2xl shadow-2xl sm:border border-slate-700 w-full h-full sm:w-[90%] sm:h-[90vh] max-w-none flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="bg-blue-950 px-3 sm:px-6 py-3 border-b border-blue-900 flex items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center space-x-3 truncate">
            <div className="p-1.5 sm:p-2 bg-blue-900 rounded-lg text-amber-300 border border-blue-800 flex-shrink-0">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
            </div>
            <div className="truncate">
              <div className="flex items-center gap-2">
                <span className="text-[10px] sm:text-xs font-mono font-bold text-amber-300 bg-blue-900 px-2 py-0.5 rounded border border-blue-800">
                  {document.code}
                </span>
                <span className="text-[10px] sm:text-xs text-sky-200 font-medium truncate hidden sm:inline-block">
                  {document.categoryName}
                </span>
              </div>
              <h3 className="text-xs sm:text-base font-bold text-white truncate mt-0.5">
                {document.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            <button
              onClick={() => setRotation(r => r + 90)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-blue-900 transition-colors"
              title="Putar Tampilan (Rotate)"
            >
              <RotateCw className="w-5 h-5" />
            </button>
            <button
              onClick={toggleFullscreen}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-blue-900 transition-colors hidden sm:flex"
              title={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh (Landscape)"}
            >
              {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
            </button>
            <button
              onClick={toggleFullscreen}
              className="p-1.5 rounded-lg text-amber-300 hover:text-amber-100 hover:bg-blue-900 transition-colors sm:hidden flex items-center gap-1"
              title="Baca Landscape"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-blue-900 transition-colors"
              title="Tutup Pratinjau"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Embedded Viewer Body */}
        <div className="flex-1 bg-slate-950 relative overflow-hidden" style={{ containerType: 'size' }}>
          {/* Overlay mask to block/hide Google Drive top-right pop-out button */}
          <div 
            className="absolute top-0 right-0 w-16 h-16 bg-[#181818] z-20 pointer-events-auto flex items-center justify-center select-none"
            aria-hidden="true"
          />

          <div
            className="absolute top-1/2 left-1/2 transition-transform duration-300 origin-center"
            style={{
              transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
              width: rotation % 180 === 0 ? '100cqw' : '100cqh',
              height: rotation % 180 === 0 ? '100cqh' : '100cqw',
            }}
          >
            <iframe
              src={previewUrl}
              className="w-full h-full border-none"
              title={document.title}
              allow="autoplay; fullscreen"
            ></iframe>
          </div>
          
          <div className="bg-slate-900 border-t border-slate-800 px-3 sm:px-4 py-2 sm:py-2.5 text-[10px] sm:text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
            <span className="flex items-center gap-1.5 sm:gap-2 font-mono text-slate-300">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-amber-400 animate-pulse"></span>
              <span className="truncate max-w-[200px] sm:max-w-none">Status: {document.status} ({document.revision})</span>
            </span>
            <span className="text-slate-500 hidden sm:inline-block">
              Tampilan Terproteksi
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
