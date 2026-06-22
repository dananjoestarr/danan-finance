"use client"

import * as React from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db/schema"
import { formatIDR } from "@/lib/utils/currency"
import { format, startOfMonth, subDays, startOfDay, isToday, isYesterday } from "date-fns"
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts"
import * as LucideIcons from "lucide-react"

export default function Home() {
  const transactions = useLiveQuery(() => db.transactions.orderBy("date").reverse().toArray())
  const budgets = useLiveQuery(() => db.budgets.toArray())
  const categories = useLiveQuery(() => db.categories.toArray())

  const categoryMap = React.useMemo(() => {
    const map = new Map()
    categories?.forEach((c) => map.set(c.id, c))
    return map
  }, [categories])

  // --- Computations ---

  const balance = React.useMemo(() => {
    if (!transactions) return 0
    return transactions.reduce((acc, tx) => {
      return tx.type === 'income' ? acc + tx.amount : acc - tx.amount
    }, 0)
  }, [transactions])

  const insight = React.useMemo(() => {
    if (!transactions || !budgets) return "Analyzing your financial behavior..."

    const now = new Date()
    const monthStart = startOfMonth(now).getTime()
    
    // Check budgets first (highest priority)
    for (const b of budgets) {
      const spent = transactions
        .filter(t => t.type === 'expense' && t.date >= monthStart && (!b.categoryId || t.categoryId === b.categoryId))
        .reduce((acc, t) => acc + t.amount, 0)
      
      if (spent > b.amount) {
        return `You have exceeded your budget by ${formatIDR(spent - b.amount)}. Consider slowing down.`
      } else if (spent > b.amount * 0.8) {
        return `You've used ${((spent/b.amount)*100).toFixed(0)}% of your budget. Watch your spending.`
      }
    }

    // Check weekly spending trend
    const weekStart = subDays(now, 7).getTime()
    const twoWeeksStart = subDays(now, 14).getTime()

    const thisWeekExpense = transactions
      .filter(t => t.type === 'expense' && t.date >= weekStart)
      .reduce((acc, t) => acc + t.amount, 0)
    
    const lastWeekExpense = transactions
      .filter(t => t.type === 'expense' && t.date >= twoWeeksStart && t.date < weekStart)
      .reduce((acc, t) => acc + t.amount, 0)

    if (lastWeekExpense > 0) {
      const diff = ((thisWeekExpense - lastWeekExpense) / lastWeekExpense) * 100
      if (diff > 20) {
        return `You spent ${diff.toFixed(0)}% more this week. Consider reviewing your recent expenses.`
      } else if (diff < -20) {
        return `Great job! You spent ${Math.abs(diff).toFixed(0)}% less this week compared to last week.`
      }
    }

    return "Your cashflow is stable. No unusual activity detected."
  }, [transactions, budgets])

  const chartData = React.useMemo(() => {
    if (!transactions) return []
    // Generate data for the last 14 days
    const data = []
    const now = new Date()
    for (let i = 13; i >= 0; i--) {
      const targetDate = startOfDay(subDays(now, i)).getTime()
      const endOfDay = targetDate + 86400000
      
      let balanceChange = 0
      transactions.forEach(t => {
        if (t.date >= targetDate && t.date < endOfDay) {
           balanceChange += (t.type === 'income' ? t.amount : -t.amount)
        }
      })
      
      data.push({
        name: i.toString(),
        amount: balanceChange
      })
    }
    
    // Accumulate to make a smooth balance line for the past 14 days
    // Assume base 0 for chart purposes, we just want the shape
    let running = 0
    return data.map(d => {
      running += d.amount
      return { ...d, value: running }
    })

  }, [transactions])

  const topCategories = React.useMemo(() => {
    if (!transactions || !categories) return []
    const now = new Date()
    const monthStart = startOfMonth(now).getTime()

    const expensesByCat = new Map<string, number>()
    transactions.forEach(t => {
      if (t.type === 'expense' && t.date >= monthStart) {
        expensesByCat.set(t.categoryId, (expensesByCat.get(t.categoryId) || 0) + t.amount)
      }
    })

    const sorted = Array.from(expensesByCat.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id, amount]) => {
        const cat = categoryMap.get(id)
        return { name: cat?.name || "Uncategorized", amount }
      })

    return sorted
  }, [transactions, categories, categoryMap])

  const recentTransactions = transactions?.slice(0, 3) || []

  // --- Rendering ---
  
  const hour = new Date().getHours()
  let greeting = "Good Evening"
  if (hour < 12) greeting = "Good Morning"
  else if (hour < 18) greeting = "Good Afternoon"

  const getDateLabel = (dateNum: number) => {
    const date = new Date(dateNum)
    if (isToday(date)) return "Today"
    if (isYesterday(date)) return "Yesterday"
    return format(date, "MMM d")
  }

  return (
    <main className="min-h-screen pb-32 px-6 pt-16 max-w-lg md:max-w-3xl mx-auto selection:bg-primary/20">
      
      {/* SECTION 1: Greeting & Date */}
      <div className="mb-10">
        <h1 className="text-[15px] font-medium text-foreground tracking-tight">{greeting}, Danan</h1>
        <p className="text-[13px] text-muted-foreground mt-0.5">Today, {format(new Date(), "MMMM d")}</p>
      </div>

      {/* SECTION 2: Primary Financial State */}
      <div className="mb-14">
        <div className="text-[3.5rem] leading-[1.1] font-medium tracking-tighter tabular-nums flex items-baseline text-foreground">
          <span className="text-2xl text-muted-foreground mr-1.5 font-medium tracking-normal">Rp</span>
          {balance.toLocaleString("id-ID")}
        </div>
        <p className="text-[13px] font-medium text-muted-foreground mt-2 tracking-wide uppercase">Available Balance</p>
      </div>

      {/* SECTION 3: AI Insight */}
      <div className="mb-14">
        <p className="text-lg font-medium leading-snug tracking-tight text-foreground/90 pr-4">
          {insight}
        </p>
      </div>

      {/* SECTION 4: Cashflow Visualization */}
      <div className="mb-14 h-[180px] -mx-4">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <YAxis domain={['auto', 'auto']} hide />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="var(--color-ring)" 
                strokeWidth={3.5} 
                dot={false}
                isAnimationActive={true}
                animationDuration={1500}
                animationEasing="ease-out"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
            Not enough data for trend.
          </div>
        )}
      </div>

      {/* SECTION 5: Spending Snapshot */}
      {topCategories.length > 0 && (
        <div className="mb-12">
          <h2 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-widest mb-3 px-2">Top Spending</h2>
          <div className="bg-card rounded-3xl px-5 py-2">
            {topCategories.map((cat, i) => (
              <div key={i} className={`flex justify-between items-center text-[15px] py-3.5 ${i !== topCategories.length - 1 ? 'border-b border-border/50' : ''}`}>
                <span className="text-foreground/90 font-medium">{cat.name}</span>
                <span className="font-medium tabular-nums">{formatIDR(cat.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 6: Recent Activity */}
      <div>
        <h2 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-widest mb-3 px-2">Recent Activity</h2>
        <div className="bg-card rounded-3xl px-5 py-2">
          {recentTransactions.map((tx, i) => {
            const category = categoryMap.get(tx.categoryId)

            // Define a vibrant background based on category color or a default
            const colorVar = category?.color || 'var(--color-chart-1)'

            return (
              <div key={tx.id} className={`flex items-center justify-between py-3.5 ${i !== recentTransactions.length - 1 ? 'border-b border-border/50' : ''}`}>
                <div className="flex items-center gap-4">
                  <span 
                    className="text-xl leading-none w-11 h-11 flex items-center justify-center rounded-[14px]"
                    style={{ backgroundColor: `${colorVar}25` }} // 25% opacity for background
                  >
                    {category?.icon || "💵"}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[16px] font-semibold leading-snug">{tx.note || category?.name || "Transaction"}</span>
                    <span className="text-[14px] text-muted-foreground mt-0.5">{getDateLabel(tx.date)}</span>
                  </div>
                </div>
                <div className={`text-[16px] font-semibold tabular-nums`}>
                  {tx.type === 'income' ? '+' : '-'}{formatIDR(tx.amount)}
                </div>
              </div>
            )
          })}
        </div>
      </div>

    </main>
  );
}
