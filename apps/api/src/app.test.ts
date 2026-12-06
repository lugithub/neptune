import request from "supertest"
import { describe, expect, it } from "vitest"
import { app } from "./app"

describe("GET /health", () => {
  it("returns ok", async () => {
    const res = await request(app).get("/health")
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: "ok" })
  })
})

describe("GET /greet/:name", () => {
  it("greets by name", async () => {
    const res = await request(app).get("/greet/Neptune")
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ message: "Hello, Neptune!" })
  })
})
