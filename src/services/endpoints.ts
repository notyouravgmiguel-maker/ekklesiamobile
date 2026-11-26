// src/services/endpoints.ts
// Live API service with strongly typed contracts and fallback safety

import Constants from 'expo-constants';
import {
  Sermon,
  ChurchEvent,
  BulletinItem,
  AppNotification,
  PrayerRequest,
  UserProfile,
  DailyDevotion,
  ChurchSettings
} from '../types';

export function resolveApiBaseUrl(): string {
  // 1. Web browser: use whatever hostname the web app is loaded from (localhost, 192.168.x.x, etc.)
  if (typeof window !== 'undefined' && window.location?.hostname) {
    const host = window.location.hostname;
    return `http://${host}/church_project/api`;
  }

  // 2. Native mobile in Expo Go: extract host IP directly from Expo bundler connection
  // When Expo Go connects over LAN, hostUri contains the exact live IP of your PC!
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}/church_project/api`;
    }
  }

  // 3. Fallback to EXPO_PUBLIC_API_URL if configured
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/+$/, '');
  }

  // 4. Fallback to current LAN IP
  return 'http://192.168.0.100/church_project/api';
}

export const API_BASE_URL = resolveApiBaseUrl();

/**
 * Resolves media URLs (audio/images) from PHP server so they are accessible
 * whether running on Web (localhost) or Mobile device on LAN (192.168.x.x)
 */
export function resolveMediaUrl(url?: string | number | null): string {
  if (!url) return '';
  if (typeof url !== 'string') return '';

  const trimmed = url.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('file://')) {
    return trimmed;
  }

  const base = resolveApiBaseUrl();
  const originMatch = base.match(/^(https?:\/\/[^\/]+)/i);
  const currentOrigin = originMatch ? originMatch[1] : 'http://192.168.0.100';

  // If URL contains localhost or 127.0.0.1
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(trimmed)) {
    const isLocalWeb = typeof window !== 'undefined' &&
      (window.location?.hostname === 'localhost' || window.location?.hostname === '127.0.0.1');
    if (!isLocalWeb) {
      return trimmed.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, currentOrigin);
    }
    return trimmed;
  }

  if (trimmed.startsWith('/')) {
    return `${currentOrigin}${trimmed}`;
  }

  return trimmed;
}

const DEFAULT_TIMEOUT_MS = 8000;

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

/**
 * Robust fetch helper with timeout and standardized error unwrapping
 */
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit & { timeoutMs?: number } = {}
): Promise<T> {
  const base = resolveApiBaseUrl();
  const url = `${base}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  const controller = new AbortController();
  const timeout = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const { timeoutMs: _omit, ...fetchOptions } = options;
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    clearTimeout(timeoutId);

    const json: ApiResponse<T> = await response.json();

    if (!response.ok || json.error) {
      throw new Error(json.error || `HTTP ${response.status}: Failed to fetch ${endpoint}`);
    }

    if (json.data === undefined) {
      throw new Error(`Invalid response structure from ${endpoint}: missing "data" key`);
    }

    return json.data;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error(`Request timed out while connecting to ${endpoint}`);
    }
    throw error;
  }
}

// ==============================================================================
// 1. Sermons
// ==============================================================================
export async function fetchSermons(): Promise<Sermon[]> {
  const list = await apiFetch<Sermon[]>('/sermons.php');
  return list.map((s) => ({
    ...s,
    audioUrl: resolveMediaUrl(s.audioUrl),
    thumbnailUrl: resolveMediaUrl(s.thumbnailUrl) || s.thumbnailUrl,
  }));
}

export async function fetchSermonById(id: string): Promise<Sermon> {
  const s = await apiFetch<Sermon>(`/sermons.php?id=${encodeURIComponent(id)}`);
  return {
    ...s,
    audioUrl: resolveMediaUrl(s.audioUrl),
    thumbnailUrl: resolveMediaUrl(s.thumbnailUrl) || s.thumbnailUrl,
  };
}

// ==============================================================================
// 2. Events
// ==============================================================================
export async function fetchEvents(): Promise<ChurchEvent[]> {
  const list = await apiFetch<ChurchEvent[]>('/events.php');
  return list.map((ev) => ({
    ...ev,
    imageUrl: resolveMediaUrl(ev.imageUrl) || ev.imageUrl,
  }));
}

export async function rsvpEvent(payload: {
  eventId: string;
  status: 'going' | 'maybe' | 'none';
  memberId?: string;
  memberName?: string;
}): Promise<{ success: boolean; eventId: string; rsvpStatus: 'going' | 'maybe' | 'none'; attendeeCount?: number; message: string }> {
  return apiFetch('/events.php', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ==============================================================================
// 3. Announcements & Notifications
// ==============================================================================
export async function fetchAnnouncements(): Promise<AppNotification[]> {
  return apiFetch<AppNotification[]>('/announcements.php');
}

// ==============================================================================
// 4. Sunday Bulletin
// ==============================================================================
export async function fetchBulletin(): Promise<BulletinItem | null> {
  return apiFetch<BulletinItem | null>('/bulletin.php');
}

// ==============================================================================
// 5. Prayer Requests
// ==============================================================================
export async function fetchPrayers(): Promise<PrayerRequest[]> {
  return apiFetch<PrayerRequest[]>('/prayer.php');
}

export async function submitPrayerRequest(data: {
  title: string;
  details: string;
  isAnonymous: boolean;
  isConfidential: boolean;
  memberId?: number;
}): Promise<PrayerRequest> {
  return apiFetch<PrayerRequest>('/prayer.php', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function incrementPrayerCount(id: string): Promise<{ success: boolean; id: string }> {
  return apiFetch<{ success: boolean; id: string }>('/prayer.php', {
    method: 'POST',
    body: JSON.stringify({ action: 'increment_prayed', id }),
  });
}

// ==============================================================================
// 6. Member Authentication & Profile
// ==============================================================================
export async function sendOtp(identifier: string): Promise<{ success: boolean; message: string; otpHint?: string }> {
  return apiFetch<{ success: boolean; message: string; otpHint?: string }>('/auth.php', {
    method: 'POST',
    body: JSON.stringify({ action: 'send_otp', identifier }),
  });
}

export async function loginMember(identifier: string, pin?: string): Promise<{ token: string; user: UserProfile }> {
  return apiFetch<{ token: string; user: UserProfile }>('/auth.php', {
    method: 'POST',
    body: JSON.stringify({ action: 'login', identifier, pin }),
  });
}

export async function registerMember(data: {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  address?: string;
  gender?: string;
  pin?: string;
}): Promise<{ token: string; user: UserProfile }> {
  return apiFetch<{ token: string; user: UserProfile }>('/auth.php', {
    method: 'POST',
    body: JSON.stringify({ action: 'register', ...data }),
  });
}

export async function fetchMemberProfile(id: string): Promise<UserProfile> {
  return apiFetch<UserProfile>(`/auth.php?id=${encodeURIComponent(id)}`);
}

// ==============================================================================
// 7. Server-Side OpenRouter AI Proxy
// ==============================================================================
export async function askAI(
  prompt: string,
  options?: { system?: string; model?: string }
): Promise<string> {
  const result = await apiFetch<{ response: string; model: string }>('/ai.php', {
    method: 'POST',
    timeoutMs: 30000,
    body: JSON.stringify({
      prompt,
      system: options?.system,
      model: options?.model || 'google/gemini-2.5-flash',
    }),
  });
  return result.response;
}

// ==============================================================================
// 8. Diagnostics
// ==============================================================================
export async function diagnoseBackend(key = 'church-diagnose-secret-key-placeholder'): Promise<any> {
  return apiFetch(`/diagnose.php?key=${encodeURIComponent(key)}`);
}

// ==============================================================================
// 9. Daily Devotions (AI-Powered)
// ==============================================================================
export async function fetchDevotion(date?: string): Promise<DailyDevotion | null> {
  const query = date ? `?date=${encodeURIComponent(date)}` : '';
  return apiFetch<DailyDevotion | null>(`/devotion.php${query}`);
}

// ==============================================================================
// 10. Church Settings (Christ Chapel)
// ==============================================================================
export async function fetchChurchSettings(): Promise<ChurchSettings> {
  return apiFetch<ChurchSettings>('/settings.php');
}

// ==============================================================================
// 11. Member Security PIN
// ==============================================================================
export async function updateMemberPin(memberId: string, pin: string): Promise<boolean> {
  const res = await apiFetch<{ success: boolean; pin: string }>('/auth.php', {
    method: 'POST',
    body: JSON.stringify({ action: 'set_pin', memberId, pin }),
  });
  return !!res.success;
}

// ==============================================================================
// 12. Marriage Ministry & Couples Fellowship
// ==============================================================================
export async function fetchCouplesMeeting(): Promise<{ data: any }> {
  const data = await apiFetch<any>('/couples.php');
  return { data };
}

export async function rsvpCouplesMeeting(payload: {
  meetingId: string;
  coupleNames: string;
  status: string;
}): Promise<{ data: any }> {
  const data = await apiFetch<any>('/couples.php', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return { data };
}

// ==============================================================================
// 13. Cell Groups & Fellowships
// ==============================================================================
export async function fetchCellGroups(): Promise<any[]> {
  return apiFetch<any[]>('/cell_groups.php');
}

// ==============================================================================
// 14. Kingdom Giving & Stewardship
// ==============================================================================
export async function fetchGivingConfig(): Promise<any> {
  return apiFetch<any>('/giving.php');
}

export async function submitGiving(payload: {
  amount: number;
  category: string;
  paymentMethod: string;
  donorName?: string;
  memberId?: number;
}): Promise<any> {
  return apiFetch<any>('/giving.php', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ==============================================================================
// 15. In-App & Push Notifications
// ==============================================================================
export async function fetchNotifications(memberId?: string): Promise<any[]> {
  const q = memberId ? `?member_id=${encodeURIComponent(memberId)}` : '';
  return apiFetch<any[]>(`/notifications.php${q}`);
}

export async function markNotificationRead(id: string): Promise<any> {
  return apiFetch<any>('/notifications.php', {
    method: 'POST',
    body: JSON.stringify({ action: 'mark_read', id }),
  });
}

export async function registerPushToken(
  token: string,
  platform: string,
  memberId?: string
): Promise<any> {
  return apiFetch<any>('/notifications.php', {
    method: 'POST',
    body: JSON.stringify({ action: 'register_token', token, platform, member_id: memberId }),
  });
}
