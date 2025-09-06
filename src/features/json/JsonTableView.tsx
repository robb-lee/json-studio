import { useMemo } from "react"
import { Table2, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import useJsonStore from "@/store/useJsonStore"

interface JsonTableViewProps {
  className?: string
}

function highlight(text: string, q: string) {
  if (!q) return text
  const i = text.toLowerCase().indexOf(q.toLowerCase())
  if (i === -1) return text
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-yellow-200/60 rounded px-0.5">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  )
}

export function JsonTableView({ className }: JsonTableViewProps) {
  const { parsedData, searchTerm, searchMode } = useJsonStore()

  const { columns, rows, error } = useMemo(() => {
    if (!parsedData) {
      return { columns: [], rows: [], error: "No data available" }
    }

    if (!Array.isArray(parsedData)) {
      return { columns: [], rows: [], error: "Data is not an array. Table view only works with array data." }
    }

    if (parsedData.length === 0) {
      return { columns: [], rows: [], error: "Array is empty" }
    }

    // Get all unique keys from all objects
    const allKeys = new Set<string>()
    const validObjects = parsedData.filter(item => 
      typeof item === "object" && item !== null && !Array.isArray(item)
    )

    if (validObjects.length === 0) {
      return { columns: [], rows: [], error: "Array contains no objects. Table view requires objects with properties." }
    }

    validObjects.forEach(obj => {
      Object.keys(obj).forEach(key => allKeys.add(key))
    })

    const columns = Array.from(allKeys)
    const rows = parsedData.map((item, index) => {
      if (typeof item !== "object" || item === null || Array.isArray(item)) {
        // Handle primitive values or arrays
        return { __index: index, __value: item, __isPrimitive: true }
      }
      return { __index: index, ...item, __isPrimitive: false }
    })

    return { columns, rows, error: null }
  }, [parsedData])

  const formatCellValue = (value: any) => {
    if (value === null) return <span className="text-orange-600 italic">null</span>
    if (value === undefined) return <span className="text-gray-500 italic">undefined</span>
    if (typeof value === "string") return <span className="text-green-600">"{highlight(value, searchTerm || '')}"</span>
    if (typeof value === "number") return <span className="text-blue-600">{highlight(String(value), searchTerm || '')}</span>
    if (typeof value === "boolean") return <span className="text-purple-600">{highlight(String(value), searchTerm || '')}</span>
    if (Array.isArray(value)) return <span className="text-yellow-600">[Array {highlight(String(value.length), searchTerm || '')}]</span>
    if (typeof value === "object") return <span className="text-indigo-600">{'{'}{highlight(String(Object.keys(value).length), searchTerm || '')} keys{'}'}</span>
    return String(value)
  }

  if (!parsedData) {
    return (
      <div className={cn(
        "flex h-full items-center justify-center p-4",
        className
      )}>
        <div className="text-center text-gray-600">
          No data to display
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={cn(
        "flex h-full items-center justify-center p-4",
        className
      )}>
        <div className="text-center max-w-md">
          <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-gray-100 flex items-center justify-center">
            <AlertCircle className="h-8 w-8 text-gray-600" />
          </div>
          <p className="text-sm font-medium text-gray-900 mb-2">
            Table View Not Available
          </p>
          <p className="text-xs text-gray-600">
            {error}
          </p>
        </div>
      </div>
    )
  }

  // Filter rows by searchTerm if provided
  const filteredRows = useMemo(() => {
    if (!searchTerm || searchMode !== 'filter') return rows
    const q = searchTerm.toLowerCase()
    return rows.filter((row: any) => {
      try {
        const text = JSON.stringify(row).toLowerCase()
        return text.includes(q)
      } catch {
        return false
      }
    })
  }, [rows, searchTerm, searchMode])

  // Handle primitive array case
  if (filteredRows.length > 0 && filteredRows[0].__isPrimitive) {
    return (
      <div className={cn("h-full overflow-auto px-2 py-2", className)}>
        <div className="rounded-lg bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left font-medium text-gray-600">Index</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredRows.map((row) => (
                <tr key={row.__index} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-600">{(row.__index ?? 0) + 1}</td>
                  <td className="px-4 py-3">{formatCellValue(row.__value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // Handle object array case
  return (
      <div className={cn("h-full overflow-auto px-2 py-2", className)}>
      <div className="rounded-lg bg-white scrollbar-thin">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left font-medium text-gray-600 sticky left-0 bg-gray-50">
                  #
                </th>
                {columns.map((column) => (
                  <th 
                    key={column} 
                    className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredRows.map((row, index) => (
                <tr key={row.__index || index} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-600 sticky left-0 bg-white">
                    {row.__index !== undefined ? row.__index + 1 : index + 1}
                  </td>
                  {columns.map((column) => (
                    <td 
                      key={column} 
                      className="px-4 py-3 whitespace-nowrap max-w-xs overflow-hidden text-ellipsis"
                      title={String(row[column] || "")}
                    >
                      {formatCellValue(row[column])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Row count footer */}
        <div className="border-t border-gray-200 bg-gray-50 px-4 py-2 text-xs text-gray-600 rounded-b-lg">
          Showing {filteredRows.length} rows × {columns.length} columns
        </div>
      </div>
    </div>
  )
}
