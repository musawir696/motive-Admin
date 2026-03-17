import { useState, useEffect } from 'react'
import { Plus, Trash2, RefreshCw } from 'lucide-react'
import { backendService } from '../../services/backendService'

export default function Quotes() {
  const [quotes, setQuotes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Add Form
  const [showForm, setShowForm] = useState(false)
  const [text, setText] = useState('')
  const [author, setAuthor] = useState('')

  const fetchQuotes = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await backendService.getQuotes()
      setQuotes(data)
    } catch (err: any) {
      setError(err.message)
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
      await backendService.createQuote({
        content: text,
        author: author || 'Anonymous',
        is_active: true
      })
      await fetchQuotes()
      setText('')
      setAuthor('')
      setShowForm(false)
    } catch (err: any) {
      alert('Failed to add quote: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Motivational Quotes</h3>

        <div className="flex gap-2">
          <button onClick={fetchQuotes} className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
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
        <div className="flex flex-col gap-3 bg-gray-50 p-4 rounded-lg">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter quote text..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            rows={2}
          />

          <div className="flex justify-between items-center gap-4">
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Author Name"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
            />

            <button
              onClick={handleAdd}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              Save Quote
            </button>
          </div>
        </div>
      )}

      {/* LIST */}
      {loading ? (
        <div className="py-10 text-center text-gray-500 font-medium">Loading quotes...</div>
      ) : error ? (
        <div className="py-10 text-center text-red-500">Error: {error}</div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {quotes.map((quote) => (
            <div
              key={quote.id}
              className="p-4 border border-gray-200 rounded-lg bg-white hover:shadow-sm transition-shadow relative group"
            >
              <p className="text-gray-800 italic mb-2">"{quote.content}"</p>
              <p className="text-sm text-gray-500 text-right">— {quote.author || 'Anonymous'}</p>

              <button className="absolute top-2 right-2 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          {quotes.length === 0 && (
            <p className="text-center text-gray-400 py-10 font-medium">No quotes found in backend.</p>
          )}
        </div>
      )}
    </div>
  )
}
