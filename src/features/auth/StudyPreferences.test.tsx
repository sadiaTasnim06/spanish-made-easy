import { fireEvent, render, screen } from "@testing-library/react"
import { useState } from "react"
import { describe, expect, it } from "vitest"
import { StudyPreferences } from "./StudyPreferences.tsx"

function Harness({ initial }: { initial: string }) {
  const [targetText, setTargetText] = useState(initial)
  return (
    <StudyPreferences level="A1" targetText={targetText} onLevel={() => undefined} onTargetText={setTargetText} />
  )
}

describe("custom daily target", () => {
  it("keeps 50 when 5 is also a preset", () => {
    render(<Harness initial="" />)
    const input = screen.getByLabelText<HTMLInputElement>("Custom target")
    fireEvent.change(input, { target: { value: "5" } })
    expect(input).toHaveValue("5")
    fireEvent.change(input, { target: { value: `${input.value}0` } })
    expect(input).toHaveValue("50")
  })

  it("keeps 100 when 10 is also a preset", () => {
    render(<Harness initial="" />)
    const input = screen.getByLabelText<HTMLInputElement>("Custom target")
    fireEvent.change(input, { target: { value: "10" } })
    expect(input).toHaveValue("10")
    fireEvent.change(input, { target: { value: `${input.value}0` } })
    expect(input).toHaveValue("100")
  })
})
