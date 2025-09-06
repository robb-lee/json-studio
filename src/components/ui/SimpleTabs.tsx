import { ReactNode, createContext, useContext, useState } from "react"

interface TabsContextType {
  value: string
  onValueChange: (value: string) => void
}

const TabsContext = createContext<TabsContextType | undefined>(undefined)

interface TabsProps {
  value: string
  onValueChange: (value: string) => void
  children: ReactNode
  className?: string
}

export function SimpleTabs({ value, onValueChange, children, className = "" }: TabsProps) {
  return (
    <TabsContext.Provider value={{ value, onValueChange }}>
      <div className={className}>
        {children}
      </div>
    </TabsContext.Provider>
  )
}

interface TabsListProps {
  children: ReactNode
  className?: string
}

export function SimpleTabsList({ children, className = "" }: TabsListProps) {
  return (
    <div className={`inline-flex items-center gap-1 ${className}`}>
      {children}
    </div>
  )
}

interface TabsTriggerProps {
  value: string
  children: ReactNode
  className?: string
  disabled?: boolean
}

export function SimpleTabsTrigger({ value, children, className = "", disabled = false }: TabsTriggerProps) {
  const context = useContext(TabsContext)
  if (!context) throw new Error('TabsTrigger must be used within Tabs')
  
  const isActive = context.value === value
  
  const baseClasses = "inline-flex items-center justify-center px-2 py-1 text-xs font-medium rounded-md transition-colors border"
  const activeClasses = isActive 
    ? "bg-slate-200/60 border-slate-300 text-slate-900"
    : "border-transparent text-slate-600 hover:bg-slate-100/70"
  const disabledClasses = disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
  
  return (
    <button
      className={`${baseClasses} ${activeClasses} ${disabledClasses} ${className}`}
      onClick={() => !disabled && context.onValueChange(value)}
      disabled={disabled}
    >
      {children || value}
    </button>
  )
}

interface TabsContentProps {
  value: string
  children: ReactNode
  className?: string
}

export function SimpleTabsContent({ value, children, className = "" }: TabsContentProps) {
  const context = useContext(TabsContext)
  if (!context) throw new Error('TabsContent must be used within Tabs')
  
  if (context.value !== value) return null
  
  return (
    <div className={`focus:outline-none ${className}`}>
      {children}
    </div>
  )
}
