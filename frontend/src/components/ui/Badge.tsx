import clsx from 'clsx'

type BadgeVariant = 'status' | 'priority' | 'role'

interface BadgeProps {
  value: string
  variant?: BadgeVariant
  className?: string
}

const statusColors: Record<string, string> = {
  OPEN: 'bg-blue-100 text-blue-800',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-800',
  PENDING: 'bg-orange-100 text-orange-800',
  RESOLVED: 'bg-green-100 text-green-800',
  CLOSED: 'bg-gray-100 text-gray-700'
}

const priorityColors: Record<string, string> = {
  LOW: 'bg-gray-100 text-gray-700',
  MEDIUM: 'bg-blue-100 text-blue-800',
  HIGH: 'bg-orange-100 text-orange-800',
  CRITICAL: 'bg-red-100 text-red-800'
}

const roleColors: Record<string, string> = {
  ADMIN: 'bg-purple-100 text-purple-800',
  AGENT: 'bg-blue-100 text-blue-800',
  DEVELOPER: 'bg-green-100 text-green-800',
  CLIENT: 'bg-gray-100 text-gray-700'
}

function getColor(value: string, variant?: BadgeVariant): string {
  if (variant === 'status') return statusColors[value] ?? 'bg-gray-100 text-gray-700'
  if (variant === 'priority') return priorityColors[value] ?? 'bg-gray-100 text-gray-700'
  if (variant === 'role') return roleColors[value] ?? 'bg-gray-100 text-gray-700'
  // auto-detect
  if (value in statusColors) return statusColors[value]
  if (value in priorityColors) return priorityColors[value]
  if (value in roleColors) return roleColors[value]
  return 'bg-gray-100 text-gray-700'
}

function formatLabel(value: string): string {
  return value.replace(/_/g, ' ')
}

export default function Badge({ value, variant, className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        getColor(value, variant),
        className
      )}
    >
      {formatLabel(value)}
    </span>
  )
}
