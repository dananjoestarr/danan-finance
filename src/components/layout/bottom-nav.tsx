"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, ArrowLeftRight, BarChart3, Menu, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { useUIStore } from "@/lib/stores/ui-store"

export function BottomNav() {
  const pathname = usePathname()

  const tabs = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Transactions", href: "/transactions", icon: ArrowLeftRight },
    { name: "Add", href: "/add", icon: Plus, isFab: true },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Menu", href: "/settings", icon: Menu },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl pb-safe">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto px-4 relative">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href

          if (tab.isFab) {
            return (
              <div key={tab.name} className="relative -top-5">
                <button
                  onClick={() => useUIStore.getState().openQuickAdd()}
                  className="flex items-center justify-center w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:scale-105 active:scale-95 transition-transform"
                  aria-label="Add Transaction"
                >
                  <tab.icon className="w-6 h-6" />
                </button>
              </div>
            )
          }

          return (
            <Link
              key={tab.name}
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full gap-1 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <tab.icon className={cn("w-5 h-5", isActive && "fill-primary/20")} />
              <span className="text-[10px] font-medium">{tab.name}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
