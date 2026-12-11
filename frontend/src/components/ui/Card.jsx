import { forwardRef } from 'react'

export const Card = forwardRef(function Card({
  children,
  className = '',
  padding = 'lg',
  hover = false,
  ...props
}, ref) {
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
    xl: 'p-8'
  }

  const classNames = [
    'card',
    paddingClasses[padding],
    hover && 'transition',
    className
  ].filter(Boolean).join(' ')

  return (
    <div
      ref={ref}
      className={classNames}
      {...props}
    >
      {children}
    </div>
  )
})

Card.displayName = 'Card'

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`card-header ${className}`}>
      <div>
        {title && <h3 className="card-title">{title}</h3>}
        {subtitle && <p className="card-subtitle">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function CardContent({ children, className = '' }) {
  return (
    <div className={className}>
      {children}
    </div>
  )
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={`flex items-center justify-end gap-3 pt-4 border-t border-border-light ${className}`}>
      {children}
    </div>
  )
}