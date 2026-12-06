import type { ButtonHTMLAttributes, ReactNode } from "react"

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
}

export function Button({ children, ...props }: ButtonProps) {
  return (
    <button
      style={{
        padding: "0.5rem 1rem",
        borderRadius: 6,
        border: "1px solid #888",
        background: "#1f6feb",
        color: "#fff",
        cursor: "pointer",
      }}
      {...props}
    >
      {children}
    </button>
  )
}

export interface CardProps {
  title: string
  children: ReactNode
}

export function Card({ title, children }: CardProps) {
  return (
    <section
      style={{
        border: "1px solid #ddd",
        borderRadius: 8,
        padding: "1rem",
        maxWidth: 480,
      }}
    >
      <h2 style={{ marginTop: 0 }}>{title}</h2>
      {children}
    </section>
  )
}
