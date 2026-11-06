import { create } from 'zustand';
import { ChurchEvent } from '../types';
import { mockEvents } from '../mock/events';

interface EventsState {
  events: ChurchEvent[];
  toggleRsvp: (id: string, status: 'going' | 'maybe' | 'none') => void;
  toggleReminder: (id: string) => void;
}

export const useEventsStore = create<EventsState>((set) => ({
  events: mockEvents,

  toggleRsvp: (id, status) => {
    set((state) => ({
      events: state.events.map((e) => (e.id === id ? { ...e, rsvpStatus: status } : e)),
    }));
  },

  toggleReminder: (id) => {
    set((state) => ({
      events: state.events.map((e) => (e.id === id ? { ...e, reminderSet: !e.reminderSet } : e)),
    }));
  },
}));

