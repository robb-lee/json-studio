import { useEffect } from "react"
import useJsonStore from "@/store/useJsonStore"

interface SimpleJsonEditorProps {
  className?: string
}

export function SimpleJsonEditor({ className }: SimpleJsonEditorProps) {
  const { 
    inputJson, 
    setInputJson, 
    setParsedData, 
    setError, 
    formatJson, 
    minifyJson 
  } = useJsonStore()

  // Handle content change and JSON parsing
  const handleChange = (content: string) => {
    setInputJson(content)
    
    if (!content.trim()) {
      setParsedData(null)
      setError(null)
      return
    }

    try {
      const parsed = JSON.parse(content)
      setParsedData(parsed)
      setError(null)
    } catch (error: any) {
      setError(error.message)
      setParsedData(null)
    }
  }

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault()
        formatJson()
      }
      if ((e.metaKey || e.ctrlKey) && e.altKey && e.key.toLowerCase() === 'm') {
        e.preventDefault()
        minifyJson()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [formatJson, minifyJson])

  return (
    <div className={`h-full min-h-0 flex flex-col ${className || ''}`}>
      <textarea
        value={inputJson || ""}
        onChange={(e) => handleChange(e.target.value)}
        className="flex-1 w-full resize-none border-0 p-3 font-mono text-sm bg-white text-slate-900 placeholder-slate-500 focus:outline-none"
        placeholder='Paste JSON here\n\n{\n  "example": "data"\n}'
        spellCheck={false}
        aria-label="JSON input"
        style={{ lineHeight: 1.6 }}
      />
    </div>
  )
}
