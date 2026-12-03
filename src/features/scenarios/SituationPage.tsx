import { useEffect, useRef, useState } from "react"
import { Link, useParams } from "react-router"
import { EmptyState } from "../../components/ui/EmptyState.tsx"
import { PageHeading } from "../../components/ui/PageHeading.tsx"
import { getSupabase } from "../../lib/supabase/client.ts"
import { useAuth } from "../auth/RequireAuth.tsx"
import { recordStudyDay } from "../progress/studyDay.ts"
import { topicFinished } from "../sentence-builder/validate.ts"
import { localDateISO, nextLocalDateISO, slotsRemaining } from "../vocabulary/session.ts"
import { loadScene, loadSituationList, type SceneProgress, type SceneResult, type SceneSummary, type SituationListResult } from "./load.ts"
import { ReplyCard, type ReplyTurn } from "./ReplyCard.tsx"
import { situationScoreRow } from "./score.ts"
import { freshWordIds } from "./turns.ts"

const cardClass = "block rounded-2xl border border-line bg-card px-5 py-4 text-left transition-colors hover:bg-raised"
const actionClass = "inline-flex min-h-12 items-center justify-center rounded-xl bg-copper px-5 py-3 font-semibold text-copper-ink"

function scenesFor(scenes: readonly SceneSummary[], situationId: string): SceneSummary[] {
  return scenes.filter((scene) => scene.situationId === situationId).sort((left, right) => left.sortOrder - right.sortOrder)
}

function finishedCount(scenes: readonly SceneSummary[], progress: readonly SceneProgress[]): number {
  return scenes.filter((scene) => progress.some((row) => row.sceneId === scene.id && row.finished)).length
}

export function SituationListPage() {
  const auth = useAuth()
  const [result, setResult] = useState<SituationListResult | { status: "loading" }>({ status: "loading" })

  useEffect(() => {
    const userId = auth.userId
    if (!userId) return
    let active = true
    void loadSituationList(getSupabase(), userId).then((next) => {
      if (active) setResult(next)
    })
    return () => {
      active = false
    }
  }, [auth.userId])

  if (!getSupabase() || result.status === "unconfigured") {
    return (
      <>
        <PageHeading title="Real-Life Spanish" lede="Spanish for situations you will actually be in." />
        <EmptyState>
          Real-life Spanish is not connected. Add the Supabase keys, run the situations SQL, and seed the dialogues. This page does not show a sample dialogue.
        </EmptyState>
      </>
    )
  }
  if (result.status === "loading") return <p className="text-lg text-muted">Loading situations…</p>
  if (result.status === "error") {
    return (
      <>
        <PageHeading title="Real-Life Spanish" lede="Spanish for situations you will actually be in." />
        <p className="mt-6 text-lg text-danger" role="alert">{result.message}</p>
      </>
    )
  }
  if (result.status === "empty") {
    return (
      <>
        <PageHeading title="Real-Life Spanish" lede="Spanish for situations you will actually be in." />
        <EmptyState>
          The situations are not loaded yet. Run supabase/migrations/0006_scenarios.sql and supabase/migrations/0007_scenes.sql in the SQL editor, then npm run seed. This page does not show a sample dialogue.
        </EmptyState>
      </>
    )
  }

  return (
    <>
      <PageHeading title="Real-Life Spanish" lede="Twelve situations. Each one has two scenes. A situation counts when both are finished." />
      <ul className="mt-8 grid gap-3">
        {result.situations.map((situation) => {
          const scenes = scenesFor(result.scenes, situation.id)
          const done = finishedCount(scenes, result.sceneProgress)
          return (
            <li key={situation.id} className={cardClass}>
              <p className="text-xl font-semibold">{situation.title}</p>
              <p className="mt-1 text-muted">{situation.aim}</p>
              <p className="mt-2 text-sm text-muted">{done} of {scenes.length || 2}</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {scenes.map((scene, index) => (
                  <Link key={scene.id} to={`/real-life-spanish/${situation.id}/${scene.id}`} className="text-copper underline">
                    {scene.title}
                    {index === 0 ? " · start here" : ""}
                  </Link>
                ))}
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}

function turnFor(result: Extract<SceneResult, { status: "ready" }>, slotsLeft: number): ReplyTurn | null {
  const index = result.progress?.replyIndex ?? 0
  const reply = result.replies[index]
  if (!reply) return null
  const introduced = new Set(result.introducedIds)
  const gloss = new Map(result.words.map((word) => [word.id, word]))
  const fresh = freshWordIds(reply.newWordIds, introduced)
  const unknown = reply.unknownWordId ? gloss.get(reply.unknownWordId) ?? null : null
  return {
    speaker: reply.speaker,
    line: reply.line,
    prompt: reply.prompt,
    acceptedAnswers: reply.acceptedAnswers,
    tokens: reply.tokens,
    grammarNote: reply.grammarNote,
    preview: reply.newWordIds
      .filter((wordId) => wordId !== reply.unknownWordId)
      .map((wordId) => gloss.get(wordId))
      .filter((word): word is NonNullable<typeof word> => Boolean(word))
      .map((word) => ({ spanish: word.spanish, english: word.english })),
    unknown: unknown ? { spanish: unknown.spanish, english: unknown.english } : null,
    blocked: fresh.length > slotsLeft ? { needed: fresh.length, slotsLeft } : null,
  }
}

export function SituationRoute() {
  const params = useParams()
  if (params.sceneId) return <ScenePage />
  return <SituationChooser situationId={params.situationId ?? ""} />
}

function SituationChooser({ situationId }: { situationId: string }) {
  const auth = useAuth()
  const [result, setResult] = useState<SituationListResult | { status: "loading" }>({ status: "loading" })

  useEffect(() => {
    const userId = auth.userId
    if (!userId) return
    let active = true
    void loadSituationList(getSupabase(), userId).then((next) => {
      if (active) setResult(next)
    })
    return () => {
      active = false
    }
  }, [auth.userId])

  if (result.status === "loading") return <p className="text-lg text-muted">Loading the situation…</p>
  if (result.status !== "ready") return <p className="mt-6 text-lg">That situation is not in the course.</p>
  const situation = result.situations.find((item) => item.id === situationId)
  if (!situation) return <p className="mt-6 text-lg">That situation is not in the course.</p>
  const scenes = scenesFor(result.scenes, situation.id)
  return (
    <>
      <PageHeading title={situation.title} lede={situation.aim} />
      <p className="mt-4 text-lg">Start with the first scene. The second one is open too.</p>
      <ul className="mt-6 grid gap-3">
        {scenes.map((scene, index) => (
          <li key={scene.id}>
            <Link to={`/real-life-spanish/${situation.id}/${scene.id}`} className={cardClass}>
              <span className="text-xl font-semibold">{scene.title}</span>
              {index === 0 ? <span className="mt-1 block text-muted">Start here</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

function ScenePage() {
  const auth = useAuth()
  const params = useParams()
  const situationId = params.situationId ?? ""
  const sceneId = params.sceneId ?? ""
  const [result, setResult] = useState<SceneResult | { status: "loading" }>({ status: "loading" })
  const [today, setToday] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const pending = useRef<Promise<void>>(Promise.resolve())

  function reload() {
    const userId = auth.userId
    if (!userId) return
    void loadScene(getSupabase(), userId, situationId, sceneId, localDateISO(new Date())).then((next) => {
      setToday(localDateISO(new Date()))
      setResult(next)
    })
  }

  useEffect(() => {
    const userId = auth.userId
    if (!userId) return
    let active = true
    void loadScene(getSupabase(), userId, situationId, sceneId, localDateISO(new Date())).then((next) => {
      if (!active) return
      setToday(localDateISO(new Date()))
      setResult(next)
    })
    return () => {
      active = false
    }
  }, [auth.userId, situationId, sceneId])

  function markIntroduced() {
    const userId = auth.userId
    if (result.status !== "ready" || !userId) return
    const supabase = getSupabase()
    const reply = result.replies[result.progress?.replyIndex ?? 0]
    if (!supabase || !reply) return
    const studiedOn = localDateISO(new Date())
    const fresh = freshWordIds(reply.newWordIds, new Set(result.introducedIds))
    pending.current = (async () => {
      if (fresh.length === 0) return
      const { error: wordError } = await supabase.from("user_word_progress").upsert(
        fresh.map((wordId) => ({
          user_id: userId,
          word_id: wordId,
          introduced_on: studiedOn,
          last_response: "know",
          last_reviewed_on: studiedOn,
          next_review_on: nextLocalDateISO(new Date()),
          interval_days: 1,
          ease: 2.5,
          repetitions: 1,
        })),
        { onConflict: "user_id,word_id" },
      )
      if (wordError) throw new Error(wordError.message)
      await recordStudyDay(supabase, userId, studiedOn)
    })()
  }

  async function advance(correct: boolean) {
    if (result.status !== "ready" || !auth.userId || saving) return
    const supabase = getSupabase()
    if (!supabase) return
    const index = result.progress?.replyIndex ?? 0
    const reply = result.replies[index]
    if (!reply) return
    setSaving(true)
    setError("")
    try {
      await pending.current
    } catch (caught) {
      setSaving(false)
      setError(caught instanceof Error ? caught.message : "The new words could not be saved.")
      return
    }
    const correctCount = (result.progress?.correctCount ?? 0) + (correct ? 1 : 0)
    const total = result.replies.length
    const replyIndex = index + 1
    const finished = replyIndex >= total && topicFinished(correctCount, total)
    const { error: sceneError } = await supabase.from("user_scene_progress").upsert(
      {
        user_id: auth.userId,
        scene_id: result.scene.id,
        reply_index: replyIndex,
        correct_count: correctCount,
        total_count: total,
        finished,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,scene_id" },
    )
    if (sceneError) {
      setSaving(false)
      setError(sceneError.message)
      return
    }
    const stored = await supabase
      .from("user_scene_progress")
      .select("scene_id, correct_count, total_count, finished")
      .eq("user_id", auth.userId)
    const related = (stored.data ?? []).filter((row) => row.scene_id.startsWith(`${situationId}-`))
    const bothFinished = related.length >= 2 && related.every((row) => row.finished)
    if (bothFinished) {
      const score = situationScoreRow(
        auth.userId,
        situationId,
        related.reduce((sum, row) => sum + row.correct_count, 0),
        related.reduce((sum, row) => sum + row.total_count, 0),
        new Date().toISOString(),
      )
      await supabase.from("user_situation_progress").upsert(score, { onConflict: "user_id,situation_id" })
    } else {
      await supabase.from("user_situation_progress").update({ finished: false, updated_at: new Date().toISOString() }).eq("user_id", auth.userId).eq("situation_id", situationId)
    }
    setSaving(false)
    reload()
  }

  async function retry() {
    if (result.status !== "ready" || !auth.userId) return
    const supabase = getSupabase()
    if (!supabase) return
    setSaving(true)
    const { error: sceneError } = await supabase.from("user_scene_progress").upsert(
      {
        user_id: auth.userId,
        scene_id: result.scene.id,
        reply_index: 0,
        correct_count: 0,
        total_count: result.replies.length,
        finished: false,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,scene_id" },
    )
    if (!sceneError) {
      await supabase.from("user_situation_progress").update({ finished: false, updated_at: new Date().toISOString() }).eq("user_id", auth.userId).eq("situation_id", situationId)
    }
    setSaving(false)
    if (sceneError) setError(sceneError.message)
    else reload()
  }

  if (!getSupabase() || result.status === "unconfigured") {
    return (
      <>
        <PageHeading title="Real-Life Spanish" lede="Spanish for situations you will actually be in." />
        <EmptyState>This page does not show a sample dialogue.</EmptyState>
      </>
    )
  }
  if (result.status === "loading" || today === null) return <p className="text-lg text-muted">Loading the scene…</p>
  if (result.status === "error") return <p className="mt-6 text-lg text-danger" role="alert">{result.message}</p>
  if (result.status === "missing") return <p className="mt-6 text-lg">That scene is not in the course.</p>

  const index = result.progress?.replyIndex ?? 0
  const done = index >= result.replies.length && result.replies.length > 0
  const target = auth.profile?.daily_learning_target ?? 10
  const slotsLeft = slotsRemaining(target, result.introducedToday)
  const turn = done ? null : turnFor(result, slotsLeft)

  return (
    <>
      <PageHeading title={result.situation.title} lede={result.scene.title} />
      <p className="mt-2 text-muted">{result.situation.aim}</p>
      {result.situation.spainNote ? <p className="mt-3 text-lg">{result.situation.spainNote}</p> : null}
      <p className="mt-4">
        <Link to="/real-life-spanish" className="text-copper underline">All situations</Link>
      </p>
      {done ? (
        <div className="mt-6 rounded-2xl border border-line bg-card p-5">
          <p className="text-xl font-semibold">
            {result.progress?.correctCount ?? 0} of {result.replies.length}
            {result.progress?.finished ? " · Finished" : ""}
          </p>
          <p className="mt-2 text-lg text-muted">Seven of eight replies finish this scene. The other scene stays open.</p>
          <button type="button" className={`${actionClass} mt-4`} disabled={saving} onClick={() => void retry()}>
            Try this scene again
          </button>
        </div>
      ) : null}
      {turn ? <div className="mt-6"><ReplyCard key={result.replies[index]?.id} turn={turn} position={`${index + 1} of ${result.replies.length}`} onChecked={() => markIntroduced()} onAdvance={(correct) => void advance(correct)} /></div> : null}
      {turn?.blocked ? (
        <p className="mt-4">
          <Link to="/vocabulary/today" className="text-copper underline">Practise vocabulary</Link>
        </p>
      ) : null}
      {error ? <p className="mt-4 text-lg text-danger" role="alert">{error}</p> : null}
    </>
  )
}
