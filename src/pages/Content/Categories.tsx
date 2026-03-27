import { useState, useEffect } from 'react'
import { Plus, Trash2, AlertCircle } from 'lucide-react'
import { categoriesService } from '../../services/categoriesService'
import { ChallengeCategory } from '../../types/database'
import ConfirmModal from '../../components/ConfirmModal'
import { toast } from 'react-toastify'

export default function Categories() {
  const [categories, setCategories] = useState<ChallengeCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Add Form
  const [showForm, setShowForm] = useState(false)
  const [newCat, setNewCat] = useState('')

  // Delete Confirmation
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const fetchCategories = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await categoriesService.getCategories()
      setCategories(data)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      setError(message)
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
      await categoriesService.createCategory({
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
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      toast.error(`Failed to add category: ${message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteClick = (id: string) => {
    setDeletingId(id)
    setShowDeleteModal(true)
  }

  const handleConfirmDelete = async () => {
    if (!deletingId) return
    setActionLoading(true)
    try {
      await categoriesService.archiveCategory(deletingId)
      setCategories(prev => prev.filter(c => c.id !== deletingId))
      setShowDeleteModal(false)
      setDeletingId(null)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      toast.error(`Failed to delete category: ${message}`)
    } finally {
      setActionLoading(false)
    }
  }

  // Filter out inactive categories
  const activeCategories = categories.filter(c => c.is_active !== false)

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h3 className="text-lg font-semibold text-gray-900">Challenge Categories</h3>

        <div className="flex gap-2 w-full sm:w-auto">
          
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            {!showForm ? (
              <>
                <Plus className="w-4 h-4" />
                Add Category
              </>
            ) : (
              <>
                
                Cancel
              </>
            )}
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
      {loading && categories.length === 0 ? (
        <div className="py-20 text-center">
          <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium text-sm sm:text-base">Loading categories...</p>
        </div>
      ) : error ? (
        <div className="py-12 text-center bg-red-50 rounded-xl border border-red-100">
          <div className="flex items-center justify-center gap-2 text-red-600 mb-2">
            <AlertCircle className="w-5 h-5" />
            <span className="font-semibold">Error loading data</span>
          </div>
          <p className="text-gray-500 text-xs sm:text-sm mb-4 px-4">{error}</p>
          <button onClick={fetchCategories} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors">Try Again</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {activeCategories.map((cat) => (
            <div key={cat.id} className="flex justify-between items-center p-4 border border-gray-100 rounded-xl bg-gray-50 hover:bg-white hover:shadow-sm transition-all group">
              <span
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold border truncate`}
                style={{ color: cat.color, backgroundColor: `${cat.color}05`, borderColor: `${cat.color}20` }}
              >
                {cat.name}
              </span>
              <button 
                onClick={() => handleDeleteClick(cat.id)}
                className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 active:scale-95"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {activeCategories.length === 0 && (
            <div className="col-span-full text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
              <p className="text-gray-400 font-medium text-sm sm:text-base">No categories found.</p>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        loading={actionLoading}
        title="Delete Category"
        message="Are you sure you want to delete this category? Challenges using this category will remain, but the category itself will be archived."
        confirmText="Delete"
      />
    </div>
  )
}
