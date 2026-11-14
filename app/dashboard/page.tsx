import { DashboardInicio } from '@/components/dashboard-inicio'
import { ErrorBoundary } from '@/components/error-boundary'

export default function DashboardPage() {
  return <main data-dashboard data-screen="home">
    <div>
      <h1 className="sr-only">Início</h1>
      <ErrorBoundary><DashboardInicio /></ErrorBoundary>
    </div>
  </main>
}
