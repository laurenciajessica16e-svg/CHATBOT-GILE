import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type MoodScore = 1 | 2 | 3 | 4 | 5;

export interface MoodLog {
  id: string;
  date: string; // ISO format string
  score: MoodScore;
  emoji: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  time: string; // ISO format string or just HH:mm
}

export interface User {
  name: string;
  avatar: string | null;
}

export interface AppStore {
  // State
  moodLogs: MoodLog[];
  chatHistory: ChatMessage[];
  user: User;
  isCrisisMode: boolean;
  dailyQuote: string | null;
  activeFilter: string;

  // Actions
  addMoodLog: (log: Omit<MoodLog, 'id'>) => void;
  addMessage: (msg: Omit<ChatMessage, 'id'>) => void;
  clearChat: () => void;
  clearMoodLogs: () => void;
  setUser: (user: Partial<User>) => void;
  setCrisisMode: (val: boolean) => void;
  setDailyQuote: (quote: string | null) => void;
  setActiveFilter: (filter: string) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      // Initial State
      moodLogs: [],
      chatHistory: [],
      user: { name: 'Sobat MindSpace', avatar: null },
      isCrisisMode: false,
      dailyQuote: null,
      activeFilter: 'Semua',

      // Actions
      addMoodLog: (log) =>
        set((state) => ({
          moodLogs: [
            ...state.moodLogs,
            { ...log, id: Math.random().toString(36).substring(2, 9) },
          ],
        })),

      addMessage: (msg) =>
        set((state) => {
          // Add new message and keep history up to a reasonable limit (e.g., 100)
          const newHistory = [
            ...state.chatHistory,
            { ...msg, id: Math.random().toString(36).substring(2, 9) },
          ];
          if (newHistory.length > 100) {
            newHistory.shift(); // Remove oldest message if over limit
          }
          return { chatHistory: newHistory };
        }),

      clearChat: () => set({ chatHistory: [] }),

      clearMoodLogs: () => set({ moodLogs: [] }),

      setUser: (userUpdates) =>
        set((state) => ({
          user: { ...state.user, ...userUpdates },
        })),

      setCrisisMode: (val) => set({ isCrisisMode: val }),

      setDailyQuote: (quote) => set({ dailyQuote: quote }),

      setActiveFilter: (filter) => set({ activeFilter: filter }),
    }),
    {
      name: 'mindspace-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // We might not want to persist crisis mode state between app restarts
      partialize: (state) => ({
        moodLogs: state.moodLogs,
        chatHistory: state.chatHistory,
        user: state.user,
        dailyQuote: state.dailyQuote,
      }),
    }
  )
);
