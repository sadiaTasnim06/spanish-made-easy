import { Volume2 } from "lucide-react"
import { useEffect, useState } from "react"
import { answersMatch } from "../sentence-builder/validate.ts"

export type ReplyTurn = {
  speaker: string
  line: string
  prompt: string
  acceptedAnswers: string[]
  tokens: string[]
  grammarNote: string | null
  preview: { spanish: string; english: string }[]
  unknown: { spanish: string; english: string } | null
  blocked: { needed: number; slotsLeft: number } | null
}

const actionClass = "inline-flex min-h-12 items-center justify-center rounded-xl px-5 py-3 font-semibold"
const tileClass = "rounded-lg border border-line bg-raised px-3 py-2 text-lg"

function speak(text: string) {
  if (!("speechSynthesis" in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = "es-ES"
  const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase().startsWith("es-es"))
  if (voice) utterance.voice = voice
  window.speechSynthesis.speak(utterance)
}

export function ReplyCard({
  turn,
  position,
  onAdvance,
  onChecked,
}: {
  turn: ReplyTurn
  position: string
  onAdvance: (correct: boolean) => void
  onChecked?: (correct: boolean) => void
}) {
  const [answer, setAnswer] = useState("")
  const [showTiles, setShowTiles] = useState(false)
  const [verdict, setVerdict] = useState<{ correct: boolean } | null>(null)
  const spain = turn.acceptedAnswers[0] ?? ""
  const notes = [
    ...turn.preview,
    ...(turn.unknown && !turn.preview.some((word) => word.spanish === turn.unknown?.spanish) ? [turn.unknown] : []),
  ]

  useEffect(() => {
    speak(turn.line)
  }, [turn.line])

  function check(event: { preventDefault: () => void }) {
    event.preventDefault()
    if (verdict || answer.trim() === "") return
    const correct = answersMatch(answer, turn.acceptedAnswers)
    setVerdict({ correct })
    onChecked?.(correct)
  }

  return (
    <article className="rounded-2xl border border-line bg-card p-5">
      <p className="text-sm text-muted">{position}</p>
      {turn.grammarNote ? <p className="mt-4 text-lg">{turn.grammarNote}</p> : null}
      <div className="mt-5 flex items-start justify-between gap-3">
        <p className="text-2xl font-semibold">
          <span className="text-muted">{turn.speaker}: </span>
          {turn.line}
        </p>
        <button type="button" className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-line" onClick={() => speak(turn.line)} aria-label="Hear the line">
          <Volume2 aria-hidden="true" />
        </button>
      </div>
      <p className="mt-4 text-lg">{turn.prompt}</p>
      {turn.blocked ? (
        <p className="mt-4 text-lg" role="status">
          This reply needs {turn.blocked.needed} new {turn.blocked.needed === 1 ? "word" : "words"} and you have {turn.blocked.slotsLeft} left today. It waits until tomorrow. You can still practise words you already started.
        </p>
      ) : (
        <form className="mt-4" onSubmit={check}>
          <label className="block text-sm text-muted" htmlFor="reply">
            Your reply
          </label>
          <input
            id="reply"
            value={answer}
            readOnly={verdict !== null}
            onChange={(event) => setAnswer(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || verdict) return
              event.preventDefault()
              event.currentTarget.form?.requestSubmit()
            }}
            className="mt-2 w-full rounded-xl border border-line bg-raised px-4 py-3 text-lg"
            autoComplete="off"
          />
          {showTiles && !verdict ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {turn.tokens.map((token) => (
                <li key={token} className={tileClass}>
                  {token}
                </li>
              ))}
            </ul>
          ) : null}
          {verdict ? (
            <div className="mt-5 grid gap-4">
              <div>
                <p className={verdict.correct ? "text-lg font-semibold text-correct" : "text-lg font-semibold text-danger"}>
                  {verdict.correct ? "That's the correct answer" : "That's not the correct answer"}
                </p>
                <p className="mt-2 text-xl">{spain}</p>
              </div>
              {notes.length > 0 ? (
                <ul className="grid gap-1 border-t border-line pt-4 text-muted">
                  {notes.map((word) => (
                    <li key={word.spanish}>
                      <span className="font-semibold text-cream">{word.spanish}</span>
                      <span> · {word.english}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <button type="button" className={`${actionClass} bg-copper text-copper-ink`} onClick={() => onAdvance(verdict.correct)}>
                Continue
              </button>
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" className={`${actionClass} border border-line`} onClick={() => setShowTiles(true)}>
                Show the words
              </button>
              <button type="submit" className={`${actionClass} bg-copper text-copper-ink`}>
                Check
              </button>
            </div>
          )}
        </form>
      )}
    </article>
  )
}
