import { useState, useEffect, useCallback } from 'react'
import { budgetService } from '../services/budgets'

export function useBudgets(month = null) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchBudgets = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const budgetData = await budgetService.list(month)
      setData(budgetData)
    } catch (err) {
      setError(err.message || 'Failed to fetch budgets')
    } finally {
      setLoading(false)
    }
  }, [month])

  useEffect(() => {
    fetchBudgets()
  }, [fetchBudgets])

  const createBudget = async (budgetData) => {
    const newBudget = await budgetService.create(budgetData)
    setData(prev => ({
      ...prev,
      budgets: [...prev.budgets, newBudget],
      total_budget: prev.total_budget + newBudget.amount
    }))
    return newBudget
  }

  const updateBudget = async (id, budgetData) => {
    const updated = await budgetService.update(id, budgetData)
    setData(prev => ({
      ...prev,
      budgets: prev.budgets.map(b => b.id === id ? updated : b)
    }))
    return updated
  }

  const deleteBudget = async (id) => {
    await budgetService.delete(id)
    setData(prev => ({
      ...prev,
      budgets: prev.budgets.filter(b => b.id !== id)
    }))
  }

  return {
    data,
    loading,
    error,
    refetch: fetchBudgets,
    createBudget,
    updateBudget,
    deleteBudget
  }
}