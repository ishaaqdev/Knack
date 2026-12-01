import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useKnack } from '../store/useKnack'
import { api } from '../lib/api'
import { Button, Card, Page, PageHead, Pill, SectionLabel, Spinner } from '../components/primitives'
import { CompanyFile } from '../components/CompanyFile'
import { IconArrowRight } from '../components/Icons'
import { band, stepIndex } from '../lib/journey'
import { cx } from '../lib/ui'

/**
 * The company: who you are preparing for.
 *
 * Before one is chosen this is the picker. After, it is that company's file,
 * with a way back to the picker until the day you join.
 */

const TRACK_ROLES = ['swe', 'data', 'qa']

function Picker({ career, onDone, onCancel }) {
  const companies = career.companies
  const researched = companies.filter((c) => c.researched)
  const real = companies.filter((c) => c.real && !c.researched)
  const invented = companies.filter((c) => !c.real)

  const [companyId, setCompanyId] = useState(career.company?.id ?? researched[0]?.id ?? companies[0].id)
  const [roleId, setRoleId] = useState(career.role?.id ?? 'swe')
  const [trackId, setTrackId] = useState(career.track?.id ?? null)
  const [customName, setCustomName] = useState('')
  const [profile, setProfile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const selected = companies.find((c) => c.id === companyId)
  const tracks = TRACK_ROLES.includes(roleId) ? (profile?.research?.tracks ?? []) : []
  const track = tracks.find((t) => t.id === trackId) ?? tracks[0] ?? null

  useEffect(() => {
    let live = true
    setProfile(null)
    api
      .companyProfile(companyId)
      .then((p) => live && setProfile(p))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [companyId])

  async function save() {
    setBusy(true)
    setError(null)
    try {
      await api.chooseCompany(companyId, roleId, selected?.real ? '' : customName, track?.id)
      await onDone()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const row = (c) => (
    <button
      key={c.id}
      type="button"
      onClick={() => {
        setCompanyId(c.id)
        setTrackId(null)
      }}
      className={cx(
        'w-full rounded-tile border-2 px-4 py-3 text-left transition-colors',
        companyId === c.id ? 'border-ember bg-ember/12' : 'border-line hover:border-ember'
      )}
    >
      <p className="flex flex-wrap items-center gap-2 text-[14.5px] font-bold">
        {c.name}
        {c.researched && (
          <Pill active dot={false}>
            Full prep guide
          </Pill>
        )}
      </p>
      <p className="mt-0.5 text-[12.5px] leading-relaxed text-dim">{c.blurb}</p>
    </button>
  )

  return (
    <div className="space-y-5">
      <Card>
        <p className="font-display text-[18px] font-semibold">1. Pick a company</p>
        <p className="mt-1 text-[13px] leading-relaxed text-dim">
          Infosys and TCS come with their real discussion topics, HR questions and fresher pay. The others have a profile and
          the usual hiring steps.
        </p>
        <div className="mt-4 space-y-4">
          <div>
            <SectionLabel>Full prep guide</SectionLabel>
            <div className="grid gap-2.5 sm:grid-cols-2">{researched.map(row)}</div>
          </div>
          <details className="group">
            <summary className="cursor-pointer list-none text-[12.5px] font-bold text-dim hover:text-text">
              <span className="group-open:hidden">Show {real.length + invented.length} more companies</span>
              <span className="hidden group-open:inline">Hide the other companies</span>
            </summary>
            <div className="mt-3 space-y-4">
              <div>
                <SectionLabel>Other real companies</SectionLabel>
                <div className="grid gap-2.5 sm:grid-cols-2">{real.map(row)}</div>
              </div>
              <div>
                <SectionLabel>Invented, for playing it loose</SectionLabel>
                <div className="grid gap-2.5 sm:grid-cols-2">{invented.map(row)}</div>
              </div>
            </div>
          </details>
        </div>
      </Card>

      <Card>
        <p className="font-display text-[18px] font-semibold">2. Pick a role</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {career.roles.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRoleId(r.id)}
              className={cx(
                'rounded-full border-2 px-3.5 py-1.5 text-[13px] font-bold transition-colors',
                roleId === r.id ? 'border-ember bg-ember/15 text-ember-hi' : 'border-line text-dim hover:border-ember'
              )}
            >
              {r.name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-faint">{career.roles.find((r) => r.id === roleId)?.blurb}</p>

        {selected && !selected.real && (
          <div className="mt-4">
            <SectionLabel>Name it yourself (optional)</SectionLabel>
            <input
              value={customName}
              maxLength={40}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder={selected.name}
              className="w-full rounded-xl border-2 border-line bg-surface px-3.5 py-2.5 text-[15px] outline-none focus:border-ember"
            />
          </div>
        )}
      </Card>

      {tracks.length > 0 && (
        <Card>
          <p className="font-display text-[18px] font-semibold">3. Pick a track</p>
          <p className="mt-1 text-[13px] leading-relaxed text-dim">
            {selected?.name} hires freshers into tracks. Your offer at the end lands inside the track’s pay range.
          </p>
          <div className="mt-3 space-y-2.5">
            {tracks.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTrackId(t.id)}
                className={cx(
                  'w-full rounded-tile border-2 px-4 py-3 text-left transition-colors',
                  track?.id === t.id ? 'border-ember bg-ember/12' : 'border-line hover:border-ember'
                )}
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-[14.5px] font-bold">{t.title}</span>
                  <span className="stat shrink-0 text-[14px] font-bold text-ember-hi">{band(t.ctc)}</span>
                </span>
                <span className="mt-0.5 block text-[12.5px] leading-relaxed text-dim">{t.about}</span>
                <span className="mt-0.5 block text-[11.5px] text-faint">Way in: {t.gate}</span>
              </button>
            ))}
          </div>
        </Card>
      )}

      {error && <p className="text-[12.5px] text-ember-hi">{error}</p>}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button size="lg" className="w-full sm:flex-1" onClick={save} disabled={busy}>
          {busy ? <Spinner size={15} /> : null}
          Aim for {selected?.name}
          {track ? ` · ${track.short}` : ''}
        </Button>
        {onCancel && (
          <Button size="lg" variant="ghost" className="w-full sm:w-auto" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>

      <SectionLabel>About {selected?.name}</SectionLabel>
      <Card>
        {profile ? (
          <CompanyFile key={companyId} profile={profile} roleId={roleId} trackId={track?.id} />
        ) : (
          <div className="flex items-center gap-2 text-[13px] text-faint">
            <Spinner size={14} /> Pulling up the company file…
          </div>
        )}
      </Card>
    </div>
  )
}

export function Company() {
  const reload = useKnack((s) => s.load)
  const [career, setCareer] = useState(null)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(false)

  const load = useCallback(async () => {
    try {
      setCareer(await api.career())
    } catch (e) {
      setError(e.message)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (!career) {
    return (
      <Page>
        {error ? (
          <p className="text-[13px] text-ember-hi">{error}</p>
        ) : (
          <div className="flex items-center gap-2 text-[13px] text-faint">
            <Spinner size={15} /> Loading…
          </div>
        )}
      </Page>
    )
  }

  const canChange = stepIndex(career.phase) <= stepIndex('joining')
  const picking = !career.company || editing

  if (picking) {
    return (
      <Page className="pb-12">
        <PageHead eyebrow="Your target" title="Where are you applying?">
          This decides the group discussion topics, the interview questions, who you work with and the offer at the end. You
          can change it until the day you join.
        </PageHead>
        <Picker
          career={career}
          onCancel={career.company ? () => setEditing(false) : null}
          onDone={async () => {
            await load()
            await reload()
            setEditing(false)
          }}
        />
      </Page>
    )
  }

  const p = career.companyProfile
  return (
    <Page className="pb-12">
      <PageHead
        eyebrow="Your target"
        title={p?.full ?? career.company.name}
        right={
          canChange ? (
            <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
              Change
            </Button>
          ) : null
        }
      >
        {career.role?.name}
        {career.track ? ` · ${career.track.title} track, ${band(career.track.ctc)}` : ''}
      </PageHead>

      {!p?.research && (
        <Card className="mb-5">
          <p className="text-[13px] leading-relaxed text-dim">
            Infosys and TCS have a full prep guide: their discussion topics, HR questions and fresher pay.{' '}
            {canChange && (
              <button type="button" className="font-bold text-ember-hi hover:underline" onClick={() => setEditing(true)}>
                Switch to one
              </button>
            )}
          </p>
        </Card>
      )}

      <Card>
        <CompanyFile profile={p} roleId={career.role?.id} trackId={career.track?.id} />
      </Card>

      <Link to="/career" className="card card-tap mt-5 flex items-center gap-3 p-5">
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[15.5px] font-semibold">Back to your journey</span>
          <span className="mt-0.5 block text-[12.5px] text-dim">Everything here feeds the steps you play.</span>
        </span>
        <IconArrowRight size={17} className="shrink-0 text-faint" />
      </Link>
    </Page>
  )
}
