"use client";

import React from 'react';
import { Trash2 } from 'lucide-react';
import type { MediaFile } from './media-utils';

interface MediaDeleteModalProps {
  file: MediaFile;
  onCancel: () => void;
  onConfirm: () => void;
}

export function MediaDeleteModal({ file, onCancel, onConfirm }: MediaDeleteModalProps) {
  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-sm bg-white rounded-2xl shadow-xl overflow-hidden transform animate-in scale-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 text-center">
          <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-950 mb-1">Delete Media File?</h3>
          <p className="text-xs text-gray-500 leading-relaxed max-w-[280px] mx-auto">
            Are you sure you want to delete <span className="font-semibold text-gray-800 break-all">&quot;{file.name}&quot;</span>? This action cannot be undone.
          </p>
        </div>
        <div className="bg-gray-50 px-6 py-4 flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 px-4 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold text-sm hover:bg-gray-50 active:scale-95 transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm active:scale-95 shadow-lg shadow-red-100 hover:shadow-red-200 transition-all"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

