import { supabase, getAccessToken } from '../lib/supabaseClient'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

async function apiRequest(endpoint, options = {}) {
  const token = await getAccessToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }))
    throw new Error(error.detail || `HTTP ${response.status}`)
  }

  return response.json()
}

export const excelService = {
  // Get Microsoft OAuth authorization URL
  async getAuthUrl() {
    return apiRequest('/excel/connect')
  },

  // List available workbooks in OneDrive
  async listWorkbooks() {
    return apiRequest('/excel/workbooks')
  },

  // Select and initialize a workbook
  async selectWorkbook(workbookId) {
    return apiRequest('/excel/select-workbook', {
      method: 'POST',
      body: JSON.stringify({ workbook_id: workbookId }),
    })
  },

  // Get sync status
  async getStatus() {
    return apiRequest('/excel/status')
  },

  // Trigger synchronization
  async sync(data = {}) {
    return apiRequest('/excel/sync', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  // Retry failed synchronizations
  async retry(transactionIds) {
    return apiRequest('/excel/retry', {
      method: 'POST',
      body: JSON.stringify({ transaction_ids: transactionIds }),
    })
  },

  // Get URL to open workbook in Excel Online
  async getOpenLink() {
    return apiRequest('/excel/open-link')
  },

  // Disconnect Excel
  async disconnect() {
    return apiRequest('/excel/disconnect', {
      method: 'POST',
    })
  },

  // Microsoft OAuth callback (handled by FastAPI redirect)
  // This is just for reference - the actual callback is handled server-side
}