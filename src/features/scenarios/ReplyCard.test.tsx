import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { ReplyCard, type ReplyTurn } from "./ReplyCard.tsx"

const turn: ReplyTurn = {
  speaker: "Luis",
  line: "Hola, buenos días.",
  prompt: "Say hello and good morning.",
  acceptedAnswers: ["Hola, buenos días."],
  tokens: ["Hola", "buenos", "días"],
  grammarNote: null,
  preview: [{ spanish: "hola", english: "hello" }],
  unknown: null,
  blocked: null,
}

describe("typed reply", () => {
  it("accepts a listed reply and keeps the hint from marking it wrong", () => {
    const answers: boolean[] = []
    render(<ReplyCard turn={turn} position="1 of 8" onAdvance={(correct) => answers.push(correct)} />)
    expect(screen.queryByText("hola")).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Show the words" }))
    expect(screen.getByText("días")).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText("Your reply"), { target: { value: "hola, buenos dias" } })
    fireEvent.click(screen.getByRole("button", { name: "Check" }))
    expect(screen.getByText("That's the correct answer")).toHaveClass("text-correct")
    expect(screen.getByText("hola")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Continue" }))
    expect(answers).toEqual([true])
  })

  it("hides the unknown word until the reply is checked", () => {
    const repair: ReplyTurn = {
      ...turn,
      line: "¿Cuál es tu apellido?",
      prompt: "Say you did not understand and ask them to repeat.",
      acceptedAnswers: ["No entiendo. ¿Puede repetir?"],
      preview: [],
      unknown: { spanish: "apellido", english: "surname" },
    }
    render(<ReplyCard turn={repair} position="3 of 8" onAdvance={() => undefined} />)
    expect(screen.queryByText(/surname/i)).not.toBeInTheDocument()
    fireEvent.change(screen.getByLabelText("Your reply"), { target: { value: "No entiendo." } })
    fireEvent.click(screen.getByRole("button", { name: "Check" }))
    expect(screen.getByText(/surname/i)).toBeInTheDocument()
    expect(screen.getByText("No entiendo. ¿Puede repetir?")).toBeInTheDocument()
  })

  it("does not open a reply that needs more new words than today's slots", () => {
    render(
      <ReplyCard
        turn={{ ...turn, blocked: { needed: 2, slotsLeft: 1 } }}
        position="1 of 8"
        onAdvance={() => undefined}
      />,
    )
    expect(screen.queryByLabelText("Your reply")).not.toBeInTheDocument()
    expect(screen.getByText(/waits until tomorrow/i)).toBeInTheDocument()
  })
})
