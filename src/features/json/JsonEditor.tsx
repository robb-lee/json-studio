import { useEffect, useRef, useCallback } from "react"
import { EditorView, keymap, lineNumbers } from "@codemirror/view"
import { EditorState } from "@codemirror/state"
import { json } from "@codemirror/lang-json"
import { lintGutter, linter } from "@codemirror/lint"
import { searchKeymap } from "@codemirror/search"
import { cn } from "@/lib/utils"
import useJsonStore from "@/store/useJsonStore"

// JSON linter function
const jsonLinter = linter((view) => {
  const diagnostics = []
  const content = view.state.doc.toString()
  
  if (!content.trim()) return diagnostics
  
  try {
    JSON.parse(content)
  } catch (error: any) {
    const lines = content.split('\n')
    let line = 0
    let col = 0
    
    // Try to parse line/column from error message
    const match = error.message.match(/at position (\d+)/)
    if (match) {
      const pos = parseInt(match[1])
      let currentPos = 0
      for (let i = 0; i < lines.length; i++) {
        if (currentPos + lines[i].length >= pos) {
          line = i
          col = pos - currentPos
          break
        }
        currentPos += lines[i].length + 1 // +1 for newline
      }
    }
    
    const from = view.state.doc.line(line + 1).from + col
    const to = Math.min(from + 10, view.state.doc.length)
    
    diagnostics.push({
      from,
      to,
      severity: "error",
      message: error.message.replace('JSON.parse: ', ''),
    })
  }
  
  return diagnostics
})

interface JsonEditorProps {
  className?: string
}

export function JsonEditor({ className }: JsonEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  
  const { 
    inputJson, 
    setInputJson, 
    setParsedData, 
    setError, 
    formatJson, 
    minifyJson 
  } = useJsonStore()

  // Handle content change and JSON parsing
  const handleChange = useCallback((content: string) => {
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
  }, [setInputJson, setParsedData, setError])

  // Custom keymap for format and minify
  const customKeymap = [
    {
      key: "Cmd-Shift-f",
      mac: "Cmd-Shift-f",
      run: () => {
        formatJson()
        return true
      }
    },
    {
      key: "Cmd-Alt-m",
      mac: "Cmd-Alt-m", 
      run: () => {
        minifyJson()
        return true
      }
    },
    ...searchKeymap
  ]

  // Initialize CodeMirror
  useEffect(() => {
    if (!editorRef.current) return

    const extensions = [
      lineNumbers(),
      json(),
      keymap.of(customKeymap),
      lintGutter(),
      jsonLinter,
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          const content = update.state.doc.toString()
          handleChange(content)
        }
      }),
      EditorView.theme({
        "&": {
          height: "100%",
          fontSize: "14px",
        },
        ".cm-content": {
          padding: "16px",
          minHeight: "100%",
        },
        ".cm-editor": {
          height: "100%",
        },
        ".cm-scroller": {
          height: "100%",
        },
        ".cm-focused": {
          outline: "none",
        },
      })
    ]

    const state = EditorState.create({
      doc: inputJson || "",
      extensions,
    })

    const view = new EditorView({
      state,
      parent: editorRef.current,
    })

    viewRef.current = view

    return () => {
      view.destroy()
    }
  }, [customKeymap, handleChange])

  // Update editor content when store changes
  useEffect(() => {
    if (viewRef.current && inputJson !== viewRef.current.state.doc.toString()) {
      viewRef.current.dispatch({
        changes: {
          from: 0,
          to: viewRef.current.state.doc.length,
          insert: inputJson || "",
        },
      })
    }
  }, [inputJson])

  return (
    <div 
      className={cn(
        "flex-1 overflow-hidden rounded-md border border-gray-200 bg-white",
        className
      )}
    >
      <div 
        ref={editorRef}
        className="h-full w-full scrollbar-thin"
      />
    </div>
  )
}
