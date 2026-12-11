import { useState, useEffect, useCallback } from 'react'
import { savingsService } from '../services/savings'

export function useSavings() {
  const [summary, setSummary] = useState(null)
  const [goals, setGoals] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchSummary = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await savingsService.getSummary()
      setSummary(data)
      setGoals(data.goals)
      setTransactions(data.recent_transactions)
    } catch (err) {
      setError(err.message || 'Failed to fetch savings data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSummary()
  }, [fetchSummary])

  const createTransaction = async (data) => {
    const newTransaction = await savingsService.createTransaction(data)
    setTransactions(prev => [newTransaction, ...prev])
    // Update summary
    setSummary(prev => {
      if (!prev) return prev
      const isDeposit = data.transaction_type === 'deposit'
      return {
        ...prev,
        total_savings_balance: isDeposit
          ? prev.total_savings_balance + data.amount
          : prev.total_savings_balance - data.amount,
        total_deposits: isDeposit ? prev.total_deposits + data.amount : prev.total_deposits,
        total_withdrawals: !isDeposit ? prev.total_withdrawals + data.amount : prev.total_withdrawals,
      }
    })
    return newTransaction
  }

  const createGoal = async (data) => {
    const newGoal = await savingsService.createGoal(data)
    setGoals(prev => [...prev, newGoal])
    return newGoal
  }

  const updateGoal = async (id, data) => {
    const updated = await savingsService.updateGoal(id, data)
    setGoals(prev => prev.map(g => g.id === id ? updated : g))
    return updated
  }

  const deleteGoal = async (id) => {
    await savingsService.deleteGoal(id)
    setGoals(prev => prev.filter(g => g.id !== id))
  }

  return {
    summary,
    goals,
    transactions,
    loading,
    error,
    refetch: fetchSummary,
    createTransaction,
    createGoal,
    updateGoal,
    deleteGoal
  }
}