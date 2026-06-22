import { WifiOff } from "lucide-react"

export default function OfflinePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
      <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-6">
        <WifiOff className="h-10 w-10 text-muted-foreground" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight mb-2">You are offline</h1>
      <p className="text-muted-foreground max-w-sm">
        You are currently offline. Danan Finance OS works locally, but this specific page requires an internet connection.
      </p>
    </main>
  )
}
