import { useState, useEffect } from 'react'
import { Save } from 'lucide-react'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { toast } from 'react-toastify'
import { appSettingsService } from '../services/appSettingsService'

export default function SettingsPage() {
  const [privacyPolicy, setPrivacyPolicy] = useState('')
  const [termsAndConditions, setTermsAndConditions] = useState('')
  const [helpSupportText, setHelpSupportText] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const settings = await appSettingsService.getAppSettings()
        if (settings.privacy_policy !== undefined) setPrivacyPolicy(settings.privacy_policy)
        if (settings.terms_conditions !== undefined) setTermsAndConditions(settings.terms_conditions)
        if (settings.help_support_text !== undefined) setHelpSupportText(settings.help_support_text)
      } catch (err) {
        console.error('Failed to fetch settings:', err)
      }
    }
    fetchSettings()
  }, [])

  const handleSave = async () => {
    setLoading(true)
    try {
      await Promise.all([
        appSettingsService.updateAppSetting('privacy_policy', privacyPolicy),
        appSettingsService.updateAppSetting('terms_conditions', termsAndConditions),
        appSettingsService.updateAppSetting('help_support_text', helpSupportText),
      ])
      toast.success('Settings saved successfully!')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      console.error('Failed to save settings:', err)
      toast.error(message || 'Failed to save settings')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 px-4 sm:px-6 md:px-8 lg:px-10 max-w-full pb-10">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 sm:p-6 md:p-6 lg:p-8 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">Platform Content</h3>
            <p className="text-sm sm:text-base text-gray-500 mt-1">Update legal pages and support content.</p>
          </div>
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex items-center gap-2 bg-gray-900 text-white px-6 py-2.5 rounded-lg text-sm sm:text-base font-bold hover:bg-gray-800 transition-all active:scale-95 disabled:opacity-70 shrink-0 shadow-lg shadow-gray-200"
          >
            <Save className="w-4 h-4 sm:w-5 sm:h-5" />
            {loading ? 'Saving...' : 'Save All Changes'}
          </button>
        </div>

        <div className="p-4 sm:p-6 md:p-6 lg:p-8 space-y-12">
          {/* Privacy Policy */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
              <h4 className="text-base sm:text-lg font-bold text-gray-900">Privacy Policy</h4>
            </div>
            <div className="h-64 sm:h-72 md:h-80 lg:h-96 w-full">
              <ReactQuill
                theme="snow"
                value={privacyPolicy}
                onChange={setPrivacyPolicy}
                className="h-full rounded-xl overflow-hidden border-gray-200"
              />
            </div>
          </div>

          <div className="pt-8 sm:pt-4"></div>

          {/* Terms and Conditions */}
          <div className="space-y-3">
             <div className="flex items-center gap-2">
              <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
              <h4 className="text-base sm:text-lg font-bold text-gray-900">Terms and Conditions</h4>
            </div>
            <div className="h-64 sm:h-72 md:h-80 lg:h-96 w-full">
              <ReactQuill
                theme="snow"
                value={termsAndConditions}
                onChange={setTermsAndConditions}
                className="h-full rounded-xl overflow-hidden border-gray-200"
              />
            </div>
          </div>

          <div className="pt-8 sm:pt-4"></div>

          <hr className="border-gray-100" />

           {/* Help & Support */}
           <div className="space-y-3">
             <div className="flex items-center gap-2">
              <div className="w-1.5 h-6 bg-emerald-600 rounded-full"></div>
              <h4 className="text-base sm:text-lg font-bold text-gray-900">Help & Support</h4>
            </div>
             <p className="text-sm text-gray-500 mb-2">This content will be shown to users in the mobile app support section.</p>
            <div className="h-64 sm:h-72 md:h-80 lg:h-96 w-full">
              <ReactQuill
                theme="snow"
                value={helpSupportText}
                onChange={setHelpSupportText}
                className="h-full rounded-xl overflow-hidden border-gray-200"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}