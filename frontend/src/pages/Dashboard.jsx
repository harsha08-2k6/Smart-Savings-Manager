import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpCircle,
  ArrowDownCircle,
  PiggyBank,
  Wallet,
  Target,
  TrendingUp,
  Plus,
  Edit,
  Trash2,
  MoreHorizontal,
} from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { useDashboard } from '../hooks/useDashboard'
import { useTransactions } from '../hooks/useTransactions'
import { useCategories } from '../hooks/useCategories'
import { useSavings } from '../hooks/useSavings'
import { useBudgets } from '../hooks/useBudgets'
import { Card, CardHeader, CardContent, CardFooter } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Table } from '../components/ui/Table'
import { Badge } from '../components/ui/Badge'
import { ProgressBar } from '../components/ui/ProgressBar'
import { Modal } from '../components/ui/Modal'
import { TransactionForm } from '../components/forms/TransactionForm'
import { CategoryForm } from '../components/forms/CategoryForm'
import { BudgetForm } from '../components/forms/BudgetForm'
import { SavingsGoalForm } from '../components/forms/SavingsGoalForm'
import { IncomeExpenseChart } from '../components/charts/IncomeExpenseChart'
import { CategoryPieChart } from '../components/charts/CategoryPieChart'
import { SavingsGrowthChart } from '../components/charts/SavingsGrowthChart'

const TRANSACTION_TYPES = {
  income: { label: 'Income', color: 'success', icon: ArrowUpCircle },
  expense: { label: 'Expense', color: 'danger', icon: ArrowDownCircle },
  savings: { label: 'Savings', color: 'primary', icon: PiggyBank },
}

export function Dashboard() {
  const { data: dashboard, loading: dashboardLoading, error: dashboardError, refetch: refetchDashboard } = useDashboard()
  const { transactions, loading: transactionsLoading, pagination, setPage, fetchTransactions } = useTransactions({ page_size: 5 })
  const { categories, loading: categoriesLoading } = useCategories()
  const { summary: savingsSummary, loading: savingsLoading } = useSavings()
  const { data: budgetsData, loading: budgetsLoading } = useBudgets()

  const [showTransactionForm, setShowTransactionForm] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [showBudgetForm, setShowBudgetForm] = useState(false)
  const [editingBudget, setEditingBudget] = useState(null)
  const [showSavingsGoalForm, setShowSavingsGoalForm] = useState(false)
  const [editingSavingsGoal, setEditingSavingsGoal] = useState(null)

  const handleTransactionSubmit = async (data) => {
    try {
      if (editingTransaction) {
        await fetchTransactions() // This would call update in real implementation
      } else {
        await fetchTransactions() // This would call create in real implementation
      }
      setShowTransactionForm(false)
      setEditingTransaction(null)
      refetchDashboard()
    } catch (err) {
      console.error('Failed to save transaction:', err)
    }
  }

  const handleCategorySubmit = async (data) => {
    try {
      if (editingCategory) {
        // await updateCategory
      } else {
        // await createCategory
      }
      setShowCategoryForm(false)
      setEditingCategory(null)
    } catch (err) {
      console.error('Failed to save category:', err)
    }
  }

  const handleBudgetSubmit = async (data) => {
    try {
      if (editingBudget) {
        // await updateBudget
      } else {
        // await createBudget
      }
      setShowBudgetForm(false)
      setEditingBudget(null)
    } catch (err) {
      console.error('Failed to save budget:', err)
    }
  }

  const handleSavingsGoalSubmit = async (data) => {
    try {
      if (editingSavingsGoal) {
        // await updateSavingsGoal
      } else {
        // await createSavingsGoal
      }
      setShowSavingsGoalForm(false)
      setEditingSavingsGoal(null)
    } catch (err) {
      console.error('Failed to save savings goal:', err)
    }
  }

  if (dashboardLoading) {
    return (
      <div className="loading-spinner">
        <svg className="animate-spin" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
          <path d="M12 2a10 10 0 0 1 10 10" strokeOpacity="1" strokeLinecap="round" />
        </svg>
      </div>
    )
  }

  if (dashboardError) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">Error loading dashboard</p>
        <p className="empty-state-description">{dashboardError}</p>
        <Button variant="primary" onClick={refetchDashboard}>Retry</Button>
      </div>
    )
  }

  const summary = dashboard?.summary
  const monthlyData = dashboard?.monthly_data || []
  const categorySpending = dashboard?.category_spending || []
  const recentTransactions = dashboard?.recent_transactions || []
  const savingsGoals = dashboard?.savings_goals_progress || []

  return (
    <div className="animate-fade-in">
      {/* Summary Cards */}
      <div className="dashboard-grid">
        <StatCard
          title="Total Income"
          value={summary?.total_income}
          icon={ArrowUpCircle}
          iconColor="success"
          change={summary?.monthly_income}
          changeLabel="This month"
        />
        <StatCard
          title="Total Expenses"
          value={summary?.total_expenses}
          icon={ArrowDownCircle}
          iconColor="danger"
          change={summary?.monthly_expenses}
          changeLabel="This month"
        />
        <StatCard
          title="Total Savings"
          value={summary?.total_savings}
          icon={PiggyBank}
          iconColor="primary"
          change={summary?.monthly_savings}
          changeLabel="This month"
        />
        <StatCard
          title="Available Balance"
          value={summary?.available_balance}
          icon={Wallet}
          iconColor={summary?.available_balance >= 0 ? 'success' : 'danger'}
          change={summary?.savings_rate}
          changeLabel="Savings rate"
          isPercentage={true}
        />
      </div>

      {/* Charts Row */}
      <div className="dashboard-grid">
        <IncomeExpenseChart data={monthlyData} />
        <CategoryPieChart data={categorySpending} />
      </div>

      <div className="dashboard-grid">
        <SavingsGrowthChart data={monthlyData} />
        <BudgetOverviewCard budgets={budgetsData?.budgets || []} />
      </div>

      {/* Recent Transactions & Savings Goals */}
      <div className="dashboard-grid">
        <RecentTransactionsCard transactions={recentTransactions} />
        <SavingsGoalsCard goals={savingsGoals} />
      </div>

      {/* Modals */}
      <TransactionForm
        isOpen={showTransactionForm || !!editingTransaction}
        onClose={() => { setShowTransactionForm(false); setEditingTransaction(null); }}
        onSubmit={handleTransactionSubmit}
        initialData={editingTransaction}
        categories={categories}
      />

      <CategoryForm
        isOpen={showCategoryForm || !!editingCategory}
        onClose={() => { setShowCategoryForm(false); setEditingCategory(null); }}
        onSubmit={handleCategorySubmit}
        initialData={editingCategory}
      />

      <BudgetForm
        isOpen={showBudgetForm || !!editingBudget}
        onClose={() => { setShowBudgetForm(false); setEditingBudget(null); }}
        onSubmit={handleBudgetSubmit}
        initialData={editingBudget}
        categories={categories}
      />

      <SavingsGoalForm
        isOpen={showSavingsGoalForm || !!editingSavingsGoal}
        onClose={() => { setShowSavingsGoalForm(false); setEditingSavingsGoal(null); }}
        onSubmit={handleSavingsGoalSubmit}
        initialData={editingSavingsGoal}
        categories={categories}
      />
    </div>
  )
}

function StatCard({ title, value, icon: Icon, iconColor, change, changeLabel, isPercentage = false }) {
  const formattedValue = value !== null && value !== undefined
    ? `₹${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : '₹0.00'

  const formattedChange = change !== null && change !== undefined
    ? (isPercentage ? `${change >= 0 ? '+' : ''}${Number(change).toFixed(1)}%` : `₹${Number(change).toLocaleString()}`)
    : null

  const changeType = change !== null && change !== undefined && change < 0 ? 'negative' : 'positive'

  return (
    <div className="stat-card">
      <div className="stat-card-header">
        <div className={`stat-card-icon ${iconColor}`}>
          <Icon size={20} />
        </div>
        <span className="stat-card-title">{title}</span>
      </div>
      <div className="stat-card-value">{formattedValue}</div>
      {formattedChange && (
        <div className={`stat-card-change ${changeType}`}>
          <TrendingUp size={12} />
          <span>{formattedChange}</span>
          <span className="text-text-tertiary">{changeLabel}</span>
        </div>
      )}
    </div>
  )
}

function BudgetOverviewCard({ budgets }) {
  if (!budgets || budgets.length === 0) {
    return (
      <Card>
        <div className="chart-header">
          <h3 className="chart-title">Budgets</h3>
        </div>
        <div className="empty-state" style={{ padding: 'var(--spacing-8)' }}>
          <p className="empty-state-title">No budgets set</p>
          <p className="empty-state-description">Create a budget to track your spending</p>
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <div className="chart-header">
        <h3 className="chart-title">Budget Overview</h3>
      </div>
      <div className="space-y-4">
        {budgets.slice(0, 5).map(budget => (
          <div key={budget.id} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">{budget.category_name || budget.name}</span>
              <span className="text-text-tertiary">
                ₹${Number(budget.spent_amount).toLocaleString()} / ₹${Number(budget.amount).toLocaleString()}
              </span>
            </div>
            <ProgressBar
              value={budget.spent_amount}
              max={budget.amount}
              variant={budget.is_exceeded ? 'danger' : budget.is_warning ? 'warning' : 'success'}
              size="sm"
            />
          </div>
        ))}
        {budgets.length > 5 && (
          <Link to="/budgets" className="text-sm text-primary hover:underline">
            View all {budgets.length} budgets →
          </Link>
        )}
      </div>
    </Card>
  )
}

function RecentTransactionsCard({ transactions }) {
  if (!transactions || transactions.length === 0) {
    return (
      <Card>
        <CardHeader title="Recent Transactions" />
        <div className="empty-state">
          <p className="empty-state-description">No transactions yet</p>
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader
        title="Recent Transactions"
        action={
          <Link to="/transactions" className="text-sm text-primary hover:underline">
            View all
          </Link>
        }
      />
      <div className="space-y-3">
        {transactions.map(tx => (
          <Link
            key={tx.id}
            to={`/transactions/${tx.id}`}
            className="flex items-center justify-between p-3 rounded-lg hover:bg-bg-hover transition-fast"
          >
            <div className="flex items-center gap-3">
              <div
                className="category-color"
                style={{
                  backgroundColor: tx.category_color || 'var(--color-primary)',
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                }}
              />
              <div>
                <p className="font-medium">{tx.category_name || 'Uncategorized'}</p>
                <p className="text-xs text-text-tertiary">
                  {format(parseISO(tx.date), 'MMM d, yyyy')}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className={`font-semibold ${tx.type === 'income' ? 'text-success' : tx.type === 'expense' ? 'text-danger' : 'text-primary'}`}>
                {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}₹${Number(tx.amount).toLocaleString()}
              </p>
              <Badge variant={tx.sync_status === 'synced' ? 'success' : tx.sync_status === 'pending' ? 'warning' : 'danger'}>
                {tx.sync_status}
              </Badge>
            </div>
          </Link>
        ))}
      </div>
    </Card>
  )
}

function SavingsGoalsCard({ goals }) {
  if (!goals || goals.length === 0) {
    return (
      <Card>
        <CardHeader title="Savings Goals" />
        <div className="empty-state">
          <p className="empty-state-description">No savings goals yet</p>
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader
        title="Savings Goals"
        action={
          <Link to="/savings" className="text-sm text-primary hover:underline">
            View all
          </Link>
        }
      />
      <div className="space-y-4">
        {goals.map(goal => (
          <div key={goal.id}>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium">{goal.name}</span>
              <span className="text-text-tertiary">
                ₹${Number(goal.current_amount).toLocaleString()} / ₹${Number(goal.target_amount).toLocaleString()}
              </span>
            </div>
            <ProgressBar
              value={goal.current_amount}
              max={goal.target_amount}
              variant={goal.progress_percent >= 100 ? 'success' : goal.progress_percent >= 80 ? 'warning' : 'primary'}
              showLabel
            />
            {goal.target_date && (
              <p className="text-xs text-text-tertiary mt-1">
                Target: {format(parseISO(goal.target_date), 'MMM d, yyyy')}
              </p>
            )}
          </div>
        ))}
      </div>
    </Card>
  )
}