import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Ticket,
  Users,
  Building2,
  X,
  HeadphonesIcon
} from 'lucide-react'
import clsx from 'clsx'
import { useAuth } from '../../store/auth'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

interface NavItem {
  to: string
  label: string
  icon: React.ElementType
  roles: string[]
}

const navItems: NavItem[] = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: ['ADMIN', 'AGENT']
  },
  {
    to: '/tickets',
    label: 'Tickets',
    icon: Ticket,
    roles: ['ADMIN', 'AGENT', 'DEVELOPER', 'CLIENT']
  },
  {
    to: '/clients',
    label: 'Clients',
    icon: Building2,
    roles: ['ADMIN', 'AGENT']
  },
  {
    to: '/users',
    label: 'Users',
    icon: Users,
    roles: ['ADMIN']
  }
]

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { user } = useAuth()
  const role = user?.role ?? ''

  const visibleItems = navItems.filter((item) => item.roles.includes(role))

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={clsx(
          'fixed top-0 left-0 h-full w-64 bg-gray-900 z-30 flex flex-col',
          'transition-transform duration-200',
          open ? 'translate-x-0' : '-translate-x-full',
          'lg:translate-x-0 lg:static lg:z-auto'
        )}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-primary-600 rounded-lg">
              <HeadphonesIcon size={18} className="text-white" />
            </div>
            <span className="text-white font-semibold text-base tracking-tight">
              TicketDesk
            </span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-gray-400 hover:text-white transition-colors"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                )
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User info at bottom */}
        {user && (
          <div className="px-4 py-3 border-t border-gray-700">
            <p className="text-xs text-gray-400 truncate">{user.email}</p>
            <p className="text-xs text-gray-500 mt-0.5">{user.role}</p>
          </div>
        )}
      </aside>
    </>
  )
}
