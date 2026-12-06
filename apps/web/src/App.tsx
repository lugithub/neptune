import { useState } from "react"
import { Button, Card } from "@neptune/ui"

export function App() {
  const [message, setMessage] = useState<string>("(not fetched yet)")

  const fetchGreeting = async () => {
    const res = await fetch("/api/greet/Neptune")
    const data = (await res.json()) as { message: string }
    setMessage(data.message)
  }

  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: "2rem" }}>
      <h1>neptune web</h1>
      <Card title="Greeting from @neptune/api">
        <p>{message}</p>
        <Button onClick={fetchGreeting}>Fetch greeting</Button>
      </Card>
    </main>
  )
}
