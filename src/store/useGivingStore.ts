import { create } from 'zustand';
import { GivingFund, GivingTransaction, RecurringGift } from '../types';
import { mockTransactions, mockRecurringGifts } from '../mock/giving';
import * as api from '../services/endpoints';

interface GivingState {
  selectedFund: GivingFund;
  amount: number;
  transactions: GivingTransaction[];
  recurringGifts: RecurringGift[];
  isProcessingPayment: boolean;

  // Actions
  setSelectedFund: (fund: GivingFund) => void;
  setAmount: (amt: number) => void;
  processDemoPayment: (details: {
    fund: GivingFund;
    amount: number;
    provider: 'Paystack' | 'Flutterwave' | 'Bank Transfer';
    paymentMethod: string;
    donorName: string;
  }) => Promise<GivingTransaction>;
  cancelRecurringGift: (id: string) => void;
  addRecurringGift: (fund: GivingFund, amount: number, frequency: 'Weekly' | 'Monthly' | 'Bi-Weekly') => void;
}

export const useGivingStore = create<GivingState>((set, get) => ({
  selectedFund: 'Tithe',
  amount: 50000,
  transactions: mockTransactions,
  recurringGifts: mockRecurringGifts,
  isProcessingPayment: false,

  setSelectedFund: (fund: GivingFund) => set({ selectedFund: fund }),
  setAmount: (amt: number) => set({ amount: amt }),

  processDemoPayment: async (details) => {
    set({ isProcessingPayment: true });
    
    // Simulate payment processing time (1.5 seconds)
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const dateFormatted = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newTx: GivingTransaction = {
      id: `tx-${Date.now()}`,
      reference: `EKK-TX-${randomSuffix}`,
      receiptNumber: `REC-2026-${randomSuffix.toString().slice(0, 4)}`,
      fund: details.fund,
      amount: details.amount,
      date: dateFormatted,
      status: 'Successful',
      paymentMethod: details.paymentMethod,
      provider: details.provider,
      donorName: details.donorName,
    };

    set((state) => ({
      transactions: [newTx, ...state.transactions],
      isProcessingPayment: false,
    }));

    // Sync transaction to church MySQL database in background
    api.submitGiving({
      amount: details.amount,
      category: details.fund,
      paymentMethod: details.paymentMethod,
      donorName: details.donorName,
    }).catch((err) => {
      console.warn('[useGivingStore] Could not sync giving to backend MySQL:', err?.message);
    });

    return newTx;
  },

  cancelRecurringGift: (id: string) => {
    set((state) => ({
      recurringGifts: state.recurringGifts.filter((g) => g.id !== id),
    }));
  },

  addRecurringGift: (fund, amount, frequency) => {
    const newGift: RecurringGift = {
      id: `rec-${Date.now()}`,
      fund,
      amount,
      frequency,
      nextDate: '01 Dec 2026',
      status: 'Active',
    };
    set((state) => ({
      recurringGifts: [newGift, ...state.recurringGifts],
    }));
  },
}));

