import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { Card } from '../ui/Card'

const COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308',
  '#84cc16', '#22c55e', '#10b981', '#14b8a6',
  '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
  '#8b5cf6', '#a855f7', '#d946ef', '#ec4899',
  '#f43f5e', '#fb923c', '#fbbf24', '#a3e635',
]

export function CategoryPieChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <Card>
        <div className="chart-header">
          <h3 className="chart-title">Expense Categories</h3>
        </div>
        <div className="chart-wrapper">
          <div className="empty-state">
            <p className="empty-state-description">No expense data available</p>
          </div>
        </div>
      </Card>
    )
  }

  const chartData = data.map((item, index) => ({
    name: item.category_name,
    value: parseFloat(item.amount),
    color: item.category_color || COLORS[index % COLORS.length],
    percentage: item.percentage.toFixed(1),
  }))

  return (
    <Card>
      <div className="chart-header">
        <h3 className="chart-title">Expense Categories</h3>
      </div>
      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height="300">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              nameKey="name"
              label={({ name, percentage }) => `${name} ${percentage}%`}
              labelLine={false}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--color-bg-primary)',
                border: '1px solid var(--color-border-light)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-lg)',
              }}
              formatter={(value, name) => [`₹${value.toLocaleString()}`, name]}
            />
            <Legend
              layout="vertical"
              align="right"
              verticalAlign="middle"
              wrapperStyle={{ paddingRight: '20px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      {/* Category Legend */}
      <div className="flex flex-wrap gap-2 mt-4">
        {chartData.map((entry, index) => (
          <div
            key={entry.name}
            className="flex items-center gap-2 text-sm"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            <span
              className="category-color"
              style={{
                backgroundColor: entry.color,
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                flexShrink: 0,
              }}
            />
            <span>{entry.name}</span>
            <span className="text-text-tertiary">({entry.percentage}%)</span>
          </div>
        ))}
      </div>
    </Card>
  )
}