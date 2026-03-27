import { supabase } from '../lib/supabaseClient'
import { FeedPost } from '../types/database'

export const feedService = {
  async getFeedPosts(): Promise<FeedPost[]> {
    const { data, error } = await supabase
      .from('feed_posts')
      .select(`
        id,
        user_id,
        post_type,
        challenge_title,
        ttfw_seconds,
        likes_count,
        comments_count,
        badge_id,
        is_active,
        created_at,
        profiles (
          name,
          avatar_url
        )
      `)
      .order('created_at', { ascending: false })

    if (error) throw error

    return (
      (data || []).map((post: any) => ({
        ...post,
        userName: post.profiles?.name || 'Unknown User',
        avatarUrl: post.profiles?.avatar_url,
      })) as FeedPost[]
    )
  },

  async removeFeedPost(id: string): Promise<void> {
    const { data, error } = await supabase
      .from('feed_posts')
      .update({ is_active: false })
      .eq('id', id)
      .select()

    if (error) throw error
    if (!data || data.length === 0) throw new Error('Post not found or already removed.')
  },
}

