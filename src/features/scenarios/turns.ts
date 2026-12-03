export function freshWordIds(wordIds: readonly string[], introduced: ReadonlySet<string>): string[] {
  return wordIds.filter((wordId) => !introduced.has(wordId))
}
