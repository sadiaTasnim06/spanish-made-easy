import { normalizeAnswer } from "../sentence-builder/validate.ts"

export type ChoiceSource = {
  id: string
  english: string
  categoryId: string
  partOfSpeech: string
  level: string
}

const OPTION_COUNT = 5

function closeness(word: ChoiceSource, other: ChoiceSource): number {
  return (
    (other.categoryId === word.categoryId ? 4 : 0) +
    (other.partOfSpeech === word.partOfSpeech ? 4 : 0) +
    (other.level === word.level ? 1 : 0)
  )
}

function shuffle(values: string[], seed: string): string[] {
  const copy = [...values]
  let hash = 0
  for (const char of seed) hash = (Math.imul(hash, 33) + char.charCodeAt(0)) >>> 0
  for (let index = copy.length - 1; index > 0; index -= 1) {
    hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0
    const swap = hash % (index + 1)
    const current = copy[index] ?? ""
    copy[index] = copy[swap] ?? ""
    copy[swap] = current
  }
  return copy
}

export function reviewChoices(word: ChoiceSource, pool: readonly ChoiceSource[]): string[] {
  const correctKey = normalizeAnswer(word.english)
  const seen = new Set<string>([correctKey])
  const distractors = pool
    .filter((item) => item.id !== word.id && normalizeAnswer(item.english) !== "")
    .map((item) => ({ item, score: closeness(word, item) }))
    .sort((left, right) => right.score - left.score || left.item.id.localeCompare(right.item.id))
    .flatMap(({ item }) => {
      const key = normalizeAnswer(item.english)
      if (seen.has(key)) return []
      seen.add(key)
      return [item.english]
    })
    .slice(0, OPTION_COUNT - 1)
  return shuffle([word.english, ...distractors], word.id)
}
