import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { X, Save, Plus } from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Modal } from '../ui/Modal'
import { categoryService } from '../../services/categories'

const TRANSACTION_TYPES = [
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expense' },
  { value: 'savings', label: 'Savings' },
]

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'upi', label: 'UPI' },
  { value: 'card', label: 'Card' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
]

const SAVINGS_TYPES = [
  { value: 'deposit', label: 'Deposit' },
  { value: 'withdrawal', label: 'Withdrawal' },
]

export function TransactionForm({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  categories = [],
  loading = false
}) {
  const [transactionType, setTransactionType] = useState(initialData?.type || 'expense')
  const [incomeCategories, setIncomeCategories] = useState([])
  const [expenseCategories, setExpenseCategories] = useState([])
  const [savingsCategories, setSavingsCategories] = useState([])

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      amount: initialData?.amount || '',
      date: initialData?.date || new Date().toISOString().split('T')[0],
      category_id: initialData?.category_id || '',
      description: initialData?.description || '',
      payment_method: initialData?.payment_method || '',
      savings_transaction_type: initialData?.savings_transaction_type || 'deposit',
    }
  })

  // Filter categories by type
  useEffect(() => {
    setIncomeCategories(categories.filter(c => c.type === 'income'))
    setExpenseCategories(categories.filter(c => c.type === 'expense'))
    setSavingsCategories(categories.filter(c => c.type === 'savings'))
  }, [categories])

  // Reset form when initialData changes
  useEffect(() => {
    if (initialData) {
      reset({
        amount: initialData.amount || '',
        date: initialData.date || new Date().toISOString().split('T')[0],
        category_id: initialData.category_id || '',
        description: initialData.description || '',
        payment_method: initialData.payment_method || '',
        savings_transaction_type: initialData.savings_transaction_type || 'deposit',
      })
      setTransactionType(initialData.type)
    } else {
      reset({
        amount: '',
        date: new Date().toISOString().split('T')[0],
        category_id: '',
        description: '',
        payment_method: '',
        savings_transaction_type: 'deposit',
      })
      setTransactionType('expense')
    }
  }, [initialData, reset])

  // Watch transaction type for dynamic fields
  const watchedType = transactionType

  const getCategoriesForType = (type) => {
    switch (type) {
      case 'income': return incomeCategories
      case 'expense': return expenseCategories
      case 'savings': return savingsCategories
      default: return []
    }
  }

  const currentCategories = getCategoriesForType(watchedType)

  const onFormSubmit = (data) => {
    onSubmit({
      ...data,
      type: watchedType,
      amount: parseFloat(data.amount),
      category_id: data.category_id || null,
    })
  }

  const categoryOptions = currentCategories.map(c => ({
    value: c.id,
    label: c.name
  }))

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Transaction' : 'Add Transaction'}
      size="lg"
    >
      <form onSubmit={handleSubmit(onFormSubmit)} className="transaction-form">
        {/* Transaction Type Selector */}
        <div className="form-group">
          <label className="form-label">Transaction Type</label>
          <div className="flex gap-2">
            {TRANSACTION_TYPES.map(type => (
              <button
                key={type.value}
                type="button"
                className={`btn flex-1 ${transactionType === type.value ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setTransactionType(type.value)}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Amount */}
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

        {/* Date */}
        <Input
          label="Date"
          type="date"
          error={errors.date?.message}
          {...register('date', { required: 'Date is required' })}
        />

        {/* Category */}
        <Select
          label="Category"
          placeholder="Select category"
          options={categoryOptions}
          error={errors.category_id?.message}
          {...register('category_id')}
        />

        {/* Description */}
        <Input
          label="Description (Optional)"
          type="text"
          placeholder="Enter description..."
          {...register('description', { maxLength: { value: 500, message: 'Description too long' } })}
        />

        {/* Payment Method (for expenses) */}
        {watchedType === 'expense' && (
          <Select
            label="Payment Method"
            placeholder="Select payment method"
            options={PAYMENT_METHODS}
            {...register('payment_method')}
          />
        )}

        {/* Savings Transaction Type (for savings) */}
        {watchedType === 'savings' && (
          <Select
            label="Transaction Type"
            placeholder="Select type"
            options={SAVINGS_TYPES}
            {...register('savings_transaction_type')}
          />
        )}

        {/* Form Actions */}
        <div className="form-actions">
          <Button type="button" variant="secondary" onClick={onClose}>
            <X size={16} /> Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            <Save size={16} /> {initialData ? 'Update' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}