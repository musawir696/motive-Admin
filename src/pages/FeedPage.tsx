import { useState, useEffect } from 'react'
import { ThumbsUp, Medal, Clock, Trash2, ShieldAlert } from 'lucide-react'
import { feedService } from '../services/feedService'
import { FeedPost } from '../types/database'
import ConfirmModal from '../components/ConfirmModal'
import { toast } from 'react-toastify'

export default function FeedPage() {
  const [posts, setPosts] = useState<FeedPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Delete Confirmation
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 6

  const fetchPosts = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await feedService.getFeedPosts()
      setPosts(data)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [])

  const handleDeleteClick = (id: string) => {
    setDeletingId(id)
    setShowDeleteModal(true)
  }

  const handleConfirmDelete = async () => {
    if (!deletingId) return
    setActionLoading(true)
    try {
      await feedService.removeFeedPost(deletingId)
      await fetchPosts()
      setShowDeleteModal(false)
      setDeletingId(null)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      toast.error(`Failed to remove post: ${message}`)
    } finally {
      setActionLoading(false)
    }
  }

  // Filter active posts
  const activePosts = posts.filter(post => post.is_active !== false)

  // Pagination calculations
  const totalPages = Math.ceil(activePosts.length / pageSize)
  const paginatedPosts = activePosts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  return (
    <div className="space-y-6 px-4 sm:px-6 md:px-8 lg:px-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">Community Feed Moderation</h2>
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="flex gap-2 text-sm sm:text-base text-gray-500 bg-yellow-50 px-3 py-1.5 rounded-lg border border-yellow-100">
            <ShieldAlert className="w-5 h-5 text-yellow-600" />
            <span>Admins can remove inappropriate posts.</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-gray-500 font-medium">Loading feed...</div>
      ) : error ? (
        <div className="py-20 text-center text-red-500">Error: {error}</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {paginatedPosts.map((post) => (
              <div key={post.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all group w-full">
                <div className="p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4 sm:gap-0">
                    <div className="flex items-center gap-3">
                      {post.avatarUrl ? (
                        <img 
                          src={post.avatarUrl} 
                          alt={post.userName} 
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-50"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(post.userName || 'U')}&background=E0E7FF&color=4338CA&bold=true`
                          }}
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold border border-indigo-200 shadow-sm">
                          {post.userName?.charAt(0).toUpperCase() || 'U'}
                        </div>
                      )}
                      <div>
                        <h4 className="font-semibold text-gray-900 text-sm sm:text-base leading-tight">{post.userName || 'Unknown User'}</h4>
                        <p className="text-xs sm:text-sm text-gray-400 font-medium">
                          {new Date(post.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    {post.badge_id && (
                      <div className="bg-gradient-to-r from-amber-50 to-orange-50 text-amber-700 px-3 py-1 rounded-full text-xs font-bold border border-amber-100 flex items-center gap-1.5 shadow-sm">
                        <Medal className="w-3.5 h-3.5" /> 
                        <span className="uppercase tracking-wider">Badge Earned</span>
                      </div>
                    )}
                  </div>

                  <div className="mb-4">
                    <p className="text-gray-600 text-sm sm:text-base">Completed challenge:</p>
                    <p className="text-gray-900 font-medium text-lg sm:text-xl mt-1">“{post.challenge_title}”</p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 text-sm sm:text-base text-gray-500 bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                      <span className="font-medium text-gray-700">
                        {post.ttfw_seconds ? `${Math.floor(post.ttfw_seconds / 60)}m` : 'N/A'}
                      </span> TTFW
                    </div>
                    <div className="w-full sm:w-px h-px sm:h-4 bg-gray-300 sm:bg-gray-300 sm:mx-0"></div>
                    <div className="flex items-center gap-1.5">
                      <ThumbsUp className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                      <span>{post.likes_count} Likes</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-4 sm:px-5 py-3 border-t border-gray-100 flex justify-end">
                  <button
                    onClick={() => handleDeleteClick(post.id)}
                    className="text-red-600 hover:text-red-700 text-sm sm:text-base font-medium flex items-center gap-2 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" /> Remove Post
                  </button>
                </div>
              </div>
            ))}
            {paginatedPosts.length === 0 && (
              <p className="col-span-full text-center text-gray-400 py-10 font-medium">
                No posts found in backend.
              </p>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center mt-8 gap-6">
              {/* Prev Arrow */}
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="text-gray-500 hover:text-gray-900 transition disabled:opacity-30 disabled:hover:text-gray-500"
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
                className="text-gray-500 hover:text-gray-900 transition disabled:opacity-30 disabled:hover:text-gray-500"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        loading={actionLoading}
        title="Remove Post"
        message="Are you sure you want to remove this post? It will be permanently removed from the community feed."
        confirmText="Remove"
      />
    </div>
  )
}