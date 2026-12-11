import { useState, useEffect, useCallback } from 'react'
import { excelService } from '../services/excel'

export function useExcelSync() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [workbooks, setWorkbooks] = useState([])
  const [syncing, setSyncing] = useState(false)

  const fetchStatus = useCallback(async () => {
    try {
      const data = await excelService.getStatus()
      setStatus(data)
    } catch (err) {
      setError(err.message || 'Failed to fetch sync status')
    }
  }, [])

  const fetchWorkbooks = useCallback(async () => {
    try {
      const data = await excelService.listWorkbooks()
      setWorkbooks(data.workbooks)
    } catch (err) {
      setError(err.message || 'Failed to fetch workbooks')
    }
  }, [])

  const connect = async () => {
    try {
      const data = await excelService.getAuthUrl()
      window.location.href = data.auth_url
    } catch (err) {
      setError(err.message || 'Failed to initiate connection')
      throw err
    }
  }

  const selectWorkbook = async (workbookId) => {
    setLoading(true)
    setError(null)
    try {
      const result = await excelService.selectWorkbook(workbookId)
      if (result.success) {
        await fetchStatus()
      }
      return result
    } catch (err) {
      setError(err.message || 'Failed to select workbook')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const sync = async (syncAll = true, transactionIds = null) => {
    setSyncing(true)
    setError(null)
    try {
      const result = await excelService.sync({ sync_all: syncAll, transaction_ids: transactionIds })
      await fetchStatus()
      return result
    } catch (err) {
      setError(err.message || 'Sync failed')
      throw err
    } finally {
      setSyncing(false)
    }
  }

  const retry = async (transactionIds) => {
    setSyncing(true)
    setError(null)
    try {
      const result = await excelService.retry(transactionIds)
      await fetchStatus()
      return result
    } catch (err) {
      setError(err.message || 'Retry failed')
      throw err
    } finally {
      setSyncing(false)
    }
  }

  const openWorkbook = async () => {
    try {
      const data = await excelService.getOpenLink()
      window.open(data.url, '_blank')
    } catch (err) {
      setError(err.message || 'Failed to open workbook')
      throw err
    }
  }

  const disconnect = async () => {
    setLoading(true)
    setError(null)
    try {
      await excelService.disconnect()
      setStatus(null)
    } catch (err) {
      setError(err.message || 'Failed to disconnect')
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStatus()
  }, [fetchStatus])

  return {
    status,
    loading,
    error,
    workbooks,
    syncing,
    fetchStatus,
    fetchWorkbooks,
    connect,
    selectWorkbook,
    sync,
    retry,
    openWorkbook,
    disconnect
  }
}