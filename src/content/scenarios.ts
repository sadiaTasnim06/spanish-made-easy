import { join } from "node:path"
import { builtFromTokens } from "./grammar.ts"
import { readJsonValues } from "./files.ts"
import { normalizeAnswer } from "../features/sentence-builder/validate.ts"

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const SPAIN_FORMS = ["ordenador", "móvil", "coger", "vosotros"] as const

export type SituationPhrase = {
  wordId: string
  spanish: string
  english: string
  sortOrder: number
}

export type SceneReply = {
  id: string
  speaker: string
  line: string
  lineEnglish: string
  prompt: string
  acceptedAnswers: string[]
  tokens: string[]
  newWordIds: string[]
  repair: boolean
  unknownWordId: string | null
  grammarNote: string | null
  sortOrder: number
}

export type SituationScene = {
  id: string
  title: string
  sortOrder: number
  replies: SceneReply[]
}

export type Situation = {
  id: string
  title: string
  aim: string
  spainNote: string | null
  sortOrder: number
  phrases: SituationPhrase[]
  scenes: SituationScene[]
}

function problem(path: string, message: string): string {
  return `${path}: ${message}`
}

function trimmed(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "" && value === value.trim()
}

export function readScenarios(contentRoot: string): Situation[] {
  return readJsonValues(join(contentRoot, "scenarios")).map((value, index) => {
    const record = value as Partial<Situation> & { phrases?: unknown[]; scenes?: unknown[] }
    const id = typeof record.id === "string" ? record.id : `scenario-${index}`
    return {
      id,
      title: record.title ?? "",
      aim: record.aim ?? "",
      spainNote: record.spainNote ?? null,
      sortOrder: record.sortOrder ?? 0,
      phrases: (record.phrases ?? []).map((phrase, phraseIndex) => {
        const row = phrase as Partial<SituationPhrase>
        return {
          wordId: row.wordId ?? "",
          spanish: row.spanish ?? "",
          english: row.english ?? "",
          sortOrder: phraseIndex,
        }
      }),
      scenes: (record.scenes ?? []).map((scene, sceneIndex) => {
        const row = scene as Partial<SituationScene> & { replies?: unknown[] }
        const sceneId = row.id ?? `${id}-scene-${sceneIndex}`
        return {
          id: sceneId,
          title: row.title ?? "",
          sortOrder: sceneIndex,
          replies: (row.replies ?? []).map((reply, replyIndex) => {
            const item = reply as Partial<SceneReply>
            return {
              id: item.id ?? `${sceneId}-reply-${replyIndex}`,
              speaker: item.speaker ?? "",
              line: item.line ?? "",
              lineEnglish: item.lineEnglish ?? "",
              prompt: item.prompt ?? "",
              acceptedAnswers: item.acceptedAnswers ?? [],
              tokens: item.tokens ?? [],
              newWordIds: item.newWordIds ?? [],
              repair: item.repair ?? false,
              unknownWordId: item.unknownWordId ?? null,
              grammarNote: item.grammarNote ?? null,
              sortOrder: replyIndex,
            }
          }),
        }
      }),
    }
  })
}

export function validateScenarios(
  situations: readonly Situation[],
  words: ReadonlyMap<string, { spanish: string; english: string }>,
): string[] {
  const problems: string[] = []
  if (situations.length !== 12) problems.push(`Expected 12 situations, found ${situations.length}.`)
  const ids = new Set<string>()
  const orders = new Set<number>()
  const sceneIds = new Set<string>()
  const replyIds = new Set<string>()
  for (const situation of situations) {
    const path = situation.id || "(missing id)"
    if (!SLUG.test(situation.id)) problems.push(problem(path, "The id must be a lowercase slug."))
    if (ids.has(situation.id)) problems.push(problem(path, "Duplicate situation id."))
    ids.add(situation.id)
    if (!Number.isInteger(situation.sortOrder) || situation.sortOrder < 1) {
      problems.push(problem(path, "sortOrder must be a positive whole number."))
    } else if (orders.has(situation.sortOrder)) problems.push(problem(path, "Duplicate sortOrder."))
    orders.add(situation.sortOrder)
    if (!trimmed(situation.title)) problems.push(problem(path, "The title must be trimmed text."))
    if (!trimmed(situation.aim)) problems.push(problem(path, "The aim must be trimmed text."))
    if (situation.spainNote !== null && !trimmed(situation.spainNote)) {
      problems.push(problem(path, "The Spain note must be trimmed text or null."))
    }
    if (situation.phrases.length < 4) problems.push(problem(path, "A situation needs at least 4 phrases from the bank."))
    if (situation.scenes.length !== 2) problems.push(problem(path, "A situation needs two scenes."))
    const spoken = [
      ...situation.phrases.map((phrase) => phrase.spanish),
      ...situation.scenes.flatMap((scene) => scene.replies.map((reply) => `${reply.line} ${reply.acceptedAnswers.join(" ")}`)),
    ].join("\n").toLocaleLowerCase("es")
    for (const form of SPAIN_FORMS) {
      if (spoken.includes(form.toLocaleLowerCase("es")) && !situation.spainNote) {
        problems.push(problem(path, `A Spain note is required because the dialogue uses ${form}.`))
      }
    }
    for (const phrase of situation.phrases) {
      const word = words.get(phrase.wordId)
      if (!word) problems.push(problem(path, `Unknown phrase word ${phrase.wordId}.`))
      else if (normalizeAnswer(phrase.spanish) !== normalizeAnswer(word.spanish)) {
        problems.push(problem(path, `${phrase.wordId} does not match the bank headword.`))
      } else if (phrase.english !== word.english) {
        problems.push(problem(path, `${phrase.wordId} does not match the bank English.`))
      }
    }
    situation.scenes.forEach((scene, sceneIndex) => {
      const where = scene.id || path
      if (!SLUG.test(scene.id)) problems.push(problem(where, "The scene id must be a lowercase slug."))
      if (sceneIds.has(scene.id)) problems.push(problem(where, "Duplicate scene id."))
      sceneIds.add(scene.id)
      if (!trimmed(scene.title)) problems.push(problem(where, "The scene title must be trimmed text."))
      if (sceneIndex === 0 && scene.sortOrder !== 0) problems.push(problem(where, "The first scene is scene A."))
      if (scene.replies.length < 8) problems.push(problem(where, "A scene needs at least 8 replies."))
      const repairs = scene.replies.filter((reply) => reply.repair)
      if (repairs.length < 2) problems.push(problem(where, "A scene needs at least 2 repair replies."))
      for (const reply of scene.replies) {
        const replyWhere = reply.id || where
        if (!SLUG.test(reply.id)) problems.push(problem(replyWhere, "The reply id must be a lowercase slug."))
        if (replyIds.has(reply.id)) problems.push(problem(replyWhere, "Duplicate reply id."))
        replyIds.add(reply.id)
        if (!trimmed(reply.speaker) || !trimmed(reply.line) || !trimmed(reply.lineEnglish) || !trimmed(reply.prompt)) {
          problems.push(problem(replyWhere, "A reply needs a speaker, a line, its English, and a prompt."))
        }
        if (reply.acceptedAnswers.length < 1 || !trimmed(reply.acceptedAnswers[0] ?? "")) {
          problems.push(problem(replyWhere, "A reply needs a Spain answer first."))
        }
        if (reply.tokens.length < 1) problems.push(problem(replyWhere, "A reply needs word tiles."))
        for (const answer of reply.acceptedAnswers) {
          if (!builtFromTokens(answer, reply.tokens)) problems.push(problem(replyWhere, "An accepted reply cannot be built from the tiles."))
        }
        for (const wordId of reply.newWordIds) {
          if (!words.has(wordId)) problems.push(problem(replyWhere, `Unknown word ${wordId}.`))
        }
        if (reply.repair && !reply.unknownWordId) problems.push(problem(replyWhere, "A repair reply names the unknown word."))
        if (reply.unknownWordId && !words.has(reply.unknownWordId)) {
          problems.push(problem(replyWhere, "The unknown word must be in the bank."))
        }
        if (reply.grammarNote !== null && !trimmed(reply.grammarNote)) {
          problems.push(problem(replyWhere, "The grammar note must be trimmed text or null."))
        }
      }
    })
  }
  const corpus = situations
    .flatMap((situation) => situation.scenes.flatMap((scene) => scene.replies.map((reply) => `${reply.line} ${reply.acceptedAnswers[0] ?? ""}`)))
    .join("\n")
    .toLocaleLowerCase("es")
  for (const form of SPAIN_FORMS) {
    if (!corpus.includes(form.toLocaleLowerCase("es"))) problems.push(`One situation must use the Spain form ${form}.`)
  }
  const repairAnswers = new Set(
    situations.flatMap((situation) =>
      situation.scenes.flatMap((scene) => scene.replies.filter((reply) => reply.repair).map((reply) => normalizeAnswer(reply.acceptedAnswers[0] ?? ""))),
    ),
  )
  if (repairAnswers.size !== 1) problems.push("Repair replies reuse one Spain line.")
  return problems
}
