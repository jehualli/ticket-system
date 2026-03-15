import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useCreateClient } from '../hooks/useClients'
import ClientForm from '../components/clients/ClientForm'
import Button from '../components/ui/Button'
import type { CreateClientRequest, UpdateClientRequest } from '../types'

export default function CreateClientPage() {
  const navigate = useNavigate()
  const createClient = useCreateClient()

  const handleSubmit = async (data: CreateClientRequest | UpdateClientRequest) => {
    await createClient.mutateAsync(data as CreateClientRequest)
    navigate('/clients')
  }

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('/clients')}>
          <ArrowLeft size={16} />
          Back
        </Button>
        <h1 className="text-xl font-bold text-gray-900">New Client</h1>
      </div>

      {createClient.error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {(createClient.error as { response?: { data?: { message?: string } } }).response?.data
            ?.message ?? 'Failed to create client. Please try again.'}
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <ClientForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/clients')}
          isLoading={createClient.isPending}
        />
      </div>
    </div>
  )
}
