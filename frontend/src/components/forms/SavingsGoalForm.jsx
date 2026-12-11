import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { X, Save, Target, Calendar } from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Modal } from '../ui/Modal'
import { format } from 'date-fns'

export function SavingsGoalForm({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  categories = [],
  loading = false
}) {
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
      target_amount: initialData?.target_amount || '',
      category_id: initialData?.category_id || '',
      target_date: initialData?.target_date || '',
      description: initialData?.description || '',
    }
  })

  // Filter savings categories only
  const savingsCategories = categories.filter(c => c.type === 'savings')
  const categoryOptions = savingsCategories.map(c => ({
    value: c.id,
    label: c.name
  }))

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name || '',
        target_amount: initialData.target_amount || '',
        category_id: initialData.category_id || '',
        target_date: initialData.target_date ? format(new Date(initialData.target_date), 'yyyy-MM-dd') : '',
        description: initialData.description || '',
      })
    } else {
      reset({
        name: '',
        target_amount: '',
        category_id: '',
        target_date: '',
        description: '',
      })
    }
  }, [initialData, reset])

  const onFormSubmit = (data) => {
    onSubmit({
      ...data,
      target_amount: parseFloat(data.target_amount),
      category_id: data.category_id || null,
      target_date: data.target_date || null,
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Savings Goal' : 'Create Savings Goal'}
      size="md"
    >
      <form onSubmit={handleSubmit(onFormSubmit)} className="transaction-form">
        <Input
          label="Goal Name"
          placeholder="e.g., Vacation Fund"
          error={errors.name?.message}
          {...register('name', {
            required: 'Name is required',
            maxLength: { value: 100, message: 'Name too long' }
          })}
        />

        <Input
          label="Target Amount"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          error={errors.target_amount?.message}
          {...register('target_amount', {
            required: 'Target amount is required',
            min: { value: 0.01, message: 'Amount must be greater than 0' }
          })}
        />

        <Select
          label="Category (Optional)"
          placeholder="Select savings category"
          options={categoryOptions}
          {...register('category_id')}
        />

        <Input
          label="Target Date (Optional)"
          type="date"
          {...register('target_date')}
        />

        <Input
          label="Description (Optional)"
          type="text"
          placeholder="Add a description..."
          {...register('description', { maxLength: { value: 500, message: 'Description too long' } })}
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