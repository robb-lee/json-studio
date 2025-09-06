import { ReactNode } from "react"
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels"
import { cn } from "@/lib/utils"

interface SplitPaneProps {
  left: ReactNode
  right: ReactNode
  minLeft?: number
  maxLeftPct?: number
  defaultSizeLeft?: number
  className?: string
}

export function SplitPane({
  left,
  right,
  minLeft = 320,
  maxLeftPct = 70,
  defaultSizeLeft = 50,
  className,
}: SplitPaneProps) {
  return (
    <div className={cn("flex-1 overflow-hidden", className)}>
      <PanelGroup direction="horizontal" className="flex h-full">
        {/* Left Panel */}
        <Panel
          defaultSize={defaultSizeLeft}
          minSize={20} // 20% minimum
          maxSize={maxLeftPct}
          className="flex flex-col min-h-0"
        >
          {left}
        </Panel>

        {/* Resize Handle */}
        <PanelResizeHandle className="group relative w-1.5 cursor-col-resize bg-border hover:bg-primary/50 transition-colors data-[panel-group-direction=vertical]:h-1 data-[panel-group-direction=vertical]:w-full">
          <div className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-border transition-all group-hover:w-2 group-hover:bg-primary/50 group-data-[panel-group-direction=vertical]:inset-x-0 group-data-[panel-group-direction=vertical]:top-1/2 group-data-[panel-group-direction=vertical]:h-1 group-data-[panel-group-direction=vertical]:w-full group-data-[panel-group-direction=vertical]:-translate-y-1/2 group-data-[panel-group-direction=vertical]:translate-x-0" />
        </PanelResizeHandle>

        {/* Right Panel */}
        <Panel
          minSize={30} // 30% minimum
          className="flex flex-col min-h-0"
        >
          {right}
        </Panel>
      </PanelGroup>
    </div>
  )
}
