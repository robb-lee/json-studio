import { ReactNode, useState, useRef, useEffect } from "react"
import { SimpleButton } from "@/components/ui/SimpleButton"
import { cn } from "@/lib/utils"

interface ToolbarButtonProps {
  icon?: ReactNode
  label?: string
  onClick?: () => void
  tooltip?: string
  disabled?: boolean
  variant?: "ghost" | "default"
  menu?: { label: string; onClick: () => void; icon?: ReactNode }[]
}

function ToolbarButton({ icon, label, onClick, tooltip, disabled = false, menu }: ToolbarButtonProps) {
  // Compact text-style button used in the target design
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  if (menu && menu.length > 0) {
    return (
      <div className="relative" ref={ref}>
        <button
          onClick={() => setOpen((v) => !v)}
          disabled={disabled}
          title={tooltip || label}
          className="px-2.5 py-1.5 rounded-md border border-slate-200 text-xs hover:bg-slate-100/70 disabled:opacity-50 disabled:pointer-events-none inline-flex items-center gap-1"
        >
          {icon}
          {label}
          <span className="ml-1 text-slate-500">▾</span>
        </button>
        {open && (
          <div className="absolute left-0 mt-1 min-w-32 rounded-md border border-slate-200 bg-white shadow-md z-20">
            {menu.map((item, idx) => (
              <button
                key={idx}
                onClick={() => { setOpen(false); item.onClick() }}
                className="w-full px-3 py-1.5 text-left text-xs hover:bg-slate-100 inline-flex items-center gap-2"
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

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
