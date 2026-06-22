"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { ArrowLeft, Monitor, Moon, Sun } from "lucide-react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export default function ThemeSettingsPage() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  const themes = [
    { name: "Light", value: "light", icon: Sun },
    { name: "Dark", value: "dark", icon: Moon },
    { name: "System Default", value: "system", icon: Monitor },
  ]

  return (
    <main className="min-h-screen px-4 pt-12 pb-24 md:max-w-2xl md:mx-auto">
      <div className="flex flex-col space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/settings" className="p-2 -ml-2 rounded-full hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">Appearance</h1>
        </div>

        <Card className="bg-card rounded-2xl border-none outline-none ring-0 overflow-hidden">
          <CardContent className="p-0 divide-y divide-border/50">
            {themes.map((t) => {
              const isActive = theme === t.value

              return (
                <button
                  key={t.value}
                  onClick={() => setTheme(t.value)}
                  className="w-full flex items-center justify-between p-4 hover:bg-secondary/20 transition-colors text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "h-9 w-9 rounded-full flex items-center justify-center transition-colors",
                      isActive ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                    )}>
                      <t.icon className="h-4 w-4" />
                    </div>
                    <span className={cn(
                      "text-[16px] font-medium transition-colors",
                      isActive ? "text-foreground" : "text-muted-foreground"
                    )}>
                      {t.name}
                    </span>
                  </div>
                  {isActive && (
                    <div className="text-primary font-bold">
                       ✓
                    </div>
                  )}
                </button>
              )
            })}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
