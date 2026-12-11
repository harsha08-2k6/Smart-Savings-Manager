import { supabase } from '../lib/supabaseClient'

export const categoryService = {
  async list(type = null) {
    let query = supabase
      .from('categories')
      .select('*')
      .order('sort_order')
      .order('name')

    if (type) {
      query = query.eq('transaction_type', type)
    }

    const { data, error } = await query
    if (error) throw error
    return data || []
  },

  async get(id) {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  async create(categoryData) {
    const { data, error } = await supabase
      .from('categories')
      .insert([categoryData])
      .select()
      .single()
    if (error) throw error
    return data
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('categories')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async delete(id) {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  // Initialize default categories for new user
  async initializeDefaults() {
    const defaults = [
      // Income
      { name: 'Salary', transaction_type: 'income', color: '#10b981', icon: 'briefcase', is_default: true, sort_order: 0 },
      { name: 'Pocket Money', transaction_type: 'income', color: '#059669', icon: 'gift', is_default: true, sort_order: 1 },
      { name: 'Freelancing', transaction_type: 'income', color: '#34d399', icon: 'laptop', is_default: true, sort_order: 2 },
      { name: 'Business', transaction_type: 'income', color: '#6ee7b7', icon: 'building', is_default: true, sort_order: 3 },
      { name: 'Scholarship', transaction_type: 'income', color: '#a7f3d0', icon: 'graduation-cap', is_default: true, sort_order: 4 },
      { name: 'Gift', transaction_type: 'income', color: '#d1fae5', icon: 'gift', is_default: true, sort_order: 5 },
      { name: 'Other', transaction_type: 'income', color: '#6b7280', icon: 'more-horizontal', is_default: true, sort_order: 6 },

      // Expense
      { name: 'Food', transaction_type: 'expense', color: '#ef4444', icon: 'utensils', is_default: true, sort_order: 0 },
      { name: 'Travel', transaction_type: 'expense', color: '#dc2626', icon: 'car', is_default: true, sort_order: 1 },
      { name: 'Shopping', transaction_type: 'expense', color: '#f87171', icon: 'shopping-bag', is_default: true, sort_order: 2 },
      { name: 'Education', transaction_type: 'expense', color: '#fca5a5', icon: 'book', is_default: true, sort_order: 3 },
      { name: 'Bills', transaction_type: 'expense', color: '#fecaca', icon: 'file-text', is_default: true, sort_order: 4 },
      { name: 'Healthcare', transaction_type: 'expense', color: '#fee2e2', icon: 'heart', is_default: true, sort_order: 5 },
      { name: 'Entertainment', transaction_type: 'expense', color: '#fef3c7', icon: 'film', is_default: true, sort_order: 6 },
      { name: 'Recharge', transaction_type: 'expense', color: '#78350f', icon: 'smartphone', is_default: true, sort_order: 7 },
      { name: 'Other', transaction_type: 'expense', color: '#6b7280', icon: 'more-horizontal', is_default: true, sort_order: 8 },

      // Savings
      { name: 'Bank Savings', transaction_type: 'savings', color: '#3b82f6', icon: 'bank', is_default: true, sort_order: 0 },
      { name: 'Emergency Fund', transaction_type: 'savings', color: '#2563eb', icon: 'shield', is_default: true, sort_order: 1 },
      { name: 'Travel Savings', transaction_type: 'savings', color: '#60a5fa', icon: 'plane', is_default: true, sort_order: 2 },
      { name: 'Investment', transaction_type: 'savings', color: '#93c5fd', icon: 'trending-up', is_default: true, sort_order: 3 },
      { name: 'Personal Savings', transaction_type: 'savings', color: '#bfdbfe', icon: 'piggy-bank', is_default: true, sort_order: 4 },
      { name: 'Other', transaction_type: 'savings', color: '#6b7280', icon: 'more-horizontal', is_default: true, sort_order: 5 },
    ]

    const { error } = await supabase
      .from('categories')
      .upsert(defaults, { onConflict: 'name,transaction_type,user_id' })
    if (error) throw error
  },
}