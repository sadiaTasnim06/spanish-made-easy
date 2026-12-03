import { describe, expect, it } from "vitest"
import { reviewChoices, type ChoiceSource } from "./choices.ts"

function word(id: string, english: string, categoryId: string, partOfSpeech: string): ChoiceSource {
  return { id, english, categoryId, partOfSpeech, level: "A1" }
}

describe("revision choices", () => {
  it("offers five meanings and keeps the unrelated ones out", () => {
    const gracias = word("gracias", "thank you", "everyday", "interjection")
    const pool = [
      gracias,
      word("por-favor", "please", "everyday", "interjection"),
      word("hola", "hello", "everyday", "interjection"),
      word("adios", "goodbye", "everyday", "interjection"),
      word("de-nada", "you're welcome", "everyday", "interjection"),
      word("cafe", "coffee", "food", "noun"),
    ]
    const choices = reviewChoices(gracias, pool)
    expect(choices).toHaveLength(5)
    expect(choices).toContain("thank you")
    expect(choices).not.toContain("coffee")
    expect(new Set(choices).size).toBe(5)
  })
})