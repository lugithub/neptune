import { Schema } from "effect"
import { describe, expect, it } from "vitest"
import { Email, Greeting, makeGreeting, User, UserId } from "../src/index"

describe("Greeting", () => {
  it("makeGreeting builds a greeting for the recipient", () => {
    const greeting = makeGreeting("Neptune")
    expect(greeting).toBeInstanceOf(Greeting)
    expect(greeting.recipient).toBe("Neptune")
    expect(greeting.message).toBe("Hello, Neptune!")
  })
})

describe("User", () => {
  it("decodes a valid user", () => {
    const user = Schema.decodeSync(User)({
      id: "u-1",
      name: "Laolu",
      email: "laolu@example.com",
    })
    expect(user.name).toBe("Laolu")
    expect(user.email).toBe("laolu@example.com")
  })

  it("rejects an invalid email", () => {
    expect(() =>
      Schema.decodeSync(User)({ id: "u-1", name: "Laolu", email: "nope" }),
    ).toThrow()
  })
})

describe("branded types", () => {
  it("decodes a UserId and an Email", () => {
    expect(Schema.decodeSync(UserId)("u-1")).toBe("u-1")
    expect(Schema.decodeSync(Email)("a@b.co")).toBe("a@b.co")
  })
})
