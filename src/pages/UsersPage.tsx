import { useState, Fragment, useEffect } from 'react'
import { Search, MoreVertical, Eye, Ban, AlertCircle } from 'lucide-react'
import { Menu, Transition } from '@headlessui/react'
import { useNavigate } from 'react-router-dom'
import { usersService } from '../services/usersService'
import { UserListItem } from '../types/viewModels'
import ConfirmModal from '../components/ConfirmModal'
import { toast } from 'react-toastify'

export default function UsersPage() {
  const [users, setUsers] = useState<UserListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  // Delete/Suspend Confirmation
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [targetingId, setTargetingId] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [actionType, setActionType] = useState<'suspend' | 'delete'>('suspend')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  const fetchUsers = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await usersService.getProfiles()
      setUsers(data)
    } catch (err: unknown) {
      console.error(err)
      const message = err instanceof Error ? err.message : String(err)
      setError(message || 'Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleActionClick = (id: string, type: 'suspend' | 'delete') => {
    setTargetingId(id)
    setActionType(type)
    setShowConfirmModal(true)
  }

  const handleConfirmAction = async () => {
    if (!targetingId) return
    setActionLoading(true)
    try {
      await usersService.suspendUser(targetingId)
      await fetchUsers()
      setShowConfirmModal(false)
      setTargetingId(null)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      toast.error(`Failed to ${actionType} user: ${message}`)
    } finally {
      setActionLoading(false)
    }
  }

  const filteredUsers = users.filter((user) => {
    if (user.is_admin) return false
    return (
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
    )
  })

  // Pagination calculations
  const totalPages = Math.ceil(filteredUsers.length / pageSize)
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  return (
    <div className="space-y-6 px-4 sm:px-6 md:px-8 lg:px-12">
      <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center">
        <h2 className="text-xl font-semibold text-gray-900">Registered Users</h2>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          {/* Search */}
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search users..."
              className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm w-full sm:w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
            <p className="text-gray-500 font-medium">Loading user data...</p>
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Failed to load data</h3>
            <p className="text-gray-600 mt-2 max-w-md mx-auto">{error}</p>
            <button
              onClick={fetchUsers}
              className="mt-6 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <table className="min-w-full text-left border-collapse">
              <thead className="bg-gray-50">
                <tr className="text-xs  text-gray-500 font-semibold tracking-wider border-b border-gray-100">
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Main Challenge</th>
                  <th className="px-4 py-3">Current Streak</th>
                  <th className="px-4 py-3">Last Active</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedUsers.length > 0 ? (
                  paginatedUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm overflow-hidden">
                            {user.avatar_url ? (
                              <img
                                src={user.avatar_url}
                                alt={user.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              user.name.charAt(0)
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{user.name}</p>
                            <p className="text-xs text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                          {user.challenge_category || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-gray-900">{user.current_streak || 0} Days</span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {user.updated_at ? new Date(user.updated_at).toLocaleDateString() : 'Never'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Menu as="div" className="relative inline-block text-left">
                          <Menu.Button className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-colors">
                            <MoreVertical className="w-4 h-4" />
                          </Menu.Button>
                          <Transition
                            as={Fragment}
                            enter="transition ease-out duration-100"
                            enterFrom="transform opacity-0 scale-95"
                            enterTo="transform opacity-100 scale-100"
                            leave="transition ease-in duration-75"
                            leaveFrom="transform opacity-100 scale-100"
                            leaveTo="transform opacity-0 scale-95"
                          >
                            <Menu.Items className="absolute right-0 mt-2 w-44 origin-top-right divide-y divide-gray-100 rounded-lg bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
                              <div className="px-1 py-1">
                                <Menu.Item>
                                  {({ active }) => (
                                    <button
                                      onClick={() => navigate(`/users/${user.id}`)}
                                      className={`${
                                        active ? 'bg-blue-50 text-blue-600' : 'text-gray-900'
                                      } group flex w-full items-center rounded-md px-2 py-2 text-sm transition-colors`}
                                    >
                                      <Eye className="mr-2 h-4 w-4" />
                                      View Details
                                    </button>
                                  )}
                                </Menu.Item>
                              </div>
                              <div className="px-1 py-1">
                                <Menu.Item>
                                  {({ active }) => (
                                    <button
                                      onClick={() => handleActionClick(user.id, 'suspend')}
                                      className={`${
                                        active ? 'bg-orange-50 text-orange-600' : 'text-gray-900'
                                      } group flex w-full items-center rounded-md px-2 py-2 text-sm transition-colors`}
                                    >
                                      <Ban className="mr-2 h-4 w-4" />
                                      Suspend User
                                    </button>
                                  )}
                                </Menu.Item>
                              </div>
                            </Menu.Items>
                          </Transition>
                        </Menu>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center mt-3  mb-7 gap-6">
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
      </div>

      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmAction}
        loading={actionLoading}
        title="Suspend User"
        message="Are you sure you want to suspend this user? This will deactivate their account and prevent them from accessing the app."
        confirmText="Suspend"
      />
    </div>
  )
}