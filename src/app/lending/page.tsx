"use client"

import * as React from "react"
import Link from "next/link"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db/schema"
import { formatIDR } from "@/lib/utils/currency"
import { ArrowLeft, Plus, Users, CheckCircle2, Clock, Landmark } from "lucide-react"
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { v4 as uuidv4 } from "uuid"

export default function LendingPage() {
  const records = useLiveQuery(() => db.lendingRecords.toArray())
  const [isAddOpen, setIsAddOpen] = React.useState(false)

  // Form State
  const [borrowerName, setBorrowerName] = React.useState("")
  const [amount, setAmount] = React.useState("")
  const [note, setNote] = React.useState("")

  // Repay State
  const [repayRecordId, setRepayRecordId] = React.useState<string | null>(null)
  const [repayAmount, setRepayAmount] = React.useState("")

  const activeRecords = records?.filter(r => r.status !== 'repaid') || []
  const completedRecords = records?.filter(r => r.status === 'repaid') || []

  const handleSave = async () => {
    if (!borrowerName || !amount) return
    
    await db.lendingRecords.add({
      id: uuidv4(),
      borrowerName,
      amount: Number(amount),
      repaidAmount: 0,
      date: Date.now(),
      dueDate: null,
      status: 'pending',
      note,
      createdAt: Date.now(),
      updatedAt: Date.now()
    })

    setIsAddOpen(false)
    setBorrowerName("")
    setAmount("")
    setNote("")
  }

  const handleConfirmRepay = async () => {
    if (!repayRecordId || !repayAmount) return
    const amountToRepay = Number(repayAmount)
    if (isNaN(amountToRepay) || amountToRepay <= 0) return

    const record = await db.lendingRecords.get(repayRecordId)
    if (!record) return
    
    const newRepaidAmount = record.repaidAmount + amountToRepay
    const status = newRepaidAmount >= record.amount ? 'repaid' : 'partial'

    await db.lendingRecords.update(repayRecordId, {
      repaidAmount: newRepaidAmount,
      status,
      updatedAt: Date.now()
    })

    // Also add this as income to transactions since money came back to us
    await db.transactions.add({
      id: uuidv4(),
      amount: amountToRepay,
      type: 'income', // Because someone returned our money
      categoryId: "reimbursement", // we'll use a virtual category ID
      note: `Repayment from ${record.borrowerName} for: ${record.note}`,
      date: Date.now(),
      tags: [],
      lendingId: record.id,
      createdAt: Date.now(),
      updatedAt: Date.now()
    })

    setRepayRecordId(null)
    setRepayAmount("")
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
            <h1 className="text-[28px] font-semibold tracking-tight leading-none">Reimbursements</h1>
          </div>
          
          <Drawer open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DrawerTrigger asChild>
              <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-full text-sm font-medium hover:bg-primary/90 transition-colors">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">New Entry</span>
              </button>
            </DrawerTrigger>
            <DrawerContent className="pb-safe px-4 bg-background/95 backdrop-blur-3xl border-none outline-none ring-0">
              <div className="max-w-md mx-auto w-full pt-6 pb-6 flex flex-col items-center">
                <h2 className="text-xl font-semibold mb-6">Create Record</h2>
                
                <div className="w-full space-y-6">
                  <div className="space-y-1">
                    <div className="text-[13px] font-medium text-muted-foreground uppercase tracking-widest px-2">Who owes you? (Kantor/Teman)</div>
                    <Input 
                      value={borrowerName} 
                      onChange={(e) => setBorrowerName(e.target.value)} 
                      placeholder="e.g. Kantor (Bensin)" 
                      className="h-14 rounded-2xl bg-secondary border-none px-4 text-lg"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="text-[13px] font-medium text-muted-foreground uppercase tracking-widest px-2">Description</div>
                    <Input 
                      value={note} 
                      onChange={(e) => setNote(e.target.value)} 
                      placeholder="e.g. Isi bensin Avanza" 
                      className="h-14 rounded-2xl bg-secondary border-none px-4 text-lg"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="text-[13px] font-medium text-muted-foreground uppercase tracking-widest px-2">Amount Paid</div>
                    <Input 
                      type="number"
                      value={amount} 
                      onChange={(e) => setAmount(e.target.value)} 
                      placeholder="0" 
                      className="h-14 rounded-2xl bg-secondary border-none px-4 text-lg"
                    />
                  </div>

                  <Button onClick={handleSave} className="w-full h-14 rounded-2xl text-[16px] font-semibold mt-4">
                    Create Record
                  </Button>
                </div>
              </div>
            </DrawerContent>
          </Drawer>
        </div>

        {/* Active Records */}
        <div>
          <h2 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-widest mb-3 px-2">Awaiting Payment</h2>
          
          {activeRecords.length === 0 ? (
            <div className="bg-card rounded-3xl p-8 flex flex-col items-center justify-center text-center">
              <Landmark className="w-12 h-12 text-muted-foreground/30 mb-3" />
              <p className="text-muted-foreground">No pending reimbursements. You're all settled!</p>
            </div>
          ) : (
            <div className="bg-card rounded-3xl p-2 space-y-2">
              {activeRecords.map((record) => {
                const remaining = record.amount - record.repaidAmount
                
                return (
                  <div key={record.id} className="p-4 rounded-2xl bg-background/50 border border-border/50">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                          <Clock className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-[17px] font-semibold leading-tight">{record.borrowerName}</h3>
                          <p className="text-[14px] text-muted-foreground mt-0.5">
                            {record.note}
                          </p>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => {
                          setRepayRecordId(record.id)
                          setRepayAmount(remaining.toString())
                        }}
                        className="h-8 px-4 rounded-full bg-secondary hover:bg-secondary/80 flex items-center justify-center text-foreground transition-colors text-sm font-medium"
                      >
                        Receive
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-4 bg-secondary/50 rounded-xl p-3 px-4">
                       <span className="text-sm font-medium text-muted-foreground">Outstanding</span>
                       <span className="font-bold text-orange-500 tabular-nums">{formatIDR(remaining)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Completed Records */}
        {completedRecords.length > 0 && (
          <div className="mt-8">
            <h2 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-widest mb-3 px-2">Settled</h2>
            <div className="bg-card rounded-3xl p-2 space-y-2">
              {completedRecords.map((record) => (
                <div key={record.id} className="p-4 rounded-2xl bg-background/50 border border-border/50 flex items-center justify-between opacity-70">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-medium leading-tight line-through">{record.borrowerName}</h3>
                      <p className="text-[13px] text-muted-foreground mt-0.5">{record.note}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[14px] font-medium tabular-nums">{formatIDR(record.amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Repay Drawer */}
      <Drawer open={!!repayRecordId} onOpenChange={(open) => !open && setRepayRecordId(null)}>
        <DrawerContent className="pb-safe px-4 bg-background/95 backdrop-blur-3xl border-none outline-none ring-0">
          <div className="max-w-md mx-auto w-full pt-6 pb-6 flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-6">Receive Payment</h2>
            
            <div className="w-full space-y-6">
              <div className="space-y-1">
                <div className="text-[13px] font-medium text-muted-foreground uppercase tracking-widest px-2 text-center">Amount Received (Rp)</div>
                <Input 
                  type="number"
                  value={repayAmount} 
                  onChange={(e) => setRepayAmount(e.target.value)} 
                  placeholder="0" 
                  autoFocus
                  className="h-20 rounded-3xl bg-secondary border-none px-4 text-4xl text-center font-medium"
                />
              </div>

              <Button onClick={handleConfirmRepay} className="w-full h-14 rounded-2xl text-[16px] font-semibold mt-4">
                Mark as Received
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>

    </main>
  )
}
