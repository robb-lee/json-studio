import { Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import useJsonStore from "@/store/useJsonStore"

interface StatusBarProps {
  className?: string
}

export function StatusBar({ className }: StatusBarProps) {
  const { inputJson, parsedData, error } = useJsonStore()

  // Calculate stats
  const characterCount = inputJson?.length || 0
  const lineCount = inputJson ? inputJson.split('\n').length : 0
  
  // Validation status
  const isValid = parsedData !== null && error === null
  const hasError = error !== null

  // Mock processing time (in a real app, this would be measured)
  const processingTime = parsedData ? Math.floor(Math.random() * 50) + 10 : 0

  return (
    <footer className={cn(
      "h-[34px] border-t border-slate-200 text-xs",
      className
    )}>
      <div className="mx-auto max-w-7xl h-full px-4 flex items-center gap-4">
        <span className={cn(
          "font-medium",
          hasError ? "text-rose-600" : isValid ? "text-emerald-600" : "text-slate-600"
        )}>
          {hasError ? "ERROR" : isValid ? "OK" : "READY"}
        </span>
        <span className="text-slate-600 truncate">
          {hasError ? error : ""}
        </span>
        <span className="ml-auto text-muted-foreground">{lineCount} lines</span>
        <span className="text-muted-foreground">{characterCount} chars</span>
        {processingTime > 0 && (
          <span className="text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {processingTime} ms
          </span>
        )}
      </div>
    </footer>
  )
}
