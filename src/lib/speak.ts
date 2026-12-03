export function speak(text: string) {
  if (!("speechSynthesis" in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = "es-ES"
  const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase().startsWith("es-es"))
  if (voice) utterance.voice = voice
  window.speechSynthesis.speak(utterance)
}
