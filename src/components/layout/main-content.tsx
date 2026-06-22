"use client"

import { useUIStore } from "@/lib/stores/ui-store"
import { cn } from "@/lib/utils"

export function MainContent({ children }: { children: React.ReactNode }) {
  const isSidebarCollapsed = useUIStore((state) => state.isSidebarCollapsed)

  return (
    <div className={cn(
      "flex-1 pb-16 md:pb-0 transition-all duration-300",
      isSidebarCollapsed ? "md:ml-[72px]" : "md:ml-64"
    )}>
      {children}
    </div>
  )
}
