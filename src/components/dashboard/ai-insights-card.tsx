"use client"

import * as React from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db/schema"
import { formatIDR } from "@/lib/utils/currency"
import { Sparkles, AlertTriangle, TrendingUp } from "lucide-react"

export function AIInsightsCard() {
  const transactions = useLiveQuery(() => db.transactions.toArray())
  const budgets = useLiveQuery(() => db.budgets.toArray())

  const [insights, setInsights] = React.useState<any[]>([])

  React.useEffect(() => {
    if (!transactions) return

    const newInsights = []
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime()

    if (budgets && budgets.length > 0) {
      budgets.forEach(b => {
        const spent = transactions
          .filter(t => t.type === 'expense' && t.date >= startOfMonth && (!b.categoryId || t.categoryId === b.categoryId))
          .reduce((acc, t) => acc + t.amount, 0)
        
        if (spent > b.amount) {
          newInsights.push({
            id: `budget-${b.id}`,
            type: "warning",
            icon: AlertTriangle,
            color: "text-rose-500",
            bg: "bg-rose-500/10",
            title: "Budget Exceeded",
            message: `You've exceeded your budget by ${formatIDR(spent - b.amount)}.`
          })
        } else if (spent > b.amount * 0.8) {
          newInsights.push({
            id: `budget-warn-${b.id}`,
            type: "warning",
            icon: AlertTriangle,
            color: "text-amber-500",
            bg: "bg-amber-500/10",
            title: "Approaching Limit",
            message: `You've used ${((spent/b.amount)*100).toFixed(0)}% of your budget.`
          })
        }
      })
    }

    const expenses = transactions.filter(t => t.type === 'expense')
    if (expenses.length > 5) {
      const amounts = expenses.map(t => t.amount)
      const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length
      const recent = expenses[expenses.length - 1]
      
      if (recent.amount > avg * 3) {
        newInsights.push({
          id: `anomaly-${recent.id}`,
          type: "anomaly",
          icon: TrendingUp,
          color: "text-indigo-500",
          bg: "bg-indigo-500/10",
          title: "Unusual Spending",
          message: `Your recent expense of ${formatIDR(recent.amount)} is significantly higher than your average.`
        })
      }
    }

    if (newInsights.length === 0) {
      newInsights.push({
        id: 'welcome',
        type: "positive",
        icon: Sparkles,
        color: "text-emerald-500",
        bg: "bg-emerald-500/10",
        title: "On Track",
        message: "Your spending behavior is perfectly aligned with your monthly goals."
      })
    }

    setInsights(newInsights.slice(0, 2))

  }, [transactions, budgets])

  return (
    <div className="px-4 mt-8">
      <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4 ml-1">Insights</h2>
      <div className="space-y-3">
        {insights.map((insight) => (
          <div key={insight.id} className="rounded-3xl bg-secondary/30 p-4 flex gap-4">
            <div className={`shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${insight.bg}`}>
              <insight.icon className={`h-4 w-4 ${insight.color}`} />
            </div>
            <div className="flex flex-col justify-center">
              <p className="text-sm font-semibold">{insight.title}</p>
              <p className="text-sm text-muted-foreground mt-0.5 leading-snug">
                {insight.message}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
