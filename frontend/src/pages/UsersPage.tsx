import { useState } from 'react'
import { Plus, Users as UsersIcon, Edit2 } from 'lucide-react'
import { format } from 'date-fns'
import { useUsers, useCreateUser, useUpdateUser } from '../hooks/useUsers'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Pagination from '../components/ui/Pagination'
import EmptyState from '../components/ui/EmptyState'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import Modal from '../components/ui/Modal'
import UserForm from '../components/users/UserForm'
import type { UserResponse, CreateUserRequest, UpdateUserRequest } from '../types'

export default function UsersPage() {
  const [page, setPage] = useState(0)
  const { data, isLoading, error } = useUsers(page)

  const createUser = useCreateUser()
  const updateUser = useUpdateUser()

  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<UserResponse | null>(null)

  const handleCreate = async (data: CreateUserRequest | UpdateUserRequest) => {
    await createUser.mutateAsync(data as CreateUserRequest)
    setCreateOpen(false)
  }

  const handleUpdate = async (data: CreateUserRequest | UpdateUserRequest) => {
    if (!editTarget) return
    await updateUser.mutateAsync({ id: editTarget.id, body: data as UpdateUserRequest })
    setEditTarget(null)
  }

  if (isLoading) return <LoadingSpinner />

  if (error) {
    return (
      <div className="text-center py-20 text-red-500 text-sm">
        Failed to load users.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Users</h1>
          {data && (
            <p className="text-sm text-gray-500 mt-0.5">
              {data.totalElements} user{data.totalElements !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus size={16} />
          New User
        </Button>
      </div>

      {/* Table */}
      {!data || data.content.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="No users yet"
          description="Create the first user account."
          action={{ label: 'Create User', onClick: () => setCreateOpen(true) }}
        />
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-left">
                  <th className="px-5 py-3 font-medium text-gray-600">Name</th>
                  <th className="px-5 py-3 font-medium text-gray-600 hidden sm:table-cell">
                    Email
                  </th>
                  <th className="px-5 py-3 font-medium text-gray-600">Role</th>
                  <th className="px-5 py-3 font-medium text-gray-600 hidden md:table-cell">
                    Status
                  </th>
                  <th className="px-5 py-3 font-medium text-gray-600 hidden lg:table-cell">
                    Joined
                  </th>
                  <th className="px-5 py-3 font-medium text-gray-600 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.content.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3 font-medium text-gray-900">{u.name}</td>
                    <td className="px-5 py-3 text-gray-600 hidden sm:table-cell">{u.email}</td>
                    <td className="px-5 py-3">
                      <Badge value={u.role} variant="role" />
                    </td>
                    <td className="px-5 py-3 hidden md:table-cell">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          u.active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {u.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-400 hidden lg:table-cell">
                      {format(new Date(u.createdAt), 'MMM d, yyyy')}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditTarget(u)}
                      >
                        <Edit2 size={14} />
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 border-t border-gray-200">
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              totalElements={data.totalElements}
              size={data.size}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {/* Create modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create User"
        size="md"
      >
        <UserForm
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
          isLoading={createUser.isPending}
        />
      </Modal>

      {/* Edit modal */}
      <Modal
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        title="Edit User"
        size="md"
      >
        {editTarget && (
          <UserForm
            user={editTarget}
            onSubmit={handleUpdate}
            onCancel={() => setEditTarget(null)}
            isLoading={updateUser.isPending}
          />
        )}
      </Modal>
    </div>
  )
}
