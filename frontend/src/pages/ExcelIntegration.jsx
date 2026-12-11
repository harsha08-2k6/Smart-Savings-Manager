import { useState, useEffect } from 'react'
import {
  FileSpreadsheet,
  Link2,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock,
  Plus,
  Settings,
  ExternalLink,
} from 'lucide-react'
import { useExcelSync } from '../hooks/useExcelSync'
import { Button } from '../components/ui/Button'
import { Card, CardHeader, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { Table } from '../components/ui/Table'

export function ExcelIntegration() {
  const {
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
    disconnect,
  } = useExcelSync()

  const [showWorkbookModal, setShowWorkbookModal] = useState(false)
  const [selectedWorkbook, setSelectedWorkbook] = useState(null)

  useEffect(() => {
    if (status?.is_connected) {
      fetchWorkbooks()
    }
  }, [status])

  const handleConnect = async () => {
    try {
      await connect()
    } catch (err) {
      console.error('Failed to connect:', err)
    }
  }

  const handleSelectWorkbook = async (workbook) => {
    setSelectedWorkbook(workbook)
    setShowWorkbookModal(true)
  }

  const confirmSelectWorkbook = async () => {
    if (!selectedWorkbook) return
    try {
      const result = await selectWorkbook(selectedWorkbook.id)
      if (result.success) {
        setShowWorkbookModal(false)
        setSelectedWorkbook(null)
        fetchStatus()
      }
    } catch (err) {
      console.error('Failed to select workbook:', err)
    }
  }

  const handleSync = async () => {
    try {
      await sync(true)
      fetchStatus()
    } catch (err) {
      console.error('Sync failed:', err)
    }
  }

  const handleRetry = async () => {
    if (!status?.failed_count) return
    // In real implementation, get failed transaction IDs and retry
    try {
      await retry([])
      fetchStatus()
    } catch (err) {
      console.error('Retry failed:', err)
    }
  }

  const handleDisconnect = async () => {
    if (window.confirm('Are you sure you want to disconnect Excel? This will remove the workbook connection.')) {
      try {
        await disconnect()
        fetchStatus()
      } catch (err) {
        console.error('Disconnect failed:', err)
      }
    }
  }

  if (loading && !status) {
    return (
      <div className="loading-spinner">
        <FileSpreadsheet className="animate-spin" size={32} />
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Excel Integration</h2>
          <p className="text-text-secondary">Connect to Microsoft Excel Online for live synchronization</p>
        </div>
      </div>

      {/* Connection Status */}
      <div className="dashboard-grid mb-6">
        <Card>
          <CardHeader
            title="Connection Status"
            action={
              status?.is_connected ? (
                <Button variant="ghost" size="sm" onClick={handleDisconnect}>
                  <Settings size={14} /> Disconnect
                </Button>
              ) : (
                <Button onClick={handleConnect} loading={loading}>
                  <Plus size={14} /> Connect Excel
                </Button>
              )
            }
          />
          <CardContent>
            {status?.is_connected ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Workbook</span>
                  <span className="font-medium">{status.workbook_name || 'Unknown'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Status</span>
                  <Badge variant="success">
                    <CheckCircle size={12} className="mr-1" />
                    Connected
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Last Sync</span>
                  <span className="flex items-center gap-2">
                    {status.last_sync_at ? (
                      <>
                        <Clock size={14} />
                        {new Date(status.last_sync_at).toLocaleString()}
                      </>
                    ) : (
                      <span className="text-text-tertiary">Never</span>
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Pending</span>
                  <Badge variant={status.pending_count > 0 ? 'warning' : 'success'}>
                    {status.pending_count}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Failed</span>
                  <Badge variant={status.failed_count > 0 ? 'danger' : 'success'}>
                    {status.failed_count}
                  </Badge>
                </div>
                {status.last_error && (
                  <div className="flex items-center gap-2 text-danger text-sm">
                    <AlertCircle size={14} />
                    <span>{status.last_error}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileSpreadsheet className="text-text-tertiary" size={48} />
                <h3 className="mt-4 font-medium">Not Connected</h3>
                <p className="text-text-tertiary text-sm mt-1">
                  Connect your Microsoft account to sync transactions with Excel Online
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Actions" />
          <CardContent>
            <div className="space-y-3">
              {status?.is_connected && (
                <>
                  <Button onClick={handleSync} loading={syncing} className="w-full">
                    <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />
                    Sync Now
                  </Button>
                  {status.failed_count > 0 && (
                    <Button variant="warning" onClick={handleRetry} loading={syncing} className="w-full">
                      <AlertCircle size={16} />
                      Retry Failed ({status.failed_count})
                    </Button>
                  )}
                  <Button variant="secondary" onClick={openWorkbook} className="w-full">
                    <ExternalLink size={16} />
                    Open in Excel Online
                  </Button>
                </>
              )}
              {!status?.is_connected && (
                <Button onClick={handleConnect} loading={loading} className="w-full">
                  <Plus size={16} />
                  Connect Microsoft Account
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sync Logs */}
      <Card>
        <CardHeader title="Recent Sync Activity" />
        <CardContent>
          {status && (
            <Table
              columns={[
                { key: 'created_at', header: 'Time', render: (val) => new Date(val).toLocaleString() },
                { key: 'operation', header: 'Operation', render: (val) => (
                  <Badge variant={val === 'create' ? 'success' : val === 'update' ? 'info' : 'danger'}>
                    {val.charAt(0).toUpperCase() + val.slice(1)}
                  </Badge>
                )},
                { key: 'worksheet', header: 'Worksheet', render: (val) => val },
                { key: 'status', header: 'Status', render: (val) => (
                  <Badge variant={val === 'synced' ? 'success' : val === 'pending' ? 'warning' : 'danger'}>
                    {val.charAt(0).toUpperCase() + val.slice(1)}
                  </Badge>
                )},
                { key: 'error_message', header: 'Error', render: (val) => val || '-' },
              ]}
              data={[]} // Would fetch from sync logs
              keyField="id"
              emptyMessage="No sync activity yet"
            />
          )}
        </CardContent>
      </Card>

      {/* Workbook Selection Modal */}
      <Modal
        isOpen={showWorkbookModal}
        onClose={() => { setShowWorkbookModal(false); setSelectedWorkbook(null); }}
        title="Select Workbook"
        size="lg"
      >
        <div className="space-y-4">
          <p className="text-text-secondary">
            Choose a workbook from your OneDrive to use for synchronization.
          </p>
          {workbooks.length > 0 ? (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {workbooks.map(workbook => (
                <button
                  key={workbook.id}
                  className={`w-full p-4 border rounded-lg text-left transition-fast ${
                    selectedWorkbook?.id === workbook.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border-light hover:border-border-medium'
                  }`}
                  onClick={() => setSelectedWorkbook(workbook)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileSpreadsheet size={24} className="text-primary" />
                      <div>
                        <p className="font-medium">{workbook.name}</p>
                        <p className="text-sm text-text-tertiary">
                          Modified: {workbook.last_modified_date_time
                            ? new Date(workbook.last_modified_date_time).toLocaleString()
                            : 'Unknown'}
                        </p>
                      </div>
                    </div>
                    {selectedWorkbook?.id === workbook.id && (
                      <CheckCircle size={20} className="text-primary" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <FileSpreadsheet className="text-text-tertiary" size={32} />
              <p className="mt-2 text-text-tertiary">No Excel workbooks found in OneDrive</p>
            </div>
          )}
          <div className="flex justify-end gap-3 pt-4 border-t border-border-light">
            <Button variant="secondary" onClick={() => { setShowWorkbookModal(false); setSelectedWorkbook(null); }}>
              Cancel
            </Button>
            <Button
              onClick={confirmSelectWorkbook}
              disabled={!selectedWorkbook}
              loading={loading}
            >
              Use This Workbook
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}