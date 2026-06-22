"use client"

import { useEffect, useRef } from "react"
import { seedDatabase } from "@/lib/db/seed"

export function AppInitializer() {
  const initialized = useRef(false)

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true
      seedDatabase().catch(console.error)
    }
  }, [])

  return null
}
