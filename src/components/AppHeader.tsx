import { Sparkles, Upload } from "lucide-react"
import { SimpleButton } from "@/components/ui/SimpleButton"
import useJsonStore from "@/store/useJsonStore"

export function AppHeader() {
  const { setJsonInput } = useJsonStore()

  const sampleData = {
    "users": [
      {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com",
        "active": true,
        "profile": {
          "age": 28,
          "city": "New York",
          "preferences": ["dark_mode", "notifications"]
        }
      },
      {
        "id": 2,
        "name": "Jane Smith", 
        "email": "jane@example.com",
        "active": false,
        "profile": {
          "age": 32,
          "city": "San Francisco",
          "preferences": ["light_mode"]
        }
      }
    ],
    "total": 2,
    "metadata": {
      "version": "1.0",
      "timestamp": "2025-09-06T08:30:00Z",
      "api_version": "v2"
    }
  }

  const loadSampleData = () => {
    setJsonInput(JSON.stringify(sampleData, null, 2))
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
        {/* Left - Brand */}
        <div className="flex items-center gap-3">
          <div className="size-7 rounded-xl bg-slate-900 grid place-items-center">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <h1 className="text-lg font-semibold tracking-tight">JSON Studio</h1>
        </div>

        {/* Right - Actions */}
        <div className="flex items-center gap-2 text-sm">
          <SimpleButton 
            variant="outline" 
            size="sm"
            onClick={loadSampleData}
            className="gap-2"
            title="Load sample data"
          >
            <Upload className="h-4 w-4" />
            Sample Data
          </SimpleButton>
        </div>
      </div>
    </header>
  )
}
