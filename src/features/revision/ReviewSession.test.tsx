import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import type { ChoiceSource } from "./choices.ts"
import { ReviewCards, type ReviewItem } from "./ReviewSession.tsx"

const cafe: ReviewItem = {
  id: "cafe",
  categoryId: "food",
  spanish: "café",
  english: "coffee",
  partOfSpeech: "noun",
  level: "A1",
  exampleSpanish: "Quiero un café.",
  exampleEnglish: "I want a coffee.",
  article: "el",
  plural: "cafés",
  spainNote: null,
  sortOrder: 0,
  intervalDays: 1,
  ease: 2.5,
  repetitions: 1,
}

const leche: ReviewItem = { ...cafe, id: "leche", spanish: "leche", english: "milk", article: "la" }

function source(word: ReviewItem): ChoiceSource {
  return { id: word.id, english: word.english, categoryId: word.categoryId, partOfSpeech: word.partOfSpeech, level: word.level }
}

const pool: ChoiceSource[] = [
  source(cafe),
  source(leche),
  { id: "te", english: "tea", categoryId: "food", partOfSpeech: "noun", level: "A1" },
  { id: "agua", english: "water", categoryId: "food", partOfSpeech: "noun", level: "A1" },
  { id: "zumo", english: "juice", categoryId: "food", partOfSpeech: "noun", level: "A1" },
]

describe("review session", () => {
  it("asks for the meaning and does not repeat a miss in the same session", async () => {
    const grades: string[] = []
    render(
      <ReviewCards
        items={[cafe, leche]}
        pool={pool}
        onGrade={async (item, grade) => {
          grades.push(`${item.id}:${grade}`)
        }}
      />,
    )
    expect(screen.getByRole("button", { name: "coffee" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "tea" })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "tea" }))
    fireEvent.click(screen.getByRole("button", { name: "Check" }))
    expect(screen.getByText("That's not the correct answer")).toHaveClass("text-danger")
    expect(screen.getByRole("button", { name: "coffee" })).toHaveClass("text-correct")
    fireEvent.click(screen.getByRole("button", { name: "Continue" }))
    expect(await screen.findByRole("heading", { level: 1, name: "la leche" })).toBeInTheDocument()
    expect(grades).toEqual(["cafe:again"])
  })
})
