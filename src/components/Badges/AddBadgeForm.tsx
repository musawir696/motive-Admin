import { useState } from 'react'
import { badgesService } from '../../services/badgesService'
import { Badge } from '../../types/database'
import { toast } from 'react-toastify'

interface AddBadgeFormProps {
  categories: { id: string, name: string }[]
  onSuccess: () => void
  onCancel: () => void
}

export default function AddBadgeForm({ categories, onSuccess, onCancel }: AddBadgeFormProps) {
  const [loading, setLoading] = useState(false)
  const [newBadgeName, setNewBadgeName] = useState('')
  const [newBadgeImage, setNewBadgeImage] = useState('')
  const [newBadgeDescription, setNewBadgeDescription] = useState('')
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    categories.length > 0 ? categories[0].id : null
  )

  const [conditionType, setConditionType] = useState<'challenges_count' | 'time'>('challenges_count')
  const [challengesCount, setChallengesCount] = useState(1)
  const [minTime, setMinTime] = useState(1)
  const [maxTime, setMaxTime] = useState(30)

  const handleAddBadge = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newBadgeName) return
    
    setLoading(true)
    try {
      const criteria_type: Badge['criteria_type'] =
        conditionType === 'challenges_count' ? 'total_challenges' : 'personal_best'
      
      await badgesService.createBadge({
        name: newBadgeName,
        slug: newBadgeName.toLowerCase().replace(/\s+/g, '-'),
        description: newBadgeDescription,
        icon: 'award',
        image_url: newBadgeImage || undefined,
        criteria_type,
        criteria_value: conditionType === 'challenges_count' ? challengesCount : minTime,
        min_time: conditionType === 'time' ? minTime : null,
        max_time: conditionType === 'time' ? maxTime : null,
        is_active: true,
        category_id: selectedCategoryId
      })
      
      onSuccess()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      toast.error(`Failed to create badge: ${message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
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
          onChange={(e) => setConditionType(e.target.value as 'challenges_count' | 'time')}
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
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        <p className="text-[10px] text-gray-400 mt-1 italic">
          Select the category this badge belongs to.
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
          onClick={onCancel}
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
  )
}
