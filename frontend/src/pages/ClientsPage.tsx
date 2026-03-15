import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Building2, Edit2 } from 'lucide-react'
import { format } from 'date-fns'
import { useClients, useUpdateClient } from '../hooks/useClients'
import Button from '../components/ui/Button'
import Pagination from '../components/ui/Pagination'
import EmptyState from '../components/ui/EmptyState'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import Modal from '../components/ui/Modal'
import ClientForm from '../components/clients/ClientForm'
import type { ClientResponse, UpdateClientRequest } from '../types'

export default function ClientsPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const { data, isLoading, error } = useClients(page)

  const updateClient = useUpdateClient()
  const [editTarget, setEditTarget] = useState<ClientResponse | null>(null)

  const handleUpdate = async (data: UpdateClientRequest) => {
    if (!editTarget) return
    await updateClient.mutateAsync({ id: editTarget.id, body: data })
    setEditTarget(null)
  }

  if (isLoading) return <LoadingSpinner />

  if (error) {
    return (
      <div className="text-center py-20 text-red-500 text-sm">
        Failed to load clients.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Clients</h1>
          {data && (
            <p className="text-sm text-gray-500 mt-0.5">
              {data.totalElements} client{data.totalElements !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        <Button variant="primary" size="sm" onClick={() => navigate('/clients/new')}>
          <Plus size={16} />
          New Client
        </Button>
      </div>

      {/* Table */}
      {!data || data.content.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No clients yet"
          description="Add your first client to get started."
          action={{ label: 'Add Client', onClick: () => navigate('/clients/new') }}
        />
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-left">
                  <th className="px-5 py-3 font-medium text-gray-600">Company</th>
                  <th className="px-5 py-3 font-medium text-gray-600 hidden md:table-cell">
                    Contact
                  </th>
                  <th className="px-5 py-3 font-medium text-gray-600 hidden sm:table-cell">
                    Email
                  </th>
                  <th className="px-5 py-3 font-medium text-gray-600 hidden lg:table-cell">
                    Phone
                  </th>
                  <th className="px-5 py-3 font-medium text-gray-600">Status</th>
                  <th className="px-5 py-3 font-medium text-gray-600 hidden lg:table-cell">
                    Created
                  </th>
                  <th className="px-5 py-3 font-medium text-gray-600 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.content.map((client) => (
                  <tr key={client.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3 font-medium text-gray-900">{client.companyName}</td>
                    <td className="px-5 py-3 text-gray-600 hidden md:table-cell">
                      {client.contactName}
                    </td>
                    <td className="px-5 py-3 text-gray-600 hidden sm:table-cell">
                      {client.email}
                    </td>
                    <td className="px-5 py-3 text-gray-600 hidden lg:table-cell">
                      {client.phone}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          client.active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {client.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-400 hidden lg:table-cell">
                      {format(new Date(client.createdAt), 'MMM d, yyyy')}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditTarget(client)}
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

      {/* Edit modal */}
      <Modal
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        title="Edit Client"
        size="md"
      >
        {editTarget && (
          <ClientForm
            client={editTarget}
            onSubmit={handleUpdate as (data: UpdateClientRequest) => Promise<void>}
            onCancel={() => setEditTarget(null)}
            isLoading={updateClient.isPending}
          />
        )}
      </Modal>
    </div>
  )
}
