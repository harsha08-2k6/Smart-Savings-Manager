import { supabase } from '../lib/supabaseClient'

export const budgetService = {
  async list(month = null) {
    let query = supabase
      .from('budgets')
      .select(`
        *,
        category:categories(id, name, color)
      `)
      .order('created_at', { ascending: false })

    if (month) {
      query = query.eq('month', month)
    }

    const { data, error } = await query
    if (error) throw error

    // Calculate spent amounts for each budget
    const budgetsWithSpent = await Promise.all(
      (data || []).map(async (budget) => {
        const { data: expenses } = await supabase
          .from('transactions')
          .select('amount')
          .eq('transaction_type', 'expense')
          .eq('category_id', budget.category_id)
          .gte('transaction_date', budget.month)
          .lte('transaction_date', budget.month + '-31') // Approximate

        const spent = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0
        const remaining = Number(budget.amount) - spent
        const percentUsed = budget.amount > 0 ? (spent / Number(budget.amount)) * 100 : 0

        return {
          ...budget,
          spent_amount: spent,
          remaining_amount: remaining,
          percent_used: percentUsed,
          is_exceeded: spent > Number(budget.amount),
          is_warning: percentUsed >= budget.alert_threshold,
        }
      })
    )

    const totalBudget = budgetsWithSpent.reduce((sum, b) => sum + Number(b.amount), 0)
    const totalSpent = budgetsWithSpent.reduce((sum, b) => sum + b.spent_amount, 0)

    return {
      budgets: budgetsWithSpent,
      total_budget: totalBudget,
      total_spent: totalSpent,
      total_remaining: totalBudget - totalSpent,
    }
  },

  async get(id) {
    const { data, error } = await supabase
      .from('budgets')
      .select(`
        *,
        category:categories(id, name, color)
      `)
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  async create(budgetData) {
    const { data, error } = await supabase
      .from('budgets')
      .insert([budgetData])
      .select(`
        *,
        category:categories(id, name, color)
      `)
      .single()
    if (error) throw error
    return data
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('budgets')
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

  async delete(id) {
    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('id', id)
    if (error) throw error
  },
}