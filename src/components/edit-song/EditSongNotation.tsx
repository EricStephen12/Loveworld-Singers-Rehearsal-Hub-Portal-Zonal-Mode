"use client";

import React from 'react';
import { History, FileText, Upload, X } from 'lucide-react';
import BasicTextEditor from '../BasicTextEditor';

interface EditSongNotationProps {
  songSolfas: string;
  setSongSolfas: (value: string) => void;
  songNotation: string;
  setSongNotation: (value: string) => void;
  conductorDocUrl?: string;
  setConductorDocUrl?: (value: string) => void;
  onPickDocument?: () => void;
  handleCreateHistory: (type: any) => void;
  historyButtonClasses: string;
  songId?: string;
}

export const EditSongNotation: React.FC<EditSongNotationProps> = ({
  songSolfas,
  setSongSolfas,
  songNotation,
  setSongNotation,
  conductorDocUrl = '',
  setConductorDocUrl,
  onPickDocument,
  handleCreateHistory,
  historyButtonClasses,
  songId
}) => {
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Conductor's Guide Section */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 bg-slate-50 rounded-t-lg">
          <div className="flex items-center justify-between">
            <h4 className="text-base sm:text-lg font-semibold text-slate-900 flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              Conductor's Guide Notation
            </h4>
            <button
              onClick={() => handleCreateHistory('solfas')}
              className={historyButtonClasses}
            >
              <History className="w-3 h-3" />
              Add History
            </button>
          </div>
        </div>
        <div className="p-4 sm:p-6">
          {/* Document Link / Web Preview Import */}
          {setConductorDocUrl && (
            <div className="mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <FileText className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Document Link / Web Preview</span>
                </div>
                {onPickDocument && (
                  <button
                    type="button"
                    onClick={onPickDocument}
                    className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Import / Pick Doc
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <input
                  type="url"
                  value={conductorDocUrl}
                  onChange={(e) => setConductorDocUrl(e.target.value)}
                  placeholder="Paste doc URL (Google Doc, PDF, Drive) or click Import..."
                  className="w-full px-3 py-2 pr-8 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                {conductorDocUrl && (
                  <button
                    type="button"
                    onClick={() => setConductorDocUrl('')}
                    className="absolute right-2 p-1 text-slate-400 hover:text-slate-600 rounded-full"
                    title="Clear document link"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Rich Text Editor with formatting toolbar */}
          <div className="mb-3 p-2 bg-slate-50 rounded-lg border border-slate-200 text-sm text-slate-600">
            Rich text editor - Use the toolbar above to format your solfas
          </div>

          <div className="relative">
            <BasicTextEditor
              key={`solfas-${songId || 'new'}`}
              id="solfas-editor"
              value={songSolfas}
              onChange={(value) => {
                setSongSolfas(value);
              }}
              placeholder="Enter solfas notation here...

Example:
Do Re Mi Fa Sol La Ti Do
Do Re Mi Fa Sol La Ti Do
Do Ti La Sol Fa Mi Re Do

Chorus:
Do Re Mi Fa Sol La Ti Do
Do Re Mi Fa Sol La Ti Do"
              className="w-full font-mono"
            />
          </div>
        </div>
      </div>

      {/* Solfa Notation Section */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 bg-slate-50 rounded-t-lg">
          <div className="flex items-center justify-between">
            <h4 className="text-base sm:text-lg font-semibold text-slate-900 flex items-center gap-2">
              <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
              Solfa Notation
            </h4>
            <button
              onClick={() => handleCreateHistory('notation')}
              className={historyButtonClasses}
            >
              <History className="w-3 h-3" />
              Add History
            </button>
          </div>
        </div>
        <div className="p-4 sm:p-6">
          <div className="mb-3 p-2 bg-slate-50 rounded-lg border border-slate-200 text-sm text-slate-600">
            Rich text editor - Enter the primary Solfas notation here
          </div>

          <div className="relative">
            <BasicTextEditor
              key={`notation-${songId || 'new'}`}
              id="notation-editor"
              value={songNotation}
              onChange={(value) => {
                setSongNotation(value);
              }}
              placeholder="Enter solfas notation (primary version) here..."
              className="w-full font-mono"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
