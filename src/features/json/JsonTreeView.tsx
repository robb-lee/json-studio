import { useState, useMemo } from "react"
import { cn } from "@/lib/utils"
import useJsonStore from "@/store/useJsonStore"

function highlight(text: string, q: string) {
  if (!q) return text
  const i = text.toLowerCase().indexOf(q.toLowerCase())
  if (i === -1) return text
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-yellow-300/40 rounded px-0.5">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  )
}

function valueToString(v: any) {
  if (v === null) return "null"
  if (typeof v === "string") return JSON.stringify(v)
  return String(v)
}

function Count({ n }: { n: number }) {
  return <span className="text-xs text-slate-500 ml-2">({n})</span>
}

function NodeRow({
  open,
  toggle,
  label,
  count,
  depth,
}: { open: boolean; toggle: () => void; label: React.ReactNode; count?: number; depth: number }) {
  return (
    <div className="flex items-center gap-2">
      <button onClick={toggle} className="size-5 grid place-items-center rounded hover:bg-slate-800/40" aria-label="toggle">
        {open ? "▾" : "▸"}
      </button>
      <span className="font-mono text-slate-800">{label}</span>
      {typeof count === 'number' && <Count n={count} />}
    </div>
  )
}

function LeafRow({ label, depth }: { label: React.ReactNode; depth: number }) {
  return (
    <div className="font-mono text-slate-800">
      {label}
    </div>
  )
}

function Tree({ value, path, depth, search, defaultOpen = true, showOnlyMatches = false }: { value: any; path: string; depth: number; search: string; defaultOpen?: boolean; showOnlyMatches?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)

  const isObj = value && typeof value === 'object' && !Array.isArray(value)
  const isArr = Array.isArray(value)

  const q = (search || '').toLowerCase()
  const matches = useMemo(() => {
    if (!q) return true
    try {
      return JSON.stringify(value).toLowerCase().includes(q)
    } catch {
      return false
    }
  }, [value, q])

  if (showOnlyMatches && q && !matches) return null

  if (isObj) {
    const entries = Object.entries(value)
    return (
      <div>
        <NodeRow open={open} toggle={() => setOpen(!open)} label={highlight(`{}`, search) as any} count={entries.length} depth={depth} />
        {open && (
          <div className="ml-6 border-l border-slate-200 pl-3">
            {entries.map(([k, v]) => {
              const keyMatch = q ? k.toLowerCase().includes(q) : false
              let valueMatch = false
              if (q) {
                try { valueMatch = JSON.stringify(v).toLowerCase().includes(q) } catch { valueMatch = false }
              }
              if (showOnlyMatches && q && !keyMatch && !valueMatch) return null
              return (
                <div key={k} className="my-0.5">
                  <span className="font-mono text-slate-600 mr-2">{highlight(k + ":", search) as any}</span>
                  <Tree 
                    value={v} 
                    path={`${path}.${k}`} 
                    depth={depth + 1} 
                    search={search} 
                    defaultOpen={defaultOpen} 
                    showOnlyMatches={showOnlyMatches && !(keyMatch || valueMatch)}
                  />
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  if (isArr) {
    return (
      <div>
        <NodeRow open={open} toggle={() => setOpen(!open)} label={highlight(`[]`, search) as any} count={value.length} depth={depth} />
        {open && (
          <div className="ml-6 border-l border-slate-200 pl-3">
            {value.map((v: any, i: number) => {
              let itemMatch = false
              if (q) {
                try { itemMatch = JSON.stringify(v).toLowerCase().includes(q) } catch { itemMatch = false }
              }
              if (showOnlyMatches && q && !itemMatch) return null
              return (
                <div key={i} className="my-0.5">
                  <span className="font-mono text-slate-500 mr-2">[{i}]</span>
                  <Tree 
                    value={v} 
                    path={`${path}[${i}]`} 
                    depth={depth + 1} 
                    search={search} 
                    defaultOpen={defaultOpen} 
                    showOnlyMatches={showOnlyMatches && !itemMatch}
                  />
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  // leaf
  const leaf = valueToString(value)
  const colored = (
    <span className={
      value === null ? "text-orange-400 italic" :
      typeof value === 'string' ? "text-emerald-400" :
      typeof value === 'number' ? "text-sky-400" :
      typeof value === 'boolean' ? "text-violet-400" : "text-slate-200"
    }>
      {highlight(leaf, search) as any}
    </span>
  )
  return <LeafRow label={colored} depth={depth} />
}

export function JsonTreeView({ className }: { className?: string }) {
  const { parsedData, searchTerm, treeDefaultOpen, treeOpenVersion, showOnlyMatches, searchMode } = useJsonStore()

  if (!parsedData) {
    return (
      <div className={cn("flex h-full items-center justify-center p-4", className)}>
        <div className="text-center text-slate-400">No data to display</div>
      </div>
    )
  }

  return (
    <div className={cn("h-full overflow-auto px-2 py-2 rounded-md scrollbar-thin bg-white text-slate-900", className)}>
      <Tree 
        value={parsedData}
        path="$" 
        depth={0} 
        search={searchTerm || ''} 
        key={treeOpenVersion + '-' + (treeDefaultOpen ? 'open' : 'closed')}
        defaultOpen={treeDefaultOpen} 
        showOnlyMatches={searchMode === 'filter' || showOnlyMatches}
      />
    </div>
  )
}
