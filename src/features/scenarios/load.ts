import type { SupabaseClient } from "@supabase/supabase-js"

export type SituationSummary = {
  id: string
  title: string
  aim: string
  sortOrder: number
}

export type SceneSummary = {
  id: string
  situationId: string
  title: string
  sortOrder: number
}

export type SceneProgress = {
  sceneId: string
  replyIndex: number
  correctCount: number
  totalCount: number
  finished: boolean
}

export type SceneReplyRow = {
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

export type Gloss = { id: string; spanish: string; english: string }

export type SituationListResult =
  | { status: "unconfigured" }
  | { status: "empty" }
  | { status: "error"; message: string }
  | { status: "ready"; situations: SituationSummary[]; scenes: SceneSummary[]; sceneProgress: SceneProgress[] }

export type SceneResult =
  | { status: "unconfigured" }
  | { status: "missing" }
  | { status: "error"; message: string }
  | {
      status: "ready"
      situation: SituationSummary & { spainNote: string | null }
      scene: SceneSummary
      replies: SceneReplyRow[]
      progress: SceneProgress | null
      siblingFinished: boolean
      words: Gloss[]
      introducedIds: string[]
      introducedToday: number
    }

function missingTable(message: string): string {
  if (!/schema cache|could not find the table|does not exist/i.test(message)) return message
  const sentence = message.endsWith(".") ? message : `${message}.`
  if (/scene/i.test(message)) return `${sentence} Run supabase/migrations/0007_scenes.sql in the SQL editor, then npm run seed.`
  return `${sentence} Run supabase/migrations/0006_scenarios.sql in the SQL editor, then npm run seed.`
}

function sceneProgressRows(rows: { scene_id: string; reply_index: number; correct_count: number; total_count: number; finished: boolean }[] | null): SceneProgress[] {
  return (rows ?? []).map((row) => ({
    sceneId: row.scene_id,
    replyIndex: row.reply_index,
    correctCount: row.correct_count,
    totalCount: row.total_count,
    finished: row.finished,
  }))
}

export async function loadSituationList(supabase: SupabaseClient | null, userId: string): Promise<SituationListResult> {
  if (!supabase) return { status: "unconfigured" }
  const [situations, scenes, progress] = await Promise.all([
    supabase.from("situations").select("id, title, aim, sort_order").order("sort_order"),
    supabase.from("scenes").select("id, situation_id, title, sort_order").order("sort_order"),
    supabase.from("user_scene_progress").select("scene_id, reply_index, correct_count, total_count, finished").eq("user_id", userId),
  ])
  if (situations.error) return { status: "error", message: missingTable(situations.error.message) }
  if (scenes.error) return { status: "error", message: missingTable(scenes.error.message) }
  if ((situations.data ?? []).length === 0) return { status: "empty" }
  return {
    status: "ready",
    situations: (situations.data ?? []).map((row) => ({
      id: row.id,
      title: row.title,
      aim: row.aim,
      sortOrder: row.sort_order,
    })),
    scenes: (scenes.data ?? []).map((row) => ({
      id: row.id,
      situationId: row.situation_id,
      title: row.title,
      sortOrder: row.sort_order,
    })),
    sceneProgress: progress.error ? [] : sceneProgressRows(progress.data),
  }
}

export async function loadScene(
  supabase: SupabaseClient | null,
  userId: string,
  situationId: string,
  sceneId: string,
  today: string,
): Promise<SceneResult> {
  if (!supabase) return { status: "unconfigured" }
  const [situation, scene, replies, progress, sibling, words, introduced] = await Promise.all([
    supabase.from("situations").select("id, title, aim, spain_note, sort_order").eq("id", situationId).maybeSingle(),
    supabase.from("scenes").select("id, situation_id, title, sort_order").eq("id", sceneId).maybeSingle(),
    supabase
      .from("scene_replies")
      .select("id, speaker, line, line_english, prompt, accepted_answers, tokens, new_word_ids, repair, unknown_word_id, grammar_note, sort_order")
      .eq("scene_id", sceneId)
      .order("sort_order"),
    supabase
      .from("user_scene_progress")
      .select("scene_id, reply_index, correct_count, total_count, finished")
      .eq("user_id", userId)
      .eq("scene_id", sceneId)
      .maybeSingle(),
    supabase.from("user_scene_progress").select("scene_id, finished").eq("user_id", userId),
    supabase.from("words").select("id, spanish, english"),
    supabase.from("user_word_progress").select("word_id, introduced_on").eq("user_id", userId),
  ])
  const failure = situation.error ?? scene.error ?? replies.error
  if (failure) return { status: "error", message: missingTable(failure.message) }
  if (!situation.data || !scene.data || scene.data.situation_id !== situationId) return { status: "missing" }
  const replyRows: SceneReplyRow[] = (replies.data ?? []).map((row) => ({
    id: row.id,
    speaker: row.speaker,
    line: row.line,
    lineEnglish: row.line_english,
    prompt: row.prompt,
    acceptedAnswers: row.accepted_answers ?? [],
    tokens: row.tokens ?? [],
    newWordIds: row.new_word_ids ?? [],
    repair: row.repair,
    unknownWordId: row.unknown_word_id,
    grammarNote: row.grammar_note,
    sortOrder: row.sort_order,
  }))
  const needed = new Set(replyRows.flatMap((reply) => [...reply.newWordIds, ...(reply.unknownWordId ? [reply.unknownWordId] : [])]))
  return {
    status: "ready",
    situation: {
      id: situation.data.id,
      title: situation.data.title,
      aim: situation.data.aim,
      spainNote: situation.data.spain_note,
      sortOrder: situation.data.sort_order,
    },
    scene: {
      id: scene.data.id,
      situationId: scene.data.situation_id,
      title: scene.data.title,
      sortOrder: scene.data.sort_order,
    },
    replies: replyRows,
    progress: progress.error || !progress.data ? null : sceneProgressRows([progress.data])[0] ?? null,
    siblingFinished: (sibling.data ?? []).some((row) => row.scene_id !== sceneId && row.finished && row.scene_id.startsWith(`${situationId}-`)),
    words: (words.error ? [] : (words.data ?? [])).filter((word) => needed.has(word.id)),
    introducedIds: (introduced.error ? [] : (introduced.data ?? [])).map((row) => row.word_id),
    introducedToday: (introduced.error ? [] : (introduced.data ?? [])).filter((row) => row.introduced_on === today).length,
  }
}
