/**
 * Core domain models for the Loveworld Singers Rehearsal Hub web portal.
 */

export interface UserProfile {
  id: string;
  uid?: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  email: string;
  phone_number?: string;
  gender?: 'Male' | 'Female';
  birthday?: string;
  region?: string;
  zone?: string;
  church?: string;
  designation?: 'Soprano' | 'Alto' | 'Tenor' | 'Bass' | 'Instrumentalist' | 'Backup Singer';
  administration?: 'Coordinator' | 'Assistant Coordinator' | 'Secretary' | 'Treasurer' | 'Member';
  role?: 'user' | 'admin' | 'boss';
  social_provider?: 'google' | 'kingschat' | 'email';
  social_id?: string;
  profile_image_url?: string;
  profile_completed: boolean;
  email_verified: boolean;
  created_at: string;
  updated_at: string;
  kingschatUserId?: string;
  kingschatEmail?: string;
  kingschatPassword?: string;
  kingschatLinkedAt?: string;
  authProviders?: string[];
  has_seen_onboarding_tour?: boolean;
  onboarding_completed_at?: string;
  can_access_pre_rehearsal?: boolean;
  is_hq_member?: boolean;
  has_hq_access?: boolean;
  can_manage_subgroups?: boolean;
  canAnnotate?: boolean;
  canSeeArchive?: boolean;
  canAccessOngoingRehearsals?: boolean;
  canAccessAudioLab?: boolean;
  canAccessMedia?: boolean;
  canSubmitSong?: boolean;
  canAccessGroups?: boolean;
  canAccessSubgroups?: boolean;
  adminScreens?: string[];
  admin_screens?: string[];
  zoneRestrictions?: Record<string, Record<string, boolean>>;
  avatar_url?: string | null;
  display_name?: string | null;
}

export interface UserGroup {
  id: string;
  user_id: string;
  group_name: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  user1_id: string;
  user2_id: string;
  created_at: string;
  updated_at: string;
  user1?: UserProfile;
  user2?: UserProfile;
  last_message?: Message;
  unread_count?: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  message_type: 'text' | 'image' | 'voice' | 'file';
  file_url?: string;
  file_name?: string;
  file_size?: number;
  is_read: boolean;
  read_at?: string;
  created_at: string;
  is_disappearing: boolean;
  expires_at?: string;
  is_screenshot_taken: boolean;
  screenshot_taken_at?: string;
  sender?: UserProfile;
  reactions?: MessageReaction[];
}

export interface MessageReaction {
  id: string;
  message_id: string;
  user_id: string;
  reaction_type: 'heart' | 'laugh' | 'wow' | 'sad' | 'angry' | 'thumbs_up';
  created_at: string;
  user?: UserProfile;
}

export interface TypingIndicator {
  id: string;
  conversation_id: string;
  user_id: string;
  is_typing: boolean;
  updated_at: string;
  user?: UserProfile;
}

export interface UserOnlineStatus {
  id: string;
  user_id: string;
  is_online: boolean;
  last_seen: string;
  updated_at: string;
  user?: UserProfile;
}

export interface ChatContact {
  user: UserProfile;
  shared_groups: string[];
  last_message?: Message;
  unread_count: number;
  is_online: boolean;
  last_seen?: string;
}

export interface Attendance {
  id: string;
  user_id: string;
  event_name: string;
  event_date: string;
  status: 'Present' | 'Late' | 'Absent';
  check_in_time?: string;
  created_at: string;
}

export interface Achievement {
  id: string;
  user_id: string;
  achievement_name: string;
  achievement_description?: string;
  earned_date: string;
  created_at: string;
}

export interface SignUpData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface ProfileCompletionData {
  firstName?: string;
  lastName?: string;
  middleName?: string;
  gender?: 'Male' | 'Female';
  birthday?: string;
  phoneNumber?: string;
  region?: string;
  zone?: string;
  church?: string;
  designation?: 'Soprano' | 'Alto' | 'Tenor' | 'Bass' | 'Instrumentalist' | 'Backup Singer';
  administration?: 'Coordinator' | 'Assistant Coordinator' | 'Secretary' | 'Treasurer' | 'Member';
}

export interface PraiseNight {
  id: string;
  name: string;
  date: string;
  location: string;
  category: 'unassigned' | 'pre-rehearsal' | 'ongoing' | 'archive';
  pageCategory?: string;
  scope?: 'zone' | 'subgroup';
  subGroupName?: string;
  groupId?: string | null;
  subGroupId?: string | null;
  churchId?: string | null;
  bannerImage?: string;
  songCount?: number;
  categoryOrder?: string[];
  countdown: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  };
  songs: PraiseNightSong[];
  createdAt?: any;
  updatedAt?: any;
}

export interface PraiseNightSong {
  id?: string;
  title: string;
  status: 'heard' | 'unheard';
  category: string;
  categories?: string[];
  praiseNightId: string;
  isActive?: boolean;
  is_active?: boolean;
  isLive?: boolean;
  is_live?: boolean;
  leadSinger?: string;
  writer?: string;
  conductor?: string;
  key?: string;
  tempo?: string;
  leadKeyboardist?: string;
  leadGuitarist?: string;
  bassGuitarist?: string;
  drummer?: string;
  lyrics?: string;
  solfas?: string;
  solfa?: string;
  conductorGuide?: string;
  conductorDocUrl?: string;
  notation?: string;
  rehearsalCount?: number;
  audioFile?: string;
  audioUrl?: string;
  mediaId?: number;
  imageUrl?: string;
  audioUrls?: Record<string, any>;
  customParts?: string[];
  availableParts?: string[];
  notes?: string;
  coordinatorComment?: string;
  comments: Comment[];
  history: HistoryEntry[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Comment {
  id?: string;
  text: string;
  audioUrl?: string;
  date?: string;
  author?: string;
}

export interface HistoryEntry {
  id: string;
  type: 'lyrics' | 'solfas' | 'notation' | 'audio' | 'comments' | 'song-details' | 'personnel' | 'music-details';
  title: string;
  description: string;
  old_value: string;
  new_value: string;
  created_by: string;
  date: string;
  version: string;
  audioUrl?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PageCategory {
  id: string;
  name: string;
  description?: string;
  image?: string;
  zoneId?: string;
  orderIndex?: number;
  createdAt: Date;
  updatedAt: Date;
}

