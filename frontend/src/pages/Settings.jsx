import { useState, useEffect } from 'react'
import { User, Bell, Moon, Sun, Shield, Palette, Save, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card, CardHeader, CardContent } from '../components/ui/Card'

export function Settings() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    email_notifications: true,
    budget_alerts: true,
    sync_notifications: true,
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    // In real implementation, call update profile API
    await new Promise(resolve => setTimeout(resolve, 1000))
    setSaving(false)
  }

  const handleLogout = () => {
    logout()
  }

  return (
    <div className="animate-fade-in max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Settings</h2>
          <p className="text-text-secondary">Manage your account and preferences</p>
        </div>
      </div>

      {/* Profile */}
      <Card className="mb-6">
        <CardHeader title="Profile" />
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="user-avatar" style={{ width: '64px', height: '64px', fontSize: '1.5rem' }}>
              {user?.full_name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <h3 className="text-lg font-semibold">{user?.full_name || 'User'}</h3>
              <p className="text-text-tertiary">{user?.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
            />
            <Input
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              disabled
            />
          </div>

          <div className="flex justify-end mt-6">
            <Button onClick={handleSave} loading={saving}>
              <Save size={16} /> Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card className="mb-6">
        <CardHeader title="Appearance" />
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Dark Mode</h4>
              <p className="text-sm text-text-tertiary">Switch between light and dark theme</p>
            </div>
            <Button
              variant={theme === 'dark' ? 'primary' : 'secondary'}
              onClick={toggleTheme}
              className="w-24"
            >
              {theme === 'dark' ? (
                <>
                  <Moon size={16} className="mr-1" />
                  Dark
                </>
              ) : (
                <>
                  <Sun size={16} className="mr-1" />
                  Light
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="mb-6">
        <CardHeader title="Notifications" />
        <CardContent>
          <div className="space-y-4">
            <NotificationToggle
              name="email_notifications"
              label="Email Notifications"
              description="Receive email updates about your account"
              checked={formData.email_notifications}
              onChange={handleChange}
            />
            <NotificationToggle
              name="budget_alerts"
              label="Budget Alerts"
              description="Get notified when budgets are exceeded"
              checked={formData.budget_alerts}
              onChange={handleChange}
            />
            <NotificationToggle
              name="sync_notifications"
              label="Sync Notifications"
              description="Notifications about Excel synchronization status"
              checked={formData.sync_notifications}
              onChange={handleChange}
            />
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="mb-6">
        <CardHeader title="Security" />
        <CardContent>
          <div className="space-y-3">
            <Button variant="secondary" className="w-full justify-start">
              <Shield size={16} className="mr-2" />
              Change Password
            </Button>
            <Button variant="secondary" className="w-full justify-start">
              <Shield size={16} className="mr-2" />
              Two-Factor Authentication
            </Button>
            <Button variant="secondary" className="w-full justify-start">
              <Shield size={16} className="mr-2" />
              Active Sessions
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card className="mb-6">
        <CardHeader title="Data Management" />
        <CardContent>
          <div className="space-y-3">
            <Button variant="secondary" className="w-full justify-start">
              <Palette size={16} className="mr-2" />
              Export Data
            </Button>
            <Button variant="secondary" className="w-full justify-start">
              <Palette size={16} className="mr-2" />
              Import Data
            </Button>
            <Button variant="secondary" className="w-full justify-start">
              <Palette size={16} className="mr-2" />
              Delete Account
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Logout */}
      <Card>
        <CardHeader title="Account" />
        <CardContent>
          <Button variant="danger" onClick={handleLogout} className="w-full">
            <Loader2 size={16} className="mr-2" />
            Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function NotificationToggle({ name, label, description, checked, onChange }) {
  return (
    <label className="flex items-center justify-between cursor-pointer p-4 rounded-lg border border-border-light hover:border-border-medium transition-fast">
      <div>
        <h4 className="font-medium">{label}</h4>
        <p className="text-sm text-text-tertiary">{description}</p>
      </div>
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        className="w-5 h-5 text-primary border-border-medium rounded focus:ring-2 focus:ring-primary/20"
      />
    </label>
  )
}