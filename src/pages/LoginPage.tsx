import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, Mail, Loader2, AlertCircle } from 'lucide-react'
import { authService } from '../services/authService'
import { useStore } from '../store/useStore'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const navigate = useNavigate()
  const setAdmin = useStore((state) => state.setAdmin)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const { user } = await authService.signIn(email, password)
      setAdmin(user)
      navigate('/')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      setError(message || 'Failed to sign in. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/*  Visual/Branding  */}
      <div className="hidden lg:flex lg:w-[60%] relative overflow-hidden bg-indigo-900">
        <img 
          src="/login-bg.png" 
          alt="Motivational Background" 
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-900/90 via-indigo-900/40 to-transparent" />
        
        <div className="relative z-10 flex flex-col justify-center items-center p-12 w-full h-full text-center lg:text-left lg:items-start transition-all duration-700">
            <div className="w-40 h-40 flex items-center justify-center overflow-hidden mb-12 animate-in zoom-in-50 duration-700">
              <img src="/logo.png" alt="Motive Logo" className="w-full h-full object-contain" />
            </div>
          

          <div className="max-w-md">
            <h2 className="text-5xl font-black text-white leading-tight mb-6 tracking-tight">
              Progress Starts<br />
              <span className="text-indigo-400">With Motive</span>
            </h2>
            <p className="text-xl text-indigo-100/80 font-medium leading-relaxed">
              Your personal command center to track growth, manage challenges, and reward every milestone in your community.
            </p>
          </div>

          <div className="absolute bottom-12 left-12 text-indigo-200/50 text-sm font-medium">
            &copy; {new Date().getFullYear()} Motive. All rights reserved.
          </div>
        </div>
      </div>

      {/*  Login Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 lg:p-20 bg-gray-50">
        <div className="w-full max-w-sm">
          {/* Mobile Logo */}
          <div className="lg:hidden flex flex-col items-center mb-10">
            <div className="w-24 h-24 flex items-center justify-center mb-4 overflow-hidden">
              <img src="/logo.png" alt="Motive Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Motive Admin</h1>
          </div>

          <div className="mb-10 text-center lg:text-left">
            <h3 className="text-3xl font-black text-gray-900">Welcome Back</h3>
            <p className="text-gray-500 mt-2 font-medium">Please enter your admin credentials to continue.</p>
          </div>

          {error && (
            <div className="mb-8 flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p className="font-semibold">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400  tracking-[0.2em] ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 transition-all outline-none text-gray-900 font-semibold placeholder:font-medium placeholder:text-gray-400 shadow-sm"
                  placeholder="admin@motive.com"
                />
              </div>
            </div>

           <div className="space-y-2">
            <label 
              htmlFor="password"
              className="text-[10px] font-black text-gray-400 tracking-[0.2em] ml-1 block"
            >
              PASSWORD
            </label>

            <div className="relative group">
              <Lock 
                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors pointer-events-none" 
              />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl 
                          focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 
                          transition-all outline-none text-gray-900 font-semibold 
                          placeholder:font-medium placeholder:text-gray-400 shadow-sm"
                placeholder="••••••••"
              />
            </div>
            <div className="text-right">
              <button
                type="button"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 
                          hover:underline transition-colors"
              >
                Forgot Password?
              </button>
            </div>
          </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-black py-4 rounded-2xl shadow-xl shadow-indigo-100 transition-all duration-300 flex items-center justify-center gap-3 active:scale-[0.98] mt-4"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          <div className="mt-12 pt-8 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400 font-medium">
              Authorized access only. <br />
              All activity is monitored and logged.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
