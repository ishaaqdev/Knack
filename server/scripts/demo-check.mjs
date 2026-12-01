/**
 * Checks demo mode and the Infosys / TCS research against a running server.
 *
 *   node scripts/demo-check.mjs [baseUrl]
 *
 * Run the server offline with demo mode on and its own database, so nothing
 * is sent anywhere and the real database is not touched:
 *
 *   KNACK_DB=/tmp/knack-check.db KNACK_OFFLINE=1 KNACK_DEMO=1 PORT=5196 node src/index.js
 *
 * It signs in with the demo button, plays a group discussion and a round as
 * the demo account, jumps through every step, and checks that the company's
 * topics, questions, rubric and pay band turn up where they should. Exits
 * non-zero on the first failure.
 */

const base = process.argv[2] ?? 'http://127.0.0.1:5196'
let cookie = ''
let failed = 0

async function call(method, path, body) {
  const res = await fetch(`${base}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const set = res.headers.getSetCookie?.() ?? []
  if (set.length) cookie = set.map((c) => c.split(';')[0]).join('; ')
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data }
}

function check(label, ok, detail = '') {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${label}${detail ? `  (${detail})` : ''}`)
  if (!ok) failed++
}

/* ------------------------------------------------------------ demo sign-in */

let r = await call('GET', '/auth/me')
check('signed out, demo offered', r.status === 200 && r.data.demo === true, JSON.stringify(r.data))

r = await call('POST', '/auth/demo')
check('demo sign-in', r.status === 200 && r.data.user?.onboarded, r.data.error ?? r.status)
check('demo account has open access', r.data.user?.admin === true && r.data.user?.access === 'demo')
check('demo account aims at Infosys, SE track', r.data.user?.sim?.companyId === 'infosys' && r.data.user?.sim?.track === 'se')

/* ------------------------------------------------------- company research */

r = await call('GET', '/career/companies/infosys')
const infy = r.data.research
check('Infosys profile has research', !!infy, r.status)
check('Infosys values are C-LIFE', infy?.values?.name === 'C-LIFE' && infy.values.items.length === 5)
check('Infosys GD has 3 stages, 15 minutes', infy?.gd?.stages?.reduce((s, x) => s + x.minutes, 0) === 15)
check('Infosys has 9 HR questions', infy?.hr?.questions?.length === 9)
check('Infosys tracks SE/DSE/PP', infy?.tracks?.map((t) => t.id).join() === 'se,dse,pp')

r = await call('GET', '/career/companies/tcs')
const tcs = r.data.research
check('TCS values are the current Tata five', tcs?.values?.items.join() === 'Integrity,Responsibility,Excellence,Pioneering,Unity')
check('TCS tracks Ninja/Digital/Prime', tcs?.tracks?.map((t) => t.id).join() === 'ninja,digital,prime')

r = await call('GET', '/career/companies/wipro')
check('other companies have no research', r.status === 200 && r.data.research === null)

r = await call('GET', '/career')
check('picker marks the researched two', r.data.companies?.filter((c) => c.researched).map((c) => c.id).sort().join() === 'infosys,tcs')
check('career carries the track', r.data.track?.id === 'se' && r.data.tracks?.length === 3)

/* -------------------------------------------------------- the discussion */

r = await call('GET', '/gd')
check('GD page has Infosys format', r.data.company?.company === 'Infosys' && r.data.company.rubric.length === 4)

r = await call('POST', '/gd/start', {})
const topics = infy.gd.topics.map((t) => t.text)
check('GD topic comes from the Infosys bank', topics.includes(r.data.topic), r.data.topic)
const runId = r.data.runId
const lines = [
  'First, two things matter here because the cost falls on freshers. For example, training budgets shrink first.',
  'Building on what Sneha said, I agree the risk is real, but fair point from Vikram too.',
  'Building on Anjali, I see both sides and the evidence points one way.',
  'I agree with Imran that we should measure it before banning it.',
  'To sum up, we agree on fairness and we disagree on speed, so a review in six months is where we landed.',
]
let turn = { data: { closed: false } }
for (let i = 0; i < 8 && !turn.data.closed; i++) {
  turn = await call('POST', '/gd/turn', { runId, text: lines[i] ?? '' })
}
r = await call('POST', '/gd/finish', { runId })
check('GD debrief scored', Number.isFinite(r.data.score), r.data.error ?? r.status)
check('GD debrief has the rubric check', r.data.rubric?.length === 4, JSON.stringify(r.data.rubric?.map((x) => x.met)))
check('rubric: summarising seen', r.data.rubric?.find((x) => x.name === 'Summarising')?.met === true)
check('rubric: active listening seen', r.data.rubric?.find((x) => x.name === 'Active listening')?.met === true)

/* ------------------------------------------------------------- interview */

r = await call('POST', '/career/admin/phase', { phase: 'interview' })
check('jump to interview', r.status === 200 && r.data.career?.phase === 'interview', r.data.error)

r = await call('GET', '/interview')
check('interview page names Infosys', /Infosys/.test(r.data.company) && !!r.data.hr, r.data.company)

for (const level of [1, 2, 3, 4, 5]) {
  r = await call('POST', '/interview/start', { level })
  const q = r.data.questions?.[0]
  const real = infy.hr.questions.filter((x) => x.round === level).map((x) => x.text)
  check(`round ${level} opens with an Infosys question, no mock needed`, r.status === 200 && real.includes(q?.text) && !!q?.asked, q?.text?.slice(0, 60))
  check(`round ${level} still three questions`, r.data.questions?.length === 3)
}

/* ------------------------------------------------- every step, then pay */

for (const phase of ['joining', 'internship', 'offer']) {
  r = await call('POST', '/career/admin/phase', { phase })
  check(`jump to ${phase}`, r.status === 200 && r.data.career?.phase === phase, r.data.error)
}

r = await call('GET', '/offer')
const total = r.data.offer?.total
check('offer is inside the SE band', total >= 3.6 && total <= 4.0, total)
check('offer is titled Systems Engineer', r.data.offer?.title === 'Systems Engineer', r.data.offer?.title)
check('offer response carries the track', r.data.track?.min === 3.6 && r.data.track?.max === 4.0)

r = await call('POST', '/career/admin/phase', { phase: 'joining' })
r = await call('POST', '/career/company', { companyId: 'tcs', roleId: 'swe', trackId: 'digital' })
check('switch to TCS Digital', r.status === 200 && r.data.track?.id === 'digital', r.data.error)

r = await call('POST', '/career/admin/phase', { phase: 'fulltime' })
check('jump straight to full-time', r.status === 200 && r.data.career?.phase === 'fulltime', r.data.error)
check('full-time grade is the track title', r.data.user?.jobTitle === 'Digital Cadre', r.data.user?.jobTitle)
check('full-time pay inside the Digital band', r.data.user?.ctc >= 7 && r.data.user?.ctc <= 7.5, r.data.user?.ctc)

r = await call('POST', '/career/admin/phase', { phase: 'gd' })
check('back to the start', r.status === 200 && r.data.career?.phase === 'gd')

/* -------------------------------------------------------- the switch ---- */

r = await call('GET', '/settings')
check('settings report demo', r.data.demo === true && r.data.demoLockedByEnv === true)

console.log(failed ? `\n${failed} check(s) failed.` : '\nall checks passed')
process.exit(failed ? 1 : 0)
