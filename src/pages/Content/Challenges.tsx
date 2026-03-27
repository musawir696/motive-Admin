import { useState, useEffect } from 'react'
import { Plus, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { challengesService } from '../../services/challengesService'
import { categoriesService } from '../../services/categoriesService'
import { ChallengeCategory } from '../../types/database'
import ConfirmModal from '../../components/ConfirmModal'
import { ChallengeVM } from '../../types/viewModels'
import { toast } from 'react-toastify'

export default function Challenges() {
  const [challenges, setChallenges] = useState<ChallengeVM[]>([])
  const [categories, setCategories] = useState<ChallengeCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Add Form
  const [showAddForm, setShowAddForm] = useState(false)

  // Inline Edit Form
  const [editingChallengeId, setEditingChallengeId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [newIcon, setNewIcon] = useState('check_circle')
  const [catId, setCatId] = useState('')

  // Delete Confirmation
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [challengesData, categoriesData] = await Promise.all([
        challengesService.getChallenges(),
        categoriesService.getCategories(),
      ])
      setChallenges(challengesData)
      setCategories(categoriesData)
      if (categoriesData.length > 0 && !catId) setCatId(categoriesData[0].id)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleEditClick = (challenge: ChallengeVM) => {
    setEditingChallengeId(challenge.id)
    setTitle(challenge.title)
    setDescription(challenge.description || '')
    setNewIcon(challenge.icon || 'check_circle')
    setCatId(challenge.category_id)
  }

  const handleCancel = () => {
    setEditingChallengeId(null)
    setShowAddForm(false)
    setTitle('')
    setDescription('')
    setNewIcon('check_circle')
    setActionLoading(false)
  }

  const handleDeleteClick = (id: string) => {
    setDeletingId(id)
    setShowDeleteModal(true)
  }

  const handleConfirmDelete = async () => {
    if (!deletingId) return
    setActionLoading(true)
    try {
      await challengesService.archiveChallenge(deletingId)
      setChallenges(prev => prev.filter(c => c.id !== deletingId))
      setShowDeleteModal(false)
      setDeletingId(null)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      toast.error(`Failed to delete challenge: ${message}`)
    } finally {
      setActionLoading(false)
    }
  }

  const handleSave = async () => {
    if (!title.trim() || !catId) return
    setLoading(true)
    try {
      const challengeData = {
        category_id: catId,
        title,
        description,
        icon: newIcon || 'check_circle',
        created_by_admin: true,
        is_global: true,
        is_active: true
      }

      if (editingChallengeId) {
        await challengesService.updateChallenge(editingChallengeId, challengeData)
      } else {
        await challengesService.createChallenge(challengeData)
      }

      await fetchData()
      handleCancel()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      toast.error(`Failed to save challenge: ${message}`)
    } finally {
      setLoading(false)
    }
  }

  // Filter active challenges
  const activeChallenges = challenges.filter(c => c.is_active !== false)

  // Pagination 
  const totalPages = Math.ceil(activeChallenges.length / itemsPerPage)
  const paginatedChallenges = activeChallenges.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Predefined Challenges</h3>
          <p className="text-xs text-gray-500 mt-0.5">Manage the challenges available for users in the app.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto h-fit">
          <button
            onClick={() => showAddForm ? handleCancel() : setShowAddForm(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-all border border-blue-600 shadow-sm"
          >
            {!showAddForm && <Plus className="w-4 h-4" />} 
            {showAddForm ? 'Cancel' : 'Add Challenge'}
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
      {showAddForm && (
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
              <label className="text-xs font-bold text-gray-500 uppercase font-mono">Description</label>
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
              onClick={handleSave}
              disabled={loading || !title.trim()}
              className="bg-blue-600 text-white px-8 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:bg-blue-300 shadow-lg shadow-blue-100 transition-all active:scale-95"
            >
              {loading ? 'Saving...' : 'Create Challenge'}
            </button>
          </div>
        </div>
      )}

      {/* CHALLENGE LIST */}
      <div className="space-y-4">
        {loading && challenges.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-500 font-medium">Loading challenges...</p>
          </div>
        ) : (
          paginatedChallenges.map((challenge) => {
            const cat = categories.find(c => c.id === challenge.category_id)
            const isEditing = editingChallengeId === challenge.id

            return (
              <div key={challenge.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 border border-gray-100 rounded-xl hover:bg-gray-50/50 hover:shadow-sm transition-all group relative bg-white gap-4">
                {/* Display Challenge */}
                {!isEditing && (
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
                      </div>
                      {challenge.description && (
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2 pr-2">{challenge.description}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Inline Edit Form */}
                {isEditing && (
                  <div className="w-full bg-blue-50 p-5 rounded-xl border border-blue-100 space-y-3 shadow-sm transition-all animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        placeholder="Challenge Title"
                        className="w-full border border-blue-200 px-3 py-2 rounded-lg focus:ring-1 focus:ring-blue-400 outline-none font-medium text-gray-800"
                      />
                      <select
                        value={catId}
                        onChange={e => setCatId(e.target.value)}
                        className="w-full border border-blue-200 px-3 py-2 rounded-lg focus:ring-1 focus:ring-blue-400 outline-none bg-white cursor-pointer text-gray-800"
                      >
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                      <input
                        type="text"
                        value={newIcon}
                        onChange={e => setNewIcon(e.target.value)}
                        placeholder="Icon"
                        className="w-full border border-blue-200 px-3 py-2 rounded-lg focus:ring-1 focus:ring-blue-400 outline-none text-gray-800"
                      />
                    </div>
                    <input
                      type="text"
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      placeholder="Description"
                      className="w-full border border-blue-200 px-3 py-2 rounded-lg focus:ring-1 focus:ring-blue-400 outline-none text-gray-700 font-medium"
                    />
                    <div className="flex justify-end gap-3 pt-1">
                      <button
                        onClick={handleCancel}
                        className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSave}
                        className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-sm active:scale-95"
                      >
                        Update
                      </button>
                    </div>
                  </div>
                )}

                {/* Actions */}
                {!isEditing && (
                  <div className="flex items-center justify-end gap-2 shrink-0 border-t sm:border-0 pt-3 sm:pt-0 border-gray-50">
                    <button 
                      onClick={() => handleDeleteClick(challenge.id)}
                      className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all md:opacity-0 md:group-hover:opacity-100 active:scale-90 shadow-none border-none bg-transparent"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleEditClick(challenge)}
                      className="text-xs font-bold text-blue-600 bg-blue-50/50 sm:bg-transparent hover:bg-blue-50 px-4 py-2 sm:px-3 sm:py-1.5 rounded-lg transition-colors active:scale-95 border border-blue-100 sm:border-transparent sm:hover:border-blue-100 shadow-none"
                    >
                      Edit
                    </button>
                  </div>
                )}
              </div>
            )
          })
        )}

        {activeChallenges.length === 0 && !loading && (
          <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
            <p className="text-gray-400 font-medium">No challenges found</p>
            <button onClick={() => setShowAddForm(true)} className="mt-2 text-blue-600 font-semibold text-sm hover:underline">
              Create your first challenge
            </button>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center mt-6 gap-4">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="p-2 rounded-full border border-gray-300 hover:bg-gray-100 disabled:opacity-30 transition-all"
          >
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>

          <span className="text-sm text-gray-600 font-medium">
            {currentPage} / {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="p-2 rounded-full border border-gray-300 hover:bg-gray-100 disabled:opacity-30 transition-all"
          >
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      )}

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        loading={actionLoading}
        title="Delete Challenge"
        message="Are you sure you want to delete this challenge? This action will remove it from the system."
        confirmText="Delete"
      />
    </div>
  )
}