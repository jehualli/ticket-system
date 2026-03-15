import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useCreateTicket } from '../hooks/useTickets'
import TicketForm from '../components/tickets/TicketForm'
import Button from '../components/ui/Button'
import type { CreateTicketRequest, UpdateTicketRequest } from '../types'

export default function CreateTicketPage() {
  const navigate = useNavigate()
  const createTicket = useCreateTicket()

  const handleSubmit = async (data: CreateTicketRequest | UpdateTicketRequest) => {
    const ticket = await createTicket.mutateAsync(data as CreateTicketRequest)
    navigate(`/tickets/${ticket.id}`)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Back
        </Button>
        <h1 className="text-xl font-bold text-gray-900">New Ticket</h1>
      </div>

      {createTicket.error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {(createTicket.error as { response?: { data?: { message?: string } } }).response?.data
            ?.message ?? 'Failed to create ticket. Please try again.'}
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <TicketForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/tickets')}
          isLoading={createTicket.isPending}
        />
      </div>
    </div>
  )
}
