import { useState, useEffect } from 'react'
import { Plus, Search, Filter, Edit, Trash2, Download, Upload, FileSpreadsheet } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { useTransactions } from '../hooks/useTransactions'
import { useCategories } from '../hooks/useCategories'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Table } from '../components/ui/Table'
import { Modal } from '../components/ui/Modal'
import { TransactionForm } from '../components/forms/TransactionForm'
import { Badge } from '../components/ui/Badge'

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

export function Transactions() {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [paymentFilter, setPaymentFilter] = useState('')
  const [savingsTypeFilter, setSavingsTypeFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [syncStatusFilter, setSyncStatusFilter] = useState('')

  const { categories } = useCategories()
  const { transactions, loading, pagination, setPage, fetchTransactions } = useTransactions({
    search,
    type: typeFilter,
    category_id: categoryFilter,
    start_date: dateFrom,
    end_date: dateTo,
  })

  const handleSubmit = async (data) => {
    try {
      if (editingTransaction) {
        // await updateTransaction
      } else {
        // await createTransaction
      }
      setShowForm(false)
      setEditingTransaction(null)
      fetchTransactions()
    } catch (err) {
      console.error('Failed to save transaction:', err)
    }
  }

  const handleEdit = (tx) => {
    setEditingTransaction(tx)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      // await deleteTransaction
      fetchTransactions()
    }
  }

  const getFilteredCategories = () => {
    if (!typeFilter) return categories
    return categories.filter(c => c.type === typeFilter)
  }

  const columns = [
    { key: 'date', header: 'Date', render: (val) => format(parseISO(val), 'MMM d, yyyy') },
    { key: 'type', header: 'Type', render: (val) => {
      const type = TRANSACTION_TYPES.find(t => t.value === val)
      return type ? (
        <Badge variant={val === 'income' ? 'success' : val === 'expense' ? 'danger' : 'primary'}>
          {type.label}
        </Badge>
      ) : val
    }},
    { key: 'category_name', header: 'Category' },
    { key: 'description', header: 'Description', render: (val) => val || '-' },
    { key: 'amount', header: 'Amount', render: (val) => `₹${Number(val).toLocaleString()}` },
    { key: 'payment_method', header: 'Payment', render: (val) => val || '-' },
    { key: 'savings_transaction_type', header: 'Savings Type', render: (val) => {
      if (!val) return '-'
      const type = SAVINGS_TYPES.find(t => t.value === val)
      return type ? (
        <Badge variant={val === 'deposit' ? 'success' : 'danger'}>
          {type.label}
        </Badge>
      ) : val
    }},
    { key: 'sync_status', header: 'Sync', render: (val) => (
      <Badge variant={val === 'synced' ? 'success' : val === 'pending' ? 'warning' : 'danger'}>
        {val}
      </Badge>
    )},
    { key: 'actions', header: 'Actions', render: (_, row) => (
      <div className="flex gap-1">
        <Button variant="ghost" size="sm" onClick={() => handleEdit(row)}><Edit size={14} /></Button>
        <Button variant="ghost-danger" size="sm" onClick={() => handleDelete(row.id)}><Trash2 size={14} /></Button>
      </div>
    )},
  ]

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Transactions</h2>
          <p className="text-text-secondary">View and manage all transactions</p>
        </div>
        <Button onClick={() => { setEditingTransaction(null); setShowForm(true); }}>
          <Plus size={18} /> Add Transaction
        </Button>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          <Input
            label="Search"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            label="Type"
            placeholder="All types"
            options={TRANSACTION_TYPES}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          />
          <Select
            label="Category"
            placeholder="All categories"
            options={getFilteredCategories().map(c => ({ value: c.id, label: c.name }))}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          />
          <Select
            label="Payment"
            placeholder="All methods"
            options={PAYMENT_METHODS}
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
          />
          <Select
            label="Savings Type"
            placeholder="All types"
            options={SAVINGS_TYPES}
            value={savingsTypeFilter}
            onChange={(e) => setSavingsTypeFilter(e.target.value)}
          />
          <Input
            label="From Date"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
          <Input
            label="To Date"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {transactions.length > 0 ? (
          <Table
            columns={columns}
            data={transactions}
            keyField="id"
            className="w-full"
          />
        ) : (
          <div className="empty-state">
            <FileSpreadsheet className="empty-state-icon" size={64} />
            <h3 className="empty-state-title">No transactions found</h3>
            <p className="empty-state-description">Add your first transaction or adjust filters</p>
            <Button onClick={() => { setEditingTransaction(null); setShowForm(true); }}>
              <Plus size={16} /> Add Transaction
            </Button>
          </div>
        )}

        {/* Pagination */}
        {pagination.total_pages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-4 pt-4 border-t border-border-light">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPage(pagination.page - 1)}
              disabled={pagination.page === 1}
            >
              Previous
            </Button>
            <span className="text-sm text-text-secondary">
              Page {pagination.page} of {pagination.total_pages} ({pagination.total} total)
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPage(pagination.page + 1)}
              disabled={pagination.page === pagination.total_pages}
            >
              Next
            </Button>
          </div>
        )}
      </div>

      {/* Transaction Form Modal */}
      <TransactionForm
        isOpen={showForm || !!editingTransaction}
        onClose={() => { setShowForm(false); setEditingTransaction(null); }}
        onSubmit={handleSubmit}
        initialData={editingTransaction}
        categories={getFilteredCategories()}
      />
    </div>
  )
}