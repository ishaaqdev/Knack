import { useState } from 'react'
import { CompanyCard } from './CompanyCard'
import { Pill, SectionLabel } from './primitives'
import { band } from '../lib/journey'
import { cx } from '../lib/ui'

/**
 * A company's file, as tabs.
 *
 * Infosys and TCS carry a full research profile (history, values, how they run
 * a group discussion, the questions their HR rounds ask, and the fresher tracks
 * with pay). The rest have the overview only, so they show no tabs.
 */

const ROUND_NAME = { 1: 'Introduction', 2: 'Behavioural', 3: 'Your work', 4: 'Pressure', 5: 'Closing' }

const TABS = [
  ['overview', 'Overview'],
  ['culture', 'Culture'],
  ['gd', 'Group discussion'],
  ['hr', 'HR interview'],
  ['pay', 'Roles and pay'],
]

function Tabs({ value, onChange }) {
  return (
    <div role="tablist" className="-mx-1 mb-4 flex gap-1 overflow-x-auto px-1 pb-1">
      {TABS.map(([id, label]) => (
        <button
          key={id}
          role="tab"
          type="button"
          aria-selected={value === id}
          onClick={() => onChange(id)}
          className={cx(
            'shrink-0 rounded-full border-2 px-3.5 py-1.5 text-[12.5px] font-bold transition-colors',
            value === id ? 'border-ember bg-ember/15 text-ember-hi' : 'border-line text-dim hover:border-ember/60 hover:text-text'
          )}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function Overview({ profile, roleId }) {
  const r = profile.research
  return (
    <div className="space-y-5">
      <CompanyCard profile={profile} roleId={roleId} />
      {r?.history && (
        <div>
          <SectionLabel>Background</SectionLabel>
          <dl className="space-y-2.5">
            {r.history.map((h) => (
              <div key={h.label} className="flex gap-3">
                <dt className="w-20 shrink-0 text-[12px] font-extrabold uppercase tracking-[0.1em] text-faint">{h.label}</dt>
                <dd className="text-[13.5px] leading-relaxed text-dim">{h.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  )
}

function Culture({ r }) {
  return (
    <div className="space-y-5">
      <div>
        <SectionLabel>Values · {r.values.name}</SectionLabel>
        <div className="flex flex-wrap gap-1.5">
          {r.values.items.map((v) => (
            <Pill key={v} active dot={false}>
              {v}
            </Pill>
          ))}
        </div>
      </div>
      <div>
        <SectionLabel>How it works</SectionLabel>
        <p className="text-[13.5px] leading-relaxed text-dim">{r.culture}</p>
      </div>
      <div>
        <SectionLabel>How decisions get made</SectionLabel>
        <p className="text-[13.5px] leading-relaxed text-dim">{r.decisions}</p>
      </div>
      {r.learning && (
        <div>
          <SectionLabel>Training</SectionLabel>
          <p className="text-[13.5px] leading-relaxed text-dim">{r.learning}</p>
        </div>
      )}
      <p className="text-[12.5px] leading-relaxed text-faint">
        In Knack this shapes the room: the panel and the interviewer reward what these values reward.
      </p>
    </div>
  )
}

function Discussion({ gd }) {
  return (
    <div className="space-y-5">
      <div>
        <SectionLabel>Format</SectionLabel>
        <p className="text-[13.5px] leading-relaxed text-dim">{gd.format}</p>
        {gd.stages && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {gd.stages.map((s) => (
              <div key={s.name} className="rounded-tile border-2 border-hair bg-black/20 px-3 py-2.5">
                <p className="stat text-[20px] font-bold leading-none text-ember-hi">
                  {s.minutes}
                  <span className="ml-0.5 text-[11px] font-semibold text-faint">min</span>
                </p>
                <p className="mt-1 text-[12.5px] font-bold">{s.name}</p>
                <p className="mt-0.5 text-[11.5px] leading-snug text-faint">{s.what}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      <div>
        <SectionLabel>What the evaluators listen for</SectionLabel>
        <ul className="space-y-2">
          {gd.rubric.map((r) => (
            <li key={r.name} className="text-[13.5px] leading-relaxed text-dim">
              <span className="font-bold text-text">{r.name}. </span>
              {r.what}
            </li>
          ))}
        </ul>
        <p className="mt-3 rounded-tile border-2 border-ember/40 bg-ember/10 px-3.5 py-2.5 text-[13px] leading-relaxed text-ember-hi">
          {gd.penalty}
        </p>
      </div>
      <div>
        <SectionLabel>Topics asked</SectionLabel>
        <ul className="space-y-2">
          {gd.topics.map((t) => (
            <li key={t.id} className="flex items-start gap-2.5 text-[13.5px] leading-snug">
              <span className="mt-0.5 shrink-0">
                <Pill dot={false}>{t.category}</Pill>
              </span>
              <span className="text-dim">{t.text}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[12.5px] leading-relaxed text-faint">
          Your group discussion in Knack uses these topics first, and the debrief checks you against the list above.
        </p>
      </div>
    </div>
  )
}

function Hr({ hr }) {
  return (
    <div className="space-y-5">
      <p className="text-[13.5px] leading-relaxed text-dim">
        The HR rounds screen for {hr.looksFor}. <span className="font-bold text-text">{hr.expects}</span>
      </p>
      {hr.categories.map((c) => (
        <div key={c.id}>
          <SectionLabel>{c.name}</SectionLabel>
          <ul className="space-y-2.5">
            {hr.questions
              .filter((q) => q.cat === c.id)
              .map((q) => (
                <li key={q.text} className="well px-3.5 py-2.5">
                  <p className="text-[13.5px] leading-relaxed">“{q.text}”</p>
                  <p className="mt-1 text-[11.5px] font-semibold text-faint">
                    Asked in Knack’s round {q.round}: {ROUND_NAME[q.round]}
                  </p>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function Pay({ tracks, trackId }) {
  return (
    <div className="space-y-3">
      {tracks.map((t) => (
        <div
          key={t.id}
          className={cx('rounded-tile border-2 px-4 py-3', trackId === t.id ? 'border-ember bg-ember/10' : 'border-line')}
        >
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[14.5px] font-bold">
              {t.title}
              {trackId === t.id && <span className="ml-2 text-[11px] text-ember-hi">your track</span>}
            </p>
            <p className="stat shrink-0 text-[15px] font-bold text-ember-hi">{band(t.ctc)}</p>
          </div>
          <p className="mt-1 text-[13px] leading-relaxed text-dim">{t.about}</p>
          <p className="mt-1 text-[12px] text-faint">Way in: {t.gate}</p>
        </div>
      ))}
      <p className="text-[12px] leading-relaxed text-faint">
        Ranges from recent campus hiring; they change every year. In Knack your offer lands inside your track’s range, and
        where in it depends on how you did.
      </p>
    </div>
  )
}

export function CompanyFile({ profile, roleId = null, trackId = null }) {
  const [tab, setTab] = useState('overview')
  if (!profile) return null
  const r = profile.research

  if (!r) return <Overview profile={profile} roleId={roleId} />

  return (
    <div>
      <Tabs value={tab} onChange={setTab} />
      {tab === 'overview' && <Overview profile={profile} roleId={roleId} />}
      {tab === 'culture' && <Culture r={r} />}
      {tab === 'gd' && <Discussion gd={r.gd} />}
      {tab === 'hr' && <Hr hr={r.hr} />}
      {tab === 'pay' && <Pay tracks={r.tracks} trackId={trackId} />}
      <p className="mt-5 text-[11px] leading-relaxed text-faint">Source: {r.source}.</p>
    </div>
  )
}
