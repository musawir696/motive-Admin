import { supabase } from '../lib/supabaseClient'
import { Challenge } from '../types/database'
import { ChallengeVM } from '../types/viewModels'

export const challengesService = {
  async getChallenges(): Promise<ChallengeVM[]> {
    const { data, error } = await supabase
      .from('challenges')
      .select(`
        id,
        title,
        description,
        icon,
        is_global,
        is_active,
        category_id,
        created_at
      `)
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data as ChallengeVM[]) || []
  },

  async createChallenge(challenge: Partial<Challenge>): Promise<ChallengeVM> {
    const { data, error } = await supabase
      .from('challenges')
      .insert([challenge])
      .select()

    if (error) throw error
    if (!data || data.length === 0) {
      throw new Error('Failed to create challenge: No data returned. Please check RLS policies.')
    }

    return data[0] as ChallengeVM
  },

  async updateChallenge(id: string, updates: Partial<Challenge>): Promise<ChallengeVM> {
    const { data, error } = await supabase
      .from('challenges')
      .update(updates)
      .eq('id', id)
      .select()

    if (error) throw error
    if (!data || data.length === 0) {
      throw new Error('Failed to update challenge: Challenge not found or policy restriction.')
    }

    return data[0] as ChallengeVM
  },

  async archiveChallenge(id: string): Promise<void> {
    const { data, error } = await supabase
      .from('challenges')
      .update({ is_active: false })
      .eq('id', id)
      .select()

    if (error) throw error
    if (!data || data.length === 0) throw new Error('Challenge not found or already archived.')
  },
}

