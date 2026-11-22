import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { UserProfile } from '../types';
import * as api from '../services/endpoints';

const TOKEN_KEY = 'ekklesia_secure_auth_token';

// SecureStore helper
async function setSecureToken(token: string) {
  try {
    if (Platform.OS === 'web') {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    }
  } catch (e) {
    console.warn('[AuthStore] Failed to save secure token:', e);
  }
}

async function removeSecureToken() {
  try {
    if (Platform.OS === 'web') {
      localStorage.removeItem(TOKEN_KEY);
    } else {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
  } catch (e) {
    console.warn('[AuthStore] Failed to remove secure token:', e);
  }
}

export const MOCK_ACCOUNTS: Record<string, UserProfile> = {
  grace: {
    id: '1',
    fullName: 'Grace Adeyemi',
    email: 'grace.adeyemi@ekklesia.ng',
    phone: '+234 803 123 4567',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    memberCode: 'EKK-20418',
    envelopeNumber: 'ENV-0842',
    dateOfBirth: '14 May 1992',
    gender: 'Female',
    address: '14 Victoria Island, Lagos, Nigeria',
    weddingAnniversary: '20 November 2018',
    campusId: 'campus-lagos-main',
    campusName: 'Ekklesia Lagos Main Campus',
    isVisitor: false,
    isRegistered: true,
    biometricsEnabled: true,
    pinEnabled: false,
    stats: {
      sundaysAttended: 24,
      totalGivenNaira: 420000,
      activeGroups: 3,
    },
  },
  pastor: {
    id: 'usr-tunde-adeyemi',
    fullName: 'Pastor Tunde Adeyemi',
    email: 'tunde.adeyemi@ekklesia.ng',
    phone: '+234 802 987 6543',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    memberCode: 'EKK-10001',
    envelopeNumber: 'ENV-0001',
    dateOfBirth: '22 August 1980',
    gender: 'Male',
    address: 'Lekki Phase 1, Lagos, Nigeria',
    weddingAnniversary: '15 June 2005',
    campusId: 'campus-lagos-main',
    campusName: 'Ekklesia Lagos Main Campus',
    isVisitor: false,
    isRegistered: true,
    biometricsEnabled: true,
    pinEnabled: true,
    stats: {
      sundaysAttended: 48,
      totalGivenNaira: 1250000,
      activeGroups: 8,
    },
  },
  visitor: {
    id: 'usr-visitor-chinedu',
    fullName: 'Chinedu Eze (Guest)',
    email: 'chinedu.eze@gmail.com',
    phone: '+234 818 222 3344',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    memberCode: 'VIS-90142',
    envelopeNumber: 'GUEST-012',
    dateOfBirth: '03 April 1996',
    gender: 'Male',
    address: 'Ikeja, Lagos, Nigeria',
    weddingAnniversary: '',
    campusId: 'campus-ikeja',
    campusName: 'Ekklesia Ikeja Campus',
    isVisitor: true,
    isRegistered: false,
    biometricsEnabled: false,
    pinEnabled: false,
    stats: {
      sundaysAttended: 2,
      totalGivenNaira: 15000,
      activeGroups: 1,
    },
  },
};

interface AuthState {
  user: UserProfile;
  token: string | null;
  isAuthenticated: boolean;
  isOnboarded: boolean;
  isLoading: boolean;
  pendingIdentifier: string;

  // Actions
  setOnboarded: (val: boolean) => void;
  loginWithPhone: (phoneOrEmail: string) => Promise<any>;
  verifyOtp: (code: string) => Promise<boolean>;
  quickLoginAs: (accountKey: 'grace' | 'pastor' | 'visitor') => void;
  registerMember: (profile: Partial<UserProfile>) => Promise<void>;
  visitorConnect: (data: { name: string; phone: string; hearAbout: string; prayer?: string }) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => void;
  toggleBiometrics: () => void;
  togglePin: () => void;
  setPin: (pin: string) => Promise<void>;
  logout: () => void;
  deleteAccount: () => void;
}

const AUTH_STORAGE_KEY = '@ekklesia_auth_user';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: MOCK_ACCOUNTS.grace,
      token: null,
      isAuthenticated: true,
      isOnboarded: true,
      isLoading: false,
      pendingIdentifier: '+234 803 123 4567',

      setOnboarded: (val: boolean) => set({ isOnboarded: val }),

      loginWithPhone: async (phoneOrEmail: string) => {
        set({ pendingIdentifier: phoneOrEmail, isLoading: true });
        try {
          const res = await api.sendOtp(phoneOrEmail);
          set({ isLoading: false });
          return res;
        } catch (err: any) {
          set({ isLoading: false });
          throw err;
        }
      },

      verifyOtp: async (code: string) => {
        const { pendingIdentifier } = get();
        set({ isLoading: true });

        try {
          const res = await api.loginMember(pendingIdentifier, code);
          if (res && res.user) {
            await setSecureToken(res.token);
            set({ user: res.user, token: res.token, isAuthenticated: true, isOnboarded: true, isLoading: false });
            return true;
          }
        } catch (_err) {
          // Fallback to local profile matching if backend lookup is pending or demo
        }

        let matchedProfile = MOCK_ACCOUNTS.grace;
        const lower = (pendingIdentifier || '').toLowerCase();
        if (lower.includes('tunde') || lower.includes('pastor') || lower.includes('987')) {
          matchedProfile = MOCK_ACCOUNTS.pastor;
        } else if (lower.includes('visitor') || lower.includes('guest') || lower.includes('222')) {
          matchedProfile = MOCK_ACCOUNTS.visitor;
        } else if (pendingIdentifier && !lower.includes('grace') && !lower.includes('803')) {
          matchedProfile = {
            ...MOCK_ACCOUNTS.grace,
            id: `usr-${Date.now()}`,
            fullName: pendingIdentifier.includes('@') ? pendingIdentifier.split('@')[0] : 'Church Member',
            email: pendingIdentifier.includes('@') ? pendingIdentifier : 'member@ekklesia.ng',
            phone: pendingIdentifier.includes('@') ? '+234 800 000 0000' : pendingIdentifier,
            memberCode: `EKK-${Math.floor(10000 + Math.random() * 90000)}`,
          };
        }

        set({ user: matchedProfile, isAuthenticated: true, isLoading: false });
        return true;
      },

      quickLoginAs: (key: 'grace' | 'pastor' | 'visitor') => {
        const selected = MOCK_ACCOUNTS[key] || MOCK_ACCOUNTS.grace;
        set({ user: selected, isAuthenticated: true, isOnboarded: true });
      },

      registerMember: async (profile: Partial<UserProfile>) => {
        set({ isLoading: true });
        const nameParts = (profile.fullName || '').trim().split(' ');
        const firstName = nameParts[0] || 'Member';
        const lastName = nameParts.slice(1).join(' ') || '';

        try {
          const res = await api.registerMember({
            firstName,
            lastName,
            phone: profile.phone || '',
            email: profile.email,
            address: profile.address,
            gender: profile.gender,
            pin: profile.appPin || '1234',
          });

          if (res && res.user) {
            await setSecureToken(res.token);
            set({ user: res.user, token: res.token, isAuthenticated: true, isOnboarded: true, isLoading: false });
            return;
          }
        } catch (err: any) {
          console.warn('[AuthStore] Backend registration failed, falling back to local registration:', err.message);
        }

        const updatedUser: UserProfile = {
          ...MOCK_ACCOUNTS.grace,
          ...profile,
          id: `usr-${Date.now()}`,
          memberCode: `EKK-${Math.floor(10000 + Math.random() * 90000)}`,
          isRegistered: true,
          isVisitor: false,
        };
        set({ user: updatedUser, isAuthenticated: true, isOnboarded: true, isLoading: false });
      },

      visitorConnect: async (data) => {
        const visitorUser: UserProfile = {
          ...MOCK_ACCOUNTS.visitor,
          id: `usr-vis-${Date.now()}`,
          fullName: data.name,
          phone: data.phone,
          memberCode: `VIS-${Math.floor(10000 + Math.random() * 90000)}`,
          isVisitor: true,
          isRegistered: false,
        };
        set({ user: visitorUser, isAuthenticated: true, isOnboarded: true });
      },

      updateProfile: (updates: Partial<UserProfile>) => {
        set((state) => ({ user: { ...state.user, ...updates } }));
      },

      toggleBiometrics: () => {
        set((state) => ({
          user: { ...state.user, biometricsEnabled: !state.user.biometricsEnabled },
        }));
      },

      togglePin: () => {
        set((state) => ({
          user: { ...state.user, pinEnabled: !state.user.pinEnabled },
        }));
      },

      setPin: async (newPin: string) => {
        const { user } = get();
        set((state) => ({
          user: { ...state.user, appPin: newPin, pinEnabled: true },
        }));
        try {
          if (user?.id) {
            await api.updateMemberPin(user.id, newPin);
          }
        } catch (e) {
          console.warn('[useAuthStore] Could not sync PIN to server:', e);
        }
      },

      logout: () => {
        removeSecureToken();
        set({ isAuthenticated: false, token: null });
      },

      deleteAccount: () => {
        removeSecureToken();
        set({
          user: MOCK_ACCOUNTS.grace,
          token: null,
          isAuthenticated: false,
          isOnboarded: false,
        });
      },
    }),
    {
      name: AUTH_STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
