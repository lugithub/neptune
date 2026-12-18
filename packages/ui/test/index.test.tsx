import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { Button, Card } from "../src/index"

describe("Button", () => {
  it("renders its children", () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument()
  })

  it("calls onClick when clicked", () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Go</Button>)
    fireEvent.click(screen.getByRole("button", { name: "Go" }))
    expect(onClick).toHaveBeenCalledOnce()
  })
})

describe("Card", () => {
  it("renders the title and children", () => {
    render(
      <Card title="Greeting">
        <p>Hello, Neptune!</p>
      </Card>,
    )
    expect(screen.getByRole("heading", { name: "Greeting" })).toBeInTheDocument()
    expect(screen.getByText("Hello, Neptune!")).toBeInTheDocument()
  })
})
