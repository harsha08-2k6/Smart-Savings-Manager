import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/income': 'Income',
  '/expenses': 'Expenses',
  '/savings': 'Savings',
  '/budgets': 'Budgets',
  '/transactions': 'Transactions',
  '/excel': 'Excel Integration',
  '/settings': 'Settings',
}

export function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="layout">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <main className="main-content">
        <Header title={pageTitles[window.location.pathname] || 'Smart Money Manager'} />
        <Outlet />
      </main>
    </div>
  )
}