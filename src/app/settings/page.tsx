"use client"

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Tags, Target, Sparkles, Download, Moon, Landmark } from "lucide-react"

export default function SettingsPage() {
  const menuItems = [
    { name: "Budgets", icon: Target, href: "/budget", color: "text-rose-500", bg: "bg-rose-500/10" },
    { name: "Reimbursements", icon: Landmark, href: "/lending", color: "text-indigo-500", bg: "bg-indigo-500/10" },
    { name: "Categories", icon: Tags, href: "/settings/categories", color: "text-blue-500", bg: "bg-blue-500/10" },
    { name: "Savings Goals", icon: Target, href: "/goals", color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { name: "AI Settings", icon: Sparkles, href: "/settings/ai", color: "text-purple-500", bg: "bg-purple-500/10" },
    { name: "Export Data", icon: Download, href: "/settings/export", color: "text-orange-500", bg: "bg-orange-500/10" },
    { name: "Theme", icon: Moon, href: "/settings/theme", color: "text-slate-500", bg: "bg-slate-500/10" },
  ]

  return (
    <main className="min-h-screen px-4 pt-12 pb-24 md:max-w-2xl md:mx-auto">
      <div className="flex flex-col space-y-6">
        <div className="flex flex-col space-y-2 mb-2">
          <h1 className="text-[28px] font-semibold tracking-tight">Settings</h1>
        </div>

        <Card className="bg-card rounded-3xl border-none outline-none ring-0 overflow-hidden">
          <CardContent className="p-0">
            <div className="divide-y divide-border/50">
              {menuItems.map((item) => (
                <Link key={item.name} href={item.href}>
                  <div className="flex items-center justify-between p-4 py-3.5 hover:bg-secondary/20 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`h-11 w-11 rounded-[14px] flex items-center justify-center ${item.bg}`}>
                        <item.icon className={`h-5 w-5 ${item.color}`} />
                      </div>
                      <p className="text-[16px] font-medium">{item.name}</p>
                    </div>
                    <div className="text-muted-foreground/50 pr-2">
                       <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1.5 1L8.5 8L1.5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                       </svg>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
