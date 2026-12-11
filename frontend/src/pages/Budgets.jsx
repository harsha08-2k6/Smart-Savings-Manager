import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, AlertCircle, CheckCircle, Calendar } from 'lucide-react'
import { format, parseISO, startOfMonth, endOfMonth } from 'date-fns'
import { useBudgets } from '../hooks/useBudgets'
import { useCategories } from '../hooks/useCategories'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Table } from '../components/ui/Table'
import { Modal } from '../components/ui/Modal'
import { BudgetForm } from '../components/forms/BudgetForm'
import { Badge } from '../components/ui/Badge'
import { ProgressBar } from '../components/ui/ProgressBar'
import { Card, CardHeader, CardContent } from '../components/ui/Card'

export function Budgets() {
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'))
  const [showForm, setShowForm] = useState(false)
  const [editingBudget, setEditingBudget] = useState(null)

  const { categories } = useCategories('expense')
  const { data: budgetsData, loading, refetch, createBudget, updateBudget, deleteBudget } = useBudgets(selectedMonth + '-01')

  const handleSubmit = async (data) => {
    try {
      if (editingBudget) {
        await updateBudget(editingBudget.id, data)
      } else {
        await createBudget(data)
      }
      setShowForm(false)
      setEditingBudget(null)
      refetch()
    } catch (err) {
      console.error('Failed to save budget:', err)
    }
  }

  const handleEdit = (budget) => {
    setEditingBudget(budget)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      await deleteBudget(id)
      refetch()
    }
  }

  const expenseCategories = categories.filter(c => c.type === 'expense')
  const budgets = budgetsData?.budgets || []
  const totalBudget = budgetsData?.total_budget || 0
  const totalSpent = budgetsData?.total_spent || 0
  const totalRemaining = budgetsData?.total_remaining || 0

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Budgets</h2>
          <p className="text-text-secondary">Set spending limits and track your budget</p>
        </div>
        <div className="flex items-center gap-4">
          <Select
            label=""
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            options={Array.from({ length: 24 }, (_, i) => {
              const date = new Date()
              date.setMonth(date.getMonth() - i)
              const value = format(date, 'yyyy-MM')
              return { value, label: format(date, 'MMMM yyyy') }
            })}
            className="w-48"
          />
          <Button onClick={() => { setEditingBudget(null); setShowForm(true); }}>
            <Plus size={18} /> Add Budget
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="dashboard-grid mb-6">
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon primary">
              <Calendar size={20} />
            </div>
            <span className="stat-card-title">Total Budget</span>
          </div>
          <div className="stat-card-value">₹{Number(totalBudget).toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon danger">
              <ArrowDown size={20} />
            </div>
            <span className="stat-card-title">Total Spent</span>
          </div>
          <div className="stat-card-value text-danger">₹{Number(totalSpent).toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon success">
              <ArrowUp size={20} />
            </div>
            <span className="stat-card-title">Remaining</span>
          </div>
          <div className="stat-card-value text-success">₹{Number(totalRemaining).toLocaleString()}</div>
          <div className="stat-card-change">
            {totalBudget > 0 && (
              <>
                <span className="text-text-tertiary">
                  {(totalSpent / totalBudget * 100).toFixed(1)}% used
                </span>
              </>
            )}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon warning">
              <AlertCircle size={20} />
            </div>
            <span className="stat-card-title">Alerts</span>
          </div>
          <div className="stat-card-value">
            {budgets.filter(b => b.is_warning || b.is_exceeded).length}
          </div>
        </div>
      </div>

      {/* Budgets List */}
      <div className="card">
        {budgets.length > 0 ? (
          <div className="space-y-4">
            {budgets.map(budget => (
              <Card key={budget.id} className="p-4" hover>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="category-color"
                      style={{
                        backgroundColor: budget.category_color || 'var(--color-primary)',
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                      }}
                    />
                    <div>
                      <h3 className="font-semibold">{budget.category_name || budget.name}</h3>
                      <p className="text-sm text-text-tertiary">
                        {format(parseISO(budget.month), 'MMMM yyyy')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {budget.is_exceeded && (
                      <Badge variant="danger">
                        <AlertCircle size={12} className="mr-1" />
                        Exceeded
                      </Badge>
                    )}
                    {budget.is_warning && !budget.is_exceeded && (
                      <Badge variant="warning">
                        <AlertCircle size={12} className="mr-1" />
                        Warning
                      </Badge>
                    )}
                    {!budget.is_warning && !budget.is_exceeded && (
                      <Badge variant="success">
                        <CheckCircle size={12} className="mr-1" />
                        On Track
                      </Badge>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(budget)}><Edit size={14} /></Button>
                    <Button variant="ghost-danger" size="sm" onClick={() => handleDelete(budget.id)}><Trash2 size={14} /></Button>
                  </div>
                </div>
                <ProgressBar
                  value={budget.spent_amount}
                  max={budget.amount}
                  variant={budget.is_exceeded ? 'danger' : budget.is_warning ? 'warning' : 'success'}
                  showLabel
                />
                <div className="flex justify-between text-sm text-text-tertiary mt-2">
                  <span>Spent: ₹{Number(budget.spent_amount).toLocaleString()}</span>
                  <span>Budget: ₹{Number(budget.amount).toLocaleString()}</span>
                  <span>Remaining: ₹{Number(budget.remaining_amount).toLocaleString()}</span>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Calendar className="empty-state-icon" size={64} />
            <h3 className="empty-state-title">No budgets set</h3>
            <p className="empty-state-description">Create a budget to track your spending for {format(parseISO(selectedMonth + '-01'), 'MMMM yyyy')}</p>
            <Button onClick={() => { setEditingBudget(null); setShowForm(true); }}>
              <Plus size={16} /> Create Budget
            </Button>
          </div>
        )}
      </div>

      {/* Modal */}
      <BudgetForm
        isOpen={showForm || !!editingBudget}
        onClose={() => { setShowForm(false); setEditingBudget(null); }}
        onSubmit={handleSubmit}
        initialData={editingBudget}
        categories={expenseCategories}
      />
    </div>
  )
}