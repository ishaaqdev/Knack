import { useKnack } from '../store/useKnack'
import { STEPS, useJump } from '../lib/journey'
import { Spinner } from './primitives'
import { cx } from '../lib/ui'

/**
 * The demo strip under the header.
 *
 * Shown while demo mode is on (or for an admin account). One click on a step
 * moves the career there and opens it, so a presenter can show any part of the
 * journey without playing up to it. Scoring is unchanged; only the gates open.
 */
export function DemoBar() {
  const career = useKnack((s) => s.user?.career)
  const { jump, busy, error } = useJump()
  if (!career?.admin) return null

  const label = career.access === 'admin' ? 'Admin' : 'Demo mode'

  return (
    <div className="border-b border-ember/25 bg-ember/[0.07]">
      <div className="mx-auto flex max-w-2xl flex-wrap items-center gap-x-2 gap-y-1.5 px-4 py-2 sm:px-6">
        <span className="shrink-0 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ember-hi">
          {label}
        </span>
        <span className="shrink-0 text-[11.5px] text-faint">Jump to</span>
        {STEPS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => jump(s.id)}
            disabled={busy !== null}
            aria-current={career.phase === s.id ? 'step' : undefined}
            className={cx(
              'flex shrink-0 items-center gap-1.5 rounded-full border-2 px-2.5 py-0.5 text-[11.5px] font-bold transition-colors disabled:opacity-60',
              career.phase === s.id
                ? 'border-ember bg-ember/20 text-ember-hi'
                : 'border-line bg-raised text-dim hover:border-ember/60 hover:text-text'
            )}
            title={`Open ${s.name}`}
          >
            {busy === s.id ? <Spinner size={10} /> : <span className="stat text-faint">{s.n}</span>}
            {s.short}
          </button>
        ))}
        {error && <span className="shrink-0 text-[11.5px] text-ember-hi">{error}</span>}
      </div>
    </div>
  )
}
