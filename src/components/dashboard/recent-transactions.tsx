"use client"

import * as React from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db/schema"
import { formatIDR } from "@/lib/utils/currency"
import { format, isToday, isYesterday } from "date-fns"
import * as LucideIcons from "lucide-react"
import Link from "next/link"

export function RecentTransactions() {
  const transactions = useLiveQuery(() => db.transactions.orderBy("date").reverse().limit(5).toArray())
  const categories = useLiveQuery(() => db.categories.toArray())

  const categoryMap = React.useMemo(() => {
    const map = new Map()
    categories?.forEach((c) => map.set(c.id, c))
    return map
  }, [categories])

  const getDateLabel = (dateNum: number) => {
    const date = new Date(dateNum)
    if (isToday(date)) return "Today"
    if (isYesterday(date)) return "Yesterday"
    return format(date, "EEEE, MMM d")
  }

  return (
    <div className="px-4 mt-8">
      <div className="flex items-center justify-between mb-4 ml-1 mr-1">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Recent Activity</h2>
        <Link href="/transactions" className="text-xs font-medium text-primary hover:underline">See All</Link>
      </div>

      <div className="flex flex-col space-y-1">
        {!transactions || transactions.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            No recent activity.
          </div>
        ) : (
          transactions.map((tx) => {
            const category = categoryMap.get(tx.categoryId)
            
            // @ts-ignore
            const Icon = category?.icon ? LucideIcons[
              category.icon.charAt(0).toUpperCase() + 
              category.icon.slice(1).replace(/-([a-z])/g, (g: string) => g[1].toUpperCase())
            ] : LucideIcons.Circle

            return (
              <div key={tx.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-4">
                  <div 
                    className="h-10 w-10 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: category?.color ? `${category.color}20` : 'var(--muted)', color: category?.color || 'var(--muted-foreground)' }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-base font-medium">{tx.note || category?.name || "Transaction"}</span>
                    <span className="text-xs text-muted-foreground">{getDateLabel(tx.date)}</span>
                  </div>
                </div>
                <div className={`text-base font-medium ${tx.type === 'income' ? 'text-foreground' : 'text-foreground'}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatIDR(tx.amount)}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
