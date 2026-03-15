import { Loader2 } from 'lucide-react'
import clsx from 'clsx'

interface LoadingSpinnerProps {
  size?: number
  className?: string
  fullPage?: boolean
}

export default function LoadingSpinner({
  size = 32,
  className,
  fullPage = false
}: LoadingSpinnerProps) {
  if (fullPage) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white/80 z-50">
        <Loader2 size={size} className={clsx('animate-spin text-primary-600', className)} />
      </div>
    )
  }
  return (
    <div className="flex items-center justify-center py-12">
      <Loader2 size={size} className={clsx('animate-spin text-primary-600', className)} />
    </div>
  )
}
