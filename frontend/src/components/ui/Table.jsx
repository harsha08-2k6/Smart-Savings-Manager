import { forwardRef } from 'react'

export const Table = forwardRef(function Table({
  columns = [],
  data = [],
  keyField = 'id',
  onRowClick,
  className = '',
  emptyMessage = 'No data available',
  ...props
}, ref) {
  return (
    <div className={`table-container ${className}`} ref={ref} {...props}>
      {data.length > 0 ? (
        <table className="table">
          <thead>
            <tr>
              {columns.map(column => (
                <th key={column.key} style={{ width: column.width }}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, rowIndex) => (
              <tr
                key={row[keyField] || rowIndex}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                style={onRowClick ? { cursor: 'pointer' } : undefined}
              >
                {columns.map(column => (
                  <td key={column.key}>
                    {column.render ? column.render(row[column.key], row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state">
          <p className="empty-state-description">{emptyMessage}</p>
        </div>
      )}
    </div>
  )
})

Table.displayName = 'Table'