import { supabase } from '../lib/supabaseClient'
import { Badge } from '../types/database'
import { BadgeVM } from '../types/viewModels'

export const badgesService = {
  async getBadges(): Promise<BadgeVM[]> {
    const { data, error } = await supabase
      .from('badges')
      .select(`
        *,
        challenge_categories (name)
      `)
      .order('name', { ascending: true })

    if (error) throw error
    const rows = (data as any) || []

    return rows.map((b: any) => {
      const categoriesField = b.challenge_categories
      const challengeCategoryName = Array.isArray(categoriesField)
        ? categoriesField?.[0]?.name ?? null
        : categoriesField?.name ?? null

      const base: BadgeVM = {
        id: b.id,
        name: b.name,
        slug: b.slug,
        description: b.description,
        icon: b.icon,
        color: b.color,
        image_url: b.image_url,
        criteria_type: b.criteria_type,
        criteria_value: b.criteria_value,
        is_active: b.is_active,
        category_id: b.category_id,
        min_time: b.min_time,
        max_time: b.max_time,
        created_at: b.created_at,
        updated_at: b.updated_at,
        challengeCategoryName,
      }

      return base
    })
  },

  async createBadge(badge: Partial<Badge>): Promise<BadgeVM> {
    const { data, error } = await supabase
      .from('badges')
      .insert([badge])
      .select()
      .single()

    if (error) throw error
    return data as BadgeVM
  },

  async archiveBadge(id: string): Promise<void> {
    const { data, error } = await supabase
      .from('badges')
      .update({ is_active: false })
      .eq('id', id)
      .select()

    if (error) throw error
    if (!data || data.length === 0) throw new Error('Badge not found or already archived.')
  },
}

