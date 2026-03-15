import { useNavigate } from 'react-router-dom'
import {
  Ticket,
  AlertCircle,
  Clock,
  CheckCircle,
  TrendingUp,
  Flame
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { useDashboardStats } from '../hooks/useDashboard'
import Badge from '../components/ui/Badge'
import LoadingSpinner from '../components/ui/LoadingSpinner'

interface StatCardProps {
  label: string
  value: number
  icon: React.ElementType
  color: string
  bgColor: string
}

function StatCard({ label, value, icon: Icon, color, bgColor }: StatCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${bgColor}`}>
        <Icon size={22} className={color} />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const { data: stats, isLoading, error } = useDashboardStats()

  if (isLoading) return <LoadingSpinner />

  if (error || !stats) {
    return (
      <div className="flex items-center justify-center py-20 text-red-500">
        Failed to load dashboard stats.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Overview of your support tickets</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Tickets"
          value={stats.totalTickets}
          icon={Ticket}
          color="text-primary-600"
          bgColor="bg-primary-50"
        />
        <StatCard
          label="Open"
          value={stats.openTickets}
          icon={AlertCircle}
          color="text-blue-600"
          bgColor="bg-blue-50"
        />
        <StatCard
          label="In Progress"
          value={stats.inProgressTickets}
          icon={Clock}
          color="text-yellow-600"
          bgColor="bg-yellow-50"
        />
        <StatCard
          label="Resolved"
          value={stats.resolvedTickets}
          icon={CheckCircle}
          color="text-green-600"
          bgColor="bg-green-50"
        />
      </div>

      {/* Priority breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-gray-500" />
            Tickets by Priority
          </h2>
          <div className="space-y-3">
            {Object.entries(stats.ticketsByPriority).map(([priority, count]) => (
              <div key={priority} className="flex items-center gap-3">
                <Badge value={priority} variant="priority" />
                <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-2 rounded-full bg-primary-500 transition-all"
                    style={{
                      width: stats.totalTickets
                        ? `${Math.round((count / stats.totalTickets) * 100)}%`
                        : '0%'
                    }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-700 w-6 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <Flame size={16} className="text-gray-500" />
            High Priority Alerts
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-red-50 border border-red-100 rounded-lg">
              <div className="flex items-center gap-2">
                <Badge value="CRITICAL" variant="priority" />
                <span className="text-sm text-gray-700">Critical tickets</span>
              </div>
              <span className="text-xl font-bold text-red-600">{stats.criticalTickets}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 border border-orange-100 rounded-lg">
              <div className="flex items-center gap-2">
                <Badge value="HIGH" variant="priority" />
                <span className="text-sm text-gray-700">High priority tickets</span>
              </div>
              <span className="text-xl font-bold text-orange-600">{stats.highTickets}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-lg">
              <span className="text-sm text-gray-700">Closed tickets</span>
              <span className="text-xl font-bold text-gray-600">{stats.closedTickets}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent tickets */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="text-sm font-semibold text-gray-900">Recent Tickets</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left bg-gray-50 border-b border-gray-200">
                <th className="px-5 py-3 font-medium text-gray-600">Title</th>
                <th className="px-5 py-3 font-medium text-gray-600">Status</th>
                <th className="px-5 py-3 font-medium text-gray-600">Priority</th>
                <th className="px-5 py-3 font-medium text-gray-600 hidden md:table-cell">
                  Client
                </th>
                <th className="px-5 py-3 font-medium text-gray-600 hidden lg:table-cell">
                  Created
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stats.recentTickets.map((ticket) => (
                <tr
                  key={ticket.id}
                  onClick={() => navigate(`/tickets/${ticket.id}`)}
                  className="hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <td className="px-5 py-3 font-medium text-gray-900 max-w-xs">
                    <span className="line-clamp-1">{ticket.title}</span>
                  </td>
                  <td className="px-5 py-3">
                    <Badge value={ticket.status} variant="status" />
                  </td>
                  <td className="px-5 py-3">
                    <Badge value={ticket.priority} variant="priority" />
                  </td>
                  <td className="px-5 py-3 text-gray-500 hidden md:table-cell">
                    {ticket.client?.companyName ?? '—'}
                  </td>
                  <td className="px-5 py-3 text-gray-400 hidden lg:table-cell">
                    {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}
                  </td>
                </tr>
              ))}
              {stats.recentTickets.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-gray-400">
                    No recent tickets
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
