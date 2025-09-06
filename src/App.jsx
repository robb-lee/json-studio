import { TooltipProvider } from "@/components/ui/Tooltip"
import { AppHeader } from "@/components/AppHeader"
import { SplitPane } from "@/components/SplitPane"
import { StatusBar } from "@/components/StatusBar"
import { Toolbar } from "@/components/Toolbar"
import { SimpleJsonEditor } from "@/features/json/SimpleJsonEditor"
import { ResultTabs } from "@/features/json/ResultTabs"
import InstallPrompt from "@/components/InstallPrompt"
import { 
  ClipboardPaste,
  FolderOpen,
  Save,
  FileType,
  Minimize2,
  CheckSquare
} from 'lucide-react'
import useJsonStore from './store/useJsonStore'
import { useEffect } from 'react'

function App() {
  const { formatJson, minifyJson, inputJson, setInputJson, setParsedData, setError, indent, setIndent } = useJsonStore()

  const leftToolbarButtons = [
    {
      label: 'Open',
      tooltip: 'Open...',
      menu: [
        { label: 'From File', onClick: () => document.getElementById('file-open')?.click() },
        { label: 'From URL', onClick: async () => {
            const url = window.prompt('Enter URL to load JSON from:')
            if (!url) return
            try {
              const res = await fetch(url)
              if (!res.ok) throw new Error(`HTTP ${res.status}`)
              const text = await res.text()
              setInputJson(text)
              setError(null)
            } catch (err) {
              setError(`Failed to fetch URL: ${err?.message || err}`)
            }
          } 
        },
      ]
    },
    {
      label: 'Save',
      onClick: () => {
        const blob = new Blob([inputJson || ''], { type: 'application/json;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'data.json'
        document.body.appendChild(a)
        a.click()
        a.remove()
        URL.revokeObjectURL(url)
      },
      tooltip: 'Save (⌘S)'
    },
    {
      label: 'Format',
      onClick: () => formatJson(),
      tooltip: 'Format JSON (⌘⇧F)'
    },
    {
      label: 'Minify',
      onClick: minifyJson,
      tooltip: 'Minify JSON (⌘⌥M)'
    },
    {
      label: 'Validate',
      onClick: () => {
        try {
          const obj = JSON.parse(inputJson || '')
          setParsedData(obj)
          setError(null)
        } catch (e) {
          setError(e?.message || 'Invalid JSON')
        }
      },
      tooltip: 'Validate (⌘Enter)'
    },
  ]

  // Reformat automatically when indent changes (if JSON is valid)
  useEffect(() => {
    if (!inputJson?.trim()) return
    try {
      const parsed = JSON.parse(inputJson)
      const formatted = JSON.stringify(parsed, null, indent || 2)
      if (formatted !== inputJson) {
        setInputJson(formatted)
        setParsedData(parsed)
        setError(null)
      }
    } catch {
      // ignore if invalid JSON
    }
  }, [indent])

  // Left panel with editor and toolbar
  const leftPanel = (
    <section className="flex h-full min-h-0 flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <Toolbar 
        title="JSON Input" 
        buttons={leftToolbarButtons}
        rightContent={(
          <div className="ml-2 flex items-center gap-2 text-xs">
            <label className="opacity-70">Indent</label>
            <select value={indent} onChange={(e) => setIndent(parseInt(e.target.value))} className="bg-transparent border rounded-md px-1.5 py-1 text-xs">
              <option value={2}>2</option>
              <option value={4}>4</option>
            </select>
          </div>
        )}
      />
      <div className="flex-1 min-h-0">
        <SimpleJsonEditor />
      </div>
      <input id="file-open" type="file" accept="application/json,.json,.txt" className="hidden" onChange={(e) => {
        const file = e.target.files?.[0]
        if (!file) return
        const r = new FileReader()
        r.onload = () => setInputJson(String(r.result ?? ''))
        r.readAsText(file)
      }} />
    </section>
  )

  // Right panel with result tabs
  const rightPanel = (
    <section className="flex h-full min-h-0 flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <ResultTabs />
    </section>
  )

  return (
    <TooltipProvider>
      <div className="min-h-dvh bg-slate-50 text-slate-900">
        <AppHeader />
        <main className="mx-auto max-w-7xl h-[calc(100dvh-56px-34px)] px-4 py-3">
          <SplitPane 
            left={leftPanel}
            right={rightPanel}
            className="h-full"
          />
        </main>
        <StatusBar />
        <InstallPrompt />
      </div>
    </TooltipProvider>
  )
}

export default App
