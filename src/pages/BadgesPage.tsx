import { useState, useEffect } from 'react'
import { Plus, X, Trophy, Clock } from 'lucide-react'
import { badgesService } from '../services/badgesService'
import { categoriesService } from '../services/categoriesService'
import { BadgeVM } from '../types/viewModels'
import ConfirmModal from '../components/ConfirmModal'
import AddBadgeForm from '../components/Badges/AddBadgeForm'
import { toast } from 'react-toastify'

export default function BadgesPage() {
  const [badges, setBadges] = useState<BadgeVM[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 12
  const [categories, setCategories] = useState<{id: string, name: string}[]>([])

  // Delete Confirmation
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [badgesData, categoriesData] = await Promise.all([
        badgesService.getBadges(),
        categoriesService.getCategories()
      ])
      setBadges(badgesData)
      setCategories(categoriesData.map((c) => ({ id: c.id, name: c.name })))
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

  const handleDeleteClick = (id: string) => {
    setDeletingId(id)
    setShowDeleteModal(true)
  }

  const handleConfirmDelete = async () => {
    if (!deletingId) return
    setActionLoading(true)
    try {
      await badgesService.archiveBadge(deletingId)
      
      // Update local state immediately
      setBadges(prev => prev.filter(b => b.id !== deletingId))
      
      setShowDeleteModal(false)
      setDeletingId(null)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      toast.error(`Failed to delete badge: ${message}`)
    } finally {
      setActionLoading(false)
    }
  }


  // Filter out inactive badges
  const activeBadges = badges.filter(b => b.is_active !== false)

  
  const totalPages = Math.ceil(activeBadges.length / pageSize)
  const paginatedBadges = activeBadges.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  return (
    <div className="space-y-6 px-4 sm:px-6 md:px-8 lg:px-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex-1">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">Badges Management</h2>
          <p className="text-sm text-gray-500 mt-1">Manage badges and achievements for users.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> Add New Badge
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-gray-500 font-medium">Loading badges...</div>
      ) : error ? (
        <div className="py-20 text-center text-red-500">Error: {error}</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
          {paginatedBadges.map((badge) => (
            <div
              key={badge.id}
              className="group relative bg-white border border-gray-100 rounded-xl p-4 flex flex-col items-center gap-3 hover:shadow-md transition-shadow w-full"
            >
              <button
                className="absolute top-2 right-2 p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all border-none bg-transparent shadow-none"
                onClick={() => handleDeleteClick(badge.id)}
              >
                <X className="w-4 h-4" />
              </button>
              <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center p-2 overflow-hidden border border-gray-100">
                {badge.image_url ? (
                  <img src={badge.image_url} alt={badge.name} className="w-full h-full object-contain" />
                ) : (
                  <span className="text-2xl font-bold text-gray-300">{badge.name.charAt(0)}</span>
                )}
              </div>
              <div className="text-center w-full px-2">
                <p className="font-bold text-gray-900 text-sm truncate" title={badge.name}>{badge.name}</p>
                {badge.description && (
                  <p className="text-[10px] text-gray-400 mt-0.5 line-clamp-2" title={badge.description}>
                    {badge.description}
                  </p>
                )}
                <div className="flex flex-col items-center justify-center gap-1 mt-1">
                  <div className="flex items-center gap-1 text-[10px] text-gray-500">
                    {badge.criteria_type === 'streak' ? (
                      <>
                        <Trophy className="w-3 h-3 text-orange-400" />
                        <span>{badge.criteria_value} Day Streak</span>
                      </>
                    ) : badge.criteria_type === 'personal_best' && badge.min_time !== undefined && badge.max_time !== undefined ? (
                      <>
                        <Clock className="w-3 h-3 text-blue-400" />
                        <span>{badge.min_time}-{badge.max_time} Min</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-3 h-3 text-blue-400" />
                        <span>{badge.criteria_value} Count</span>
                      </>
                    )}
                  </div>
                  {/* Category Display */}
                  <span className="text-[9px] px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded-md font-medium max-w-full truncate">
                    {badge.challengeCategoryName || 'All Categories'}
                  </span>
                </div>
              </div>
              <div className="mt-auto pt-2">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${badge.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {badge.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ))}
          {activeBadges.length === 0 && <p className="col-span-full text-center text-gray-400 py-10 font-medium">No active badges found.</p>}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && totalPages > 1 && (
        <div className="flex items-center justify-center mt-3 mb-7 gap-6">
          {/* Prev Arrow */}
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="text-gray-500 hover:text-gray-900 transition disabled:opacity-30 disabled:hover:text-gray-500 border-none bg-transparent shadow-none"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Page Info */}
          <span className="text-sm text-gray-600 font-medium">
            Page {currentPage} of {totalPages}
          </span>

          {/* Next Arrow */}
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="text-gray-500 hover:text-gray-900 transition disabled:opacity-30 disabled:hover:text-gray-500 border-none bg-transparent shadow-none"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}

      {/* Add Badge Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md sm:max-w-lg md:max-w-xl overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Add New Badge</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 border-none bg-transparent"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <AddBadgeForm 
              categories={categories}
              onSuccess={() => {
                fetchData()
                setIsModalOpen(false)
              }}
              onCancel={() => setIsModalOpen(false)}
            />
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        loading={actionLoading}
        title="Delete Badge"
        message="Are you sure you want to delete this badge? It will be marked as inactive and users will no longer see it."
        confirmText="Delete"
      />
    </div>
  )
}