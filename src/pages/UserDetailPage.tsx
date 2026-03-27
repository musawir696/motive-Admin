import { useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, User, Mail, Calendar, Trophy, Activity, Clock, CheckCircle } from 'lucide-react'
import { usersService } from '../services/usersService'
import { UserDetailView } from '../types/viewModels'

export default function UserDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState<UserDetailView | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchUserData = async () => {
      if (!id) return
      try {
        setLoading(true)
        const data = await usersService.getProfileById(id)
        setUser(data)
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err)
        setError(message)
      } finally {
        setLoading(false)
      }
    }
    fetchUserData()
  }, [id])

  const getInitial = (name: string | undefined) => {
    if (!name) return 'U'
    return name.charAt(0).toUpperCase()
  }

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 px-2">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gray-900"></div>
      <p className="mt-4 text-gray-600 font-medium text-center">Loading user details...</p>
    </div>
  )

  if (error || !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 px-2">
        <h2 className="text-2xl font-semibold text-red-600 text-center">{error || 'User not found'}</h2>
        <button onClick={() => navigate('/users')} className="mt-6 px-6 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition">
          Back to Users
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-full w-full px-2 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 bg-slate-50 flex flex-col justify-start">
      {/* Back Button */}
      <button
        onClick={() => navigate('/users')}
        className="flex items-center gap-2 text-slate-400 hover:text-slate-600 transition-all duration-200 group mb-4"
      >
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> 
        <span className="text-sm font-medium capitalize">Back to users</span>
      </button>

      {/* Profile Header */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-100/60 p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/40 rounded-full -mr-12 -mt-12 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-50/40 rounded-full -ml-8 -mb-8 blur-2xl"></div>
        
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center shrink-0 shadow-inner border border-slate-100 ring-4 ring-white overflow-hidden">
          {user.avatar_url ? (
            <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover rounded-2xl" />
          ) : (
            <div className="w-full h-full bg-blue-600 flex items-center justify-center rounded-2xl">
              <span className="text-white text-3xl font-bold">{getInitial(user.name)}</span>
            </div>
          )}
        </div>
        
        <div className="flex-1 w-full sm:w-auto relative z-10">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight capitalize">{user.name}</h1>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-2 text-slate-500">
            <div className="flex items-center gap-2 group cursor-default">
              <Mail className="w-4 h-4 text-slate-300 transition-colors group-hover:text-blue-400" />
              <span className="text-sm">{user.email?.toLowerCase()}</span>
            </div>
            <div className="flex items-center gap-2 group cursor-default">
              <Calendar className="w-4 h-4 text-slate-300 transition-colors group-hover:text-blue-400" />
              <span className="text-sm lowercase">Joined {new Date(user.created_at).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            </div>
          </div>
        </div>

        <div className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-xs font-medium border border-emerald-100/50 shrink-0 self-center sm:self-start capitalize">
          Active
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        <StatBox icon={<Trophy className="w-5 h-5" />} label="Goal" value={user.category_name} color="amber" />
        <StatBox icon={<Activity className="w-5 h-5" />} label="Streak" value={`${user.current_streak || 0} days`} color="indigo" />
        <StatBox icon={<CheckCircle className="w-5 h-5" />} label="Total challenges" value={`${user.completed_count}`} color="emerald" />
        <StatBox icon={<Clock className="w-5 h-5" />} label="Improvement timeline" value={`${user.improvement_timeline_days} days`} color="rose" />
      </div>

      {/* Current Status */}
      <div className="mt-6 bg-gradient-to-br from-blue-50 via-blue-100 to-white rounded-3xl shadow-lg border border-blue-100 p-6 sm:p-8 flex flex-col justify-between min-h-[180px]">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-200 ring-4 ring-blue-50">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 capitalize tracking-tight">Current Status</h3>
            <p className="text-sm text-slate-500 font-medium">Real-time user performance metrics</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <InfoItem label="Active Challenge" value={user.current_challenge_title || 'None'} bgColor="bg-blue-50" />
          <InfoItem label="Timer Mode" value={user.timer_mode?.replace(/_/g, ' ') || 'Default'} bgColor="bg-blue-50" />
          <InfoItem label="Personal Best (TTFW)" value={user.personal_best_ttfw_seconds ? `${user.personal_best_ttfw_seconds}s` : 'No record'} bgColor="bg-blue-50" />
        </div>
      </div>
    </div>
  )
}

function StatBox({ icon, label, value, color }: { icon: ReactNode; label: string; value: string; color: string }) {
  const colorClasses: Record<string, string> = {
    amber: 'bg-amber-50 text-amber-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    rose: 'bg-rose-50 text-rose-600',
    blue: 'bg-blue-50 text-blue-600',
  }

  return (
    <div className={`p-4 sm:p-5 rounded-2xl flex flex-col gap-3 shadow-md hover:shadow-lg transition-all duration-300 ${colorClasses[color]}`}>
      <div className="flex items-center gap-2">
        <div className="p-2.5 rounded-xl bg-white shadow">{icon}</div>
      </div>
      <div className="space-y-1">
        <span className="text-[13px] font-medium text-slate-500 capitalize tracking-tight block">{label}</span>
        <p className="text-lg sm:text-xl font-semibold text-slate-800 tracking-tight">{value}</p>
      </div>
    </div>
  )
}

function InfoItem({ label, value, bgColor }: { label: string; value: string; bgColor?: string }) {
  return (
    <div className={`flex flex-col gap-1 p-3 sm:p-4 rounded-2xl ${bgColor || 'bg-white'} shadow-sm border border-transparent hover:border-slate-100 transition-all duration-300`}>
      <p className="text-xs sm:text-sm font-bold text-blue-600 capitalize tracking-widest">{label}</p>
      <p className="text-lg sm:text-xl text-slate-800 font-semibold leading-tight">{value}</p>
    </div>
  )
}