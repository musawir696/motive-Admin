import { useState, useEffect } from 'react'
import { Plus, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { quotesService } from '../../services/quotesService'
import ConfirmModal from '../../components/ConfirmModal'
import { QuoteVM } from '../../types/viewModels'
import { toast } from 'react-toastify'

export default function Quotes() {
  const [quotes, setQuotes] = useState<QuoteVM[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 6

  // Add Form
  const [showForm, setShowForm] = useState(false)
  const [text, setText] = useState('')
  const [author, setAuthor] = useState('')

  // Delete Confirmation
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const fetchQuotes = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await quotesService.getQuotes()
      setQuotes(data)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQuotes()
  }, [])

  const handleAdd = async () => {
    if (!text.trim()) return
    setLoading(true)
    try {
      await quotesService.createQuote({
        content: text,
        author: author || 'Anonymous',
        is_active: true
      })
      await fetchQuotes()
      setText('')
      setAuthor('')
      setShowForm(false)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      toast.error(`Failed to add quote: ${message}`)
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
      await quotesService.archiveQuote(deletingId)
      setQuotes(prev => prev.filter(q => q.id !== deletingId))
      setShowDeleteModal(false)
      setDeletingId(null)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      toast.error(`Failed to delete quote: ${message}`)
    } finally {
      setActionLoading(false)
    }
  }

  // Filter out inactive quotes
  const activeQuotes = quotes.filter(q => q.is_active !== false)

  // Pagination logic
  const totalPages = Math.ceil(activeQuotes.length / itemsPerPage)
  const paginatedQuotes = activeQuotes.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h3 className="text-lg font-semibold text-gray-900">Motivational Quotes</h3>

        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            {!showForm && <Plus className="w-4 h-4" />} 
            {showForm ? 'Cancel' : 'Add Quote'}
          </button>
        </div>
      </div>

      {/* ADD FORM */}
      {showForm && (
        <div className="flex flex-col gap-4 bg-gray-50 p-4 sm:p-6 rounded-xl border border-gray-100 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-500 uppercase">Quote Content</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter inspiring quote text..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm sm:text-base focus:ring-2 focus:ring-blue-500 outline-none text-gray-800 font-medium"
              rows={3}
            />
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-end gap-4">
            <div className="space-y-1.5 w-full">
              <label className="text-xs font-bold text-gray-500 uppercase">Author (Optional)</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author Name"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-medium text-gray-700"
              />
            </div>

           <button
              onClick={handleAdd}
              disabled={loading || !text.trim()}
              className="w-full sm:w-auto bg-blue-600 text-white px-8 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 disabled:bg-blue-300 shadow-lg shadow-blue-100 transition-all active:scale-95 h-10 flex items-center justify-center whitespace-nowrap"
            >
              {loading ? 'Saving...' : 'Save Quote'}
            </button>
          </div>
        </div>
      )}

      {/* LIST */}
      {loading && quotes.length === 0 ? (
        <div className="py-10 text-center text-gray-500 font-medium">Loading quotes...</div>
      ) : error ? (
        <div className="py-10 text-center text-red-500">Error: {error}</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {paginatedQuotes.map((quote) => (
              <div
                key={quote.id}
                className="p-5 border border-gray-100 rounded-xl bg-gray-50 hover:bg-white hover:shadow-sm transition-all relative group flex flex-col justify-between"
              >
                <div className="pr-6">
                  <p className="text-gray-900 font-medium italic mb-3 text-sm sm:text-base">"{quote.content}"</p>
                  <p className="text-xs sm:text-sm text-gray-400 font-bold">— {quote.author || 'Anonymous'}</p>
                </div>

                <button 
                  onClick={() => handleDeleteClick(quote.id)}
                  className="absolute top-3 right-3 p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all md:opacity-0 md:group-hover:opacity-100 active:scale-90"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {activeQuotes.length === 0 && (
              <p className="text-center text-gray-400 py-10 font-medium">No quotes found.</p>
            )}
          </div>

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-6 mt-6">
              {/* Left Arrow */}
              <button
                onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-full border border-gray-300 hover:bg-gray-100 disabled:opacity-30 transition-all"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>

              <span className="text-sm text-gray-600 font-medium">
                {currentPage} / {totalPages}
              </span>

              {/* Right Arrow */}
              <button
                onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-full border border-gray-300 hover:bg-gray-100 disabled:opacity-30 transition-all"
              >
                <ChevronRight className="w-5 h-5 text-gray-600" />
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
        title="Delete Quote"
        message="Are you sure you want to delete this quote? It will be removed from the public list."
        confirmText="Delete"
      />
    </div>
  )
}