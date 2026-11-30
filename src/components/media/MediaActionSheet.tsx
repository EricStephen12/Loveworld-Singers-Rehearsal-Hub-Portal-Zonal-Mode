"use client";

import React from 'react';
import { Download, Trash2 } from 'lucide-react';
import type { MediaFile } from './media-utils';

interface MediaActionSheetProps {
  file: MediaFile;
  onClose: () => void;
  onDownload: (file: MediaFile) => void;
  onDelete: (file: MediaFile) => void;
}

export function MediaActionSheet({ file, onClose, onDownload, onDelete }: MediaActionSheetProps) {
  return (
    <div
      className="md:hidden fixed inset-0 z-[120] flex items-end justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        className="w-full bg-white rounded-t-2xl shadow-xl overflow-hidden transform animate-in slide-in-from-bottom duration-250 pb-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1 bg-gray-200 rounded-full mx-auto my-3" />

        <div className="px-4 pb-3 border-b border-gray-100">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">File Actions</p>
          <p className="text-sm font-bold text-gray-800 truncate mt-1">{file.name}</p>
        </div>

        <div className="p-2 space-y-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
              onDownload(file);
            }}
            className="w-full px-4 py-3.5 text-left text-sm font-bold text-gray-700 active:bg-purple-50 hover:bg-purple-50 active:text-purple-600 rounded-xl transition-all flex items-center gap-3"
          >
            <Download className="w-5 h-5 text-purple-600" />
            <span>Download File</span>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
              onDelete(file);
            }}
            className="w-full px-4 py-3.5 text-left text-sm font-bold text-red-600 active:bg-red-50 hover:bg-red-50 rounded-xl transition-all flex items-center gap-3"
          >
            <Trash2 className="w-5 h-5 text-red-500" />
            <span>Delete File</span>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="w-full px-4 py-3.5 text-center text-sm font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all mt-2"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

