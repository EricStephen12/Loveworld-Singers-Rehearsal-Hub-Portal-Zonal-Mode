/**
 * NOTIFICATION STORE — Centralized Notification State (Thin UI / API-backed)
 *
 * Replaces: Firestore listeners on notifications & chats
 * Uses: Standalone API /notifications + WebSocket live updates
 */

import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { BackendAPI } from '@/lib/api-client'

// ─── Types ──────────────────────────────────────────────────────────────────

export interface NotificationData {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  category: 'rehearsal' | 'announcement' | 'reminder' | 'system' | 'admin' | 'song' | 'praise_night' | string
  priority: 'low' | 'medium' | 'normal' | 'high'
  sender_id?: string
  sender_name?: string
  action_url?: string
  created_at: string
  read_at?: string
  is_read: boolean
  target_audience: 'all' | 'group' | 'individual'
  target_group?: string
  target_user_id?: string
  zoneId?: string
}

function normalizeNotification(raw: any): NotificationData {
  const isRead = Boolean(raw?.is_read ?? raw?.isRead ?? raw?.read ?? false)
  return {
    id: String(raw?.id || `notif_${Date.now()}`),
    title: raw?.title || 'Notification',
    message: raw?.message ?? raw?.body ?? '',
    type: raw?.type || 'info',
    category: raw?.category || 'general',
    priority: raw?.priority || 'normal',
    sender_id: raw?.sender_id || raw?.senderId || undefined,
    sender_name: raw?.sender_name || raw?.senderName || 'System',
    action_url: raw?.action_url || raw?.actionUrl || undefined,
    created_at: raw?.created_at || raw?.createdAt || new Date().toISOString(),
    read_at: raw?.read_at || raw?.readAt || undefined,
    is_read: isRead,
    target_audience: raw?.target_audience || raw?.targetAudience || 'all',
    target_group: raw?.target_group || raw?.targetGroup || undefined,
    target_user_id: raw?.target_user_id || raw?.targetUserId || undefined,
    zoneId: raw?.zoneId || raw?.organizationId || undefined,
  }
}

interface NotificationState {
  // Badge counts
  chatUnreadCount: number
  unreadNotificationCount: number
  hasNewZoneMessage: boolean
  hasNewMedia: boolean
  hasNewCalendar: boolean
  hasUpcomingBirthday: boolean
  hasUnseenBirthday: boolean

  // Full notification list
  notifications: NotificationData[]
  notificationsLoading: boolean

  // Subscription tracking
  _currentUserId: string | null
  _currentZoneId: string | null

  // Actions
  initialize: (userId: string, zoneId: string, userProfile?: any) => void
  refresh: () => Promise<void>
  cleanup: () => void
  markAsSeen: () => void
  markMediaSeen: (userId?: string) => void
  markCalendarSeen: (userId?: string) => void

  // Notification CRUD
  markAsRead: (notificationId: string, userId?: string) => Promise<boolean>
  markAllAsRead: (userId?: string) => Promise<boolean>
  deleteNotification: (notificationId: string, userId?: string) => Promise<boolean>
}

let wsUnsubscribe: (() => void) | null = null

export const useNotificationStore = create<NotificationState>()(
  subscribeWithSelector((set, get) => ({
    chatUnreadCount: 0,
    unreadNotificationCount: 0,
    hasNewZoneMessage: false,
    hasNewMedia: false,
    hasNewCalendar: false,
    hasUpcomingBirthday: false,
    hasUnseenBirthday: false,
    notifications: [],
    notificationsLoading: false,
    _currentUserId: null,
    _currentZoneId: null,

    refresh: async () => {
      const userId = get()._currentUserId
      if (!userId) return
      try {
        const res = await BackendAPI.notifications.getAll({ userId }).catch(() => ({ data: [] }))
        const rawList = Array.isArray(res) ? res : res?.data || []
        const notifs: NotificationData[] = rawList.map(normalizeNotification)
        const unread = notifs.filter((n) => !n.is_read).length
        set({
          notifications: notifs,
          unreadNotificationCount: unread,
          hasNewZoneMessage: unread > 0,
          notificationsLoading: false,
        })
      } catch {
        set({ notificationsLoading: false })
      }
    },

    initialize: async (userId: string, zoneId: string) => {
      if (wsUnsubscribe) {
        wsUnsubscribe()
        wsUnsubscribe = null
      }

      set({
        _currentUserId: userId,
        _currentZoneId: zoneId,
        notificationsLoading: true,
      })

      await get().refresh()

      try {
        wsUnsubscribe = BackendAPI.realtime.subscribe('notifications', userId, (incoming: any) => {
          const payload = incoming?.data || incoming
          if (!payload || !payload.id) {
            get().refresh()
            return
          }
          const normalized = normalizeNotification(payload)
          set((state) => {
            const exists = state.notifications.some((n) => n.id === normalized.id)
            const next = exists
              ? state.notifications.map((n) => (n.id === normalized.id ? normalized : n))
              : [normalized, ...state.notifications]
            const unread = next.filter((n) => !n.is_read).length
            return {
              notifications: next,
              unreadNotificationCount: unread,
              hasNewZoneMessage: unread > 0,
            }
          })
        })
      } catch {}
    },

    cleanup: () => {
      if (wsUnsubscribe) {
        wsUnsubscribe()
        wsUnsubscribe = null
      }
      set({
        _currentUserId: null,
        _currentZoneId: null,
        unreadNotificationCount: 0,
      })
    },

    markAsSeen: () => {
      set({
        chatUnreadCount: 0,
        hasNewZoneMessage: false,
      })
    },

    markMediaSeen: () => {
      set({ hasNewMedia: false })
    },

    markCalendarSeen: () => {
      set({ hasNewCalendar: false })
    },

    markAsRead: async (notificationId: string) => {
      try {
        await BackendAPI.notifications.markAsRead(notificationId).catch(() => {})
        set((state) => {
          const next = state.notifications.map((n) =>
            n.id === notificationId ? { ...n, is_read: true } : n
          )
          const unread = next.filter((n) => !n.is_read).length
          return {
            notifications: next,
            unreadNotificationCount: unread,
            hasNewZoneMessage: unread > 0,
          }
        })
        return true
      } catch {
        return false
      }
    },

    markAllAsRead: async () => {
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, is_read: true })),
        unreadNotificationCount: 0,
        hasNewZoneMessage: false,
      }))
      await BackendAPI.notifications.markAllRead().catch(() => {})
      return true
    },

    deleteNotification: async (notificationId: string) => {
      set((state) => {
        const next = state.notifications.filter((n) => n.id !== notificationId)
        const unread = next.filter((n) => !n.is_read).length
        return {
          notifications: next,
          unreadNotificationCount: unread,
          hasNewZoneMessage: unread > 0,
        }
      })
      await BackendAPI.notifications.delete(notificationId).catch(() => {})
      return true
    },
  }))
)

// Selectors
export const selectChatUnreadCount = (s: NotificationState) => s.chatUnreadCount
export const selectUnreadNotificationCount = (s: NotificationState) => s.unreadNotificationCount
export const selectHasNewZoneMessage = (s: NotificationState) => s.hasNewZoneMessage
export const selectHasNewMedia = (s: NotificationState) => s.hasNewMedia
export const selectHasNewCalendar = (s: NotificationState) => s.hasNewCalendar
export const selectHasUpcomingBirthday = (s: NotificationState) => s.hasUpcomingBirthday
export const selectHasUnseenBirthday = (s: NotificationState) => s.hasUnseenBirthday
export const selectNotifications = (s: NotificationState) => s.notifications
export const selectNotificationsLoading = (s: NotificationState) => s.notificationsLoading

export function useUnreadNotifications() {
  const chatUnreadCount = useNotificationStore(selectChatUnreadCount)
  const unreadNotificationCount = useNotificationStore(selectUnreadNotificationCount)
  const hasNewZoneMessage = useNotificationStore(selectHasNewZoneMessage)
  const hasNewMedia = useNotificationStore(selectHasNewMedia)
  const hasNewCalendar = useNotificationStore(selectHasNewCalendar)
  const hasUpcomingBirthday = useNotificationStore(selectHasUpcomingBirthday)
  const hasUnseenBirthday = useNotificationStore(selectHasUnseenBirthday)
  const markMediaSeen = useNotificationStore((s) => s.markMediaSeen)
  const markCalendarSeen = useNotificationStore((s) => s.markCalendarSeen)
  const markAsSeen = useNotificationStore((s) => s.markAsSeen)

  const totalUnread = chatUnreadCount + unreadNotificationCount
  const hasAnyUnread = totalUnread > 0 || hasNewZoneMessage || hasNewMedia || hasNewCalendar

  return {
    chatUnreadCount,
    unreadNotificationCount,
    unreadCount: totalUnread,
    hasNewZoneMessage,
    hasNewMedia,
    hasNewCalendar,
    hasUpcomingBirthday,
    hasUnseenBirthday,
    totalUnread,
    hasAnyUnread,
    hasUnread: hasAnyUnread,
    markMediaSeen,
    markCalendarSeen,
    markAsSeen,
  }
}

export function useRealtimeNotifications(userId: string) {
  const notifications = useNotificationStore(selectNotifications)
  const loading = useNotificationStore(selectNotificationsLoading)
  const markAsRead = useNotificationStore((s) => s.markAsRead)
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead)
  const deleteNotification = useNotificationStore((s) => s.deleteNotification)
  const refresh = useNotificationStore((s) => s.refresh)

  return {
    notifications,
    loading,
    error: null,
    markAsRead: (id: string) => markAsRead(id, userId),
    markAllAsRead: () => markAllAsRead(userId),
    deleteNotification: (id: string) => deleteNotification(id, userId),
    refresh,
  }
}

export function useNotificationActions() {
  const createNotificationForAll = async (data: {
    title: string
    message: string
    type: string
    category: string
    priority: string
  }) => {
    try {
      await BackendAPI.notifications.broadcast({
        ...data,
        body: data.message,
        targetAudience: 'all',
        target_audience: 'all',
      })
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  }

  const createNotificationForGroup = async (data: {
    title: string
    message: string
    groupName: string
    type: string
    category: string
    priority: string
  }) => {
    try {
      await BackendAPI.notifications.broadcast({
        title: data.title,
        message: data.message,
        body: data.message,
        type: data.type,
        category: data.category,
        priority: data.priority,
        targetAudience: 'church',
        groupId: data.groupName,
      })
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  }

  return { createNotificationForAll, createNotificationForGroup }
}
