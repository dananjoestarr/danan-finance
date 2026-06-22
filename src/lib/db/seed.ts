import { db, Category } from "./schema"
import { v4 as uuidv4 } from "uuid"

const defaultCategories: Partial<Category>[] = [
  // Expenses
  { name: "Food & Dining", type: "expense", icon: "🍔", color: "#ef4444" },
  { name: "Transportation", type: "expense", icon: "🚗", color: "#3b82f6" },
  { name: "Shopping", type: "expense", icon: "🛍️", color: "#ec4899" },
  { name: "Housing", type: "expense", icon: "🏠", color: "#8b5cf6" },
  { name: "Utilities", type: "expense", icon: "⚡", color: "#eab308" },
  { name: "Entertainment", type: "expense", icon: "🎬", color: "#14b8a6" },
  { name: "Health", type: "expense", icon: "💊", color: "#10b981" },
  
  // Income
  { name: "Salary", type: "income", icon: "💰", color: "#10b981" },
  { name: "Business", type: "income", icon: "🏢", color: "#3b82f6" },
  { name: "Investment", type: "income", icon: "📈", color: "#8b5cf6" },
  { name: "Gifts", type: "income", icon: "🎁", color: "#f59e0b" },
]

export async function seedDatabase() {
  const count = await db.categories.count()
  
  // Only seed if empty
  if (count === 0) {
    const categoriesToInsert = defaultCategories.map((c, index) => ({
      id: uuidv4(),
      name: c.name!,
      type: c.type!,
      icon: c.icon!,
      color: c.color!,
      parentId: null,
      sortOrder: index,
      createdAt: Date.now(),
    }))
    
    await db.categories.bulkAdd(categoriesToInsert)
  } else {
    // Migration: Update old lucide icons to emojis
    const cats = await db.categories.toArray()
    if (cats.some(c => c.icon === 'utensils')) {
      const updates = cats.map(c => {
        let newIcon = c.icon
        if (c.icon === 'utensils') newIcon = '🍔'
        if (c.icon === 'car') newIcon = '🚗'
        if (c.icon === 'shopping-bag') newIcon = '🛍️'
        if (c.icon === 'home') newIcon = '🏠'
        if (c.icon === 'zap') newIcon = '⚡'
        if (c.icon === 'film') newIcon = '🎬'
        if (c.icon === 'heart') newIcon = '💊'
        if (c.icon === 'briefcase') newIcon = '💰'
        if (c.icon === 'building') newIcon = '🏢'
        if (c.icon === 'trending-up') newIcon = '📈'
        if (c.icon === 'gift') newIcon = '🎁'
        return { ...c, icon: newIcon }
      })
      await db.categories.bulkPut(updates)
    }
  }
}
