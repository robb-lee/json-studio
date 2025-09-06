import { ReactNode } from "react"
import { SimpleButton } from "@/components/ui/SimpleButton"
import { cn } from "@/lib/utils"

interface ToolbarButtonProps {
  icon?: ReactNode
  label?: string
  onClick?: () => void
  tooltip?: string
  disabled?: boolean
  variant?: "ghost" | "default"
}

function ToolbarButton({ icon, label, onClick, tooltip, disabled = false }: ToolbarButtonProps) {
  // Compact text-style button used in the target design
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={tooltip || label}
      className="px-2.5 py-1.5 rounded-md border border-slate-200 text-xs hover:bg-slate-100/70 disabled:opacity-50 disabled:pointer-events-none"
    >
      {icon ? <span className="inline-flex items-center gap-1">{icon}{label}</span> : label}
    </button>
  )
}

interface ToolbarProps {
  title: string
  buttons: ToolbarButtonProps[]
  className?: string
  rightContent?: ReactNode
}

export function Toolbar({ title, buttons, className, rightContent }: ToolbarProps) {
  return (
    <div className={cn(
      "flex h-10 items-center justify-between px-2 py-1.5 border-b border-slate-200 bg-white",
      className
    )}>
      <div className="flex items-center">
        <span className="text-xs font-medium text-foreground/80">{title}</span>
      </div>
      
      <div className="flex items-center gap-1.5">
        {buttons.map((button, index) => (
          <ToolbarButton key={index} {...button} />
        ))}
        {rightContent}
      </div>
    </div>
  )
}
