import { useNavigate } from 'react-router-dom'
import { MessageSquare, User, Calendar } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { TicketResponse } from '../../types'
import Badge from '../ui/Badge'

interface TicketCardProps {
  ticket: TicketResponse
}

export default function TicketCard({ ticket }: TicketCardProps) {
  const navigate = useNavigate()

  return (
    <div
      onClick={() => navigate(`/tickets/${ticket.id}`)}
      className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 cursor-pointer hover:border-primary-300 hover:shadow-md transition-all duration-150 group"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/tickets/${ticket.id}`)}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold text-gray-900 group-hover:text-primary-700 line-clamp-2 flex-1">
          {ticket.title}
        </h3>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <Badge value={ticket.status} variant="status" />
          <Badge value={ticket.priority} variant="priority" />
        </div>
      </div>

      <p className="mt-1.5 text-xs text-gray-500 line-clamp-2">{ticket.description}</p>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-500">
        {/* Category */}
        <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
          {ticket.category.replace(/_/g, ' ')}
        </span>

        {/* Client */}
        <span className="flex items-center gap-1">
          <User size={12} />
          {ticket.client?.companyName ?? 'N/A'}
        </span>

        {/* Assignee */}
        {ticket.assignee ? (
          <span className="flex items-center gap-1 text-green-700">
            <User size={12} />
            {ticket.assignee.name}
          </span>
        ) : (
          <span className="text-orange-500">Unassigned</span>
        )}

        {/* Comments */}
        <span className="flex items-center gap-1">
          <MessageSquare size={12} />
          {ticket.commentCount}
        </span>

        {/* Date */}
        <span className="flex items-center gap-1 ml-auto">
          <Calendar size={12} />
          {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}
        </span>
      </div>
    </div>
  )
}
