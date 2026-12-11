import { useState, useRef, useEffect } from 'react'
import { Bell, Sun, Moon, ChevronDown } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export function Header({ title }) {
  const { theme, toggleTheme } = useTheme()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const notificationsRef = useRef(null)
  const userMenuRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setNotificationsOpen(false)
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="header" role="banner">
      <div className="header-left">
        <h1 className="header-title">{title}</h1>
      </div>

      <div className="header-right">
        {/* Theme Toggle */}
        <button
          className="header-btn"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notificationsRef}>
          <button
            className="header-btn"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
          >
            <Bell size={20} />
          </button>
          {notificationsOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 card shadow-lg animate-slide-in">
              <div className="p-4 border-b border-border-light">
                <h3 className="font-semibold">Notifications</h3>
              </div>
              <div className="p-4 text-text-tertiary text-sm">
                No new notifications
              </div>
            </div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative" ref={userMenuRef}>
          <button
            className="header-btn"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            aria-label="User menu"
            aria-expanded={userMenuOpen}
          >
            <div className="user-avatar">
              U
            </div>
            <ChevronDown size={16} />
          </button>
          {userMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-48 card shadow-lg animate-slide-in">
              <div className="p-2">
                <button className="w-full px-3 py-2 rounded-md text-left hover:bg-bg-tertiary transition-fast">
                  Profile
                </button>
                <button className="w-full px-3 py-2 rounded-md text-left hover:bg-bg-tertiary transition-fast text-danger">
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}