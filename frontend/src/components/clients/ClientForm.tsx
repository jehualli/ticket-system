import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Input from '../ui/Input'
import Button from '../ui/Button'
import type { ClientResponse, CreateClientRequest, UpdateClientRequest } from '../../types'

const createSchema = z.object({
  companyName: z.string().min(2, 'Company name is required'),
  contactName: z.string().min(2, 'Contact name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(5, 'Phone number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters')
})

const editSchema = z.object({
  companyName: z.string().min(2, 'Company name is required'),
  contactName: z.string().min(2, 'Contact name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(5, 'Phone number is required'),
  password: z.string().optional()
})

type CreateFormValues = z.infer<typeof createSchema>
type EditFormValues = z.infer<typeof editSchema>

interface ClientFormProps {
  client?: ClientResponse
  onSubmit: (data: CreateClientRequest | UpdateClientRequest) => Promise<void>
  onCancel?: () => void
  isLoading?: boolean
}

export default function ClientForm({ client, onSubmit, onCancel, isLoading }: ClientFormProps) {
  const isEdit = !!client

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<CreateFormValues | EditFormValues>({
    resolver: zodResolver(isEdit ? editSchema : createSchema),
    defaultValues: {
      companyName: client?.companyName ?? '',
      contactName: client?.contactName ?? '',
      email: client?.email ?? '',
      phone: client?.phone ?? '',
      password: ''
    }
  })

  const handleFormSubmit = async (values: CreateFormValues | EditFormValues) => {
    if (isEdit) {
      const { password: _pwd, ...rest } = values as EditFormValues
      await onSubmit(rest as UpdateClientRequest)
    } else {
      await onSubmit(values as CreateClientRequest)
    }
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Input
        label="Company Name"
        placeholder="Acme Corp"
        error={(errors as Record<string, { message?: string }>).companyName?.message}
        {...register('companyName')}
      />
      <Input
        label="Contact Name"
        placeholder="John Doe"
        error={(errors as Record<string, { message?: string }>).contactName?.message}
        {...register('contactName')}
      />
      <Input
        label="Email"
        type="email"
        placeholder="contact@acme.com"
        error={(errors as Record<string, { message?: string }>).email?.message}
        {...register('email')}
      />
      <Input
        label="Phone"
        type="tel"
        placeholder="+1 555 000 0000"
        error={(errors as Record<string, { message?: string }>).phone?.message}
        {...register('phone')}
      />
      {!isEdit && (
        <Input
          label="Password"
          type="password"
          placeholder="Minimum 6 characters"
          error={(errors as Record<string, { message?: string }>).password?.message}
          {...register('password')}
        />
      )}

      <div className="flex gap-3 pt-2 justify-end">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" loading={isLoading}>
          {isEdit ? 'Save Changes' : 'Create Client'}
        </Button>
      </div>
    </form>
  )
}
