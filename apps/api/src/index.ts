import express from "express"
import { greetRun } from "@neptune/core"

const app = express()
app.use(express.json())

app.get("/health", (_req, res) => {
  res.json({ status: "ok" })
})

app.get("/greet/:name", async (req, res) => {
  const greeting = await greetRun(req.params.name ?? "world")
  res.json(greeting)
})

const port = Number(process.env.PORT ?? 3001)
app.listen(port, () => {
  console.log(`@neptune/api listening on http://localhost:${port}`)
})
