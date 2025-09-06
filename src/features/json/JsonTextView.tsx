import { cn } from "@/lib/utils"
import useJsonStore from "@/store/useJsonStore"
import { useMemo } from "react"
import { filterJson } from "@/utils/filterJson"

interface JsonTextViewProps {
  className?: string
}

function highlightChunks(text: string, q: string) {
  if (!q) return [text]
  const parts: (string | JSX.Element)[] = []
  const needle = q.toLowerCase()
  let i = 0
  let idx = text.toLowerCase().indexOf(needle)
  while (idx !== -1) {
    if (idx > i) parts.push(text.slice(i, idx))
    parts.push(<mark key={idx} className="bg-yellow-200/60 rounded px-0.5">{text.slice(idx, idx + q.length)}</mark>)
    i = idx + q.length
    idx = text.toLowerCase().indexOf(needle, i)
  }
  if (i < text.length) parts.push(text.slice(i))
  return parts
}

export function JsonTextView({ className }: JsonTextViewProps) {
  const { parsedData, searchTerm, searchMode, indent } = useJsonStore()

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

  const dataForView = useMemo(() => {
    const q = (searchTerm || '').trim()
    if (searchMode === 'filter' && q) {
      const filtered = filterJson(parsedData, q)
      return filtered === undefined ? null : filtered
    }
    return parsedData
  }, [parsedData, searchMode, searchTerm])

  const formatted = useMemo(() => JSON.stringify(dataForView, null, indent || 2), [dataForView, indent])

  return (
    <div className={cn("h-full overflow-auto px-2 py-2", className)}>
      <pre className="text-sm font-mono p-3 rounded-md overflow-auto scrollbar-thin bg-white text-slate-900">
        {highlightChunks(formatted, searchTerm || '')}
      </pre>
    </div>
  )
}
