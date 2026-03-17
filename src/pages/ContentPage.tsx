import { useState } from 'react'
import Categories from './Content/Categories'
import Challenges from './Content/Challenges'
import Quotes from './Content/Quotes'

export default function ContentPage() {
  const [activeTab, setActiveTab] = useState<'categories' | 'challenges' | 'quotes'>('categories')

  return (
    <div className="space-y-6">
       <div>
          <h2 className="text-xl font-semibold text-gray-900">Content Management</h2>
          <p className="text-sm text-gray-500 mt-1">Manage categories, challenges, and motivational quotes.</p>
        </div>

      <div className="flex space-x-1 bg-white p-1 rounded-xl border border-gray-200 w-fit">
        {(['categories', 'challenges', 'quotes'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              activeTab === tab
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        {activeTab === 'categories' && <Categories />}
        {activeTab === 'challenges' && <Challenges />}
        {activeTab === 'quotes' && <Quotes />}
      </div>
    </div>
  )
}