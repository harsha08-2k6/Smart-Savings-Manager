import { useState, useEffect, useCallback } from 'react'
import { categoryService } from '../services/categories'

export function useCategories(type = null) {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await categoryService.list(type)
      setCategories(data)
    } catch (err) {
      setError(err.message || 'Failed to fetch categories')
    } finally {
      setLoading(false)
    }
  }, [type])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const createCategory = async (data) => {
    const newCategory = await categoryService.create(data)
    setCategories(prev => [...prev, newCategory])
    return newCategory
  }

  const updateCategory = async (id, data) => {
    const updated = await categoryService.update(id, data)
    setCategories(prev => prev.map(c => c.id === id ? updated : c))
    return updated
  }

  const deleteCategory = async (id) => {
    await categoryService.delete(id)
    setCategories(prev => prev.filter(c => c.id !== id))
  }

  const getCategoriesByType = (categoryType) => {
    return categories.filter(c => c.type === categoryType)
  }

  return {
    categories,
    loading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoriesByType
  }
}