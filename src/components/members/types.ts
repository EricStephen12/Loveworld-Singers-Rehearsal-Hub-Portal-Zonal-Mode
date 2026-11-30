export interface Member {
  id: string;
  membershipId?: string;
  first_name: string;
  last_name: string;
  middle_name?: string;
  email: string;
  phone?: string;
  gender?: string;
  birthday?: string;
  region?: string;
  church?: string;
  designation?: string;
  voicePart?: string;
  administration?: string;
  profile_image_url?: string;
  created_at: string;
  updated_at: string;
  is_active: boolean;
  groups?: string[];
  role?: string;
  zoneId?: string;
  zoneName?: string;
  can_access_pre_rehearsal?: boolean;
  has_hq_access?: boolean;
  canAnnotate?: boolean;
  canSeeArchive?: boolean;
  canAccessOngoingRehearsals?: boolean;
  canAccessAudioLab?: boolean;
  canAccessMedia?: boolean;
  canSubmitSong?: boolean;
  canAccessGroups?: boolean;
  adminScreens?: string[];
  isPlaceholder?: boolean;
}

/**
 * Normalizes member records returned by backend routes
 * (`/members/zone`, `/members/hq`, `/profiles/directory`, `/members`).
 */
export function shapeMemberRecord(m: any, defaultZoneId?: string, defaultZoneName?: string): Member {
  const userObj = m.user || m.profile || {};
  const rawRoleStr = (m.rawRole || m.role || userObj.role || 'member').toLowerCase();
  const isAdmin = Boolean(
    m.isAdmin ||
    rawRoleStr.includes('admin') ||
    rawRoleStr.includes('coord') ||
    rawRoleStr === 'org_admin' ||
    rawRoleStr === 'group_admin'
  );
  const role = isAdmin ? 'coordinator' : 'member';

  const rawFirstName =
    m.firstName ||
    m.first_name ||
    userObj.firstName ||
    userObj.first_name ||
    (m.displayName ? m.displayName.split(' ')[0] : '') ||
    (m.userName ? m.userName.split(' ')[0] : '') ||
    (m.name ? m.name.split(' ')[0] : '') ||
    (userObj.name ? userObj.name.split(' ')[0] : '');

  const rawLastName =
    m.lastName ||
    m.last_name ||
    userObj.lastName ||
    userObj.last_name ||
    (m.displayName ? m.displayName.split(' ').slice(1).join(' ') : '') ||
    (m.userName ? m.userName.split(' ').slice(1).join(' ') : '') ||
    (m.name ? m.name.split(' ').slice(1).join(' ') : '') ||
    (userObj.name ? userObj.name.split(' ').slice(1).join(' ') : '');

  const rawEmail =
    m.email ||
    m.userEmail ||
    userObj.email ||
    userObj.userEmail ||
    '';

  const isPlaceholderEmail = rawEmail.includes('placeholder.rehearsalhub.com');
  const email = isPlaceholderEmail ? '' : rawEmail;

  let first_name = (rawFirstName || '').trim();
  let last_name = (rawLastName || '').trim();

  if (!first_name && !last_name) {
    if (email) {
      const handle = email.split('@')[0];
      const cleaned = handle.replace(/[._-]+/g, ' ').replace(/\d+$/, '').trim();
      first_name = cleaned
        ? cleaned.split(' ').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')
        : handle;
    } else {
      const shortId = (m.userId || userObj.id || m.id || '').slice(-4).toUpperCase();
      first_name = 'Singer';
      last_name = `(${shortId})`;
    }
  }

  const id = m.userId || userObj.id || m.id;
  const membershipId = m.membershipId || m.id;
  const phone = m.phone || m.phone_number || userObj.phone || userObj.phone_number || '';
  const church = m.church || m.churchName || m.group?.name || userObj.group?.name || userObj.church || '';
  const designation = (m.voicePart || m.designation || userObj.voicePart || userObj.designation || '').trim();
  const zoneId = m.organizationId || m.zoneId || defaultZoneId || '';
  const zoneName = m.organization?.name || m.zoneName || defaultZoneName || '';
  const isActive = m.status !== 'INACTIVE' && m.status !== 'inactive' && m.is_active !== false && m.isActive !== false;

  const isPlaceholder = isPlaceholderEmail || (first_name.toLowerCase() === 'singer' && !email && !phone);

  return {
    id,
    membershipId,
    first_name,
    last_name,
    middle_name: (m.middle_name || userObj.middle_name || '').trim(),
    email,
    phone,
    gender: m.gender || userObj.gender || '',
    birthday: m.birthday || userObj.birthday || '',
    region: m.region || userObj.region || '',
    church,
    designation,
    voicePart: designation,
    administration: (m.administration || userObj.administration || '').trim(),
    profile_image_url: m.profile_image_url || m.avatarUrl || userObj.avatarUrl || userObj.profile_image_url || '',
    created_at: m.joinedAt || m.createdAt || m.created_at || userObj.created_at || new Date().toISOString(),
    updated_at: m.updatedAt || m.updated_at || userObj.updated_at || new Date().toISOString(),
    is_active: isActive,
    groups: m.groups || userObj.groups || [],
    role,
    zoneId,
    zoneName,
    isPlaceholder,
    can_access_pre_rehearsal: Boolean(m.can_access_pre_rehearsal ?? m.canAccessPreRehearsal ?? userObj.can_access_pre_rehearsal ?? userObj.canAccessPreRehearsal),
    has_hq_access: Boolean(m.has_hq_access ?? m.hasHqAccess ?? userObj.has_hq_access ?? userObj.hasHqAccess),
    canAnnotate: Boolean(m.canAnnotate ?? m.can_annotate ?? userObj.canAnnotate ?? userObj.can_annotate),
    canSeeArchive: Boolean(m.canSeeArchive ?? m.canAccessArchive ?? m.can_access_archive ?? userObj.canSeeArchive ?? userObj.canAccessArchive),
    canAccessOngoingRehearsals: m.can_access_ongoing !== false && m.canAccessOngoing !== false && userObj.can_access_ongoing !== false && userObj.canAccessOngoing !== false,
    canAccessAudioLab: Boolean(m.canAccessAudioLab ?? userObj.canAccessAudioLab),
    canAccessMedia: Boolean(m.canAccessMedia ?? userObj.canAccessMedia),
    canSubmitSong: Boolean(m.canSubmitSong ?? userObj.canSubmitSong ?? true),
    canAccessGroups: Boolean(m.canAccessGroups ?? userObj.canAccessGroups ?? true),
    adminScreens: Array.isArray(m.adminScreens)
      ? m.adminScreens
      : (Array.isArray(m.admin_screens)
        ? m.admin_screens
        : (Array.isArray(userObj.adminScreens)
          ? userObj.adminScreens
          : (Array.isArray(userObj.admin_screens) ? userObj.admin_screens : []))),
  };
}

