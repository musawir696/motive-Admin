import { supabase } from '../lib/supabaseClient';
import { 
  Profile, 
  Challenge, 
  ChallengeCategory, 
  Badge, 
  FeedPost, 
  DailyActivity 
} from '../types/database';

export const backendService = {
  async getProfiles(): Promise<Profile[]> {
    
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        id, name, email, avatar_url, updated_at, current_streak, is_admin, main_challenge_category_id, total_challenges_completed, personal_best_ttfw_seconds, is_active,
        challenge_categories!main_challenge_category_id (
          name
        ),
        user_challenges (
          status,
          assigned_date,
          created_at,
          challenges (
            title
          )
        )
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    
    if (error) throw error;

   
    const profiles = (data || []).map((p: any) => {
      // Find the latest challenge for the list view
      const sorted = [...(p.user_challenges || [])].sort((a, b) => {
        const dateA = new Date(a.created_at || a.assigned_date).getTime();
        const dateB = new Date(b.created_at || b.assigned_date).getTime();
        return dateB - dateA;
      });

      const latest = sorted[0];
      const status = latest?.status || 'no active challenge';
      const categoryName = (p.challenge_categories as any)?.name;

      return {
        ...p,
        challenge_category: status !== 'no active challenge' ? status : (categoryName || 'N/A')
      };
    });

    return profiles;
  },

  async getProfileById(id: string): Promise<any> {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        id, name, email, avatar_url, created_at, current_streak, improvement_timeline_days, timer_mode, personal_best_ttfw_seconds, is_admin, main_challenge_category_id, total_challenges_completed,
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
      .single();
    
    if (error) throw error;

    
    // Find the latest challenge 
    const sortedChallenges = [...(data.user_challenges || [])].sort((a, b) => {
      const dateA = new Date(a.created_at || a.assigned_date).getTime();
      const dateB = new Date(b.created_at || b.assigned_date).getTime();
      return dateB - dateA; // Latest first
    });

    const latestChallenge = sortedChallenges[0];
    const status = latestChallenge?.status || 'no active challenge';
    
    // Handle nested challenges safely
    const challengeData = latestChallenge?.challenges;
    const challengeObj = Array.isArray(challengeData) ? challengeData[0] : challengeData;
    const title = (challengeObj as any)?.title;
    
    return {
      ...data,
      current_challenge_title: title ? `${status}: ${title}` : status,
      category_name: (data.challenge_categories as any)?.name || 'N/A',
      completed_count: data.total_challenges_completed || 0
    };
  },

  async getCategories(): Promise<ChallengeCategory[]> {
    const { data, error } = await supabase
      .from('challenge_categories')
      .select('id, name, slug, description, color, icon, display_order, is_active')
      .order('display_order', { ascending: true });
    
    if (error) throw error;
    return (data as any) || [];
  },

  async getAppSettings(): Promise<Record<string, string>> {
    const { data, error } = await supabase
      .from('app_settings')
      .select('key, value');
    
    if (error) throw error;
    
    return (data || []).reduce((acc: any, curr: any) => {
      acc[curr.key] = curr.value || '';
      return acc;
    }, {});
  },

  async updateAppSetting(key: string, value: string): Promise<void> {
    const { error } = await supabase
      .from('app_settings')
      .upsert({ 
        key, 
        value, 
        updated_at: new Date().toISOString() 
      }, { onConflict: 'key' });
    
    if (error) throw error;
  },

  async getChallenges(): Promise<any[]> {
    const { data, error } = await supabase
      .from('challenges')
      .select(`
        id, title, description, icon, is_global, is_active, category_id, created_at
      `)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async getBadges(): Promise<Badge[]> {
    const { data, error } = await supabase
      .from('badges')
      .select('id, name, slug, description, icon, image_url, criteria_type, criteria_value, is_active')
      .order('name', { ascending: true });
    
    if (error) throw error;
    return (data as any) || [];
  },

  async getFeedPosts(): Promise<FeedPost[]> {
    const { data, error } = await supabase
      .from('feed_posts')
      .select(`
        id, user_id, post_type, challenge_title, ttfw_seconds, likes_count, comments_count, badge_id, is_active, created_at,
        profiles (
          name,
          avatar_url
        )
      `)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    
    // Map the fields from the join to the flat view object
    return (data || []).map((post: any) => ({
      ...post,
      userName: post.profiles?.name || 'Unknown User',
      avatarUrl: post.profiles?.avatar_url
    }));
  },

  async getDailyActivity(): Promise<DailyActivity[]> {
    const { data, error } = await supabase
      .from('daily_activity')
      .select('id, user_id, activity_date, challenges_completed, challenges_assigned, first_ttfw_seconds, first_completed_at, streak_maintained, created_at, updated_at')
      .order('activity_date', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async getQuotes(): Promise<any[]> {
    const { data, error } = await supabase
      .from('motivational_quotes')
      .select('id, content, author, is_active, created_at')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async createCategory(category: Partial<ChallengeCategory>): Promise<ChallengeCategory> {
    const { data, error } = await supabase
      .from('challenge_categories')
      .insert([category])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async createChallenge(challenge: Partial<Challenge>): Promise<Challenge> {
    const { data, error } = await supabase
      .from('challenges')
      .insert([challenge])
      .select();
    
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to create challenge: No data returned. Please check RLS policies.');
    return data[0];
  },

  async updateChallenge(id: string, updates: Partial<Challenge>): Promise<Challenge> {
    const { data, error } = await supabase
      .from('challenges')
      .update(updates)
      .eq('id', id)
      .select();
    
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Failed to update challenge: Challenge not found or policy restriction.');
    return data[0];
  },

  async archiveChallenge(id: string): Promise<void> {
    const { data, error } = await supabase
      .from('challenges')
      .update({ is_active: false })
      .eq('id', id)
      .select();
    
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Challenge not found or already archived.');
  },

  async archiveBadge(id: string): Promise<void> {
    const { data, error } = await supabase
      .from('badges')
      .update({ is_active: false })
      .eq('id', id)
      .select();
    
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Badge not found or already archived.');
  },

  async removeFeedPost(id: string): Promise<void> {
    const { data, error } = await supabase
      .from('feed_posts')
      .update({ is_active: false })
      .eq('id', id)
      .select();
    
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Post not found or already removed.');
  },

  async suspendUser(id: string): Promise<void> {
    const { data, error } = await supabase
      .from('profiles')
      .update({ is_active: false })
      .eq('id', id)
      .select();
    
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('User not found or already suspended.');
  },

  async archiveCategory(id: string): Promise<void> {
    const { data, error } = await supabase
      .from('challenge_categories')
      .update({ is_active: false })
      .eq('id', id)
      .select();
    
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Category not found or already archived.');
  },

  async archiveQuote(id: string): Promise<void> {
    const { data, error } = await supabase
      .from('motivational_quotes')
      .update({ is_active: false })
      .eq('id', id)
      .select();
    
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('Quote not found or already archived.');
  },

  async createQuote(quote: any): Promise<any> {
    const { data, error } = await supabase
      .from('motivational_quotes')
      .insert([quote])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async createBadge(badge: Partial<Badge>): Promise<Badge> {
    const { data, error } = await supabase
      .from('badges')
      .insert([badge])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

 async signIn(email: string, password: string) {
  const timestamp = new Date().toISOString();

  // Only allow the specific admin email
  if (email !== 'admin@test.com') {
    console.log(` [ADMIN LOGIN FAILED] ${timestamp} - Invalid admin email: ${email}`);
    throw new Error('Access denied: Invalid admin email.');
  }

  // Sign in with Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError) {
    console.log(` [ADMIN LOGIN FAILED] ${timestamp} - ${email} - Error: ${authError.message}`);
    throw authError;
  }

  // Successful login
  console.log(` [ADMIN LOGIN SUCCESS] ${timestamp} - ${email}`);

  return authData;
},
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async isAdmin(): Promise<boolean> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single();

    if (error || !profile) return false;
    return profile.is_admin;
  }
};
