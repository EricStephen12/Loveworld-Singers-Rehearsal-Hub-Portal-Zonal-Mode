"use client";

import React from 'react';

interface MembersStatCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: 'purple' | 'green' | 'blue' | 'orange';
  pulse?: boolean;
}

export function StatCard({
  label,
  value,
  icon,
  color,
  pulse
}: MembersStatCardProps) {
  const colors = {
    purple: 'border-purple-500 bg-purple-50/50 text-purple-600',
    green: 'border-emerald-500 bg-emerald-50/50 text-emerald-600',
    blue: 'border-blue-500 bg-blue-50/50 text-blue-600',
    orange: 'border-orange-500 bg-orange-50/50 text-orange-600'
  };

  const iconColors = {
    purple: 'bg-purple-500 text-white shadow-purple-200',
    green: 'bg-emerald-500 text-white shadow-emerald-200',
    blue: 'bg-blue-500 text-white shadow-blue-200',
    orange: 'bg-orange-500 text-white shadow-orange-200'
  };

  return (
    <div className={`bg-white rounded-2xl p-4 border border-slate-100 shadow-sm transition-all hover:shadow-md border-l-4 ${colors[color]}`}>
      <div className="flex items-center justify-between mb-3">
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-md ${iconColors[color]}`}>
          {icon}
        </div>
        {pulse && (
          <div className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </div>
        )}
      </div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">{label}</p>
      <p className="text-2xl font-black text-slate-900">{value.toLocaleString()}</p>
    </div>
  );
}

