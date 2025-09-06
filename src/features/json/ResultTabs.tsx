import { SimpleTabs, SimpleTabsContent, SimpleTabsList, SimpleTabsTrigger } from "@/components/ui/SimpleTabs"
import { JsonTextView } from "./JsonTextView"
import { JsonTreeView } from "./JsonTreeView"
import { JsonTableView } from "./JsonTableView"
import { Copy, Download, Search, Plus, Minus, Filter } from "lucide-react"
import { cn } from "@/lib/utils"
import useJsonStore from "@/store/useJsonStore"
import { useEffect, useRef, useState } from "react"

interface ResultTabsProps {
  className?: string
}

// Create a filtered JSON keeping whole items when an array element matches.
// Returns undefined when nothing matches anywhere.
function buildFiltered(data: any, q: string): any | undefined {
  const needle = q.toLowerCase()
  const hasMatch = (v: any): boolean => {
    try { return JSON.stringify(v).toLowerCase().includes(needle) } catch { return false }
  }

  if (data === null || typeof data !== 'object') {
    return hasMatch(data) ? data : undefined
  }

  if (Array.isArray(data)) {
    // Keep full items that match, do not prune object fields inside the array
    const kept = data.filter((item) => hasMatch(item))
    return kept.length ? kept : undefined
  }

  // Object: keep keys that match. For array values, include filtered array (keeping full items).
  const out: Record<string, any> = {}
  let matched = false
  for (const [k, v] of Object.entries(data)) {
    if (Array.isArray(v)) {
      const filteredArr = buildFiltered(v, q)
      if (filteredArr !== undefined) {
        out[k] = filteredArr
        matched = true
        continue
      }
    } else if (v !== null && typeof v === 'object') {
      const filteredObj = buildFiltered(v, q)
      if (filteredObj !== undefined) {
        out[k] = filteredObj
        matched = true
        continue
      }
    }

    if (k.toLowerCase().includes(needle) || hasMatch(v)) {
      out[k] = v
      matched = true
    }
  }
  return matched ? out : undefined
}

export function ResultTabs({ className }: ResultTabsProps) {
  const { parsedData, viewMode, setViewMode, expandAll, collapseAll, searchTerm, setSearchTerm, searchMode, setSearchMode, showOnlyMatches, toggleShowOnlyMatches, indent } = useJsonStore()
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const [modeOpen, setModeOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef<number | null>(null)

  const isArrayData = Array.isArray(parsedData)

  const handleCopy = async () => {
    if (!parsedData) return
    const q = (searchTerm || '').trim()
    let copyData: any = parsedData
    if (searchMode === 'filter' && q) {
      const filtered = buildFiltered(parsedData, q)
      copyData = filtered === undefined ? null : filtered
    }
    const text = JSON.stringify(copyData, null, indent || 2)
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Fallback for older browsers
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try { document.execCommand('copy') } finally { document.body.removeChild(ta) }
    }
    // show copied toast
    setCopied(true)
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1200)
  }

  const handleDownload = () => {
    if (!parsedData) return
    const q = (searchTerm || '').trim()
    let downloadData: any = parsedData
    if (searchMode === 'filter' && q) {
      const filtered = buildFiltered(parsedData, q)
      downloadData = filtered === undefined ? null : filtered
    }
    const dataStr = JSON.stringify(downloadData, null, indent || 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = (searchMode === 'filter' && q) ? 'data.filtered.json' : 'data.json'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const rightToolbarButtons = [
    {
      icon: <Copy className="h-4 w-4" />,
      onClick: handleCopy,
      tooltip: "Copy JSON",
      disabled: !parsedData,
    },
    {
      icon: <Download className="h-4 w-4" />,
      onClick: handleDownload,
      tooltip: "Download JSON",
      disabled: !parsedData,
    },
    ...(viewMode === "tree" ? [
      {
        icon: <Plus className="h-4 w-4" />,
        onClick: expandAll,
        tooltip: "Expand all",
        disabled: !parsedData,
      },
      {
        icon: <Minus className="h-4 w-4" />,
        onClick: collapseAll,
        tooltip: "Collapse all", 
        disabled: !parsedData,
      },
    ] : []),
  ]

  if (!parsedData) {
    return (
      <div className={`flex flex-1 flex-col ${className || ''}`}>
        <div className="flex h-10 items-center justify-between px-2 py-1.5 border-b border-slate-200 bg-white">
          <span className="text-xs font-medium text-slate-700">Results</span>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Search className="h-8 w-8 text-slate-500" />
            </div>
            <p className="text-sm font-medium text-gray-900 mb-1">
              Enter JSON data to get started
            </p>
            <p className="text-xs text-gray-500">
              Paste, type, or load sample data
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative flex flex-1 flex-col min-h-0 ${className || ''}`}>
      <SimpleTabs 
        value={viewMode} 
        onValueChange={(value) => setViewMode(value as any)}
        className="flex h-full min-h-0 flex-col"
      >
        {/* Toolbar with tabs + actions + search */}
        <div className="flex h-10 items-center gap-2 px-2 py-1.5 border-b border-slate-200 bg-white">
          <SimpleTabsList className="p-0 bg-transparent">
            <SimpleTabsTrigger value="text" className="text-xs"/>
            <SimpleTabsTrigger value="tree" className="text-xs"/>
            <SimpleTabsTrigger value="table" className="text-xs" disabled={!isArrayData}/>
          </SimpleTabsList>

          <div className="mx-2 h-5 w-px bg-slate-200" />

          <div className="flex items-center gap-1">
            {rightToolbarButtons.map((button: any, index) => (
              <button
                key={index}
                onClick={button.onClick}
                disabled={button.disabled}
                className={cn(
                  "h-8 w-8 rounded-md p-0 text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-50 flex items-center justify-center",
                  button.active ? "bg-slate-200 text-slate-900" : ""
                )}
                title={button.tooltip}
              >
                {button.icon}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* Mode dropdown */}
            <div className="relative">
              <button
                className={cn(
                  "h-8 px-2 inline-flex items-center gap-1 rounded-md border border-slate-200 text-xs text-slate-700 bg-white",
                  modeOpen ? "bg-slate-100" : ""
                )}
                onClick={() => setModeOpen((v) => !v)}
                title={searchMode === 'filter' ? 'Filter mode' : 'Search mode'}
              >
                {searchMode === 'filter' ? <Filter className="h-3.5 w-3.5" /> : <Search className="h-3.5 w-3.5" />}
                {searchMode === 'filter' ? 'Filter' : 'Search'}
              </button>
              {modeOpen && (
                <div className="absolute right-0 mt-1 w-28 rounded-md border border-slate-200 bg-white shadow-md z-10">
                  <button
                    className="w-full px-2 py-1.5 text-left text-xs hover:bg-slate-100 inline-flex items-center gap-2"
                    onClick={() => { setSearchMode('search'); setModeOpen(false); }}
                  >
                    <Search className="h-3.5 w-3.5" /> Search
                  </button>
                  <button
                    className="w-full px-2 py-1.5 text-left text-xs hover:bg-slate-100 inline-flex items-center gap-2"
                    onClick={() => { setSearchMode('filter'); setModeOpen(false); if (!searchTerm) searchInputRef.current?.focus() }}
                  >
                    <Filter className="h-3.5 w-3.5" /> Filter
                  </button>
                </div>
              )}
            </div>

            {/* Search input */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={searchMode === 'filter' ? 'Filter' : 'Search'}
                className="text-xs pl-7 pr-2 py-1 rounded-md border border-slate-200 bg-transparent outline-none"
                ref={searchInputRef}
              />
            </div>
          </div>
        </div>

        {/* Tab content */}
        <SimpleTabsContent value="text" className="flex-1 mt-0 min-h-0 overflow-hidden">
          <JsonTextView />
        </SimpleTabsContent>
        
        <SimpleTabsContent value="tree" className="flex-1 mt-0 min-h-0 overflow-hidden">
          <JsonTreeView />
        </SimpleTabsContent>
        
        <SimpleTabsContent value="table" className="flex-1 mt-0 min-h-0 overflow-hidden">
          <JsonTableView />
        </SimpleTabsContent>
      </SimpleTabs>
      {copied && (
        <div className="pointer-events-none absolute bottom-3 right-3 rounded-md bg-slate-900 text-white text-xs px-2 py-1 shadow-md animate-fade-in">
          Copied
        </div>
      )}
    </div>
  )
}
