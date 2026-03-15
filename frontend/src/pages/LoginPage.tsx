import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { HeadphonesIcon, AlertCircle } from 'lucide-react'
import api from '../lib/axios'
import { useAuth } from '../store/auth'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import type { AuthResponse } from '../types'

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required')
})

type FormValues = z.infer<typeof schema>

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [apiError, setApiError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema)
  })

  const onSubmit = async (values: FormValues) => {
    setApiError('')
    try {
      const { data } = await api.post<AuthResponse>('/auth/login', values)
      login(data)
      const role = data.role
      if (role === 'ADMIN' || role === 'AGENT') {
        navigate('/dashboard')
      } else {
        navigate('/tickets')
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      setApiError(
        error.response?.data?.message ?? 'Invalid email or password. Please try again.'
      )
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          {/* Brand */}
          <div className="flex flex-col items-center mb-8">
            <div className="p-3 bg-primary-600 rounded-2xl mb-3">
              <HeadphonesIcon size={28} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">TicketDesk</h1>
            <p className="text-sm text-gray-500 mt-1">Sign in to your account</p>
          </div>

          {/* Error */}
          {apiError && (
            <div className="mb-4 flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              {apiError}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Password"
              type="password"
              placeholder="Your password"
              autoComplete="current-password"
              error={errors.password?.message}
              {...register('password')}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              loading={isSubmitting}
            >
              Sign In
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Ticket Management System &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  )
}
