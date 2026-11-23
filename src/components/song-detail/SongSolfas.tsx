import React, { useState } from 'react';
import { Minimize2, Maximize2, Music, FileText, Eye, X, ExternalLink } from 'lucide-react';
import { hasVisibleContent } from '@/utils/string-utils';
import { getConductorDocUrl, getEmbeddableDocPreviewUrl } from '@/utils/conductor-doc-preview';

interface SongSolfasProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  title?: string;
  solfas?: string;
  conductorDocUrl?: string | null;
  song?: any;
  showFloatingButtonOnly?: boolean;
  zoneColor?: string;
  darkenColor?: (color: string, amount: number) => string;
}

export const SongSolfas: React.FC<SongSolfasProps> = ({
  isFullscreen,
  onToggleFullscreen,
  title,
  solfas,
  conductorDocUrl,
  song,
  showFloatingButtonOnly = false,
  zoneColor = '#9333EA',
  darkenColor,
}) => {
  const [isDocPreviewOpen, setIsDocPreviewOpen] = useState(false);

  const resolvedDocUrl =
    (conductorDocUrl && conductorDocUrl.trim()) ||
    getConductorDocUrl(song || { solfas, conductorDocUrl });
  const embedPreviewUrl = resolvedDocUrl ? getEmbeddableDocPreviewUrl(resolvedDocUrl) : '';
  const hasGuideText = hasVisibleContent(solfas);

  if (showFloatingButtonOnly) {
    return (
      <button
        onClick={onToggleFullscreen}
        className="fixed bottom-28 right-3 sm:right-4 w-10 h-10 sm:w-11 sm:h-11 text-white rounded-full shadow-lg transition-all duration-200 z-[110] hover:scale-105 flex items-center justify-center"
        style={{
          backgroundColor: zoneColor,
        }}
        onMouseEnter={(e) => {
          if (darkenColor) {
            e.currentTarget.style.backgroundColor = darkenColor(zoneColor, 10);
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = zoneColor;
        }}
        title="Fullscreen Conductor's Guide"
      >
        <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </button>
    );
  }

  const renderDocBanner = () => {
    if (!resolvedDocUrl) return null;
    return (
      <div className="mb-5 p-4 rounded-xl border border-purple-200 bg-purple-50/80 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white shadow-sm"
            style={{ backgroundColor: zoneColor }}
          >
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-slate-900 truncate">
              Conductor&apos;s Guide Document
            </h4>
            <p className="text-xs text-slate-500 truncate">
              Tap to open in-app web preview
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsDocPreviewOpen(true)}
          className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
          style={{ backgroundColor: zoneColor }}
        >
          <Eye className="w-3.5 h-3.5" />
          Preview Doc
        </button>
      </div>
    );
  };

  const renderDocPreviewModal = () => {
    if (!isDocPreviewOpen || !resolvedDocUrl) return null;
    return (
      <div className="fixed inset-0 z-[1200] bg-black/70 backdrop-blur-sm flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 bg-slate-900 text-white border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-4 h-4 text-purple-400 shrink-0" />
            <span className="text-sm font-semibold truncate">
              {title ? `${title} — Conductor's Guide` : "Conductor's Guide Document"}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={resolvedDocUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              title="Open document in new tab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open</span>
            </a>
            <button
              type="button"
              onClick={() => setIsDocPreviewOpen(false)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              aria-label="Close document preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 bg-slate-100 w-full h-full">
          <iframe
            src={embedPreviewUrl}
            title="Conductor's Guide Document Preview"
            className="w-full h-full border-0"
            allow="autoplay"
          />
        </div>
      </div>
    );
  };

  if (isFullscreen) {
    return (
      <>
        <div className="fixed inset-0 bg-white bg-music-doodle z-[100] flex flex-col">
          {/* Fullscreen Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center space-x-3">
              <button
                onClick={onToggleFullscreen}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <Minimize2 className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h2 className="text-lg font-semibold text-black">{title}</h2>
                <p className="text-sm text-gray-500">Conductor&apos;s Guide</p>
              </div>
            </div>
          </div>

          {/* Fullscreen Solfas Content */}
          <div className="flex-1 overflow-y-auto -webkit-overflow-scrolling-touch p-6 h-[calc(100vh-80px)]">
            <div className="max-w-4xl mx-auto">
              {renderDocBanner()}
              <div className="text-black leading-relaxed space-y-6 text-base text-left font-poppins">
                {hasGuideText ? (
                  <div
                    dangerouslySetInnerHTML={{ __html: solfas || '' }}
                    className="text-[14px] leading-[1.8] text-left ltr text-black font-mono italic"
                  />
                ) : !resolvedDocUrl ? (
                  <div className="text-center py-12">
                    <Music className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">No conductor&apos;s guide available</p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
        {renderDocPreviewModal()}
      </>
    );
  }

  return (
    <>
      <div className="max-w-none">
        {renderDocBanner()}
        <div className="text-black leading-relaxed space-y-6 text-sm text-left font-poppins">
          {hasGuideText ? (
            <div
              dangerouslySetInnerHTML={{ __html: solfas || '' }}
              dir="ltr"
              className="text-[14px] leading-[1.8] text-left ltr text-black font-mono italic"
            />
          ) : !resolvedDocUrl ? (
            <div className="text-center py-8">
              <div className="text-gray-500 text-sm mb-2">No Conductor&apos;s Guide Available</div>
              <div className="text-gray-400 text-xs">
                Conductor&apos;s guide notation will be displayed here when available
              </div>
            </div>
          ) : null}
        </div>
      </div>
      {renderDocPreviewModal()}
    </>
  );
};

export default SongSolfas;
