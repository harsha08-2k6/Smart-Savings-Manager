import { supabase } from '../lib/supabaseClient'

export const transactionService = {
  async list(params = {}) {
    let query = supabase
      .from('transactions')
      .select(`
        *,
        category:categories(id, name, color, type)
      `, { count: 'exact' })
      .order('transaction_date', { ascending: false })
      .order('created_at', { ascending: false })

    // Apply filters
    if (params.type) {
      query = query.eq('transaction_type', params.type)
    }
    if (params.category_id) {
      query = query.eq('category_id', params.category_id)
    }
    if (params.start_date) {
      query = query.gte('transaction_date', params.start_date)
    }
    if (params.end_date) {
      query = query.lte('transaction_date', params.end_date)
    }
    if (params.search) {
      query = query.ilike('description', `%${params.search}%`)
    }

    // Pagination
    const page = params.page || 1
    const pageSize = params.page_size || 20
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1
    query = query.range(from, to)

    const { data, error, count } = await query
    if (error) throw error

    return {
      transactions: data || [],
      total: count || 0,
      page,
      page_size: pageSize,
      total_pages: Math.ceil((count || 0) / pageSize),
    }
  },

  async get(id) {
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        *,
        category:categories(id, name, color, type)
      `)
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  async create(transactionData) {
    const { data, error } = await supabase
      .from('transactions')
      .insert([{
        ...transactionData,
        // user_id is automatically set by RLS policy
      }])
      .select(`
        *,
        category:categories(id, name, color, type)
      `)
      .single()
    if (error) throw error
    return data
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('transactions')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        category:categories(id, name, color, type)
      `)
      .single()
    if (error) throw error
    return data
  },

  async delete(id) {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  // Get summary statistics
  async getSummary() {
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) throw new Error('Not authenticated')

    const { data: income, error: incomeError } = await supabase
      .from('transactions')
      .select('amount')
      .eq('transaction_type', 'income')
      .eq('user_id', userData.user.id)
    if (incomeError) throw incomeError

    const { data: expenses, error: expenseError } = await supabase
      .from('transactions')
      .select('amount')
      .eq('transaction_type', 'expense')
      .eq('user_id', userData.user.id)
    if (expenseError) throw expenseError

    const { data: savingsDeposits, error: savingsDepError } = await supabase
      .from('transactions')
      .select('amount')
      .eq('transaction_type', 'savings')
      .eq('savings_transaction_type', 'deposit')
      .eq('user_id', userData.user.id)
    if (savingsDepError) throw savingsDepError

    const { data: savingsWithdrawals, error: savingsWithError } = await supabase
      .from('transactions')
      .select('amount')
      .eq('transaction_type', 'savings')
      .eq('savings_transaction_type', 'withdrawal')
      .eq('user_id', userData.user.id)
    if (savingsWithError) throw savingsWithError

    const totalIncome = income.reduce((sum, t) => sum + Number(t.amount), 0)
    const totalExpenses = expenses.reduce((sum, t) => sum + Number(t.amount), 0)
    const totalSavingsDeposits = savingsDeposits.reduce((sum, t) => sum + Number(t.amount), 0)
    const totalSavingsWithdrawals = savingsWithdrawals.reduce((sum, t) => sum + Number(t.amount), 0)
    const totalSavings = totalSavingsDeposits - totalSavingsWithdrawals

    return {
      total_income: totalIncome,
      total_expenses: totalExpenses,
      total_savings: totalSavings,
      available_balance: totalIncome - totalExpenses - totalSavings,
    }
  },

  // Subscribe to realtime changes
  subscribeToChanges(callback) {
    return supabase
      .channel('transactions_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'transactions',
        },
        callback
      )
      .subscribe()
  },
}