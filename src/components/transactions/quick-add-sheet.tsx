"use client"

import * as React from "react"
import { useUIStore } from "@/lib/stores/ui-store"
import { Drawer, DrawerContent } from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { db } from "@/lib/db/schema"
import { v4 as uuidv4 } from "uuid"
import { toast } from "sonner"
import { CategoryPicker } from "@/components/transactions/category-picker"
import { Mic, MicOff } from "lucide-react"
import { cn } from "@/lib/utils"

export function QuickAddSheet() {
  const { isQuickAddOpen, closeQuickAdd, quickAddType, setQuickAddType } = useUIStore()
  const [amount, setAmount] = React.useState("")
  const [note, setNote] = React.useState("")
  const [categoryId, setCategoryId] = React.useState("")
  const [isListening, setIsListening] = React.useState(false)

  // Reset state when type changes
  React.useEffect(() => {
    setCategoryId("")
  }, [quickAddType])

  const handleSave = async () => {
    if (!amount) return
    if (!categoryId) {
      toast.error("Please select a category")
      return
    }

    try {
      await db.transactions.add({
        id: uuidv4(),
        amount: parseFloat(amount.replace(/\D/g, '')),
        type: quickAddType,
        categoryId,
        note,
        date: Date.now(),
        tags: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      })
      toast.success("Transaction saved")
      setAmount("")
      setNote("")
      setCategoryId("")
      closeQuickAdd()
    } catch (error) {
      toast.error("Failed to save transaction")
    }
  }

  const toggleListen = () => {
    if (isListening) {
      setIsListening(false)
      return
    }

    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      toast.error("Voice input not supported in this browser")
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'id-ID' // Indonesian parsing
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => setIsListening(true)
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase()
      // Basic parser for IDR (e.g. "50 ribu untuk kopi")
      let parsedAmount = 0
      
      const numMatch = transcript.match(/\d+/)
      if (numMatch) {
        let num = parseInt(numMatch[0], 10)
        if (transcript.includes("ribu")) num *= 1000
        else if (transcript.includes("juta")) num *= 1000000
        parsedAmount = num
      }

      if (parsedAmount > 0) {
        setAmount(parsedAmount.toString())
        toast.success(`Parsed amount: Rp ${parsedAmount}`)
      }
      
      setNote(transcript)
    }

    recognition.onerror = () => {
      toast.error("Failed to hear voice")
      setIsListening(false)
    }
    
    recognition.onend = () => setIsListening(false)

    recognition.start()
  }

  return (
    <Drawer open={isQuickAddOpen} onOpenChange={(open) => !open && closeQuickAdd()}>
      <DrawerContent className="pb-safe px-4 bg-background/95 backdrop-blur-3xl border-none outline-none ring-0">
        <div className="max-w-md mx-auto w-full pt-6 pb-4 flex flex-col items-center">
          
          {/* Segmented Control */}
          <div className="flex bg-secondary/50 p-1 rounded-2xl w-full mb-8">
            {(["expense", "income", "transfer"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setQuickAddType(type)}
                className={cn(
                  "flex-1 py-2 text-[13px] font-medium rounded-xl capitalize transition-all",
                  quickAddType === type 
                    ? "bg-background text-foreground shadow-sm" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Amount Input */}
          <div className="flex flex-col items-center w-full mb-8 relative">
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "absolute right-2 top-1/2 -translate-y-1/2 rounded-full w-10 h-10 transition-colors",
                isListening ? "bg-rose-500/10 text-rose-500 animate-pulse" : "text-muted-foreground"
              )}
              onClick={toggleListen}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </Button>
            
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Amount</span>
            <div className="flex items-center justify-center w-full max-w-full overflow-hidden px-4">
              <span className={cn(
                "text-muted-foreground mr-1.5 font-medium transition-all",
                amount.length > 9 ? "text-xl" : amount.length > 7 ? "text-2xl" : "text-3xl"
              )}>Rp</span>
              <input
                type="text"
                inputMode="numeric"
                value={amount}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "")
                  setAmount(val ? parseInt(val).toLocaleString("id-ID") : "")
                }}
                className={cn(
                  "bg-transparent border-0 outline-none leading-none font-semibold tabular-nums text-foreground p-0 placeholder:text-muted-foreground/30 focus:ring-0 text-left transition-all",
                  amount.length > 9 ? "text-[2rem]" : amount.length > 7 ? "text-[2.5rem]" : amount.length > 5 ? "text-[3rem]" : "text-[3.5rem]"
                )}
                style={{
                  width: amount ? `${amount.length}ch` : '1ch'
                }}
                placeholder="0"
                autoFocus
              />
            </div>
          </div>

          {/* Note Input */}
          <div className="w-full mb-6">
            <input 
              type="text"
              placeholder="What was this for?" 
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-transparent border-b border-border/50 text-center pb-3 text-[15px] font-medium outline-none placeholder:text-muted-foreground/50 focus:border-primary/50 transition-colors"
            />
          </div>

          {/* Category Picker */}
          <div className="w-full mb-8">
            <CategoryPicker 
              type={quickAddType} 
              selectedId={categoryId} 
              onSelect={setCategoryId} 
            />
          </div>

          {/* Save Action */}
          <Button 
            className="w-full h-14 rounded-2xl text-[15px] font-bold tracking-wide shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-transform"
            onClick={handleSave}
            disabled={!amount}
            style={{
              backgroundColor: quickAddType === 'income' ? 'var(--color-chart-4)' : quickAddType === 'expense' ? 'var(--color-chart-1)' : 'var(--color-muted)'
            }}
          >
            Save {quickAddType.charAt(0).toUpperCase() + quickAddType.slice(1)}
          </Button>

        </div>
      </DrawerContent>
    </Drawer>
  )
}
