import { create } from 'zustand'
import type { User as SupabaseUser } from '@supabase/supabase-js'

export interface User {
  id: string
  name: string
  email: string
  challengeCategory: string
  streak: number
  lastActive: string
  totalChallengesCompleted: number
  avgCompletionTime: string
  challengesByCategory: Record<string, number>
}

export interface Category {
  id: string
  name: string
  color: string
}

export interface Challenge {
  id: string
  categoryId: string
  title: string
  icon: string
  minTime: number 
}

export interface Quote {
  id: string
  text: string
  author: string
}

export interface Post {
  id: string
  userName: string
  challengeTitle: string
  ttfw: string
  badge?: string
  date: string
  likes: number
}

interface StoreState {
  users: User[]
  categories: Category[]
  challenges: Challenge[]
  quotes: Quote[]
  posts: Post[]
  admin: SupabaseUser | null
  
  setUsers: (users: User[]) => void
  setAdmin: (admin: SupabaseUser | null) => void
  addCategory: (category: Category) => void
  deleteCategory: (id: string) => void
  addChallenge: (challenge: Challenge) => void
  deleteChallenge: (id: string) => void
  addQuote: (quote: Quote) => void
  deleteQuote: (id: string) => void
  deletePost: (id: string) => void
}

export const useStore = create<StoreState>((set) => ({
  users: [
    
  ],
  categories: [],
  challenges: [],
  quotes: [],
  posts: [],
  admin: null,

  setAdmin: (admin) => set({ admin }),
  setUsers: (users) => set({ users }),
  addCategory: (category) => set((state) => ({ categories: [...state.categories, category] })),
  deleteCategory: (id) => set((state) => ({ categories: state.categories.filter((c) => c.id !== id) })),
  addChallenge: (challenge) => set((state) => ({ challenges: [...state.challenges, challenge] })),
  deleteChallenge: (id) => set((state) => ({ challenges: state.challenges.filter((c) => c.id !== id) })),
  addQuote: (quote) => set((state) => ({ quotes: [...state.quotes, quote] })),
  deleteQuote: (id) => set((state) => ({ quotes: state.quotes.filter((q) => q.id !== id) })),
  deletePost: (id) => set((state) => ({ posts: state.posts.filter((p) => p.id !== id) })),
}))
