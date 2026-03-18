import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, User, Mail, Calendar, Trophy, Activity, Clock, CheckCircle, List } from 'lucide-react'
import { backendService } from '../services/backendService'

export default function UserDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchUserData = async () => {
      if (!id) return
      try {
        setLoading(true)
        const data = await backendService.getProfileById(id)
        setUser(data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [id])

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px] px-4">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      <p className="mt-4 text-gray-600 font-medium text-center">Loading user details...</p>
    </div>
  )

  if (error || !user) {
    return (
      <div className="flex flex-col items-center justify-center h-96 px-4">
        <h2 className="text-xl font-semibold text-red-600 text-center">{error || 'User not found'}</h2>
        <button onClick={() => navigate('/users')} className="mt-4 text-blue-600 hover:underline">
          Back to Users
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6 w-full px-4 sm:px-6 md:px-8 lg:px-12">
      {/* Back Button */}
      <button
        onClick={() => navigate('/users')}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-2"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Users
      </button>

      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 shrink-0">
          {user.avatar_url ? (
            <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover rounded-full" />
          ) : (
            <User className="w-10 h-10" />
          )}
        </div>
        <div className="flex-1 w-full sm:w-auto">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{user.name}</h1>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 mt-2 text-gray-500 text-sm sm:text-base">
            <div className="flex items-center gap-1.5">
              <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>{user.email}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-medium">Joined {new Date(user.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
        <div className="px-4 py-2 bg-green-50 text-green-700 rounded-full text-xs sm:text-sm font-bold border border-green-100 shrink-0">
          ACTIVE
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <StatBox icon={<Trophy className="text-orange-500" />} label="Goal" value={user.category_name} />
        <StatBox icon={<Activity className="text-blue-500" />} label="Streak" value={`${user.current_streak || 0} Days`} />
        <StatBox icon={<CheckCircle className="text-green-500" />} label="Total Challenges Completed" value={`${user.completed_count}`} />
        <StatBox icon={<Clock className="text-purple-500" />} label="Timeline" value={`${user.improvement_timeline_days} Days`} />
      </div>

      {/* Current Info & Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Current Info */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" /> Current Status
          </h3>
          <div className="space-y-3 sm:space-y-4 text-sm sm:text-base">
            <div>
              <p className="text-xs sm:text-sm font-bold text-gray-400 uppercase">Active Challenge</p>
              <p className="font-semibold text-gray-800 mt-0.5">{user.current_challenge_title || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-gray-400 uppercase">Timer Mode</p>
              <p className="font-medium text-gray-700 mt-0.5">{user.timer_mode?.replace(/_/g, ' ') || 'Default'}</p>
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-gray-400 uppercase">Personal Best (TTFW)</p>
              <p className="font-medium text-gray-700 mt-0.5">{user.personal_best_ttfw_seconds ? `${user.personal_best_ttfw_seconds}s` : 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <List className="w-5 h-5 text-purple-600" /> Recent Activity
          </h3>
          <div className="space-y-3 sm:space-y-4">
            {user.recent_challenges?.length > 0 ? (
              user.recent_challenges.map((uc: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between p-2 sm:p-3 rounded-lg bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full ${uc.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'}`} />
                    <span className="text-sm sm:text-base font-medium text-gray-700">{uc.challenges?.title}</span>
                  </div>
                  <span className="text-[10px] sm:text-xs font-bold text-gray-400">
                    {new Date(uc.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm sm:text-base text-gray-400 italic text-center py-6">No activity found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatBox({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col gap-1">
      <div className="flex items-center gap-2 mb-1">{icon}<span className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">{label}</span></div>
      <p className="text-base sm:text-lg font-bold text-gray-900">{value}</p>
    </div>
  )
}