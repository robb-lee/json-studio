import { ReactNode } from "react"

interface SimpleButtonProps {
  children: ReactNode
  onClick?: () => void
  variant?: "default" | "outline" | "ghost" | "secondary"
  size?: "default" | "sm" | "lg" | "icon"
  className?: string
  disabled?: boolean
  asChild?: boolean
  title?: string
}

export function SimpleButton({ 
  children, 
  onClick, 
  variant = "default", 
  size = "default",
  className = "",
  disabled = false,
  asChild = false,
  title,
  ...props 
}: SimpleButtonProps) {
  const baseClasses = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:pointer-events-none disabled:opacity-50"
  
  const variantClasses = {
    default: "bg-blue-600 text-white hover:bg-blue-700",
    outline: "border border-slate-200 bg-transparent hover:bg-slate-100/70",
    ghost: "hover:bg-slate-100/70",
    secondary: "bg-slate-200 text-slate-900 hover:bg-slate-300"
  }
  
  const sizeClasses = {
    default: "h-10 px-4 py-2",
    sm: "h-8 px-3 text-sm",
    lg: "h-11 px-8",
    icon: "h-8 w-8"
  }
  
  const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`
  
  if (asChild && children) {
    return children
  }
  
  return (
    <button
      className={classes}
      onClick={onClick}
      disabled={disabled}
      title={title}
      {...props}
    >
      {children}
    </button>
  )
}
