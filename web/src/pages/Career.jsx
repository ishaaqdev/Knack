import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useKnack } from '../store/useKnack'
import { api } from '../lib/api'
import { Button, Card, Page, PageHead, SectionLabel, Spinner } from '../components/primitives'
import { AttributePanel } from '../components/Attributes'
import { JourneyPath } from '../components/JourneyPath'
import { band, useJump } from '../lib/journey'
import { AdminPanel } from '../components/AdminPanel'
import {
  IconArrowRight,
  IconBriefcase,
  IconBuilding,
  IconCheck,
  IconSpeech,
  IconUser,
} from '../components/Icons'

/**
 * The career map.
 *
 * This is the screen that says the app is a career rather than a set of
 * exercises: one line, six phases, and exactly one thing you can do next.
 */

const PHASE_ICON = {
  gd: IconSpeech,
  interview: IconBriefcase,
  joining: IconUser,
  internship: IconBriefcase,
  offer: IconCheck,
  fulltime: IconCheck,
}

const PHASE_ROUTE = {
  gd: '/gd',
  interview: '/interview',
  joining: '/joining',
  internship: '/office',
  offer: '/offer',
  fulltime: '/office',
}

/* ---------------------------------------------------------- the review -- */

/**
 * The periodic review. The server writes one every six internship levels; until
 * now no screen asked for it, so it was never seen.
 */
function ReviewCard({ career }) {
  const [data, setData] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const due = career.review?.due

  async function read() {
    setBusy(true)
    setError(null)
    try {
      setData(await api.review())
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card hot={!!due} className="mb-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ember">Your review</p>
      {!data && (
        <>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-dim">
            {due
              ? `A review is ready at level ${career.review.atLevel}.`
              : `Your next review is at level ${career.review?.nextAt ?? career.internship.level}.`}
          </p>
          {due && (
            <Button size="sm" className="mt-3" onClick={read} disabled={busy}>
              {busy ? <Spinner size={14} /> : null} Read it
            </Button>
          )}
        </>
      )}
      {error && <p className="mt-2 text-[12.5px] text-ember-hi">{error}</p>}
      {data?.due && (
        <>
          <p className="mt-1.5 font-display text-[15.5px] font-semibold">
            Level {data.level} · {data.band?.name}
          </p>
          {data.summary && <p className="mt-1.5 text-[13.5px] leading-relaxed text-dim">{data.summary}</p>}
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
            {Object.entries(data.review?.scores ?? {}).map(([name, v]) => (
              <p key={name} className="flex justify-between text-[12.5px]">
                <span className="text-faint">{name}</span>
                <span className="stat font-bold">{v}</span>
              </p>
            ))}
          </div>
          {data.feedback && <p className="mt-3 text-[13px] leading-relaxed text-dim">{data.feedback}</p>}
          {data.goal && (
            <p className="mt-3 text-[13px] leading-relaxed text-ember-hi">
              Before the next one: {data.goal.challenge}
            </p>
          )}
        </>
      )}
    </Card>
  )
}

/* ------------------------------------------------------------------ page -- */

export function Career() {
  const navigate = useNavigate()
  const reload = useKnack((s) => s.load)
  const { jump, busy: jumping, error: jumpError } = useJump()

  const [career, setCareer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    try {
      setCareer(await api.career())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function join() {
    setBusy(true)
    setError(null)
    try {
      await api.joinCompany()
      await load()
      await reload()
      // Straight into the introductions — the team is five strangers until the
      // trainee has named them.
      navigate('/joining')
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <Page>
        <div className="flex items-center gap-2 text-[13px] text-faint">
          <Spinner size={15} /> Loading your career…
        </div>
      </Page>
    )
  }
  if (!career) {
    return (
      <Page>
        <p className="text-[13px] text-ember-hi">{error ?? 'Could not load your career.'}</p>
      </Page>
    )
  }

  const phase = career.phases.find((p) => p.current)
  const nextRoute = PHASE_ROUTE[career.phase]

  return (
    <Page className="pb-12">
      <PageHead eyebrow={career.company ? career.company.name : 'No company yet'} title="Your journey">
        {career.admin
          ? 'Six steps. Demo mode has opened all of them: tap any step to go straight there.'
          : 'Six steps, each opened by doing well in the one before.'}
      </PageHead>

      {/* one action, always */}
      <Card hot className="mb-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ember">
          Where you are
        </p>
        <p className="mt-1.5 font-display text-[17px] font-semibold">{phase?.name}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-dim">{phase?.goal}</p>

        {(error || jumpError) && <p className="mt-3 text-[12.5px] text-ember-hi">{error || jumpError}</p>}

        {career.phase === 'joining' ? (
          <Button size="lg" className="mt-4 w-full" onClick={join} disabled={busy}>
            {busy ? <Spinner size={16} /> : null} Join {career.company?.name ?? 'the company'}
            <IconArrowRight size={17} />
          </Button>
        ) : nextRoute ? (
          <Button as={Link} to={nextRoute} size="lg" className="mt-4 w-full">
            {career.phase === 'gd'
              ? 'Go to the group discussion'
              : career.phase === 'interview'
                ? 'Go to the interview'
                : career.phase === 'offer'
                  ? 'See your offer'
                  : career.phase === 'fulltime'
                    ? 'Go to the office'
                    : 'Go to the office'}
            <IconArrowRight size={17} />
          </Button>
        ) : (
          <p className="mt-3 text-[12.5px] leading-relaxed text-faint">
            This phase is not built yet — it is next on the list.
          </p>
        )}
      </Card>

      <Link to="/company" className="card card-tap mb-5 flex items-center gap-3.5 p-5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ember/50 text-ember-hi">
          <IconBuilding size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-faint">Your target</span>
          {career.company ? (
            <>
              <span className="block truncate font-display text-[16.5px] font-semibold">{career.company.name}</span>
              <span className="block truncate text-[12.5px] text-dim">
                {career.track ? `${career.track.title} · ${band(career.track.ctc)}` : career.role?.name}
              </span>
            </>
          ) : (
            <>
              <span className="block font-display text-[16.5px] font-semibold">Pick a company</span>
              <span className="block text-[12.5px] text-dim">Infosys and TCS come with a full prep guide.</span>
            </>
          )}
        </span>
        <IconArrowRight size={17} className="shrink-0 text-faint" />
      </Link>

      <SectionLabel>The six steps</SectionLabel>
      <Card className="mb-5 overflow-hidden">
        <JourneyPath
          nodes={career.phases.map((p) => {
            const done = p.reached && !p.current
            const route = PHASE_ROUTE[p.id]
            return {
              id: p.id,
              title: p.name,
              sub: p.current ? p.goal : p.tagline,
              state: done ? 'done' : p.current ? 'current' : career.admin ? 'open' : 'locked',
              icon: PHASE_ICON[p.id] ?? IconBriefcase,
              tag: p.current ? 'You are here' : jumping === p.id ? 'Opening…' : undefined,
              // The current step opens its page. With demo mode on, any other
              // step moves the career there first, then opens it.
              onClick: p.current
                ? route && p.id !== 'joining'
                  ? () => navigate(route)
                  : undefined
                : career.admin
                  ? () => jump(p.id)
                  : done && route && p.id !== 'joining'
                    ? () => navigate(route)
                    : undefined,
            }
          })}
        />
      </Card>

      {career.phase === 'internship' && (
        <Card className="mb-5">
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-faint">
              Internship level
            </p>
            <span className="stat text-[15px] font-bold">
              {career.internship.level}
              <span className="text-faint"> / {career.internship.end}</span>
            </span>
          </div>
          {career.band && (
            <p className="mt-1.5 text-[13px] text-ember-hi">
              {career.band.name} — {career.band.brief}
            </p>
          )}
          <p className="mt-2 text-[12.5px] leading-relaxed text-faint">
            A level scored 5 or better advances you. Level {career.internship.end} is the job offer.
          </p>
        </Card>
      )}

      {career.phase === 'internship' && career.review && <ReviewCard career={career} />}

      {career.admin && <AdminPanel career={career} onChanged={load} />}

      <SectionLabel
        right={
          <span className="text-[12px] text-faint">
            {career.badges.earned} of {career.badges.list.length} badges
          </span>
        }
      >
        Professional attributes
      </SectionLabel>
      <AttributePanel attributes={career.attributes} professionalIndex={career.professionalIndex} />

      {career.challenge && (
        <Card hot className="mt-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ember">
            Development challenge
          </p>
          <p className="mt-1.5 font-display text-[15.5px] font-semibold">
            {career.challenge.name} · {career.challenge.value}
            <span className="ml-2 text-[12.5px] font-normal text-faint">
              {career.challenge.tier}
            </span>
          </p>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-dim">
            {career.challenge.challenge}
          </p>
          <Button
            as={Link}
            to={`/quest/${career.challenge.trackId}`}
            variant="quiet"
            size="sm"
            className="mt-3.5"
          >
            Take it on <IconArrowRight size={15} />
          </Button>
        </Card>
      )}

      <p className="mt-4 text-center text-[12px] leading-relaxed text-faint">
        These are not XP. They go down when you handle something badly, and they decide which
        situations the app puts you in next.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button as={Link} to="/people" variant="quiet" className="w-full">
          <IconUser size={16} /> People
        </Button>
        <Button as={Link} to="/badges" variant="quiet" className="w-full">
          <IconCheck size={16} /> Badges
        </Button>
        {career.joinedAt && (
          <Button as={Link} to="/office" variant="quiet" className="col-span-2 w-full">
            <IconBriefcase size={16} /> The office
          </Button>
        )}
        {(career.phase === 'offer' || career.phase === 'fulltime') && (
          <Button as={Link} to="/offer" variant="quiet" className="col-span-2 w-full">
            <IconCheck size={16} /> Your offer
          </Button>
        )}
      </div>
    </Page>
  )
}
