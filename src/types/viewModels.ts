export type UserListItem = {
  id: string
  name: string
  email: string
  avatar_url?: string | null
  updated_at?: string | null
  current_streak?: number | null
  total_challenges_completed?: number | null
  personal_best_ttfw_seconds?: number | null
  main_challenge_category_id?: string | null
  is_admin: boolean
  is_active?: boolean | null
  challenge_category: string
}

export type UserDetailView = {
  id: string
  name: string
  email: string
  avatar_url?: string | null
  created_at?: string | null
  timer_mode?: 'tap_to_start' | 'fixed_time' | string | null
  improvement_timeline_days?: number | null
  current_streak?: number | null
  personal_best_ttfw_seconds?: number | null
  current_challenge_title?: string
  category_name?: string
  completed_count?: number
}

export type ChallengeVM = {
  id: string
  title: string
  description?: string | null
  icon: string
  category_id: string
  is_global?: boolean | null
  is_active?: boolean | null
  created_at?: string | null
}

export type QuoteVM = {
  id: string
  content: string
  author?: string | null
  is_active: boolean
  created_at?: string | null
}

export type BadgeVM = {
  id: string
  name: string
  slug: string
  description?: string | null
  icon: string
  color: string
  image_url?: string | null
  criteria_type: 'first_challenge' | 'streak' | 'total_challenges' | 'challenges_per_week' | 'challenges_per_month' | 'personal_best'
  criteria_value: number
  is_active: boolean
  category_id?: string | null
  min_time?: number | null
  max_time?: number | null
  created_at?: string | null
  updated_at?: string | null
  challengeCategoryName?: string | null
}

export type DashboardActivityPoint = {
  name: string
  completed: number
  active: number
}

export type DashboardCategoryPoint = {
  name: string
  value: number
  color: string
}

