import { Link, useNavigate } from 'react-router-dom'
import { useKnack } from '../store/useKnack'
import { Button, Card, Empty, Page, Pill, SectionLabel, SkillBar } from '../components/primitives'
import { Insight } from '../components/Insight'
import { TRACK_ICONS, IconArrowRight, IconBuilding, IconCheck, IconFlame, IconLock } from '../components/Icons'
import { SkillBar as Bar } from '../components/primitives'
import { cx, relativeDate } from '../lib/ui'
import { STEPS, band, stepFor, stepIndex, useJump } from '../lib/journey'

/* --------------------------------------------------------- the next step -- */

/**
 * The one thing to do next, on the journey. Everything else on this screen is
 * a report; this is the action.
 */
function NextStepCard({ career }) {
  const navigate = useNavigate()
  const step = stepFor(career.phase)
  const objective = career.objective
  const company = career.company

  return (
    <Card hot className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-20 blur-3xl"
        style={{ background: 'var(--color-ember)' }}
      />
      <p className="relative text-[11px] font-extrabold uppercase tracking-[0.14em] text-ember">
        Step {step.n} of 6 · {step.name}
      </p>
      <h2 className="relative mt-1.5 font-display text-[21px] font-bold leading-snug">
        {objective?.text ?? step.cta}
      </h2>

      <Link
        to="/company"
        className="relative mt-3 flex items-center gap-2.5 rounded-tile border-2 border-line bg-black/25 px-3.5 py-2.5 transition-colors hover:border-ember/60"
      >
        <IconBuilding size={16} className="shrink-0 text-ember-hi" />
        {company ? (
          <span className="min-w-0 flex-1 truncate text-[13px] text-dim">
            Aiming at <span className="font-bold text-text">{company.name}</span>
            {career.track ? ` · ${career.track.title} · ${band(career.track.ctc)}` : career.role ? ` · ${career.role.name}` : ''}
          </span>
        ) : (
          <span className="min-w-0 flex-1 text-[13px] text-dim">
            <span className="font-bold text-text">Pick a company first</span> so the topics and questions match it.
          </span>
        )}
        <IconArrowRight size={15} className="shrink-0 text-faint" />
      </Link>

      <Button size="lg" className="relative mt-4 w-full" onClick={() => navigate(objective?.to ?? step.to)}>
        {step.cta}
        <IconArrowRight size={17} />
      </Button>
    </Card>
  )
}

/**
 * The six steps in a row. Done ones are ticked, the current one glows, and
 * the rest are locked unless demo mode has opened them.
 */
function JourneyStrip({ career }) {
  const navigate = useNavigate()
  const { jump, busy } = useJump()
  const at = stepIndex(career.phase)

  return (
    <section>
      <SectionLabel
        right={
          <Link to="/career" className="text-[12px] font-medium text-dim transition-colors hover:text-ember">
            Full map
          </Link>
        }
      >
        Your journey
      </SectionLabel>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {STEPS.map((s, i) => {
          const done = i < at
          const current = i === at
          const open = done || current || career.admin
          return (
            <button
              key={s.id}
              type="button"
              disabled={!open || busy !== null}
              onClick={() => (current || done ? navigate(s.id === 'joining' ? '/career' : s.to) : jump(s.id))}
              className={cx(
                'flex flex-col items-start rounded-tile border-2 px-3 py-2.5 text-left transition-colors',
                current
                  ? 'border-ember bg-ember/15'
                  : done
                    ? 'border-ember/40 bg-raised hover:border-ember'
                    : open
                      ? 'border-line bg-raised hover:border-ember/60'
                      : 'cursor-not-allowed border-hair bg-surface opacity-60'
              )}
              title={open ? `Open ${s.name}` : 'Clear the step before this one to open it'}
            >
              <span
                className={cx(
                  'stat grid h-6 w-6 place-items-center rounded-full text-[11.5px] font-bold',
                  done ? 'bg-ember-hi text-[#160c05]' : current ? 'bg-ember text-[#160c05]' : 'border-2 border-line text-faint'
                )}
              >
                {done ? <IconCheck size={13} /> : open ? s.n : <IconLock size={11} />}
              </span>
              <span className={cx('mt-1.5 text-[12.5px] font-bold leading-tight', current ? 'text-ember-hi' : 'text-text')}>
                {s.short}
              </span>
              <span className="text-[10.5px] font-semibold text-faint">
                {done ? 'Done' : current ? 'You are here' : open ? 'Open' : 'Locked'}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

/* ------------------------------------------------------- today's status --- */

function TodayCard({ user }) {
  const navigate = useNavigate()
  const evening = new Date().getHours() >= 18
  const done = user.doneToday

  const state = done
    ? {
        tone: 'done',
        title: `Today’s quest is done.`,
        body:
          user.streak > 1
            ? `Day ${user.streak} logged. Come back tomorrow to make it ${user.streak + 1}.`
            : 'Streak started. Tomorrow is what turns it into a habit.',
        cta: 'Do another anyway',
      }
    : user.streak > 0 && evening
      ? {
          tone: 'risk',
          title: `Your ${user.streak}-day streak ends tonight.`,
          body: 'One quest keeps it alive. It takes about two minutes.',
          cta: 'Save the streak',
        }
      : user.streak > 0
        ? {
            tone: 'open',
            title: `Day ${user.streak + 1} is waiting.`,
            body: `Finish one quest to extend your streak${user.nextStreakBonus ? ` and earn a +${user.nextStreakBonus} XP bonus` : ''}.`,
            cta: 'Start today’s quest',
          }
        : {
            tone: 'open',
            title: user.totalQuests ? 'No streak running.' : 'Your first quest takes two minutes.',
            body: user.totalQuests
              ? 'One quest today starts a new one. Streaks are the whole point.'
              : 'Pick a track, read the scenario, write how you would respond. That is it.',
            cta: user.totalQuests ? 'Start a quest' : 'Start my first quest',
          }

  const risk = state.tone === 'risk'
  const done_ = state.tone === 'done'

  return (
    <Card className="relative overflow-hidden">
      <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.14em] text-faint">Two-minute skill drill</p>
      {risk && (
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-20 blur-3xl"
          style={{ background: 'var(--color-ember)' }}
        />
      )}

      <div className="relative flex items-start gap-3.5">
        <div
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border ${
            done_
              ? 'border-ember/40 bg-ember/12 text-ember'
              : risk
                ? 'border-ember/40 text-ember'
                : 'border-line text-faint'
          }`}
        >
          {done_ ? <IconCheck size={17} /> : <IconFlame size={17} lit={risk} />}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[17px] font-semibold leading-snug">{state.title}</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-dim">{state.body}</p>
        </div>
      </div>

      <Button variant="quiet" className="mt-4 w-full" onClick={() => navigate('/tracks')}>
        {state.cta}
        <IconArrowRight size={17} />
      </Button>
    </Card>
  )
}

/* ------------------------------------------------------------- page ------- */

export function Dashboard() {
  const user = useKnack((s) => s.user)
  if (!user) return null

  const career = user.career ?? { phase: 'gd', internship: { level: 5, end: 30 } }
  const weak = (user.weakestAttributes ?? []).slice(0, 3)

  return (
    <Page>
      <div className="mb-5">
        <p className="text-[13px] text-faint">
          {new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <h1 className="mt-0.5 font-display text-[26px] font-bold tracking-tight">
          {user.name === 'Trainee' ? 'Your dashboard' : `Hey, ${user.name.split(' ')[0]}`}
        </h1>
      </div>

      <div className="space-y-5">
        <NextStepCard career={career} />
        <JourneyStrip career={career} />
        <Insight insight={user.insight} compact />

        {/* the three attributes most in need of work */}
        {weak.length > 0 && (
          <section>
            <SectionLabel
              right={
                <Link
                  to="/career"
                  className="text-[12px] font-medium text-dim transition-colors hover:text-ember"
                >
                  All ten
                </Link>
              }
            >
              Needs work
            </SectionLabel>
            <Card className="space-y-3.5">
              {weak.map((a, i) => (
                <div key={a.key}>
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <span className="text-[13.5px] font-medium">{a.name}</span>
                    <span className="stat text-[13px] text-dim">{Math.round(a.value)}</span>
                  </div>
                  <Bar value={a.value} delay={0.1 + i * 0.08} />
                </div>
              ))}
              <p className="text-[12px] leading-relaxed text-faint">
                Scenarios are aimed at whichever of these is lowest.
              </p>
            </Card>
          </section>
        )}

        {/* the daily drills: separate from the journey, and secondary to it */}
        <section>
          <SectionLabel
            right={
              <Link to="/tracks" className="text-[12px] font-medium text-dim transition-colors hover:text-ember">
                All drills
              </Link>
            }
          >
            Daily practice
          </SectionLabel>
          <div className="space-y-3">
            <TodayCard user={user} />
            <Card className="space-y-4">
              {user.tracks.map((t, i) => {
                const Icon = TRACK_ICONS[t.id]
                return (
                  <Link key={t.id} to={`/quest/${t.id}`} className="group block">
                    <div className="mb-2 flex items-center gap-2.5">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-hair bg-raised text-faint transition-colors group-hover:border-ember/35 group-hover:text-ember">
                        <Icon size={15} />
                      </span>
                      <span className="flex-1 truncate text-[13.5px] font-medium">{t.name}</span>
                      {t.attempts === 0 && <Pill dot={false}>New</Pill>}
                      <span className="stat text-[14px] font-semibold text-text">{t.score}</span>
                    </div>
                    <SkillBar value={t.score} delay={0.1 + i * 0.08} muted={t.attempts === 0} />
                  </Link>
                )
              })}
            </Card>
          </div>
        </section>

        {/* recent */}
        <section>
          <SectionLabel
            right={
              user.recent.length > 0 && (
                <Link
                  to="/profile"
                  className="text-[12px] font-medium text-dim transition-colors hover:text-ember"
                >
                  Full history
                </Link>
              )
            }
          >
            Recent activity
          </SectionLabel>

          {user.recent.length === 0 ? (
            <Empty
              title="Nothing here yet"
              body="Finish a discussion, a round or a drill and it shows up here."
            />
          ) : (
            <Card className="divide-y divide-hair p-0">
              {user.recent.map((a) => (
                <div key={a.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="stat grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-[13px] font-semibold text-ember">
                    {a.score}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium">{a.trackName}</p>
                    <p className="text-[11px] text-faint">{relativeDate(a.timestamp)}</p>
                  </div>
                  <span className="stat shrink-0 text-[12px] font-semibold text-dim">
                    +{a.xpAwarded}
                  </span>
                </div>
              ))}
            </Card>
          )}
        </section>
      </div>
    </Page>
  )
}
