import { supabase } from '../lib/supabaseClient'

export const appSettingsService = {
  async getAppSettings(): Promise<Record<string, string>> {
    const { data, error } = await supabase
      .from('app_settings')
      .select('key, value')

    if (error) throw error

    return (data || []).reduce((acc: Record<string, string>, curr: any) => {
      acc[curr.key] = curr.value || ''
      return acc
    }, {})
  },

  async updateAppSetting(key: string, value: string): Promise<void> {
    const { error } = await supabase
      .from('app_settings')
      .upsert(
        {
          key,
          value,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'key' },
      )

    if (error) throw error
  },
}

