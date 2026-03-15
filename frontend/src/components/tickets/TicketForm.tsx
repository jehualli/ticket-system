import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Input from '../ui/Input'
import Textarea from '../ui/Textarea'
import Select from '../ui/Select'
import Button from '../ui/Button'
import { useAuth } from '../../store/auth'
import { useClients } from '../../hooks/useClients'
import type { TicketResponse, CreateTicketRequest, UpdateTicketRequest } from '../../types'

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  category: z.enum(['TECHNICAL', 'BILLING', 'GENERAL', 'FEATURE_REQUEST', 'BUG', 'OTHER']),
  clientId: z.string().optional()
})

type FormValues = z.infer<typeof schema>

interface TicketFormProps {
  ticket?: TicketResponse
  onSubmit: (data: CreateTicketRequest | UpdateTicketRequest) => Promise<void>
  onCancel?: () => void
  isLoading?: boolean
}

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

export default function TicketForm({ ticket, onSubmit, onCancel, isLoading }: TicketFormProps) {
  const { user } = useAuth()
  const isStaff = user?.role === 'ADMIN' || user?.role === 'AGENT'

  const { data: clientsPage } = useClients(0, 100)

  const clientOptions =
    clientsPage?.content.map((c) => ({
      value: c.id,
      label: c.companyName
    })) ?? []

  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: ticket?.title ?? '',
      description: ticket?.description ?? '',
      priority: ticket?.priority ?? 'MEDIUM',
      category: ticket?.category ?? 'GENERAL',
      clientId: ticket?.client?.id ?? ''
    }
  })

  const handleFormSubmit = async (values: FormValues) => {
    const payload: CreateTicketRequest | UpdateTicketRequest = {
      title: values.title,
      description: values.description,
      priority: values.priority,
      category: values.category,
      ...(isStaff && values.clientId ? { clientId: values.clientId } : {})
    }
    await onSubmit(payload)
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Input
        label="Title"
        placeholder="Brief description of the issue"
        error={errors.title?.message}
        {...register('title')}
      />

      <Textarea
        label="Description"
        placeholder="Detailed description of the issue..."
        error={errors.description?.message}
        rows={5}
        {...register('description')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Controller
          name="priority"
          control={control}
          render={({ field }) => (
            <Select
              label="Priority"
              options={priorityOptions}
              error={errors.priority?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="category"
          control={control}
          render={({ field }) => (
            <Select
              label="Category"
              options={categoryOptions}
              error={errors.category?.message}
              {...field}
            />
          )}
        />
      </div>

      {isStaff && clientOptions.length > 0 && (
        <Controller
          name="clientId"
          control={control}
          render={({ field }) => (
            <Select
              label="Client"
              options={clientOptions}
              placeholder="Select a client"
              error={errors.clientId?.message}
              {...field}
            />
          )}
        />
      )}

      <div className="flex gap-3 pt-2 justify-end">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" loading={isLoading}>
          {ticket ? 'Save Changes' : 'Create Ticket'}
        </Button>
      </div>
    </form>
  )
}
