import { create } from 'zustand'

export type TransactionType = 'expense' | 'income' | 'transfer'

interface UIState {
  isQuickAddOpen: boolean
  quickAddType: TransactionType
  isSidebarCollapsed: boolean
  openQuickAdd: (type?: TransactionType) => void
  closeQuickAdd: () => void
  setQuickAddType: (type: TransactionType) => void
  toggleSidebar: () => void
}

export const useUIStore = create<UIState>((set) => ({
  isQuickAddOpen: false,
  quickAddType: 'expense',
  isSidebarCollapsed: false,
  openQuickAdd: (type = 'expense') => set({ isQuickAddOpen: true, quickAddType: type }),
  closeQuickAdd: () => set({ isQuickAddOpen: false }),
  setQuickAddType: (type) => set({ quickAddType: type }),
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
}))
