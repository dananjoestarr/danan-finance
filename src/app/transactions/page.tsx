"use client"

import * as React from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db/schema"
import { formatIDR } from "@/lib/utils/currency"
import { format, isToday, isYesterday } from "date-fns"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import * as LucideIcons from "lucide-react"

export default function TransactionsPage() {
  const [filterType, setFilterType] = React.useState<"all" | "expense" | "income">("all")
  const [search, setSearch] = React.useState("")

  const transactions = useLiveQuery(async () => {
    let txs = await db.transactions.orderBy("date").reverse().toArray()
    
    if (filterType !== "all") {
      txs = txs.filter((t) => t.type === filterType)
    }
    
    if (search) {
      const lowerSearch = search.toLowerCase()
      txs = txs.filter((t) => 
        (t.note && t.note.toLowerCase().includes(lowerSearch))
      )
    }
    
    return txs
  }, [filterType, search])

  const categories = useLiveQuery(() => db.categories.toArray())
  const categoryMap = React.useMemo(() => {
    const map = new Map()
    categories?.forEach((c) => map.set(c.id, c))
    return map
  }, [categories])

  // Group transactions by date string
  const groupedTransactions = React.useMemo(() => {
    if (!transactions) return []
    const groups: { dateStr: string; timestamp: number; txs: any[] }[] = []
    
    transactions.forEach(tx => {
      const d = new Date(tx.date)
      d.setHours(0, 0, 0, 0)
      
      let dateStr = ""
      if (isToday(d)) dateStr = "Today"
      else if (isYesterday(d)) dateStr = "Yesterday"
      else dateStr = format(d, "EEEE, MMM d")

      let group = groups.find(g => g.dateStr === dateStr)
      if (!group) {
        group = { dateStr, timestamp: d.getTime(), txs: [] }
        groups.push(group)
      }
      group.txs.push(tx)
    })
    
    return groups
  }, [transactions])

  return (
    <main className="min-h-screen pb-24 pt-12 max-w-lg md:max-w-3xl mx-auto">
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-xl border-b border-border/50 px-4 pt-4 pb-4">
        <h1 className="text-2xl font-bold tracking-tight mb-4">Activity</h1>
        
        <div className="flex space-x-2 items-center mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-secondary/50 border-0 rounded-2xl h-10"
            />
          </div>
        </div>

        <div className="flex space-x-2">
          {["all", "expense", "income"].map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type as any)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                filterType === type 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-secondary/50 text-muted-foreground hover:bg-secondary"
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 mt-6">
        {!groupedTransactions || groupedTransactions.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground text-sm">
            No transactions found.
          </div>
        ) : (
          groupedTransactions.map((group) => (
            <div key={group.dateStr} className="mb-8">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3 ml-1 sticky top-[140px] bg-background/95 backdrop-blur py-1 z-0">
                {group.dateStr}
              </h2>
              <div className="flex flex-col space-y-1">
                {group.txs.map((tx) => {
                  const category = categoryMap.get(tx.categoryId)
                  return (
                    <div key={tx.id} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-4">
                        <span className="text-xl leading-none bg-secondary/50 w-10 h-10 flex items-center justify-center rounded-xl">
                          {category?.icon || "💵"}
                        </span>
                        <div className="flex flex-col">
                          <span className="text-base font-medium leading-tight">{tx.note || category?.name || "Transaction"}</span>
                          <span className="text-xs text-muted-foreground mt-0.5">{category?.name || "Uncategorized"}</span>
                        </div>
                      </div>
                      <div className={`text-base font-medium tabular-nums ${tx.type === 'income' ? 'text-foreground' : 'text-foreground'}`}>
                        {tx.type === 'income' ? '+' : '-'}{formatIDR(tx.amount)}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  )
}
