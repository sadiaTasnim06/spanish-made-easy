const PUNCTUATION = /[¿?¡!.,;:«»"'“”]/g

function withoutAccents(value: string): string {
  return value.normalize("NFD").replace(/[\u0300\u0301\u0308]/g, "")
}

export function normalizeAnswer(value: string): string {
  return withoutAccents(value.trim().toLocaleLowerCase("es")).replace(PUNCTUATION, "").replace(/\s+/g, " ").trim()
}

function characters(value: string): string[] {
  return Array.from(value)
}

function editDistance(left: string, right: string): number {
  const a = characters(left)
  const b = characters(right)
  if (Math.abs(a.length - b.length) > 1) return 2
  const matrix = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let best = Math.min(matrix[i - 1][j] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, matrix[i - 2][j - 2] + 1)
      }
      matrix[i][j] = best
    }
  }
  return matrix[a.length][b.length]
}

function dropsTheEnye(given: string, expected: string): boolean {
  const plain = (value: string) => value.normalize("NFD").replace(/\u0303/g, "")
  return plain(given) === plain(expected)
}

function minorSpelling(given: string, expected: string): boolean {
  if (given === expected) return true
  if (characters(given).length < 5 || characters(expected).length < 5) return false
  if (dropsTheEnye(given, expected)) return false
  return editDistance(given, expected) === 1
}

function closeAnswer(given: string, expected: string): boolean {
  if (given === expected) return true
  const givenWords = given.split(" ")
  const expectedWords = expected.split(" ")
  if (givenWords.length !== expectedWords.length) return false
  return givenWords.every((word, index) => minorSpelling(word, expectedWords[index] ?? ""))
}

export function answersMatch(given: string, accepted: readonly string[]): boolean {
  const normalized = normalizeAnswer(given)
  if (!normalized) return false
  return accepted.some((answer) => closeAnswer(normalized, normalizeAnswer(answer)))
}

export function requiredCorrect(total: number): number {
  if (!Number.isInteger(total) || total < 1) {
    throw new Error("An exercise set needs a positive whole number of questions.")
  }
  return Math.ceil(total * 0.8)
}

export function topicFinished(correct: number, total: number): boolean {
  return correct >= requiredCorrect(total)
}
