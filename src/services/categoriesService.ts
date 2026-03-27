import { supabase } from '../lib/supabaseClient'
import { ChallengeCategory } from '../types/database'

export const categoriesService = {
  async getCategories(): Promise<ChallengeCategory[]> {
    const { data, error } = await supabase
      .from('challenge_categories')
      .select('id, name, slug, description, color, icon, display_order, is_active')
      .order('display_order', { ascending: true })

    if (error) throw error
    return (data as any) || []
  },

  async createCategory(category: Partial<ChallengeCategory>): Promise<ChallengeCategory> {
    const { data, error } = await supabase
      .from('challenge_categories')
      .insert([category])
      .select()
      .single()

    if (error) throw error
    return data as ChallengeCategory
  },

  async archiveCategory(id: string): Promise<void> {
    const { data, error } = await supabase
      .from('challenge_categories')
      .update({ is_active: false })
      .eq('id', id)
      .select()

    if (error) throw error
    if (!data || data.length === 0) throw new Error('Category not found or already archived.')
  },
}

