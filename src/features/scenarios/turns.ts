export function freshWordIds(wordIds: readonly string[], introduced: ReadonlySet<string>): string[] {
  return wordIds.filter((wordId) => !introduced.has(wordId))
}

export function replyCanStart(wordIds: readonly string[], introduced: ReadonlySet<string>, slotsLeft: number): boolean {
  return freshWordIds(wordIds, introduced).length <= slotsLeft
}
