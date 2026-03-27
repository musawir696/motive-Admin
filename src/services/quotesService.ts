import { supabase } from '../lib/supabaseClient'
import { QuoteVM } from '../types/viewModels'

export const quotesService = {
  async getQuotes(): Promise<QuoteVM[]> {
    const { data, error } = await supabase
      .from('motivational_quotes')
      .select('id, content, author, is_active, created_at')
      .order('created_at', { ascending: false })

    if (error) throw error
    return (data as any) || []
  },

  async createQuote(quote: {
    content: string
    author?: string
    is_active: boolean
  }): Promise<QuoteVM> {
    const { data, error } = await supabase
      .from('motivational_quotes')
      .insert([quote])
      .select()
      .single()

    if (error) throw error
    return data as QuoteVM
  },

  async archiveQuote(id: string): Promise<void> {
    const { data, error } = await supabase
      .from('motivational_quotes')
      .update({ is_active: false })
      .eq('id', id)
      .select()

    if (error) throw error
    if (!data || data.length === 0) throw new Error('Quote not found or already archived.')
  },
}

