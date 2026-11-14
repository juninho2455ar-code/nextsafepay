'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'

const VisibilityContext = createContext({
  showBalance: true,
  toggleBalance: () => {},
})

export function BalanceVisibility({ children }: { children: ReactNode }) {
  const [showBalance, setShowBalance] = useState(true)
  return <VisibilityContext.Provider value={{ showBalance, toggleBalance: () => setShowBalance(value => !value) }}>
    {children}
  </VisibilityContext.Provider>
}

export function useBalanceVisibility() {
  return useContext(VisibilityContext)
}
