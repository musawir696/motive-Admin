import { useState, useEffect } from 'react'
import { Plus, X, Trophy, Clock } from 'lucide-react'
import { backendService } from '../services/backendService'
import { Badge } from '../types/database'
import ConfirmModal from '../components/ConfirmModal'

export default function BadgesPage() {
  const [badges, setBadges] = useState<Badge[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newBadgeName, setNewBadgeName] = useState('')
  const [newBadgeImage, setNewBadgeImage] = useState('')
  const [newBadgeDescription, setNewBadgeDescription] = useState('')
  const [categories, setCategories] = useState<{id: string, name: string}[]>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)

  // Delete Confirmation
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const [conditionType, setConditionType] = useState<'challenges_count' | 'time'>('challenges_count')
  const [challengesCount, setChallengesCount] = useState(1)
  const [minTime, setMinTime] = useState(1)
  const [maxTime, setMaxTime] = useState(30)

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [badgesData, categoriesData] = await Promise.all([
        backendService.getBadges(),
        backendService.getCategories()
      ])
      setBadges(badgesData)
      setCategories(categoriesData)
    } catch (err: any) {
      setError(err.message)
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
      await backendService.archiveBadge(deletingId)
      
      // Update local state immediately
      setBadges(prev => prev.filter(b => b.id !== deletingId))
      
      setShowDeleteModal(false)
      setDeletingId(null)
    } catch (err: any) {
      alert('Failed to delete badge: ' + err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const handleAddBadge = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newBadgeName) return
    
    setLoading(true)
    try {
      const criteria_type = conditionType === 'challenges_count' ? 'total_challenges' : 'personal_best';
      
      await backendService.createBadge({
        name: newBadgeName,
        slug: newBadgeName.toLowerCase().replace(/\s+/g, '-'),
        description: newBadgeDescription,
        icon: 'award',
        image_url: newBadgeImage || undefined,
        criteria_type: criteria_type as any,
        criteria_value: conditionType === 'challenges_count' ? challengesCount : minTime,
        min_time: conditionType === 'time' ? minTime : null,
        max_time: conditionType === 'time' ? maxTime : null,
        is_active: true,
        category_id: selectedCategoryId
      })
      
      await fetchData()
      setNewBadgeName('')
      setNewBadgeImage('')
      setNewBadgeDescription('')
      setSelectedCategoryId(null)
      setIsModalOpen(false)
    } catch (err: any) {
      alert('Failed to create badge: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  // Filter out inactive badges
  const activeBadges = badges.filter(b => b.is_active !== false)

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
          {activeBadges.map((badge) => (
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
                    {(badge as any).challenge_categories?.name || 'All Categories'}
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

            <form onSubmit={handleAddBadge} className="p-6 space-y-4">
              {/* Badge Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Badge Name</label>
                <input
                  type="text"
                  value={newBadgeName}
                  onChange={(e) => setNewBadgeName(e.target.value)}
                  placeholder="e.g. 7 Day Streak"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                />
              </div>

              {/* Condition Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Condition Type</label>
                <select
                  value={conditionType}
                  onChange={(e) => setConditionType(e.target.value as any)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base bg-white"
                >
                  <option value="challenges_count">Challenges Count</option>
                  <option value="time">Time Based</option>
                </select>
              </div>

              {/* Category Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Apply Badge To:</label>
                <select
                  value={selectedCategoryId || ''}
                  onChange={(e) => setSelectedCategoryId(e.target.value || null)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base bg-white"
                >
                  <option value="">All Categories (General)</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                <p className="text-[10px] text-gray-400 mt-1 italic">
                  Select "All Categories" if this badge is for general progress.
                </p>
              </div>

              {/* Conditional Inputs */}
              {conditionType === 'challenges_count' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Number of Challenges</label>
                  <input
                    type="number"
                    value={challengesCount}
                    onChange={(e) => setChallengesCount(parseInt(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Time (Min)</label>
                    <input
                      type="number"
                      value={minTime}
                      onChange={(e) => setMinTime(parseInt(e.target.value))}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Maximum Time (Min)</label>
                    <input
                      type="number"
                      value={maxTime}
                      onChange={(e) => setMaxTime(parseInt(e.target.value))}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                    />
                  </div>
                </div>
              )}

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newBadgeDescription}
                  onChange={(e) => setNewBadgeDescription(e.target.value)}
                  placeholder="e.g. Earned after completes 7 days streak"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base h-20 resize-none"
                />
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                <input
                  type="text"
                  value={newBadgeImage}
                  onChange={(e) => setNewBadgeImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm sm:text-base font-medium text-gray-700 hover:bg-gray-50 transition-colors bg-transparent shadow-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm sm:text-base font-medium hover:bg-blue-700 transition-colors shadow-sm disabled:bg-blue-300 border-none"
                >
                  {loading ? 'Creating...' : 'Create Badge'}
                </button>
              </div>
            </form>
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