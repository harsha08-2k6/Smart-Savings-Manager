export function ProgressBar({ value = 0, max = 100, variant = 'success', size = 'md', showLabel = false, className = '' }) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

  const variantClasses = {
    success: 'progress-bar-success',
    warning: 'progress-bar-warning',
    danger: 'progress-bar-danger',
    info: 'progress-bar-info'
  }

  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3'
  }

  return (
    <div className="w-full">
      {(showLabel || percentage > 0) && (
        <div className="flex justify-between text-xs mb-1">
          <span className="text-text-tertiary">Progress</span>
          <span className="font-medium text-text-secondary">
            {percentage.toFixed(0)}%
          </span>
        </div>
      )}
      <div className={`progress-bar ${sizeClasses[size]} ${className}`}>
        <div
          className={`progress-bar-fill ${variantClasses[variant]}`}
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  )
}