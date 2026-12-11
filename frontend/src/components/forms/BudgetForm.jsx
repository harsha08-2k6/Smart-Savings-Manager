import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { X, Save, Calendar } from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Modal } from '../ui/Modal'
import { format } from 'date-fns'

export function BudgetForm({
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
      amount: initialData?.amount || '',
      category_id: initialData?.category_id || '',
      month: initialData?.month || format(new Date(), 'yyyy-MM'),
      alert_threshold: initialData?.alert_threshold || 80,
    }
  })

  // Filter expense categories only
  const expenseCategories = categories.filter(c => c.type === 'expense')
  const categoryOptions = expenseCategories.map(c => ({
    value: c.id,
    label: c.name
  }))

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name || '',
        amount: initialData.amount || '',
        category_id: initialData.category_id || '',
        month: initialData.month ? format(new Date(initialData.month), 'yyyy-MM') : format(new Date(), 'yyyy-MM'),
        alert_threshold: initialData.alert_threshold || 80,
      })
    } else {
      reset({
        name: '',
        amount: '',
        category_id: '',
        month: format(new Date(), 'yyyy-MM'),
        alert_threshold: 80,
      })
    }
  }, [initialData, reset])

  const onFormSubmit = (data) => {
    onSubmit({
      ...data,
      amount: parseFloat(data.amount),
      category_id: data.category_id || null,
      alert_threshold: parseFloat(data.alert_threshold),
      month: data.month + '-01',
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Budget' : 'Create Budget'}
      size="md"
    >
      <form onSubmit={handleSubmit(onFormSubmit)} className="transaction-form">
        <Input
          label="Budget Name"
          placeholder="e.g., Monthly Food Budget"
          error={errors.name?.message}
          {...register('name', {
            required: 'Name is required',
            maxLength: { value: 100, message: 'Name too long' }
          })}
        />

        <Input
          label="Amount"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          error={errors.amount?.message}
          {...register('amount', {
            required: 'Amount is required',
            min: { value: 0.01, message: 'Amount must be greater than 0' }
          })}
        />

        <Select
          label="Category (Optional)"
          placeholder="Select category (leave empty for overall budget)"
          options={categoryOptions}
          {...register('category_id')}
        />

        <Input
          label="Month"
          type="month"
          error={errors.month?.message}
          {...register('month', { required: 'Month is required' })}
        />

        <Input
          label="Alert Threshold (%)"
          type="number"
          min="0"
          max="100"
          step="1"
          placeholder="80"
          {...register('alert_threshold', {
            valueAsNumber: true,
            min: { value: 0, message: 'Must be at least 0' },
            max: { value: 100, message: 'Must be at most 100' }
          })}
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