import { useState } from 'react'
import { useKnack } from '../store/useKnack'
import { api } from '../lib/api'
import { Card, Pill, SectionLabel } from './primitives'
import { IconSpark } from './Icons'
import { cx } from '../lib/ui'

/**
 * The demo switch.
 *
 * On, every step and level is open for every account on this machine, and the
 * landing page offers a ready-made demo account. Off, the gates are back: a
 * discussion at 6/10 opens the interview, each round opens the next, and so on.
 */
export function DemoCard() {
  const status = useKnack((s) => s.user?.offline)
  const reload = useKnack((s) => s.load)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  if (!status) return null
  const on = !!status.demo

  async function toggle() {
    setBusy(true)
    setError(null)
    try {
      await api.setDemo(!on)
      await reload()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <SectionLabel>Demo mode</SectionLabel>
      <Card className="space-y-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ember/60 bg-ember/10 text-ember-hi">
            <IconSpark size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-display text-[16px] font-semibold">Every step unlocked</p>
              <Pill active={on} dot={false}>
                {on ? 'On' : 'Off'}
              </Pill>
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-dim">
              {on
                ? 'Any step and any internship level can be opened straight away, from the strip at the top. Scores and feedback are real; only the gates are open. Use it to show the app.'
                : 'The gates are on: clear the discussion at 6/10 to reach the interview, each round opens the next, and level 30 brings the offer. Use it for real practice.'}
            </p>
          </div>
        </div>

        {status.demoLockedByEnv ? (
          <p className="text-[12.5px] leading-relaxed text-faint">
            This was set when the server started (KNACK_DEMO), so it cannot be changed from here.
          </p>
        ) : (
          <button
            type="button"
            role="switch"
            aria-checked={on}
            onClick={toggle}
            disabled={busy}
            className={cx(
              'flex w-full items-center justify-between rounded-tile border-2 px-4 py-3 text-left transition-colors disabled:opacity-60',
              on ? 'border-ember bg-ember/10' : 'border-line hover:border-ember'
            )}
          >
            <span className="text-[14px] font-bold">{on ? 'Turn demo mode off' : 'Turn demo mode on'}</span>
            <span
              className={cx(
                'relative h-7 w-12 rounded-full border-2 transition-colors',
                on ? 'border-ember bg-ember/40' : 'border-line bg-black/30'
              )}
            >
              <span
                className={cx(
                  'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all',
                  on ? 'left-[22px]' : 'left-0.5'
                )}
              />
            </span>
          </button>
        )}

        {error && <p className="text-[12.5px] text-ember-hi">{error}</p>}
      </Card>
    </div>
  )
}
