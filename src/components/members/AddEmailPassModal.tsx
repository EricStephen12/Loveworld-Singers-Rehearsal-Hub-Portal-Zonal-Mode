"use client";

import React from 'react';
import { ShieldCheck, X, RefreshCw, Check } from 'lucide-react';

interface AddEmailPassModalProps {
  onClose: () => void;
  email: string;
  onChangeEmail: (val: string) => void;
  onSubmit: () => void;
  loading: boolean;
}

export function AddEmailPassModal({
  onClose,
  email,
  onChangeEmail,
  onSubmit,
  loading,
}: AddEmailPassModalProps) {
  return (
    <div className="fixed inset-0 z-[150] overflow-y-auto flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 z-10 animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Grant Passes by Email</h3>
              <p className="text-xs text-slate-400">Instantly unlock singer features</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-4 space-y-3">
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            Enter the singer&apos;s registered email address to instantly grant them full access to{' '}
            <span className="font-bold text-purple-700">Archive</span>,{' '}
            <span className="font-bold text-emerald-700">Ongoing Rehearsals</span>,{' '}
            <span className="font-bold text-amber-700">Pre-Rehearsal</span>, and{' '}
            <span className="font-bold text-blue-700">Annotation</span>.
          </p>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Singer Account Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => onChangeEmail(e.target.value)}
              placeholder="singer@loveworldsingers.org"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-600/10"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onSubmit();
                }
              }}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={loading || !email.trim()}
            className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
            Grant Passes
          </button>
        </div>
      </div>
    </div>
  );
}

