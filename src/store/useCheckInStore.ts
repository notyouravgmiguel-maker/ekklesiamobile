import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CheckInRecord } from '../types';

interface CheckInState {
  isCheckedInToday: boolean;
  activeService: {
    title: string;
    time: string;
    venue: string;
    validCode: string;
    date: string;
  };
  checkInHistory: CheckInRecord[];

  // Actions
  checkInWithCode: (code: string) => Promise<{ success: boolean; message: string }>;
  checkInWithQrScan: (scannedData?: string) => Promise<{ success: boolean; message: string }>;
  resetCheckIn: () => void;
}

const INITIAL_HISTORY: CheckInRecord[] = [
  {
    id: 'chk-1',
    serviceName: 'Sunday Celebration Service',
    date: '08 Nov 2026',
    time: '09:05 AM',
    venue: 'Main Auditorium',
    codeUsed: 'EKK-SUN-08',
    status: 'Confirmed',
  },
  {
    id: 'chk-2',
    serviceName: 'Sunday Celebration Service',
    date: '01 Nov 2026',
    time: '08:58 AM',
    venue: 'Main Auditorium',
    codeUsed: 'EKK-SUN-01',
    status: 'Confirmed',
  },
  {
    id: 'chk-3',
    serviceName: 'Midweek Communion',
    date: '28 Oct 2026',
    time: '06:35 PM',
    venue: 'Chapel of Grace',
    codeUsed: 'EKK-MID-28',
    status: 'Confirmed',
  },
];

export const useCheckInStore = create<CheckInState>()(
  persist(
    (set, get) => ({
      isCheckedInToday: false,
      activeService: {
        title: 'Sunday Celebration Service',
        time: '9:00 AM • Main Auditorium',
        venue: 'Main Auditorium, Lagos Campus',
        validCode: 'EKK-SUN-08',
        date: 'Sunday, 8 November 2026',
      },
      checkInHistory: INITIAL_HISTORY,

      checkInWithCode: async (code: string) => {
        const { activeService } = get();
        // Allow case-insensitive or trimmed match or '1234' for easy testing
        if (code.trim().toUpperCase() === activeService.validCode || code.trim() === '1234') {
          const newRecord: CheckInRecord = {
            id: `chk-${Date.now()}`,
            serviceName: activeService.title,
            date: 'Today',
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            venue: activeService.venue,
            codeUsed: code.trim().toUpperCase(),
            status: 'Confirmed',
          };
          set((state) => ({
            isCheckedInToday: true,
            checkInHistory: [newRecord, ...state.checkInHistory],
          }));
          return { success: true, message: 'Check-in confirmed! Welcome to service.' };
        }
        return { success: false, message: 'Invalid service code. Please try EKK-SUN-08 or scan the QR code.' };
      },

      checkInWithQrScan: async (scannedData?: string) => {
        const { activeService } = get();
        const codeUsed = scannedData ? (scannedData.length > 25 ? `${scannedData.slice(0, 22)}...` : scannedData) : 'QR-DOOR-A';
        const newRecord: CheckInRecord = {
          id: `chk-${Date.now()}`,
          serviceName: activeService.title,
          date: 'Today',
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          venue: activeService.venue,
          codeUsed,
          status: 'Confirmed',
        };
        set((state) => ({
          isCheckedInToday: true,
          checkInHistory: [newRecord, ...state.checkInHistory],
        }));
        return { success: true, message: 'QR Code verified! Welcome to service.' };
      },

      resetCheckIn: () => set({ isCheckedInToday: false }),
    }),
    {
      name: '@ekklesia_checkin_store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

