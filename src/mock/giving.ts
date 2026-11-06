import { GivingFund, GivingTransaction, RecurringGift } from '../types';

export const GIVING_FUNDS: { id: GivingFund; title: string; description: string }[] = [
  { id: 'Tithe', title: 'Tithe', description: 'Honoring the Lord with the first tenth of your increase.' },
  { id: 'Offering', title: 'Offering', description: 'Free-will love gifts to support ministry needs.' },
  { id: 'Building Fund', title: 'Building Fund', description: 'Expanding our worship facilities and campus projects.' },
  { id: 'First Fruits', title: 'First Fruits', description: 'Consecrating your beginning of year and career increments.' },
  { id: 'Special Seed', title: 'Special Seed', description: 'Targeted faith commitments for specific divine breakthroughs.' },
  { id: 'Thanksgiving', title: 'Thanksgiving', description: 'Celebration offerings of gratitude for answered prayers.' },
  { id: 'Pledge Payment', title: 'Pledge Payment', description: 'Fulfilling previously declared ministry pledges.' },
];

export const mockTransactions: GivingTransaction[] = [
  {
    id: 'tx-1',
    reference: 'EKK-TX-892410',
    receiptNumber: 'REC-2026-0842',
    fund: 'Tithe',
    amount: 50000,
    date: '08 Nov 2026, 10:14 AM',
    status: 'Successful',
    paymentMethod: 'Debit Card (••• 4242)',
    provider: 'Paystack',
    donorName: 'Grace Adeyemi',
  },
  {
    id: 'tx-2',
    reference: 'EKK-TX-771923',
    receiptNumber: 'REC-2026-0791',
    fund: 'Building Fund',
    amount: 100000,
    date: '01 Nov 2026, 09:42 AM',
    status: 'Successful',
    paymentMethod: 'Bank Transfer (Access Bank)',
    provider: 'Flutterwave',
    donorName: 'Grace Adeyemi',
  },
  {
    id: 'tx-3',
    reference: 'EKK-TX-664109',
    receiptNumber: 'REC-2026-0644',
    fund: 'Offering',
    amount: 20000,
    date: '25 Oct 2026, 11:02 AM',
    status: 'Successful',
    paymentMethod: 'Debit Card (••• 4242)',
    provider: 'Paystack',
    donorName: 'Grace Adeyemi',
  },
  {
    id: 'tx-4',
    reference: 'EKK-TX-551208',
    receiptNumber: 'REC-2026-0518',
    fund: 'Tithe',
    amount: 250000,
    date: '18 Oct 2026, 08:50 AM',
    status: 'Successful',
    paymentMethod: 'Bank Transfer (Zenith Bank)',
    provider: 'Bank Transfer',
    donorName: 'Grace Adeyemi',
  },
];

export const mockRecurringGifts: RecurringGift[] = [
  {
    id: 'rec-1',
    fund: 'Tithe',
    amount: 50000,
    frequency: 'Monthly',
    nextDate: '01 Dec 2026',
    status: 'Active',
  },
  {
    id: 'rec-2',
    fund: 'Building Fund',
    amount: 25000,
    frequency: 'Monthly',
    nextDate: '01 Dec 2026',
    status: 'Active',
  },
];

