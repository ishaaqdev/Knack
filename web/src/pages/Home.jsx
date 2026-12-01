import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useKnack } from '../store/useKnack'
import { Button, Spinner } from '../components/primitives'
import { Ring } from '../components/Ring'
import { IconArrowRight, IconSpark } from '../components/Icons'
import { useReducedMotion } from '../lib/ui'

/**
 * The landing page says what the app is in one look: a placement season you
 * walk through, six steps, each one gated on how you did in the last.
 */
const STEPS = [
  { n: 1, name: 'Group discussion', what: 'Five candidates, one topic' },
  { n: 2, name: 'Interview', what: 'Five rounds, a mock before each' },
  { n: 3, name: 'Joining', what: 'Meet your team' },
  { n: 4, name: 'Internship', what: 'Levels 5 to 30 in the office' },
  { n: 5, name: 'The offer', what: 'Review, number, negotiation' },
  { n: 6, name: 'Full-time', what: 'Junior to manager' },
]

export function Home() {
  const user = useKnack((s) => s.user)
  const demo = useKnack((s) => s.demo)
  const demoLogin = useKnack((s) => s.demoLogin)
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const signedIn = !!user?.onboarded
  const first = user?.name?.split(' ')[0]

  async function tryDemo() {
    setBusy(true)
    setError(null)
    try {
      await demoLogin()
      navigate('/dashboard')
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  const fade = (delay) => ({
    initial: reduced ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  })

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-ink">
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[520px] -translate-x-1/2 rounded-full opacity-[0.13] blur-[110px]"
        style={{ background: 'var(--color-ember)' }}
      />

      <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 pb-10 pt-7 sm:px-6 sm:pt-12">
        <motion.div {...fade(0)} className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Ring value={1} size={26} stroke={3} duration={1.1} />
            <span className="font-display text-[17px] font-bold tracking-tight">Knack</span>
          </div>
          {!signedIn && (
            <Link to="/login" className="text-[13px] font-medium text-dim transition-colors hover:text-text">
              Log in
            </Link>
          )}
        </motion.div>

        <div className="flex flex-1 flex-col justify-center py-10 sm:py-14">
          <motion.p {...fade(0.05)} className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ember">
            Campus placement, practised
          </motion.p>
          <motion.h1
            {...fade(0.1)}
            className="mt-3 font-display text-[34px] font-bold leading-[1.08] tracking-tight sm:text-[46px]"
          >
            {signedIn ? `Welcome back, ${first}.` : 'Live through a placement season before the real one.'}
          </motion.h1>

          <motion.p {...fade(0.16)} className="mt-4 max-w-xl text-[15px] leading-relaxed text-dim">
            {signedIn
              ? 'Pick up where you left off. Your next step is waiting on the Home screen.'
              : 'Pick a company such as Infosys or TCS, sit its group discussion and interview, join the team, work through an internship, then negotiate the offer. Every step is scored, and each one opens the next.'}
          </motion.p>

          <motion.ol {...fade(0.22)} className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="flex items-start gap-3 rounded-2xl border border-line bg-surface/70 px-3.5 py-3">
                <span className="stat grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ember/50 text-[13px] font-bold text-ember-hi">
                  {s.n}
                </span>
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-bold leading-tight text-text">{s.name}</span>
                  <span className="mt-0.5 block text-[12px] leading-snug text-faint">{s.what}</span>
                </span>
              </li>
            ))}
          </motion.ol>

          <motion.div {...fade(0.3)} className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            {signedIn ? (
              <Button size="lg" className="w-full sm:w-auto" onClick={() => navigate('/dashboard')}>
                Continue
                <IconArrowRight size={17} />
              </Button>
            ) : (
              <>
                <Button size="lg" className="w-full sm:w-auto" onClick={() => navigate('/signup')}>
                  Create an account
                  <IconArrowRight size={17} />
                </Button>
                {demo && (
                  <Button size="lg" variant="ghost" className="w-full sm:w-auto" onClick={tryDemo} disabled={busy}>
                    {busy ? <Spinner size={16} /> : <IconSpark size={17} />}
                    Try the demo
                  </Button>
                )}
              </>
            )}
          </motion.div>
          {!signedIn && demo && (
            <motion.p {...fade(0.34)} className="mt-3 text-[12.5px] leading-relaxed text-faint">
              The demo opens a ready-made student account with every step unlocked, so you can go straight to any part.
            </motion.p>
          )}
          {error && <p className="mt-3 text-[13px] text-ember-hi">{error}</p>}
        </div>

        <motion.p {...fade(0.4)} className="text-[11px] leading-relaxed text-faint">
          Runs on this machine. With the AI model switched off, everything still works from built-in question banks.
        </motion.p>
      </div>
    </main>
  )
}
