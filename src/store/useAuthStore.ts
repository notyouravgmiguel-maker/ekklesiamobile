import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile } from '../types';

export const MOCK_ACCOUNTS: Record<string, UserProfile> = {
  grace: {
    id: 'usr-grace-adeyemi',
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
  isAuthenticated: boolean;
  isOnboarded: boolean;
  isLoading: boolean;
  pendingIdentifier: string;

  // Actions
  setOnboarded: (val: boolean) => void;
  loginWithPhone: (phoneOrEmail: string) => Promise<boolean>;
  verifyOtp: (code: string) => Promise<boolean>;
  quickLoginAs: (accountKey: 'grace' | 'pastor' | 'visitor') => void;
  registerMember: (profile: Partial<UserProfile>) => Promise<void>;
  visitorConnect: (data: { name: string; phone: string; hearAbout: string; prayer?: string }) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => void;
  toggleBiometrics: () => void;
  togglePin: () => void;
  logout: () => void;
  deleteAccount: () => void;
}

const AUTH_STORAGE_KEY = '@ekklesia_auth_user';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: MOCK_ACCOUNTS.grace,
  isAuthenticated: true,
  isOnboarded: true,
  isLoading: false,
  pendingIdentifier: '+234 803 123 4567',

  setOnboarded: (val: boolean) => set({ isOnboarded: val }),

  loginWithPhone: async (phoneOrEmail: string) => {
    set({ pendingIdentifier: phoneOrEmail });
    return true;
  },

  verifyOtp: async (code: string) => {
    const { pendingIdentifier } = get();
    let matchedProfile = MOCK_ACCOUNTS.grace;

    const lower = (pendingIdentifier || '').toLowerCase();
    if (lower.includes('tunde') || lower.includes('pastor') || lower.includes('987')) {
      matchedProfile = MOCK_ACCOUNTS.pastor;
    } else if (lower.includes('visitor') || lower.includes('guest') || lower.includes('222')) {
      matchedProfile = MOCK_ACCOUNTS.visitor;
    } else if (pendingIdentifier && !lower.includes('grace') && !lower.includes('803')) {
      // Custom user
      matchedProfile = {
        ...MOCK_ACCOUNTS.grace,
        id: `usr-${Date.now()}`,
        fullName: pendingIdentifier.includes('@') ? pendingIdentifier.split('@')[0] : 'Church Member',
        email: pendingIdentifier.includes('@') ? pendingIdentifier : 'member@ekklesia.ng',
        phone: pendingIdentifier.includes('@') ? '+234 800 000 0000' : pendingIdentifier,
        memberCode: `EKK-${Math.floor(10000 + Math.random() * 90000)}`,
      };
    }

    set({ user: matchedProfile, isAuthenticated: true });
    AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(matchedProfile)).catch(() => {});
    return true;
  },

  quickLoginAs: (key: 'grace' | 'pastor' | 'visitor') => {
    const selected = MOCK_ACCOUNTS[key] || MOCK_ACCOUNTS.grace;
    set({ user: selected, isAuthenticated: true, isOnboarded: true });
    AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(selected)).catch(() => {});
  },

  registerMember: async (profile: Partial<UserProfile>) => {
    const updatedUser: UserProfile = {
      ...MOCK_ACCOUNTS.grace,
      ...profile,
      id: `usr-${Date.now()}`,
      memberCode: `EKK-${Math.floor(10000 + Math.random() * 90000)}`,
      isRegistered: true,
      isVisitor: false,
    };
    set({ user: updatedUser, isAuthenticated: true, isOnboarded: true });
    AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser)).catch(() => {});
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
    AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(visitorUser)).catch(() => {});
  },

  updateProfile: (updates: Partial<UserProfile>) => {
    set((state) => {
      const nextUser = { ...state.user, ...updates };
      AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser)).catch(() => {});
      return { user: nextUser };
    });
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

  logout: () => {
    set({ isAuthenticated: false });
    AsyncStorage.removeItem(AUTH_STORAGE_KEY).catch(() => {});
  },

  deleteAccount: () => {
    set({
      user: MOCK_ACCOUNTS.grace,
      isAuthenticated: false,
      isOnboarded: false,
    });
    AsyncStorage.removeItem(AUTH_STORAGE_KEY).catch(() => {});
  },
}));
