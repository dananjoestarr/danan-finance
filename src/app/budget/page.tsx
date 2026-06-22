"use client"

import * as React from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db/schema"
import { formatIDR } from "@/lib/utils/currency"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export default function BudgetPage() {
  const budgets = useLiveQuery(() => db.budgets.toArray())
  const transactions = useLiveQuery(() => db.transactions.where("type").equals("expense").toArray())
  const categories = useLiveQuery(() => db.categories.toArray())

  const categoryMap = React.useMemo(() => {
    const map = new Map()
    categories?.forEach((c) => map.set(c.id, c))
    return map
  }, [categories])

  return (
    <main className="min-h-screen px-4 pt-12 pb-24">
      <div className="flex flex-col space-y-6">
        <div className="flex flex-col space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Budgets</h1>
          <p className="text-muted-foreground">Keep your spending on track.</p>
        </div>

        <div className="space-y-4">
          {!budgets || budgets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground bg-card/50 rounded-2xl border border-border/50">
              <p className="text-sm">No budgets set</p>
              <p className="text-xs mt-1">Add a budget to start tracking</p>
            </div>
          ) : (
            budgets.map((budget) => {
              const category = budget.categoryId ? categoryMap.get(budget.categoryId) : null
              
              // Calculate spent amount
              // Simple calculation for now: total expense for this category
              const spent = transactions
                ?.filter(t => !budget.categoryId || t.categoryId === budget.categoryId)
                .reduce((acc, t) => acc + t.amount, 0) || 0

              const progress = Math.min((spent / budget.amount) * 100, 100)
              const isWarning = progress > 80
              const isExceeded = progress >= 100

              return (
                <Card key={budget.id} className="bg-card/50 backdrop-blur-sm border-border/50">
                  <CardContent className="p-4 space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div 
                          className="h-10 w-10 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: category?.color ? `${category.color}20` : 'var(--muted)' }}
                        >
                           <div className="w-4 h-4 rounded-full" style={{ backgroundColor: category?.color || '#fff' }} />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{category?.name || "Overall Budget"}</p>
                          <p className="text-xs text-muted-foreground capitalize">{budget.period}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold">{formatIDR(spent)}</p>
                        <p className="text-xs text-muted-foreground">of {formatIDR(budget.amount)}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-1.5">
                      <Progress 
                        value={progress} 
                        className="h-2" 
                        // @ts-ignore
                        indicatorClassName={isExceeded ? "bg-rose-500" : isWarning ? "bg-amber-500" : "bg-primary"}
                      />
                      <p className={`text-xs text-right ${isExceeded ? "text-rose-500 font-medium" : "text-muted-foreground"}`}>
                        {progress.toFixed(0)}% used
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      </div>
    </main>
  )
}
