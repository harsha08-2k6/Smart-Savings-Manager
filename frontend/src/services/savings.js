import { supabase } from '../lib/supabaseClient'

export const savingsService = {
  // Savings Goals
  async listGoals() {
    const { data, error } = await supabase
      .from('savings_goals')
      .select(`
        *,
        category:categories(id, name, color)
      `)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async getGoal(id) {
    const { data, error } = await supabase
      .from('savings_goals')
      .select(`
        *,
        category:categories(id, name, color)
      `)
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  async createGoal(goalData) {
    const { data, error } = await supabase
      .from('savings_goals')
      .insert([{
        ...goalData,
        current_amount: 0,
      }])
      .select(`
        *,
        category:categories(id, name, color)
      `)
      .single()
    if (error) throw error
    return data
  },

  async updateGoal(id, updates) {
    const { data, error } = await supabase
      .from('savings_goals')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        category:categories(id, name, color)
      `)
      .single()
    if (error) throw error
    return data
  },

  async deleteGoal(id) {
    const { error } = await supabase
      .from('savings_goals')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  // Savings Transactions
  async listTransactions(params = {}) {
    let query = supabase
      .from('transactions')
      .select(`
        *,
        category:categories(id, name, color)
      `)
      .eq('transaction_type', 'savings')
      .order('transaction_date', { ascending: false })
      .order('created_at', { ascending: false })

    if (params.category_id) {
      query = query.eq('category_id', params.category_id)
    }
    if (params.start_date) {
      query = query.gte('transaction_date', params.start_date)
    }
    if (params.end_date) {
      query = query.lte('transaction_date', params.end_date)
    }
    if (params.transaction_type) {
      query = query.eq('savings_transaction_type', params.transaction_type)
    }

    const { data, error } = await query
    if (error) throw error
    return data || []
  },

  async createTransaction(transactionData) {
    const { data, error } = await supabase
      .from('transactions')
      .insert([{
        ...transactionData,
        transaction_type: 'savings',
      }])
      .select(`
        *,
        category:categories(id, name, color)
      `)
      .single()
    if (error) throw error
    return data
  },

  async getSummary() {
    const { data: goals } = await this.listGoals()

    const { data: deposits } = await supabase
      .from('transactions')
      .select('amount')
      .eq('transaction_type', 'savings')
      .eq('savings_transaction_type', 'deposit')

    const { data: withdrawals } = await supabase
      .from('transactions')
      .select('amount')
      .eq('transaction_type', 'savings')
      .eq('savings_transaction_type', 'withdrawal')

    const { data: recentTransactions } = await this.listTransactions({ page_size: 10 })

    const totalDeposits = deposits?.reduce((sum, t) => sum + Number(t.amount), 0) || 0
    const totalWithdrawals = withdrawals?.reduce((sum, t) => sum + Number(t.amount), 0) || 0
    const totalSavingsBalance = totalDeposits - totalWithdrawals

    return {
      total_savings_balance: totalSavingsBalance,
      total_deposits: totalDeposits,
      total_withdrawals: totalWithdrawals,
      goals: goals.map(g => ({
        ...g,
        progress_percent: g.target_amount > 0 ? (Number(g.current_amount) / Number(g.target_amount)) * 100 : 0,
        remaining_amount: Number(g.target_amount) - Number(g.current_amount),
      })),
      recent_transactions: recentTransactions,
    }
  },
}