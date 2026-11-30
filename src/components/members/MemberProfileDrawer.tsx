"use client";

import React, { useState, useEffect } from 'react';
import { X, Edit, RefreshCw, Check } from 'lucide-react';
import { BackendAPI } from '@/lib/api-client';
import { useAuth } from '@/hooks/useAuth';
import { isHQAdmin } from '@/config/roles';
import { ADMIN_SCREEN_OPTIONS } from '@/utils/admin-section-access';
import type { Member } from './types';

interface MemberProfileModalProps {
  member: Member;
  onClose: () => void;
  onMemberUpdate: (updatedMember: Member) => void;
  onDeleteMember: (member: Member) => void;
  onRemoveFromZone: (member: Member) => Promise<void>;
  showToast: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

export function MemberProfileModal({
  member,
  onClose,
  onMemberUpdate,
  onDeleteMember,
  onRemoveFromZone,
  showToast
}: MemberProfileModalProps) {
  const { user: currentUser, profile: currentProfile, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'info' | 'access'>('info');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const [editForm, setEditForm] = useState({
    first_name: member.first_name || '',
    last_name: member.last_name || '',
    phone: member.phone || '',
    church: member.church || '',
    designation: member.designation || member.voicePart || '',
    role: member.role || 'member',
  });

  useEffect(() => {
    setEditForm({
      first_name: member.first_name || '',
      last_name: member.last_name || '',
      phone: member.phone || '',
      church: member.church || '',
      designation: member.designation || member.voicePart || '',
      role: member.role || 'member',
    });
  }, [member]);

  const handleSave = async () => {
    setLoading(true);
    try {
      const trimmedFirst = editForm.first_name.trim();
      const trimmedLast = editForm.last_name.trim();
      const trimmedPhone = editForm.phone.trim();
      const trimmedDesignation = editForm.designation.trim();
      const trimmedChurch = editForm.church.trim();

      const payload = {
        firstName: trimmedFirst,
        first_name: trimmedFirst,
        lastName: trimmedLast,
        last_name: trimmedLast,
        phone: trimmedPhone,
        phone_number: trimmedPhone,
        church: trimmedChurch,
        designation: trimmedDesignation,
        voicePart: trimmedDesignation,
        voice_part: trimmedDesignation,
        role: editForm.role,
      };

      await BackendAPI.profiles.update(member.id, payload);

      const updatedMember: Member = {
        ...member,
        first_name: trimmedFirst,
        last_name: trimmedLast,
        phone: trimmedPhone,
        church: trimmedChurch,
        designation: trimmedDesignation,
        voicePart: trimmedDesignation,
        role: editForm.role,
      };

      onMemberUpdate(updatedMember);
      setIsEditing(false);
      showToast('Member profile updated successfully', 'success');

      if (currentUser?.uid === member.id) {
        await refreshProfile();
      }
    } catch (error: any) {
      console.error('Error updating member:', error);
      showToast(error?.message || 'Failed to update member profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const togglePass = async (
    field: keyof Member,
    newValue: boolean,
    label: string
  ) => {
    try {
      const payload: Record<string, any> = {
        [field]: newValue,
      };

      if (field === 'canSeeArchive') {
        payload.can_access_archive = newValue;
        payload.canAccessArchive = newValue;
        payload.canSeeArchive = newValue;
      } else if (field === 'can_access_pre_rehearsal') {
        payload.can_access_pre_rehearsal = newValue;
        payload.canAccessPreRehearsal = newValue;
      } else if (field === 'canAnnotate') {
        payload.can_annotate = newValue;
        payload.canAnnotate = newValue;
      } else if (field === 'canAccessOngoingRehearsals') {
        payload.can_access_ongoing = newValue;
        payload.canAccessOngoing = newValue;
        payload.canAccessOngoingRehearsals = newValue;
      } else if (field === 'has_hq_access') {
        payload.hasHqAccess = newValue;
        payload.has_hq_access = newValue;
      }

      payload.hiddenFeatures = {
        ...(field === 'canSeeArchive' ? { hideArchives: !newValue } : {}),
        ...(field === 'can_access_pre_rehearsal' ? { hidePreRehearsal: !newValue } : {}),
        ...(field === 'canAnnotate' ? { hideAnnotations: !newValue } : {}),
        ...(field === 'canAccessOngoingRehearsals' ? { hideOngoing: !newValue } : {}),
      };

      await BackendAPI.profiles.update(member.id, payload);

      const updated: Member = {
        ...member,
        [field]: newValue,
        ...(field === 'canSeeArchive' ? { canSeeArchive: newValue } : {}),
        ...(field === 'can_access_pre_rehearsal' ? { can_access_pre_rehearsal: newValue } : {}),
        ...(field === 'canAnnotate' ? { canAnnotate: newValue } : {}),
        ...(field === 'canAccessOngoingRehearsals' ? { canAccessOngoingRehearsals: newValue } : {}),
        ...(field === 'has_hq_access' ? { has_hq_access: newValue } : {}),
      };
      onMemberUpdate(updated);
      showToast(`${label} ${newValue ? 'granted' : 'revoked'}`, 'success');
    } catch (err: any) {
      console.error('togglePass error:', err);
      showToast('Failed to update access pass', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-[120] overflow-hidden flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg bg-white shadow-2xl flex flex-col h-full z-10 animate-in slide-in-from-right duration-300">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-2 hover:bg-white rounded-xl transition-colors text-slate-400 hover:text-slate-700 shadow-sm border border-transparent hover:border-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-slate-900">Member Profile</h2>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Edit className="w-3.5 h-3.5" />
                Edit
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm flex items-center gap-1.5 disabled:opacity-50"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  Save
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-b border-slate-100 flex items-center gap-4 bg-white">
          <div className="relative flex-shrink-0">
            {member.profile_image_url ? (
              <img
                src={member.profile_image_url}
                alt=""
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-purple-100 shadow-md border border-slate-200"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center text-white text-xl font-black shadow-md">
                {member.first_name?.[0] || 'S'}{member.last_name?.[0] || ''}
              </div>
            )}
            {member.is_active && (
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white shadow-sm" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-black text-slate-900 truncate">
              {member.first_name} {member.last_name}
            </h3>
            <p className="text-xs text-slate-500 truncate mt-0.5">{member.email || 'No email registered'}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                {member.zoneName || 'Zonal Member'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                {member.designation || member.voicePart || 'Singer'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex p-2 gap-1 bg-slate-50 border-b border-slate-100">
          <button
            onClick={() => setActiveTab('info')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'info'
                ? 'bg-white text-purple-700 shadow-sm border border-slate-200'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Profile Details
          </button>
          <button
            onClick={() => setActiveTab('access')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'access'
                ? 'bg-white text-purple-700 shadow-sm border border-slate-200'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Access Passes
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'info' && (
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  First Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.first_name}
                    onChange={(e) => setEditForm(p => ({ ...p, first_name: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-purple-500"
                  />
                ) : (
                  <div className="p-3 bg-slate-50 rounded-xl font-bold text-slate-900 text-sm">
                    {member.first_name || '---'}
                  </div>
                )}
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Last Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.last_name}
                    onChange={(e) => setEditForm(p => ({ ...p, last_name: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-purple-500"
                  />
                ) : (
                  <div className="p-3 bg-slate-50 rounded-xl font-bold text-slate-900 text-sm">
                    {member.last_name || '---'}
                  </div>
                )}
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Phone Number
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={(e) => setEditForm(p => ({ ...p, phone: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-purple-500"
                  />
                ) : (
                  <div className="p-3 bg-slate-50 rounded-xl font-bold text-slate-900 text-sm">
                    {member.phone || 'No phone recorded'}
                  </div>
                )}
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Voice Part / Designation
                </label>
                {isEditing ? (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {['Soprano', 'Alto', 'Tenor', 'Bass', 'Musician'].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setEditForm(p => ({ ...p, designation: preset }))}
                          className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                            editForm.designation.toLowerCase() === preset.toLowerCase()
                              ? 'bg-purple-600 text-white border-purple-600'
                              : 'bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={editForm.designation}
                      onChange={(e) => setEditForm(p => ({ ...p, designation: e.target.value }))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-purple-500"
                    />
                  </div>
                ) : (
                  <div className="p-3 bg-slate-50 rounded-xl font-bold text-slate-900 text-sm">
                    {member.designation || member.voicePart || 'Member'}
                  </div>
                )}
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Local Church
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.church}
                    onChange={(e) => setEditForm(p => ({ ...p, church: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-purple-500"
                  />
                ) : (
                  <div className="p-3 bg-slate-50 rounded-xl font-bold text-slate-900 text-sm">
                    {member.church || 'Unassigned'}
                  </div>
                )}
              </div>

              <div className="pt-6 border-t border-slate-100 space-y-2">
                <button
                  type="button"
                  onClick={() => onRemoveFromZone(member)}
                  className="w-full py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-bold text-xs rounded-xl transition-all"
                >
                  Remove from {member.zoneName || 'Zone'}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteMember(member)}
                  className="w-full py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs rounded-xl transition-all"
                >
                  Permanently Delete Account
                </button>
              </div>
            </div>
          )}

          {activeTab === 'access' && (
            <div className="space-y-3">
              <AccessPassRow
                title="Pre-Rehearsal Access"
                description="Allow singer to view practice materials early"
                enabled={Boolean(member.can_access_pre_rehearsal)}
                color="indigo"
                onToggle={() => togglePass('can_access_pre_rehearsal', !member.can_access_pre_rehearsal, 'Pre-Rehearsal Access')}
              />

              <AccessPassRow
                title="Live Annotation Telestrator"
                description="Allow singer to use the drawing tools during streams"
                enabled={Boolean(member.canAnnotate)}
                color="orange"
                onToggle={() => togglePass('canAnnotate', !member.canAnnotate, 'Live Annotation')}
              />

              <AccessPassRow
                title="Archive Visibility Access"
                description="Allow singer to browse and view archived praise night songs"
                enabled={Boolean(member.canSeeArchive)}
                color="amber"
                onToggle={() => togglePass('canSeeArchive', !member.canSeeArchive, 'Archive Access')}
              />

              <AccessPassRow
                title="Ongoing Rehearsals Room"
                description="Allow singer into active rehearsal rooms"
                enabled={member.canAccessOngoingRehearsals !== false}
                color="emerald"
                onToggle={() => togglePass('canAccessOngoingRehearsals', !(member.canAccessOngoingRehearsals !== false), 'Ongoing Rehearsals')}
              />

              <AccessPassRow
                title="Submit Song Review"
                description="Allow singer to submit original compositions"
                enabled={member.canSubmitSong !== false}
                color="teal"
                onToggle={() => togglePass('canSubmitSong', !(member.canSubmitSong !== false), 'Song Submission')}
              />

              {isHQAdmin(currentProfile) && (
                <AccessPassRow
                  title="Global HQ Access"
                  description="Grant full access to Headquarters rehearsals & Master Library"
                  enabled={Boolean(member.has_hq_access)}
                  color="purple"
                  onToggle={() => togglePass('has_hq_access', !member.has_hq_access, 'Global HQ Access')}
                />
              )}

              <div className="pt-4 mt-4 border-t border-slate-200/80">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                      Admin Screen Access
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Restrict admin panel access to only the selected screens
                    </p>
                  </div>
                  {Array.isArray(member.adminScreens) && member.adminScreens.length > 0 && (
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await BackendAPI.profiles.update(member.id, { adminScreens: [], admin_screens: [] });
                          onMemberUpdate({ ...member, adminScreens: [] });
                          showToast('Cleared restricted admin screens', 'success');
                        } catch {
                          showToast('Failed to update admin screens', 'error');
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100"
                    >
                      Clear ({member.adminScreens.length})
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 mt-3">
                  {ADMIN_SCREEN_OPTIONS.map((scr) => {
                    const currentScreens = Array.isArray(member.adminScreens) ? member.adminScreens : [];
                    const isChecked = currentScreens.includes(scr.id);
                    return (
                      <button
                        key={scr.id}
                        type="button"
                        onClick={async () => {
                          const nextScreens = isChecked
                            ? currentScreens.filter((s) => s !== scr.id)
                            : [...currentScreens, scr.id];
                          try {
                            await BackendAPI.profiles.update(member.id, {
                              adminScreens: nextScreens,
                              admin_screens: nextScreens,
                            });
                            onMemberUpdate({ ...member, adminScreens: nextScreens });
                            showToast(
                              `${scr.label} screen access ${!isChecked ? 'enabled' : 'removed'}`,
                              'success'
                            );
                          } catch {
                            showToast('Failed to update admin screen access', 'error');
                          }
                        }}
                        className={`p-2.5 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition-all ${
                          isChecked
                            ? 'bg-purple-50 border-purple-300 text-purple-800 shadow-sm'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate pr-1">{scr.label}</span>
                        <span
                          className={`w-4 h-4 rounded-md flex items-center justify-center flex-shrink-0 ${
                            isChecked ? 'bg-purple-600 text-white' : 'border border-slate-300 bg-slate-50'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AccessPassRow({
  title,
  description,
  enabled,
  color,
  onToggle
}: {
  title: string;
  description: string;
  enabled: boolean;
  color: 'indigo' | 'orange' | 'amber' | 'emerald' | 'teal' | 'purple';
  onToggle: () => void;
}) {
  const activeBg = {
    indigo: 'bg-indigo-600',
    orange: 'bg-orange-500',
    amber: 'bg-amber-500',
    emerald: 'bg-emerald-600',
    teal: 'bg-teal-600',
    purple: 'bg-purple-600',
  }[color];

  return (
    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-slate-900">{title}</p>
        <p className="text-xs text-slate-400 mt-0.5">{description}</p>
      </div>

      <button
        type="button"
        onClick={onToggle}
        className={`w-10 h-6 rounded-full transition-colors relative flex-shrink-0 ${
          enabled ? activeBg : 'bg-slate-300'
        }`}
      >
        <div
          className={`w-4 h-4 rounded-full bg-white transition-all shadow-sm absolute top-1 ${
            enabled ? 'left-5' : 'left-1'
          }`}
        />
      </button>
    </div>
  );
}

