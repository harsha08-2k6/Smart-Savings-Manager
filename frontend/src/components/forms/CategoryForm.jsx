import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { X, Save, Palette } from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Modal } from '../ui/Modal'

const CATEGORY_TYPES = [
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expense' },
  { value: 'savings', label: 'Savings' },
]

const DEFAULT_COLORS = [
  '#10b981', '#059669', '#34d399', '#6ee7b7',
  '#ef4444', '#dc2626', '#f87171', '#fca5a5',
  '#3b82f6', '#2563eb', '#60a5fa', '#93c5fd',
  '#f59e0b', '#d97706', '#fbbf24', '#fcd34d',
  '#8b5cf6', '#7c3aed', '#a78bfa', '#c4b5fd',
  '#ec4899', '#db2777', '#f472b6', '#f9a8d4',
  '#06b6d4', '#0891b2', '#22d3ee', '#67e8f9',
]

export function CategoryForm({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  loading = false
}) {
  const [selectedColor, setSelectedColor] = useState(initialData?.color || '#3b82f6')

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: {
      name: initialData?.name || '',
      type: initialData?.type || 'expense',
      color: initialData?.color || '#3b82f6',
      icon: initialData?.icon || '',
      sort_order: initialData?.sort_order || 0,
    }
  })

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name || '',
        type: initialData.type || 'expense',
        color: initialData.color || '#3b82f6',
        icon: initialData.icon || '',
        sort_order: initialData?.sort_order || 0,
      })
      setSelectedColor(initialData.color || '#3b82f6')
    } else {
      reset({
        name: '',
        type: 'expense',
        color: '#3b82f6',
        icon: '',
        sort_order: 0,
      })
      setSelectedColor('#3b82f6')
    }
  }, [initialData, reset])

  // Watch color changes
  useEffect(() => {
    const color = watch('color')
    if (color) setSelectedColor(color)
  }, [watch])

  const onFormSubmit = (data) => {
    onSubmit({
      ...data,
      color: selectedColor,
      sort_order: parseInt(data.sort_order) || 0,
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Category' : 'Add Category'}
      size="md"
    >
      <form onSubmit={handleSubmit(onFormSubmit)} className="transaction-form">
        <Input
          label="Category Name"
          placeholder="Enter category name"
          error={errors.name?.message}
          {...register('name', {
            required: 'Name is required',
            maxLength: { value: 100, message: 'Name too long' }
          })}
        />

        <div className="form-group">
          <label className="form-label">Type</label>
          <div className="flex gap-2">
            {CATEGORY_TYPES.map(type => (
              <button
                key={type.value}
                type="button"
                className={`btn flex-1 ${watch('type') === type.value ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setValue('type', type.value)}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Color</label>
          <div className="flex flex-wrap gap-2">
            {DEFAULT_COLORS.map(color => (
              <button
                key={color}
                type="button"
                className={`category-color border-2 transition-fast ${
                  selectedColor === color ? 'border-primary scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: color }}
                onClick={() => {
                  setSelectedColor(color)
                  setValue('color', color)
                }}
                aria-label={`Color ${color}`}
                aria-pressed={selectedColor === color}
              />
            ))}
            <Input
              type="color"
              value={selectedColor}
              onChange={e => {
                setSelectedColor(e.target.value)
                setValue('color', e.target.value)
              }}
              className="w-10 h-10 p-0 border-2 border-border-light"
              aria-label="Custom color"
            />
          </div>
        </div>

        <Input
          label="Icon (Optional)"
          type="text"
          placeholder="e.g., shopping-cart, credit-card"
          {...register('icon', { maxLength: { value: 50, message: 'Icon name too long' } })}
        />

        <Input
          label="Sort Order"
          type="number"
          min="0"
          placeholder="0"
          {...register('sort_order', { valueAsNumber: true })}
        />

        <div className="form-actions">
          <Button type="button" variant="secondary" onClick={onClose}>
            <X size={16} /> Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            <Save size={16} /> {initialData ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}