import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from './api'
import { useKnack } from '../store/useKnack'

/**
 * The six steps of the journey, in one place, so every screen names them,
 * orders them and links them the same way.
 */
export const STEPS = [
  { id: 'gd', n: 1, name: 'Group discussion', short: 'Discussion', to: '/gd', cta: 'Start the group discussion' },
  { id: 'interview', n: 2, name: 'Interview', short: 'Interview', to: '/interview', cta: 'Go to the interview rounds' },
  { id: 'joining', n: 3, name: 'Joining', short: 'Joining', to: '/career', cta: 'Join the company' },
  { id: 'internship', n: 4, name: 'Internship', short: 'Internship', to: '/office', cta: 'Go to the office' },
  { id: 'offer', n: 5, name: 'The offer', short: 'Offer', to: '/offer', cta: 'See your offer' },
  { id: 'fulltime', n: 6, name: 'Full-time', short: 'Full-time', to: '/office', cta: 'Go to the office' },
]

export const stepFor = (id) => STEPS.find((s) => s.id === id) ?? STEPS[0]
export const stepIndex = (id) => Math.max(0, STEPS.findIndex((s) => s.id === id))

/** Rupee lakhs, one decimal where it matters: 3.6 to 4 LPA. */
export const lpa = (n) => `${Number(n).toFixed(2).replace(/\.?0+$/, '')}`
export const band = (ctc) => (ctc ? `${lpa(ctc.min)}–${lpa(ctc.max)} LPA` : '')

/**
 * Moving to a step. In demo mode (or for an admin) any step can be opened: the
 * server moves the career there first, so the page finds what it expects, then
 * the app goes to it. Joining is a button on the Journey page rather than a
 * page of its own, so it lands there.
 */
export function useJump() {
  const navigate = useNavigate()
  const reload = useKnack((s) => s.load)
  const [busy, setBusy] = useState(null)
  const [error, setError] = useState(null)

  async function jump(id, { level } = {}) {
    setBusy(id)
    setError(null)
    try {
      await api.adminPhase(id, id === 'internship' ? level : undefined)
      await reload()
      navigate(id === 'joining' ? '/career' : stepFor(id).to, { state: { jumped: Date.now() } })
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(null)
    }
  }

  return { jump, busy, error }
}
