"use client"

import * as React from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db/schema"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import * as LucideIcons from "lucide-react"

export default function CategoriesPage() {
  const categories = useLiveQuery(() => db.categories.orderBy("sortOrder").toArray())

  const expenses = categories?.filter(c => c.type === 'expense') || []
  const incomes = categories?.filter(c => c.type === 'income') || []

  const renderCategoryGroup = (title: string, list: any[]) => (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border/50">
          {list.map((cat) => {
            // @ts-ignore
            const Icon = LucideIcons[
              cat.icon.charAt(0).toUpperCase() + 
              cat.icon.slice(1).replace(/-([a-z])/g, (g: string) => g[1].toUpperCase())
            ] || LucideIcons.Circle

            return (
              <div key={cat.id} className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div 
                    className="h-10 w-10 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-medium">{cat.name}</p>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <main className="min-h-screen px-4 pt-12 pb-24">
      <div className="flex flex-col space-y-6">
        <div className="flex flex-col space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
          <p className="text-muted-foreground">Manage your spending and income categories.</p>
        </div>

        <div className="space-y-6">
          {renderCategoryGroup("Expenses", expenses)}
          {renderCategoryGroup("Income", incomes)}
        </div>
      </div>
    </main>
  )
}
