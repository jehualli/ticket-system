import { useRef } from 'react'
import { Search, X } from 'lucide-react'
import Select from '../ui/Select'
import Button from '../ui/Button'
import type { TicketFilters } from '../../types'

interface TicketFiltersProps {
  filters: TicketFilters
  onChange: (filters: TicketFilters) => void
}

const statusOptions = [
  { value: 'OPEN', label: 'Open' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'CLOSED', label: 'Closed' }
]

const priorityOptions = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'CRITICAL', label: 'Critical' }
]

const categoryOptions = [
  { value: 'TECHNICAL', label: 'Technical' },
  { value: 'BILLING', label: 'Billing' },
  { value: 'GENERAL', label: 'General' },
  { value: 'FEATURE_REQUEST', label: 'Feature Request' },
  { value: 'BUG', label: 'Bug' },
  { value: 'OTHER', label: 'Other' }
]

export default function TicketFiltersBar({ filters, onChange }: TicketFiltersProps) {
  const searchRef = useRef<HTMLInputElement>(null)

  const hasFilters =
    !!filters.status || !!filters.priority || !!filters.category || !!filters.search

  const handleReset = () => {
    if (searchRef.current) searchRef.current.value = ''
    onChange({ page: 0, size: filters.size })
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
      <div className="flex flex-wrap gap-3 items-end">
        {/* Search */}
        <div className="flex-1 min-w-48">
          <label className="text-sm font-medium text-gray-700 mb-1 block">Search</label>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              ref={searchRef}
              type="text"
              defaultValue={filters.search}
              placeholder="Search tickets..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              onChange={(e) =>
                onChange({ ...filters, search: e.target.value || undefined, page: 0 })
              }
            />
          </div>
        </div>

        {/* Status */}
        <div className="min-w-36">
          <Select
            label="Status"
            options={statusOptions}
            value={filters.status ?? ''}
            placeholder="All statuses"
            onChange={(e) =>
              onChange({ ...filters, status: e.target.value || undefined, page: 0 })
            }
          />
        </div>

        {/* Priority */}
        <div className="min-w-36">
          <Select
            label="Priority"
            options={priorityOptions}
            value={filters.priority ?? ''}
            placeholder="All priorities"
            onChange={(e) =>
              onChange({ ...filters, priority: e.target.value || undefined, page: 0 })
            }
          />
        </div>

        {/* Category */}
        <div className="min-w-40">
          <Select
            label="Category"
            options={categoryOptions}
            value={filters.category ?? ''}
            placeholder="All categories"
            onChange={(e) =>
              onChange({ ...filters, category: e.target.value || undefined, page: 0 })
            }
          />
        </div>

        {/* Reset */}
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <X size={14} />
            Reset
          </Button>
        )}
      </div>
    </div>
  )
}
