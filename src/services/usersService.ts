import { supabase } from '../lib/supabaseClient'
import { UserDetailView, UserListItem } from '../types/viewModels'

export const usersService = {
  async getProfiles(): Promise<UserListItem[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        id,
        name,
        email,
        avatar_url,
        updated_at,
        current_streak,
        is_admin,
        main_challenge_category_id,
        total_challenges_completed,
        personal_best_ttfw_seconds,
        is_active,
        challenge_categories!main_challenge_category_id (name),
        user_challenges (
          status,
          assigned_date,
          created_at,
          challenges (title)
        )
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (error) throw error

    const profiles = (data || []).map((p: any) => {
      // Find the latest challenge for the list view
      const sorted = [...(p.user_challenges || [])].sort((a: any, b: any) => {
        const dateA = new Date(a.created_at || a.assigned_date).getTime()
        const dateB = new Date(b.created_at || b.assigned_date).getTime()
        return dateB - dateA
      })

      const latest = sorted[0]
      const status = latest?.status || 'no active challenge'
      const categoryName = (p.challenge_categories as any)?.name

      return {
        ...p,
        challenge_category: status !== 'no active challenge' ? status : categoryName || 'N/A',
      } as UserListItem
    })

    return profiles
  },

  async getProfileById(id: string): Promise<UserDetailView> {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        id,
        name,
        email,
        avatar_url,
        created_at,
        current_streak,
        improvement_timeline_days,
        timer_mode,
        personal_best_ttfw_seconds,
        is_admin,
        main_challenge_category_id,
        total_challenges_completed,
        challenge_categories!main_challenge_category_id (
          name,
          color
        ),
        user_challenges (
          status,
          assigned_date,
          created_at,
          challenges (
            title,
            description
          )
        )
      `)
      .eq('id', id)
      .single()

    if (error) throw error

    const sortedChallenges = [...(data.user_challenges || [])].sort((a: any, b: any) => {
      const dateA = new Date(a.created_at || a.assigned_date).getTime()
      const dateB = new Date(b.created_at || b.assigned_date).getTime()
      return dateB - dateA
    })

    const latestChallenge = sortedChallenges[0]
    const status = latestChallenge?.status || 'no active challenge'

    // Handle nested challenges safely
    const challengeData = latestChallenge?.challenges
    const challengeObj = Array.isArray(challengeData) ? challengeData[0] : challengeData
    const title = (challengeObj as any)?.title

    return {
      ...data,
      current_challenge_title: title ? `${status}: ${title}` : status,
      category_name: (data.challenge_categories as any)?.name || 'N/A',
      completed_count: data.total_challenges_completed || 0,
    } as UserDetailView
  },

  async suspendUser(id: string): Promise<void> {
    const { data, error } = await supabase
      .from('profiles')
      .update({ is_active: false })
      .eq('id', id)
      .select()

    if (error) throw error
    if (!data || data.length === 0) throw new Error('User not found or already suspended.')
  },
}

