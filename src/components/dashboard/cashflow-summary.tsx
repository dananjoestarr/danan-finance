"use client"

import * as React from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db/schema"
import { formatIDR } from "@/lib/utils/currency"
import { ArrowUpRight, ArrowDownRight } from "lucide-react"

export function CashflowSummary() {
  const transactions = useLiveQuery(() => db.transactions.toArray())

  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()

  const summary = React.useMemo(() => {
    let income = 0
    let expense = 0

    transactions?.forEach((tx) => {
      const d = new Date(tx.date)
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        if (tx.type === 'income') income += tx.amount
        else if (tx.type === 'expense') expense += tx.amount
      }
    })

    return { income, expense }
  }, [transactions, currentMonth, currentYear])

  return (
    <div className="px-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col p-4 rounded-3xl bg-secondary/30">
          <div className="flex items-center gap-2 mb-2 text-muted-foreground">
            <div className="h-6 w-6 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <ArrowDownRight className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider">Income</span>
          </div>
          <span className="text-lg font-semibold">{formatIDR(summary.income)}</span>
        </div>
        
        <div className="flex flex-col p-4 rounded-3xl bg-secondary/30">
          <div className="flex items-center gap-2 mb-2 text-muted-foreground">
            <div className="h-6 w-6 rounded-full bg-rose-500/10 flex items-center justify-center">
              <ArrowUpRight className="w-3.5 h-3.5 text-rose-500" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider">Expense</span>
          </div>
          <span className="text-lg font-semibold">{formatIDR(summary.expense)}</span>
        </div>
      </div>
    </div>
  )
}
