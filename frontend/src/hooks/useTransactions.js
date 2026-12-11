import { useState, useEffect, useCallback } from 'react'
import { transactionService } from '../services/transactions'

export function useTransactions(filters = {}) {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [pagination, setPagination] = useState({
    page: 1,
    page_size: 20,
    total: 0,
    total_pages: 0
  })

  const fetchTransactions = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {
        page: pagination.page,
        page_size: pagination.page_size,
        ...filters
      }
      const data = await transactionService.list(params)
      setTransactions(data.transactions)
      setPagination(prev => ({
        ...prev,
        total: data.total,
        total_pages: data.total_pages
      }))
    } catch (err) {
      setError(err.message || 'Failed to fetch transactions')
    } finally {
      setLoading(false)
    }
  }, [filters, pagination.page, pagination.page_size])

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  const createTransaction = async (data) => {
    const newTransaction = await transactionService.create(data)
    setTransactions(prev => [newTransaction, ...prev])
    setPagination(prev => ({ ...prev, total: prev.total + 1 }))
    return newTransaction
  }

  const updateTransaction = async (id, data) => {
    const updated = await transactionService.update(id, data)
    setTransactions(prev => prev.map(t => t.id === id ? updated : t))
    return updated
  }

  const deleteTransaction = async (id) => {
    await transactionService.delete(id)
    setTransactions(prev => prev.filter(t => t.id !== id))
    setPagination(prev => ({ ...prev, total: prev.total - 1 }))
  }

  const setPage = (page) => {
    setPagination(prev => ({ ...prev, page }))
  }

  const setPageSize = (pageSize) => {
    setPagination(prev => ({ ...prev, page_size: pageSize, page: 1 }))
  }

  const setFilters = (newFilters) => {
    setPagination(prev => ({ ...prev, page: 1 }))
    // Filters are handled by parent component via props
  }

  return {
    transactions,
    loading,
    error,
    pagination,
    fetchTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    setPage,
    setPageSize,
    setFilters
  }
}