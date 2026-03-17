import { useState, useEffect } from 'react'
import { Plus, Trash2, RefreshCw, Users, Clock, CheckCircle2 } from 'lucide-react'
import { backendService } from '../../services/backendService'
import { ChallengeCategory } from '../../types/database'

export default function Challenges() {
  const [challenges, setChallenges] = useState<any[]>([])
  const [categories, setCategories] = useState<ChallengeCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Add Form
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [newIcon, setNewIcon] = useState('check_circle')
  const [catId, setCatId] = useState('')

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [challengesData, categoriesData] = await Promise.all([
        backendService.getChallenges(),
        backendService.getCategories()
      ])
      setChallenges(challengesData)
      setCategories(categoriesData)
      if (categoriesData.length > 0) setCatId(categoriesData[0].id)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAdd = async () => {
    if (!title.trim() || !catId) return
    setLoading(true)
    try {
      await backendService.createChallenge({
        category_id: catId,
        title,
        description,
        icon: newIcon || 'check_circle',
        created_by_admin: true,
        is_global: true,
        is_active: true
      })

      await fetchData()

      setTitle('')
      setDescription('')
      setNewIcon('check_circle')
      setShowForm(false)
    } catch (err: any) {
      alert('Failed to add challenge: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Predefined Challenges</h3>
          <p className="text-xs text-gray-500 mt-0.5">Manage the challenges available for users in the app.</p>
        </div>

        <div className="flex gap-2 h-fit">
          <button onClick={fetchData} className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-all border border-blue-600 shadow-sm"
          >
            <Plus className="w-4 h-4" /> {showForm ? 'Cancel' : 'Add Challenge'}
          </button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg">
          {error}
        </div>
      )}

      {/* ADD FORM */}
      {showForm && (
        <div className="bg-gray-50 border border-gray-100 p-6 rounded-xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5 md:col-span-1">
              <label className="text-xs font-bold text-gray-500 uppercase font-mono">Category</label>
              <select
                value={catId}
                onChange={(e) => setCatId(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white cursor-pointer"
              >
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-bold text-gray-500 uppercase font-mono">Challenge Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Morning Meditation"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-medium text-gray-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
             <div className="space-y-1.5 md:col-span-1">
              <label className="text-xs font-bold text-gray-500 uppercase font-mono">Icon</label>
              <input
                type="text"
                value={newIcon}
                onChange={(e) => setNewIcon(e.target.value)}
                placeholder="activity"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-1.5 md:col-span-3">
              <label className="text-xs font-bold text-gray-500 uppercase font-mono">Description (Optional)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide more context..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-700 font-medium"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleAdd}
              disabled={loading || !title.trim()}
              className="bg-blue-600 text-white px-8 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:bg-blue-300 shadow-lg shadow-blue-100 transition-all active:scale-95"
            >
              {loading ? 'Saving...' : 'Create Challenge'}
            </button>
          </div>
        </div>
      )}

      {/* LIST */}
      <div className="space-y-4">
        {loading && challenges.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-500 font-medium">Loading challenges...</p>
          </div>
        ) : (
          challenges.map((challenge) => {
            const cat = categories.find(c => c.id === challenge.category_id)
            return (
              <div
                key={challenge.id}
                className="flex flex-col md:flex-row md:items-center justify-between p-5 border border-gray-100 rounded-xl hover:bg-gray-50/50 hover:shadow-sm transition-all group relative bg-white"
              >
                <div className="flex items-start gap-1 flex-1">
                  <div className="min-w-0 pr-4 w-full">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-gray-900 truncate">{challenge.title}</h4>
                      <span 
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border"
                        style={{ color: cat?.color, borderColor: `${cat?.color}30`, backgroundColor: `${cat?.color}05` }}
                      >
                        {cat?.name || 'Unknown'}
                      </span>
                      {!challenge.is_active && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 uppercase tracking-wider border border-red-200">
                          Inactive
                        </span>
                      )}
                    </div>
                    {challenge.description && (
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2 pr-6">{challenge.description}</p>
                    )}
                    
                    {/* STATS ROW */}
                    <div className="flex items-center gap-4 mt-3 flex-wrap">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium whitespace-nowrap">
                        <Users className="w-3.5 h-3.5 text-blue-400" />
                        <span><span className="text-gray-700 font-bold">{challenge.stats?.participants || 0}</span> Users</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                        <span><span className="text-gray-700 font-bold">{challenge.stats?.completionRate || 0}%</span> Won</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium whitespace-nowrap">
                        <Clock className="w-3.5 h-3.5 text-orange-400" />
                        <span>Avg. <span className="text-gray-700 font-bold">{challenge.stats?.avgTtfw || 0}s</span></span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-0 border-gray-50 shrink-0">
                  <button className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 active:scale-90">
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button className="text-xs font-bold text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors active:scale-95 border border-transparent hover:border-blue-100">
                    Edit
                  </button>
                </div>
              </div>
            )
          })
        )}

        {challenges.length === 0 && !loading && (
          <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
            <p className="text-gray-400 font-medium">No challenges found</p>
            <button onClick={() => setShowForm(true)} className="mt-2 text-blue-600 font-semibold text-sm hover:underline">
              Create your first challenge
            </button>
          </div>
        )}
      </div>
    </div>
  )
}