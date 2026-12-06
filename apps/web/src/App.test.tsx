import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { App } from "./App"

describe("App", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("renders the heading and the placeholder message", () => {
    render(<App />)
    expect(screen.getByRole("heading", { name: "neptune web" })).toBeInTheDocument()
    expect(screen.getByText("(not fetched yet)")).toBeInTheDocument()
  })

  it("shows the greeting after clicking Fetch greeting", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        json: async () => ({ message: "Hello, Neptune!" }),
      })),
    )
    render(<App />)
    fireEvent.click(screen.getByRole("button", { name: "Fetch greeting" }))
    await waitFor(() => {
      expect(screen.getByText("Hello, Neptune!")).toBeInTheDocument()
    })
  })
})
