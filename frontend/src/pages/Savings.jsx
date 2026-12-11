import { useState, useEffect } from 'react'
import { Plus, Search, Edit, Trash2, Target, ArrowDown, ArrowUp } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { useSavings } from '../hooks/useSavings'
import { useCategories } from '../hooks/useCategories'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Table } from '../components/ui/Table'
import { Modal } from '../components/ui/Modal'
import { TransactionForm } from '../components/forms/TransactionForm'
import { SavingsGoalForm } from '../components/forms/SavingsGoalForm'
import { Badge } from '../components/ui/Badge'
import { ProgressBar } from '../components/ui/ProgressBar'
import { Card, CardHeader, CardContent } from '../components/ui/Card'

const SAVINGS_TRANSACTION_TYPES = [
  { value: 'deposit', label: 'Deposit', icon: ArrowUp },
  { value: 'withdrawal', label: 'Withdrawal', icon: ArrowDown },
]

export function Savings() {
  const [activeTab, setActiveTab] = useState('transactions')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [showTransactionForm, setShowTransactionForm] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [showGoalForm, setShowGoalForm] = useState(false)
  const [editingGoal, setEditingGoal] = useState(null)

  const { categories, loading: categoriesLoading } = useCategories('savings')
  const { summary, goals, transactions, loading, refetch } = useSavings()

  const savingsCategories = categories.filter(c => c.type === 'savings')

  const handleTransactionSubmit = async (data) => {
    try {
      if (editingTransaction) {
        // await updateTransaction
      } else {
        // await createTransaction
      }
      setShowTransactionForm(false)
      setEditingTransaction(null)
      refetch()
    } catch (err) {
      console.error('Failed to save transaction:', err)
    }
  }

  const handleGoalSubmit = async (data) => {
    try {
      if (editingGoal) {
        // await updateGoal
      } else {
        // await createGoal
      }
      setShowGoalForm(false)
      setEditingGoal(null)
      refetch()
    } catch (err) {
      console.error('Failed to save goal:', err)
    }
  }

  const handleTransactionEdit = (tx) => {
    setEditingTransaction(tx)
    setShowTransactionForm(true)
  }

  const handleTransactionDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      // await deleteTransaction
      refetch()
    }
  }

  const handleGoalEdit = (goal) => {
    setEditingGoal(goal)
    setShowGoalForm(true)
  }

  const handleGoalDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this goal?')) {
      // await deleteGoal
      refetch()
    }
  }

  const transactionColumns = [
    { key: 'date', header: 'Date', render: (val) => format(parseISO(val), 'MMM d, yyyy') },
    { key: 'category_name', header: 'Category' },
    { key: 'description', header: 'Description', render: (val) => val || '-' },
    { key: 'amount', header: 'Amount', render: (val) => `₹${Number(val).toLocaleString()}` },
    { key: 'savings_transaction_type', header: 'Type', render: (val) => {
      const type = SAVINGS_TRANSACTION_TYPES.find(t => t.value === val)
      return type ? (
        <Badge variant={val === 'deposit' ? 'success' : 'danger'}>
          <type.icon size={12} className="mr-1" />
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
        <Button variant="ghost" size="sm" onClick={() => handleTransactionEdit(row)}><Edit size={14} /></Button>
        <Button variant="ghost-danger" size="sm" onClick={() => handleTransactionDelete(row.id)}><Trash2 size={14} /></Button>
      </div>
    )},
  ]

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Savings</h2>
          <p className="text-text-secondary">Track your savings and goals</p>
        </div>
        <div className="flex gap-3">
          {activeTab === 'transactions' && (
            <Button onClick={() => { setEditingTransaction(null); setShowTransactionForm(true); }}>
              <Plus size={18} /> Add Transaction
            </Button>
          )}
          {activeTab === 'goals' && (
            <Button onClick={() => { setEditingGoal(null); setShowGoalForm(true); }}>
              <Plus size={18} /> Create Goal
            </Button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="dashboard-grid mb-6">
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon primary">
              <Target size={20} />
            </div>
            <span className="stat-card-title">Total Savings</span>
          </div>
          <div className="stat-card-value">
            ₹{summary?.total_savings_balance ? Number(summary.total_savings_balance).toLocaleString() : '0.00'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon success">
              <ArrowUp size={20} />
            </div>
            <span className="stat-card-title">Total Deposits</span>
          </div>
          <div className="stat-card-value text-success">
            ₹{summary?.total_deposits ? Number(summary.total_deposits).toLocaleString() : '0.00'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon danger">
              <ArrowDown size={20} />
            </div>
            <span className="stat-card-title">Total Withdrawals</span>
          </div>
          <div className="stat-card-value text-danger">
            ₹{summary?.total_withdrawals ? Number(summary.total_withdrawals).toLocaleString() : '0.00'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon primary">
              <Target size={20} />
            </div>
            <span className="stat-card-title">Active Goals</span>
          </div>
          <div className="stat-card-value">
            {goals?.filter(g => !g.is_completed).length || 0}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card mb-6">
        <div className="flex border-b border-border-light">
          <button
            className={`px-6 py-3 font-medium border-b-2 transition-fast ${activeTab === 'transactions' ? 'border-primary text-primary' : 'border-transparent text-text-tertiary hover:text-text-primary'}`}
            onClick={() => setActiveTab('transactions')}
          >
            Transactions
          </button>
          <button
            className={`px-6 py-3 font-medium border-b-2 transition-fast ${activeTab === 'goals' ? 'border-primary text-primary' : 'border-transparent text-text-tertiary hover:text-text-primary'}`}
            onClick={() => setActiveTab('goals')}
          >
            Goals
          </button>
        </div>
      </div>

      {/* Transactions Tab */}
      {activeTab === 'transactions' && (
        <div className="card">
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4 p-4 border-b border-border-light">
            <Input
              label="Search"
              placeholder="Search description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select
              label="Category"
              placeholder="All categories"
              options={savingsCategories.map(c => ({ value: c.id, label: c.name }))}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            />
            <Select
              label="Type"
              placeholder="All types"
              options={SAVINGS_TRANSACTION_TYPES}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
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

          {transactions?.length > 0 ? (
            <Table
              columns={transactionColumns}
              data={transactions}
              keyField="id"
              className="w-full"
            />
          ) : (
            <div className="empty-state">
              <Plus className="empty-state-icon" size={64} />
              <h3 className="empty-state-title">No savings transactions</h3>
              <p className="empty-state-description">Add your first savings transaction to get started</p>
              <Button onClick={() => { setEditingTransaction(null); setShowTransactionForm(true); }}>
                <Plus size={16} /> Add Transaction
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Goals Tab */}
      {activeTab === 'goals' && (
        <div className="card">
          {goals?.length > 0 ? (
            <div className="grid gap-4">
              {goals.map(goal => (
                <Card key={goal.id} className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold">{goal.name}</h3>
                      <p className="text-sm text-text-tertiary">
                        {goal.category_name && `Category: ${goal.category_name}`}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleGoalEdit(goal)}><Edit size={14} /></Button>
                      <Button variant="ghost-danger" size="sm" onClick={() => handleGoalDelete(goal.id)}><Trash2 size={14} /></Button>
                    </div>
                  </div>
                  <ProgressBar
                    value={goal.current_amount}
                    max={goal.target_amount}
                    variant={goal.progress_percent >= 100 ? 'success' : goal.progress_percent >= 80 ? 'warning' : 'primary'}
                    showLabel
                  />
                  <div className="flex justify-between text-sm text-text-tertiary mt-2">
                    <span>₹{Number(goal.current_amount).toLocaleString()} / ₹{Number(goal.target_amount).toLocaleString()}</span>
                    {goal.target_date && (
                      <span>Target: {format(parseISO(goal.target_date), 'MMM d, yyyy')}</span>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Target className="empty-state-icon" size={64} />
              <h3 className="empty-state-title">No savings goals</h3>
              <p className="empty-state-description">Create a savings goal to track your progress</p>
              <Button onClick={() => { setEditingGoal(null); setShowGoalForm(true); }}>
                <Plus size={16} /> Create Goal
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <TransactionForm
        isOpen={showTransactionForm || !!editingTransaction}
        onClose={() => { setShowTransactionForm(false); setEditingTransaction(null); }}
        onSubmit={handleTransactionSubmit}
        initialData={editingTransaction}
        categories={savingsCategories}
      />

      <SavingsGoalForm
        isOpen={showGoalForm || !!editingGoal}
        onClose={() => { setShowGoalForm(false); setEditingGoal(null); }}
        onSubmit={handleGoalSubmit}
        initialData={editingGoal}
        categories={savingsCategories}
      />
    </div>
  )
}