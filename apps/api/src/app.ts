import express, { type Express } from "express"
import { greetRun } from "@neptune/core"

export const app: Express = express()
app.use(express.json())

app.get("/health", (_req, res) => {
  res.json({ status: "ok" })
})

app.get("/greet/:name", async (req, res) => {
  const greeting = await greetRun(req.params.name ?? "world")
  res.json(greeting)
})
