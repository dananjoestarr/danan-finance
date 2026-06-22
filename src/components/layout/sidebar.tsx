"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, ArrowLeftRight, BarChart3, Menu, Plus, PanelLeftClose, PanelLeft, Target } from "lucide-react"
import { cn } from "@/lib/utils"
import { useUIStore } from "@/lib/stores/ui-store"

export function Sidebar() {
  const pathname = usePathname()
  const isCollapsed = useUIStore((state) => state.isSidebarCollapsed)
  const toggleSidebar = useUIStore((state) => state.toggleSidebar)

  const tabs = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Transactions", href: "/transactions", icon: ArrowLeftRight },
    { name: "Savings Goals", href: "/goals", icon: Target },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Settings", href: "/settings", icon: Menu },
  ]

  if (isCollapsed) {
    return (
      <div className="hidden md:flex flex-col h-screen fixed top-0 left-0 z-40 p-6 transition-all duration-300 w-[72px] bg-transparent">
        <button 
          onClick={toggleSidebar}
          className="flex items-center justify-center p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
          title="Expand Sidebar"
        >
          <PanelLeft className="w-5 h-5 shrink-0" />
        </button>
      </div>
    )
  }

  return (
    <div 
      className="hidden md:flex flex-col h-screen fixed top-0 left-0 border-r border-border/50 bg-background/50 backdrop-blur-xl z-40 p-6 transition-all duration-300 w-64"
    >
      <div className="flex items-center justify-between mb-10 mt-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 shrink-0 rounded-md bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-xs">D</span>
          </div>
          <span className="font-semibold text-sm tracking-tight truncate">Danan OS</span>
        </div>
        
        <button 
          onClick={toggleSidebar}
          className="flex items-center justify-center p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
          title="Collapse Sidebar"
        >
          <PanelLeftClose className="w-4 h-4 shrink-0" />
        </button>
      </div>

      <nav className="flex-1 space-y-1.5">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href

          return (
             <Link
              key={tab.name}
              href={tab.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all group relative",
                isActive 
                  ? "bg-secondary text-foreground font-medium" 
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
              )}
            >
              <tab.icon className={cn("w-4 h-4 shrink-0", isActive && "text-foreground")} />
              <span className="truncate">{tab.name}</span>
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto pt-6 flex flex-col gap-4">
        <button
          onClick={() => useUIStore.getState().openQuickAdd()}
          className="flex items-center justify-center bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 w-full gap-2 px-4 py-2.5 rounded-xl text-sm font-medium"
        >
          <Plus className="w-4 h-4 shrink-0" />
          Add Transaction
        </button>
      </div>
    </div>
  )
}
