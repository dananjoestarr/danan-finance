"use client"

import * as React from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db/schema"
import { formatIDR } from "@/lib/utils/currency"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, CartesianGrid } from "recharts"
import { format } from "date-fns"

const COLORS = ['#ef4444', '#3b82f6', '#ec4899', '#8b5cf6', '#eab308', '#14b8a6', '#10b981']

export default function AnalyticsPage() {
  const transactions = useLiveQuery(() => db.transactions.toArray())
  const categories = useLiveQuery(() => db.categories.toArray())

  // Process data for charts
  const [trendData, setTrendData] = React.useState<any[]>([])
  const [categoryData, setCategoryData] = React.useState<any[]>([])
  
  React.useEffect(() => {
    if (!transactions || !categories) return

    // 1. Trend Data (Last 7 days expenses)
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (6 - i))
      d.setHours(0, 0, 0, 0)
      return {
        date: d.getTime(),
        label: format(d, 'MMM d'),
        amount: 0
      }
    })

    const expenses = transactions.filter(t => t.type === 'expense')
    
    expenses.forEach(t => {
      const tDate = new Date(t.date)
      tDate.setHours(0, 0, 0, 0)
      const day = last7Days.find(d => d.date === tDate.getTime())
      if (day) day.amount += t.amount
    })
    
    setTrendData(last7Days)

    // 2. Category Breakdown
    const catTotals = new Map<string, number>()
    expenses.forEach(t => {
      const current = catTotals.get(t.categoryId) || 0
      catTotals.set(t.categoryId, current + t.amount)
    })

    const catData = Array.from(catTotals.entries()).map(([catId, amount]) => {
      const cat = categories.find(c => c.id === catId)
      return {
        name: cat?.name || "Uncategorized",
        amount,
        color: cat?.color || "#888"
      }
    }).sort((a, b) => b.amount - a.amount)

    setCategoryData(catData)

  }, [transactions, categories])

  return (
    <main className="min-h-screen px-4 pt-12 pb-24">
      <div className="flex flex-col space-y-6">
        <div className="flex flex-col space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">Insights into your spending habits.</p>
        </div>

        <div className="space-y-6">
          {/* Spending Trend Chart */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-medium">Spending Trend (7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="label" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.5 }}
                      dy={10}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)' }}
                      formatter={(value: any) => [formatIDR(value), 'Spent']}
                      labelStyle={{ color: 'var(--foreground)' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="amount" 
                      stroke="var(--primary)" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorAmount)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Category Breakdown Chart */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-medium">Category Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              {categoryData.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground text-sm">
                  Not enough data yet.
                </div>
              ) : (
                <>
                  <div className="h-[200px] w-full mt-4 relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={2}
                          dataKey="amount"
                          stroke="none"
                        >
                          {categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)' }}
                          formatter={(value: any) => [formatIDR(value), 'Amount']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    {/* Inner Text */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-xs text-muted-foreground">Total</span>
                      <span className="text-sm font-bold">
                        {formatIDR(categoryData.reduce((a, b) => a + b.amount, 0))}
                      </span>
                    </div>
                  </div>
                  <div className="w-full mt-6 space-y-3">
                    {categoryData.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-sm font-medium">{item.name}</span>
                        </div>
                        <span className="text-sm font-bold">{formatIDR(item.amount)}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
