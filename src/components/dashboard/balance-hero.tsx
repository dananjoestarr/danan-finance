"use client"

import * as React from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db/schema"
import { formatIDR } from "@/lib/utils/currency"

export function BalanceHero() {
  const transactions = useLiveQuery(() => db.transactions.toArray())

  const balance = React.useMemo(() => {
    if (!transactions) return 0
    return transactions.reduce((acc, tx) => {
      return tx.type === 'income' ? acc + tx.amount : acc - tx.amount
    }, 0)
  }, [transactions])

  return (
    <div className="flex flex-col items-center justify-center space-y-1 py-8">
      <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-widest mb-2">Available Balance</h2>
      <div className="text-5xl font-semibold tracking-tight text-foreground flex items-baseline">
        <span className="text-2xl text-muted-foreground mr-1">Rp</span>
        {balance.toLocaleString("id-ID")}
      </div>
    </div>
  )
}
