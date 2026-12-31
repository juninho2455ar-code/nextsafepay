'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { isAuthenticated } from '@/lib/auth'
import { useAuth } from '@/hooks/useAuth'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()

  const [isMounted, setIsMounted] = useState(false)
  const [isAuthenticatedState, setIsAuthenticatedState] = useState<boolean | null>(null)
  const [hasError, setHasError] = useState(false)


  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isMounted || authLoading) return
    const authenticated = isAuthenticated() || !!user
    setIsAuthenticatedState(authenticated)
    if (!authenticated) router.replace('/login?next=' + encodeURIComponent(window.location.pathname + window.location.search))
  }, [router, isMounted, user, authLoading])


  if (hasError) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background text-foreground p-6">
        <div className="text-center space-y-4 max-w-md">
          <h1 className="text-xl font-bold">Erro ao verificar autenticação</h1>
          <p className="text-muted-foreground text-sm">
            Por favor, recarregue a página.
          </p>
          <button
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.location.reload()
              }
            }}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            Recarregar
          </button>
        </div>
      </div>
    )
  }



  if (!isMounted) {
    return <>{children}</>
  }


  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground text-sm">Carregando...</p>
        </div>
      </div>
    )
  }



  if (isAuthenticatedState === null) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground text-sm">Verificando autenticação...</p>
        </div>
      </div>
    )
  }


  if (isAuthenticatedState === false) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground text-sm">Redirecionando...</p>
        </div>
      </div>
    )
  }


  return <>{children}</>
}
