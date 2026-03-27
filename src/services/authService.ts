import { supabase } from '../lib/supabaseClient'

export const authService = {
  async signIn(email: string, password: string) {
    const timestamp = new Date().toISOString()

    // Keeps your current behavior (demo/admin gating). For production-grade security,
    // enforce admin access via Supabase RLS policies instead.
    if (email !== 'admin@test.com') {
      console.log(` [ADMIN LOGIN FAILED] ${timestamp} - Invalid admin email: ${email}`)
      throw new Error('Access denied: Invalid admin email.')
    }

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError) {
      console.log(` [ADMIN LOGIN FAILED] ${timestamp} - ${email} - Error: ${authError.message}`)
      throw authError
    }

    console.log(` [ADMIN LOGIN SUCCESS] ${timestamp} - ${email}`)
    return authData
  },

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async isAdmin(): Promise<boolean> {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return false

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single()

    if (error || !profile) return false
    return profile.is_admin
  },
}

