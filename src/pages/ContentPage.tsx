import { useState } from 'react'
import Categories from './Content/Categories'
import Challenges from './Content/Challenges'
import Quotes from './Content/Quotes'

export default function ContentPage() {
  const [activeTab, setActiveTab] = useState<'categories' | 'challenges' | 'quotes'>('categories')

  return (
    <div className="space-y-6 px-4 sm:px-6 md:px-8 lg:px-10 max-w-full">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">Content Management</h2>
        <p className="text-sm sm:text-base text-gray-500 mt-1">
          Manage categories, challenges, and motivational quotes.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-col sm:flex-row flex-wrap gap-1 bg-white p-1 rounded-xl border border-gray-200 w-full sm:w-fit">
        {(['categories', 'challenges', 'quotes'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm sm:text-base font-medium capitalize transition-all text-center ${
              activeTab === tab
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content Container */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 md:p-8 w-full overflow-auto">
        {activeTab === 'categories' && <Categories />}
        {activeTab === 'challenges' && <Challenges />}
        {activeTab === 'quotes' && <Quotes />}
      </div>
    </div>
  )
}