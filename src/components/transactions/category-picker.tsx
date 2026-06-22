"use client"

import * as React from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db/schema"
import { TransactionType } from "@/lib/stores/ui-store"
import { cn } from "@/lib/utils"
import * as LucideIcons from "lucide-react"

interface CategoryPickerProps {
  type: TransactionType
  selectedId: string
  onSelect: (id: string) => void
}

export function CategoryPicker({ type, selectedId, onSelect }: CategoryPickerProps) {
  const categories = useLiveQuery(() => 
    db.categories.where("type").equals(type).toArray(),
    [type]
  )

  if (!categories || categories.length === 0) {
    return <div className="text-[13px] text-muted-foreground text-center py-4">No categories found.</div>
  }

  return (
    <div className="flex flex-wrap justify-center gap-2.5">
      {categories.map((cat) => {
        const isSelected = selectedId === cat.id

        return (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className={cn(
              "flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-[13px] font-semibold transition-all active:scale-95",
              isSelected 
                ? "text-white shadow-sm" 
                : "text-muted-foreground bg-secondary/40 hover:bg-secondary hover:text-foreground"
            )}
            style={{ 
              backgroundColor: isSelected ? cat.color : undefined,
            }}
          >
            <span className="text-base leading-none">{cat.icon}</span>
            {cat.name}
          </button>
        )
      })}
    </div>
  )
}
