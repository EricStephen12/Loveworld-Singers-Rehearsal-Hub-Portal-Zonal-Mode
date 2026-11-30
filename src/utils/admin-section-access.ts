/**
 * Shared admin screen definitions and section mapping helpers.
 * Single source of truth for mapping `profile.adminScreens` IDs to Web Admin Panel sections.
 */

export const ADMIN_SCREEN_OPTIONS = [
  { id: 'master_library', label: 'Master Library' },
  { id: 'media', label: 'Media' },
  { id: 'programs', label: 'Programs / Pages' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'submitted_songs', label: 'Submitted Songs' },
  { id: 'members', label: 'Members' },
  { id: 'notifications', label: 'Broadcasts' },
  { id: 'churches', label: 'Churches' },
  { id: 'geofence', label: 'Geofence' },
] as const;

export type AdminScreenId = (typeof ADMIN_SCREEN_OPTIONS)[number]['id'] | 'categories' | 'support_chat';

export function extractAdminScreens(profile: any, user?: any): string[] {
  const pScreens = profile?.adminScreens || profile?.admin_screens;
  const uScreens = user?.adminScreens || user?.admin_screens;
  if (Array.isArray(pScreens) && pScreens.length > 0) return pScreens;
  if (Array.isArray(uScreens) && uScreens.length > 0) return uScreens;
  return [];
}

export function mapAdminScreensToSections(rawAdminScreens: string[]): string[] | null {
  if (!rawAdminScreens || rawAdminScreens.length === 0) return null;
  const mapped = new Set<string>();
  for (const s of rawAdminScreens) {
    const key = String(s).trim().toLowerCase();
    if (key === 'programs' || key === 'praise_night' || key === 'pages') {
      mapped.add('Pages');
    } else if (key === 'master_library' || key === 'master library') {
      mapped.add('Master Library');
    } else if (key === 'media' || key === 'media_library') {
      mapped.add('Media');
    } else if (key === 'attendance') {
      mapped.add('Attendance');
    } else if (key === 'schedule' || key === 'schedule manager' || key === 'calendar') {
      mapped.add('Schedule Manager');
      mapped.add('Calendar');
    } else if (key === 'submitted_songs' || key === 'submitted songs') {
      mapped.add('Submitted Songs');
    } else if (key === 'members') {
      mapped.add('Members');
    } else if (key === 'notifications' || key === 'broadcast announcements') {
      mapped.add('Broadcast Announcements');
      mapped.add('Notifications');
    } else if (key === 'churches' || key === 'churches & subgroups' || key === 'sub-groups') {
      mapped.add('Churches & Subgroups');
      mapped.add('Sub-Groups');
    } else if (key === 'geofence' || key === 'geofence config' || key === 'geofence & venue clock-in') {
      mapped.add('Geofence & Venue Clock-in');
      mapped.add('Geofence Config');
    } else if (key === 'categories') {
      mapped.add('Categories');
    } else if (key === 'support_chat' || key === 'support chat') {
      mapped.add('Support Chat');
    } else {
      mapped.add(String(s));
    }
  }
  return Array.from(mapped);
}

export function canSeeAdminSection(
  sectionName: string,
  isRestrictedAdmin: boolean,
  allowedSections: string[] | null
): boolean {
  if (!isRestrictedAdmin) return true;
  if (!allowedSections) return false;
  if (allowedSections.includes(sectionName)) return true;
  if (sectionName === 'Churches & Subgroups' && allowedSections.includes('Sub-Groups')) return true;
  if (sectionName === 'Broadcast Announcements' && allowedSections.includes('Notifications')) return true;
  if (sectionName === 'Geofence & Venue Clock-in' && allowedSections.includes('Geofence Config')) return true;
  return false;
}

