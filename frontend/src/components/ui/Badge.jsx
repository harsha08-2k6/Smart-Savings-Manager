export function Badge({ children, variant = 'neutral', className = '', ...props }) {
  const variantClasses = {
    success: 'badge-success',
    danger: 'badge-danger',
    warning: 'badge-warning',
    info: 'badge-info',
    primary: 'badge-info',
    neutral: 'badge-neutral',
  }

  const classNames = [
    'badge',
    variantClasses[variant],
    className,
  ].filter(Boolean).join(' ')

  return (
    <span className={classNames} {...props}>
      {children}
    </span>
  )
}