import { supabase } from '../lib/supabaseClient'
import { DailyActivity } from '../types/database'

export const analyticsService = {
  async getDailyActivity(): Promise<DailyActivity[]> {
    const { data, error } = await supabase
      .from('daily_activity')
      .select(
        'id, user_id, activity_date, challenges_completed, challenges_assigned, first_ttfw_seconds, first_completed_at, streak_maintained, created_at, updated_at',
      )
      .order('activity_date', { ascending: false })

    if (error) throw error
    return (data as any) || []
  },
}

