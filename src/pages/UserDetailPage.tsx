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
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      <p className="mt-4 text-gray-600 font-medium">Loading user details...</p>
    </div>
  )

  if (error || !user) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <h2 className="text-xl font-semibold text-red-600">{error || 'User not found'}</h2>
        <button onClick={() => navigate('/users')} className="mt-4 text-blue-600 hover:underline">
          Back to Users
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6 w-full px-2 lg:px-4">
      <button
        onClick={() => navigate('/users')}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Users
      </button>

      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
            <User className="w-10 h-10" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
            <div className="flex items-center gap-4 mt-2 text-gray-500">
              <div className="flex items-center gap-1.5">
                <Mail className="w-4 h-4" />
                <span className="text-sm">{user.email}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                <span className="text-sm font-medium">Joined {new Date(user.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          <div className="px-4 py-2 bg-green-50 text-green-700 rounded-full text-xs font-bold border border-green-100">
            ACTIVE
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatBox icon={<Trophy className="text-orange-500" />} label="Goal" value={user.category_name} />
        <StatBox icon={<Activity className="text-blue-500" />} label="Streak" value={`${user.current_streak || 0} Days`} />
        <StatBox icon={<CheckCircle className="text-green-500" />} label="Completed" value={`${user.completed_count}`} />
        <StatBox icon={<Clock className="text-purple-500" />} label="Timeline" value={`${user.improvement_timeline_days} Days`} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Current Info */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" /> Current Status
          </h3>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase">Active Challenge</p>
              <p className="font-semibold text-gray-800 text-lg mt-0.5">{user.current_challenge_title}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase">Timer Mode</p>
              <p className="font-medium text-gray-700 mt-0.5">{user.timer_mode?.replace(/_/g, ' ') || 'Default'}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase">Personal Best (TTFW)</p>
              <p className="font-medium text-gray-700 mt-0.5">{user.personal_best_ttfw_seconds ? `${user.personal_best_ttfw_seconds}s` : 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <List className="w-5 h-5 text-purple-600" /> Recent Activity
          </h3>
          <div className="space-y-3">
            {user.recent_challenges?.map((uc: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${uc.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'}`} />
                  <span className="text-sm font-medium text-gray-700">{uc.challenges?.title}</span>
                </div>
                <span className="text-[10px] font-bold text-gray-400">
                  {new Date(uc.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                </span>
              </div>
            ))}
            {(!user.recent_challenges || user.recent_challenges.length === 0) && (
              <p className="text-sm text-gray-400 italic text-center py-6">No activity found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatBox({ icon, label, value }: { icon: any, label: string, value: string }) {
  return (
    <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-lg font-bold text-gray-900">{value}</p>
    </div>
  )
}
