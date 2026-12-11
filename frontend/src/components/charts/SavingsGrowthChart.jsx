import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { Card } from '../ui/Card'

export function SavingsGrowthChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <Card>
        <div className="chart-header">
          <h3 className="chart-title">Savings Growth</h3>
        </div>
        <div className="chart-wrapper">
          <div className="empty-state">
            <p className="empty-state-description">No savings data available</p>
          </div>
        </div>
      </Card>
    )
  }

  const chartData = data.map(item => ({
    month: item.month,
    savings: parseFloat(item.savings),
    cumulative: parseFloat(item.balance), // Using balance as cumulative savings
  }))

  return (
    <Card>
      <div className="chart-header">
        <h3 className="chart-title">Savings Growth</h3>
      </div>
      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height="300">
          <AreaChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <defs>
              <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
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
                  savings: 'Monthly Savings',
                  cumulative: 'Total Savings',
                }
                return [`₹${value.toLocaleString()}`, labels[name] || name]
              }}
            />
            <Area
              type="monotone"
              dataKey="cumulative"
              stroke="var(--color-primary)"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorSavings)"
            />
            <Area
              type="monotone"
              dataKey="savings"
              stroke="var(--color-success)"
              strokeWidth={2}
              fillOpacity={0.1}
              fill="var(--color-success)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}