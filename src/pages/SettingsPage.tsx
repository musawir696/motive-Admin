import { useState, useEffect } from 'react'
import { Save } from 'lucide-react'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { toast } from 'react-toastify'
import { backendService } from '../services/backendService'

export default function SettingsPage() {
  const [privacyPolicy, setPrivacyPolicy] = useState('')
  const [termsAndConditions, setTermsAndConditions] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const settings = await backendService.getAppSettings()
        if (settings.privacy_policy) setPrivacyPolicy(settings.privacy_policy)
        if (settings.terms_conditions) setTermsAndConditions(settings.terms_conditions)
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
        backendService.updateAppSetting('privacy_policy', privacyPolicy),
        backendService.updateAppSetting('terms_conditions', termsAndConditions)
      ])
      toast.success('Settings saved successfully!')
    } catch (err: any) {
      console.error('Failed to save settings:', err)
      toast.error(err.message || 'Failed to save settings')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 px-4 sm:px-6 md:px-8 lg:px-10 max-w-full">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 sm:p-6 md:p-6 lg:p-8 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">Platform Policies</h3>
            <p className="text-sm sm:text-base text-gray-500 mt-1">Update the content for legal pages.</p>
          </div>
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm sm:text-base font-medium hover:bg-gray-800 transition-colors disabled:opacity-70 shrink-0"
          >
            <Save className="w-4 h-4 sm:w-5 sm:h-5" />
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <div className="p-4 sm:p-6 md:p-6 lg:p-8 space-y-8">
          {/* Privacy Policy */}
          <div className="space-y-2">
            <h4 className="text-sm sm:text-base font-medium text-gray-900">Privacy Policy</h4>
            <div className="h-64 sm:h-72 md:h-80 lg:h-96 w-full">
              <ReactQuill
                theme="snow"
                value={privacyPolicy}
                onChange={setPrivacyPolicy}
                className="h-full"
              />
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Terms and Conditions */}
          <div className="space-y-2">
            <h4 className="text-sm sm:text-base font-medium text-gray-900">Terms and Conditions</h4>
            <div className="h-64 sm:h-72 md:h-80 lg:h-96 w-full">
              <ReactQuill
                theme="snow"
                value={termsAndConditions}
                onChange={setTermsAndConditions}
                className="h-full"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}