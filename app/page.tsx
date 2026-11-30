export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground p-4">
      <h1 className="text-4xl font-bold">IEMATECH</h1>
      <p className="mt-4 text-muted-foreground">
        Inteligência Geoespacial Hídrica — Monitoramento de corpos d'água via sensoriamento remoto.
      </p>
      <div className="mt-8 flex gap-4">
        <a href="/mapa" className="px-4 py-2 bg-primary text-primary-foreground rounded-lg">Mapa</a>
        <a href="/dashboard" className="px-4 py-2 border rounded-lg">Dashboard</a>
      </div>
    </div>
  )
}
