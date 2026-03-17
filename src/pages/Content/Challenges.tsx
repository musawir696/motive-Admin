import { useState, useEffect } from 'react'
import { Plus, Trash2, RefreshCw } from 'lucide-react'
import { backendService } from '../../services/backendService'
import { ChallengeCategory, Challenge } from '../../types/database'

export default function Challenges() {
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [categories, setCategories] = useState<ChallengeCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Add Form
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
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
        icon: 'check_circle',
        created_by_admin: true,
        is_global: true,
        is_active: true
      })
      await fetchData()
      setTitle('')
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
        <h3 className="text-lg font-semibold text-gray-900">Predefined Challenges</h3>

        <div className="flex gap-2">
          <button onClick={fetchData} className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
      </div>

      {/* ADD FORM */}
      {showForm && (
        <div className="flex gap-2 bg-gray-50 p-4 rounded-lg mt-2">
          <select
            value={catId}
            onChange={(e) => setCatId(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
          >
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Challenge Title"
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm w-64"
          />

          <button
            onClick={handleAdd}
            className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      )}

      {/* LIST */}
      {loading ? (
        <div className="py-10 text-center text-gray-500 font-medium">Loading challenges...</div>
      ) : error ? (
        <div className="py-10 text-center text-red-500">Error: {error}</div>
      ) : (
        <div className="space-y-2">
          {challenges.map((challenge) => {
            const cat = categories.find(c => c.id === challenge.category_id)
            return (
              <div
                key={challenge.id}
                className="flex justify-between items-center p-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 group"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">⭐</span>
                  <div>
                    <p className="font-medium text-gray-900">{challenge.title}</p>
                    <div className="flex gap-2 text-xs text-gray-500">
                      <span className="text-blue-600 font-medium">{cat?.name || 'Unknown'}</span>
                    </div>
                  </div>
                </div>
                <button className="text-red-400 opacity-0 group-hover:opacity-100 transition-all hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )
          })}
          {challenges.length === 0 && (
            <p className="text-center text-gray-400 py-10 font-medium">No challenges found in backend.</p>
          )}
        </div>
      )}
    </div>
  )
}
