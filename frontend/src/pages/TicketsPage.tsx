import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Ticket } from 'lucide-react'
import { useTickets } from '../hooks/useTickets'
import { useAuth } from '../store/auth'
import TicketCard from '../components/tickets/TicketCard'
import TicketFiltersBar from '../components/tickets/TicketFilters'
import Button from '../components/ui/Button'
import Pagination from '../components/ui/Pagination'
import EmptyState from '../components/ui/EmptyState'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import type { TicketFilters } from '../types'

export default function TicketsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [filters, setFilters] = useState<TicketFilters>({ page: 0, size: 10 })
  const { data, isLoading, error } = useTickets(filters)

  const canCreate =
    user?.role === 'ADMIN' ||
    user?.role === 'AGENT' ||
    user?.role === 'CLIENT'

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Tickets</h1>
          {data && (
            <p className="text-sm text-gray-500 mt-0.5">
              {data.totalElements} ticket{data.totalElements !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        {canCreate && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/tickets/new')}
          >
            <Plus size={16} />
            New Ticket
          </Button>
        )}
      </div>

      {/* Filters */}
      <TicketFiltersBar filters={filters} onChange={setFilters} />

      {/* Content */}
      {isLoading ? (
        <LoadingSpinner />
      ) : error ? (
        <div className="text-center py-12 text-red-500 text-sm">
          Failed to load tickets. Please try again.
        </div>
      ) : !data || data.content.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No tickets found"
          description={
            filters.status || filters.priority || filters.category || filters.search
              ? 'Try adjusting your filters.'
              : 'Create your first support ticket.'
          }
          action={
            canCreate
              ? { label: 'Create Ticket', onClick: () => navigate('/tickets/new') }
              : undefined
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {data.content.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}
          </div>

          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            totalElements={data.totalElements}
            size={data.size}
            onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
          />
        </>
      )}
    </div>
  )
}
