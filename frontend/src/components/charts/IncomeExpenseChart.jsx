import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { Card } from '../ui/Card'

export function IncomeExpenseChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <Card>
        <div className="chart-header">
          <h3 className="chart-title">Income vs Expenses</h3>
        </div>
        <div className="chart-wrapper">
          <div className="empty-state">
            <p className="empty-state-description">No data available</p>
          </div>
        </div>
      </Card>
    )
  }

  const chartData = data.map(item => ({
    month: item.month,
    income: parseFloat(item.income),
    expenses: parseFloat(item.expenses),
    savings: parseFloat(item.savings),
    balance: parseFloat(item.balance),
  }))

  return (
    <Card>
      <div className="chart-header">
        <h3 className="chart-title">Income vs Expenses</h3>
      </div>
      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height="300">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
            <XAxis
              dataKey="month"
              tick={{ fill: 'var(--color-text-tertiary)', fontSize: 12 }}
              axisLine={{ stroke: 'var(--color-border-light)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: 'var(--color-text-tertiary)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={value => `₹${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--color-bg-primary)',
                border: '1px solid var(--color-border-light)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-lg)',
              }}
              labelStyle={{ color: 'var(--color-text-primary)', fontWeight: 600 }}
              formatter={(value, name) => {
                const labels = {
                  income: 'Income',
                  expenses: 'Expenses',
                  savings: 'Savings',
                  balance: 'Balance',
                }
                return [`₹${value.toLocaleString()}`, labels[name] || name]
              }}
            />
            <Legend
              wrapperStyle={{ paddingTop: '10px' }}
              formatter={(value) => {
                const labels = {
                  income: 'Income',
                  expenses: 'Expenses',
                  savings: 'Savings',
                  balance: 'Balance',
                }
                return labels[value] || value
              }}
            />
            <Line
              type="monotone"
              dataKey="income"
              stroke="var(--color-success)"
              strokeWidth={2}
              dot={{ r: 4, strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="expenses"
              stroke="var(--color-danger)"
              strokeWidth={2}
              dot={{ r: 4, strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="savings"
              stroke="var(--color-primary)"
              strokeWidth={2}
              dot={{ r: 4, strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="balance"
              stroke="var(--color-info)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ r: 4, strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}