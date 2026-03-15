import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Edit2,
  Trash2,
  UserCheck,
  Calendar,
  Tag,
  Building2,
  User
} from 'lucide-react'
import { format } from 'date-fns'
import { useTicket, useUpdateTicket, useDeleteTicket, useAssignTicket } from '../hooks/useTickets'
import { useUsers } from '../hooks/useUsers'
import { useAuth } from '../store/auth'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import CommentSection from '../components/tickets/CommentSection'
import TicketForm from '../components/tickets/TicketForm'
import type { UpdateTicketRequest, TicketStatus } from '../types'

const statusTransitions: Record<string, TicketStatus[]> = {
  OPEN: ['IN_PROGRESS', 'CLOSED'],
  IN_PROGRESS: ['PENDING', 'RESOLVED', 'CLOSED'],
  PENDING: ['IN_PROGRESS', 'RESOLVED', 'CLOSED'],
  RESOLVED: ['CLOSED', 'OPEN'],
  CLOSED: ['OPEN']
}

const statusButtonColors: Record<string, string> = {
  OPEN: 'bg-blue-100 text-blue-800 hover:bg-blue-200',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
  PENDING: 'bg-orange-100 text-orange-800 hover:bg-orange-200',
  RESOLVED: 'bg-green-100 text-green-800 hover:bg-green-200',
  CLOSED: 'bg-gray-100 text-gray-700 hover:bg-gray-200'
}

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const { data: ticket, isLoading, error } = useTicket(id!)
  const updateTicket = useUpdateTicket()
  const deleteTicket = useDeleteTicket()
  const assignTicket = useAssignTicket()

  const { data: usersPage } = useUsers(0, 100)

  const [editOpen, setEditOpen] = useState(false)
  const [assigneeId, setAssigneeId] = useState('')

  const isStaff = user?.role === 'ADMIN' || user?.role === 'AGENT'
  const isAdmin = user?.role === 'ADMIN'

  const handleUpdateTicket = async (data: UpdateTicketRequest) => {
    await updateTicket.mutateAsync({ id: id!, body: data })
    setEditOpen(false)
  }

  const handleStatusChange = async (status: TicketStatus) => {
    await updateTicket.mutateAsync({ id: id!, body: { status } })
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this ticket? This action cannot be undone.'))
      return
    await deleteTicket.mutateAsync(id!)
    navigate('/tickets')
  }

  const handleAssign = async () => {
    if (!assigneeId) return
    await assignTicket.mutateAsync({ id: id!, assigneeId })
    setAssigneeId('')
  }

  if (isLoading) return <LoadingSpinner />

  if (error || !ticket) {
    return (
      <div className="text-center py-20 text-red-500">
        Ticket not found or failed to load.
      </div>
    )
  }

  const nextStatuses = statusTransitions[ticket.status] ?? []
  const userOptions =
    usersPage?.content
      .filter((u) => u.role !== 'CLIENT')
      .map((u) => ({ value: u.id, label: `${u.name} (${u.role})` })) ?? []

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Top bar */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <Button variant="ghost" size="sm" onClick={() => navigate('/tickets')}>
          <ArrowLeft size={16} />
          Back to Tickets
        </Button>
        <div className="flex gap-2 flex-wrap">
          {isStaff && (
            <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
              <Edit2 size={14} />
              Edit
            </Button>
          )}
          {isAdmin && (
            <Button variant="danger" size="sm" onClick={handleDelete} loading={deleteTicket.isPending}>
              <Trash2 size={14} />
              Delete
            </Button>
          )}
        </div>
      </div>

      {/* Main card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-5">
        {/* Title & badges */}
        <div>
          <div className="flex flex-wrap gap-2 mb-2">
            <Badge value={ticket.status} variant="status" />
            <Badge value={ticket.priority} variant="priority" />
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
              {ticket.category.replace(/_/g, ' ')}
            </span>
          </div>
          <h1 className="text-xl font-bold text-gray-900">{ticket.title}</h1>
        </div>

        {/* Description */}
        <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed border-l-4 border-gray-200 pl-4 py-1">
          {ticket.description}
        </div>

        {/* Metadata grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div className="space-y-0.5">
            <p className="text-xs text-gray-400 uppercase font-semibold flex items-center gap-1">
              <Building2 size={11} /> Client
            </p>
            <p className="font-medium text-gray-800">{ticket.client?.companyName ?? '—'}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-xs text-gray-400 uppercase font-semibold flex items-center gap-1">
              <UserCheck size={11} /> Assignee
            </p>
            <p className="font-medium text-gray-800">{ticket.assignee?.name ?? 'Unassigned'}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-xs text-gray-400 uppercase font-semibold flex items-center gap-1">
              <User size={11} /> Created by
            </p>
            <p className="font-medium text-gray-800">{ticket.createdBy?.name ?? '—'}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-xs text-gray-400 uppercase font-semibold flex items-center gap-1">
              <Calendar size={11} /> Created
            </p>
            <p className="font-medium text-gray-800">
              {format(new Date(ticket.createdAt), 'MMM d, yyyy')}
            </p>
          </div>
          {ticket.resolvedAt && (
            <div className="space-y-0.5">
              <p className="text-xs text-gray-400 uppercase font-semibold flex items-center gap-1">
                <Tag size={11} /> Resolved
              </p>
              <p className="font-medium text-gray-800">
                {format(new Date(ticket.resolvedAt), 'MMM d, yyyy')}
              </p>
            </div>
          )}
          <div className="space-y-0.5">
            <p className="text-xs text-gray-400 uppercase font-semibold">Last updated</p>
            <p className="font-medium text-gray-800">
              {format(new Date(ticket.updatedAt), 'MMM d, yyyy')}
            </p>
          </div>
        </div>

        {/* Status transition buttons (ADMIN/AGENT) */}
        {isStaff && nextStatuses.length > 0 && (
          <div className="border-t border-gray-100 pt-4">
            <p className="text-xs text-gray-500 mb-2 font-medium uppercase">Change Status</p>
            <div className="flex flex-wrap gap-2">
              {nextStatuses.map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status)}
                  disabled={updateTicket.isPending}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${statusButtonColors[status]}`}
                >
                  {status.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Assign section (ADMIN/AGENT) */}
        {isStaff && userOptions.length > 0 && (
          <div className="border-t border-gray-100 pt-4">
            <p className="text-xs text-gray-500 mb-2 font-medium uppercase">Assign To</p>
            <div className="flex gap-2 flex-wrap">
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="flex-1 min-w-48 text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              >
                <option value="">Select a user...</option>
                {userOptions.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
              <Button
                variant="primary"
                size="sm"
                onClick={handleAssign}
                disabled={!assigneeId}
                loading={assignTicket.isPending}
              >
                <UserCheck size={14} />
                Assign
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Comments */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <CommentSection ticketId={id!} />
      </div>

      {/* Edit Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Ticket" size="md">
        <TicketForm
          ticket={ticket}
          onSubmit={handleUpdateTicket as (data: UpdateTicketRequest) => Promise<void>}
          onCancel={() => setEditOpen(false)}
          isLoading={updateTicket.isPending}
        />
      </Modal>
    </div>
  )
}
