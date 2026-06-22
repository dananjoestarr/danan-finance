"use client"

import * as React from "react"
import Link from "next/link"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db/schema"
import { formatIDR } from "@/lib/utils/currency"
import { ArrowLeft, Plus, Target, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer"
import { v4 as uuidv4 } from "uuid"

export default function GoalsPage() {
  const goals = useLiveQuery(() => db.savingsGoals.toArray())
  const [isAddOpen, setIsAddOpen] = React.useState(false)

  // Form State
  const [name, setName] = React.useState("")
  const [targetAmount, setTargetAmount] = React.useState("")
  const [icon, setIcon] = React.useState("🎯")
  
  const activeGoals = goals?.filter(g => g.status === 'active') || []
  const completedGoals = goals?.filter(g => g.status === 'completed') || []

  // Add Funds State
  const [addFundsGoalId, setAddFundsGoalId] = React.useState<string | null>(null)
  const [addFundsAmount, setAddFundsAmount] = React.useState("")

  const handleSave = async () => {
    if (!name || !targetAmount) return
    
    await db.savingsGoals.add({
      id: uuidv4(),
      name,
      icon,
      color: "var(--color-chart-4)", // Default green
      targetAmount: Number(targetAmount),
      currentAmount: 0,
      deadline: null,
      status: 'active',
      createdAt: Date.now(),
      updatedAt: Date.now()
    })

    setIsAddOpen(false)
    setName("")
    setTargetAmount("")
  }

  const handleConfirmAddFunds = async () => {
    if (!addFundsGoalId || !addFundsAmount) return
    const amountToAdd = Number(addFundsAmount)
    if (isNaN(amountToAdd) || amountToAdd <= 0) return

    const goal = await db.savingsGoals.get(addFundsGoalId)
    if (!goal) return
    
    const newAmount = goal.currentAmount + amountToAdd
    const status = newAmount >= goal.targetAmount ? 'completed' : goal.status

    await db.transaction('rw', db.savingsGoals, db.savingsContributions, async () => {
      await db.savingsContributions.add({
        id: uuidv4(),
        goalId: addFundsGoalId,
        amount: amountToAdd,
        date: Date.now(),
        note: "Manual deposit",
        createdAt: Date.now()
      })

      await db.savingsGoals.update(addFundsGoalId, {
        currentAmount: newAmount,
        status,
        updatedAt: Date.now()
      })
    })

    setAddFundsGoalId(null)
    setAddFundsAmount("")
  }

  return (
    <main className="min-h-screen px-4 pt-12 pb-24 md:max-w-3xl md:mx-auto">
      <div className="flex flex-col space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/settings" className="p-2 -ml-2 rounded-full hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-[28px] font-semibold tracking-tight">Savings Goals</h1>
          </div>
          
          <Drawer open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DrawerTrigger asChild>
              <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-full text-sm font-medium hover:bg-primary/90 transition-colors">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">New Goal</span>
              </button>
            </DrawerTrigger>
            <DrawerContent className="pb-safe px-4 bg-background/95 backdrop-blur-3xl border-none outline-none ring-0">
              <div className="max-w-md mx-auto w-full pt-6 pb-6 flex flex-col items-center">
                <h2 className="text-xl font-semibold mb-6">Create Goal</h2>
                
                <div className="w-full space-y-6">
                  <div className="flex flex-col items-center gap-2">
                    <div className="text-[13px] font-medium text-muted-foreground uppercase tracking-widest">Icon</div>
                    <Input 
                      value={icon} 
                      onChange={(e) => setIcon(e.target.value)} 
                      className="w-16 h-16 text-3xl text-center rounded-2xl bg-secondary border-none"
                      maxLength={2}
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="text-[13px] font-medium text-muted-foreground uppercase tracking-widest px-2">Goal Name</div>
                    <Input 
                      value={name} 
                      onChange={(e) => setName(e.target.value)} 
                      placeholder="e.g. New Macbook" 
                      className="h-14 rounded-2xl bg-secondary border-none px-4 text-lg"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="text-[13px] font-medium text-muted-foreground uppercase tracking-widest px-2">Target Amount</div>
                    <Input 
                      type="number"
                      value={targetAmount} 
                      onChange={(e) => setTargetAmount(e.target.value)} 
                      placeholder="0" 
                      className="h-14 rounded-2xl bg-secondary border-none px-4 text-lg"
                    />
                  </div>

                  <Button onClick={handleSave} className="w-full h-14 rounded-2xl text-[16px] font-semibold mt-4">
                    Create Goal
                  </Button>
                </div>
              </div>
            </DrawerContent>
          </Drawer>
        </div>

        {/* Active Goals */}
        <div>
          <h2 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-widest mb-3 px-2">Active Goals</h2>
          
          {activeGoals.length === 0 ? (
            <div className="bg-card rounded-3xl p-8 flex flex-col items-center justify-center text-center">
              <Target className="w-12 h-12 text-muted-foreground/30 mb-3" />
              <p className="text-muted-foreground">You don't have any active savings goals.</p>
            </div>
          ) : (
            <div className="bg-card rounded-3xl p-2 space-y-2">
              {activeGoals.map((goal) => {
                const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
                
                return (
                  <div key={goal.id} className="p-4 rounded-2xl bg-background/50 border border-border/50">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style={{ backgroundColor: `${goal.color}20` }}>
                          {goal.icon}
                        </div>
                        <div>
                          <h3 className="text-[17px] font-semibold leading-tight">{goal.name}</h3>
                          <p className="text-[14px] text-muted-foreground mt-0.5">
                            {formatIDR(goal.currentAmount)} / {formatIDR(goal.targetAmount)}
                          </p>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => {
                          setAddFundsGoalId(goal.id)
                          setAddFundsAmount("")
                        }}
                        className="w-8 h-8 rounded-full bg-secondary hover:bg-secondary/80 flex items-center justify-center text-foreground transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${progress}%`, backgroundColor: goal.color }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Completed Goals */}
        {completedGoals.length > 0 && (
          <div className="mt-8">
            <h2 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-widest mb-3 px-2">Completed</h2>
            <div className="bg-card rounded-3xl p-2 space-y-2">
              {completedGoals.map((goal) => (
                <div key={goal.id} className="p-4 rounded-2xl bg-background/50 border border-border/50 flex items-center justify-between opacity-70">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/20 text-primary flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-medium leading-tight line-through">{goal.name}</h3>
                      <p className="text-[13px] text-muted-foreground mt-0.5">{formatIDR(goal.targetAmount)} Saved!</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Add Funds Drawer */}
      <Drawer open={!!addFundsGoalId} onOpenChange={(open) => !open && setAddFundsGoalId(null)}>
        <DrawerContent className="pb-safe px-4 bg-background/95 backdrop-blur-3xl border-none outline-none ring-0">
          <div className="max-w-md mx-auto w-full pt-6 pb-6 flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center mb-4">
              <Plus className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-6">Deposit Funds</h2>
            
            <div className="w-full space-y-6">
              <div className="space-y-1">
                <div className="text-[13px] font-medium text-muted-foreground uppercase tracking-widest px-2 text-center">Amount (Rp)</div>
                <Input 
                  type="number"
                  value={addFundsAmount} 
                  onChange={(e) => setAddFundsAmount(e.target.value)} 
                  placeholder="0" 
                  autoFocus
                  className="h-20 rounded-3xl bg-secondary border-none px-4 text-4xl text-center font-medium"
                />
              </div>

              <Button onClick={handleConfirmAddFunds} className="w-full h-14 rounded-2xl text-[16px] font-semibold mt-4">
                Confirm Deposit
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>

    </main>
  )
}
