import { useState, useEffect } from 'react'
import { Plus, Trash2, RefreshCw, AlertCircle } from 'lucide-react'
import { backendService } from '../../services/backendService'
import { ChallengeCategory } from '../../types/database'

export default function Categories() {
  const [categories, setCategories] = useState<ChallengeCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Add Form
  const [showForm, setShowForm] = useState(false)
  const [newCat, setNewCat] = useState('')

  const fetchCategories = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await backendService.getCategories()
      setCategories(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const handleAdd = async () => {
    if (!newCat.trim()) return
    setLoading(true)
    try {
      await backendService.createCategory({
        name: newCat,
        slug: newCat.toLowerCase().replace(/\s+/g, '-'),
        color: '#3b82f6',
        icon: 'star',
        display_order: categories.length + 1,
        is_active: true
      })
      await fetchCategories()
      setNewCat('')
      setShowForm(false)
    } catch (err: any) {
      alert('Failed to add category: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Challenge Categories</h3>

        <div className="flex gap-2">
          <button onClick={fetchCategories} className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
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
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 bg-gray-50 p-4 rounded-lg w-full max-w-md">
            <input
              type="text"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder="New Category Name"
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm flex-1"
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
        <div className="py-10 text-center text-gray-500 font-medium">Loading categories...</div>
      ) : error ? (
        <div className="py-10 text-center">
          <div className="flex items-center justify-center gap-2 text-red-600 mb-2">
            <AlertCircle className="w-5 h-5" />
            <span className="font-medium">Error loading data</span>
          </div>
          <p className="text-gray-500 text-sm mb-4">{error}</p>
          <button onClick={fetchCategories} className="text-blue-600 hover:underline text-sm font-medium">Try Again</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div key={cat.id} className="flex justify-between items-center p-4 border border-gray-100 rounded-lg hover:bg-gray-50">
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium border font-sans`}
                style={{ color: cat.color, backgroundColor: `${cat.color}10`, borderColor: `${cat.color}20` }}
              >
                {cat.name}
              </span>
              <button className="text-red-400 hover:text-red-600 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {categories.length === 0 && (
            <p className="col-span-full text-center text-gray-400 py-10">No categories found in backend.</p>
          )}
        </div>
      )}
    </div>
  )
}
