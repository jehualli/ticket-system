import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Button from '../ui/Button'
import type { UserResponse, CreateUserRequest, UpdateUserRequest, Role } from '../../types'

const createSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['ADMIN', 'AGENT', 'DEVELOPER', 'CLIENT']),
  active: z.boolean()
})

const editSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  password: z.string().optional(),
  role: z.enum(['ADMIN', 'AGENT', 'DEVELOPER', 'CLIENT']),
  active: z.boolean()
})

type CreateFormValues = z.infer<typeof createSchema>
type EditFormValues = z.infer<typeof editSchema>

interface UserFormProps {
  user?: UserResponse
  onSubmit: (data: CreateUserRequest | UpdateUserRequest) => Promise<void>
  onCancel?: () => void
  isLoading?: boolean
}

const roleOptions = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'AGENT', label: 'Agent' },
  { value: 'DEVELOPER', label: 'Developer' },
  { value: 'CLIENT', label: 'Client' }
]

export default function UserForm({ user, onSubmit, onCancel, isLoading }: UserFormProps) {
  const isEdit = !!user

  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<CreateFormValues | EditFormValues>({
    resolver: zodResolver(isEdit ? editSchema : createSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      password: '',
      role: (user?.role as Role) ?? 'AGENT',
      active: user?.active ?? true
    }
  })

  const handleFormSubmit = async (values: CreateFormValues | EditFormValues) => {
    if (isEdit) {
      const { password: pwd, ...rest } = values as EditFormValues
      const payload: UpdateUserRequest = {
        name: rest.name,
        email: rest.email,
        role: rest.role as Role,
        active: rest.active
      }
      if (pwd) (payload as UpdateUserRequest & { password: string }).password = pwd
      await onSubmit(payload)
    } else {
      await onSubmit(values as CreateUserRequest)
    }
  }

  const e = errors as Record<string, { message?: string }>

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Input
        label="Name"
        placeholder="Jane Smith"
        error={e.name?.message}
        {...register('name')}
      />
      <Input
        label="Email"
        type="email"
        placeholder="jane@example.com"
        error={e.email?.message}
        {...register('email')}
      />
      <Input
        label={isEdit ? 'New Password (leave blank to keep current)' : 'Password'}
        type="password"
        placeholder="Minimum 6 characters"
        error={e.password?.message}
        {...register('password')}
      />

      <Controller
        name="role"
        control={control}
        render={({ field }) => (
          <Select
            label="Role"
            options={roleOptions}
            error={e.role?.message}
            {...field}
          />
        )}
      />

      <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
        <input
          type="checkbox"
          {...register('active')}
          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
        />
        Active account
      </label>

      <div className="flex gap-3 pt-2 justify-end">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" loading={isLoading}>
          {isEdit ? 'Save Changes' : 'Create User'}
        </Button>
      </div>
    </form>
  )
}
