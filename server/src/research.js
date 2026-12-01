/**
 * Company research: how Infosys and TCS hire, run a discussion, interview, and
 * pay their freshers.
 *
 * Source: the team's research report, "Infosys & TCS Simulation Blueprint"
 * (2026). Two of its statements were checked and corrected here:
 *  - Infosys's values are known as C-LIFE (the report called them C-I-V-E-S;
 *    the five values it listed are the C-LIFE ones).
 *  - The Tata Group's current values are Integrity, Responsibility,
 *    Excellence, Pioneering and Unity. The report listed an older set with
 *    "Understanding" in place of "Pioneering".
 * The report's headcount and revenue were older than the figures already in
 * companies.js, so those are not repeated here. Its 1994 incorporation date
 * for TCS could not be confirmed and is left out.
 *
 * Interview questions are kept word for word, because a student practising for
 * a named company should hear the question the way it is asked there. Each one
 * is filed under the Knack round whose job it matches.
 *
 * Package ranges are what the report found for recent campus hiring. They
 * change every year, and the app says so wherever it shows them.
 */

const INFOSYS = {
  source: 'Knack research report, Infosys and TCS (2026)',
  history: [
    {
      label: 'Founded',
      text: 'Started on 2 July 1981 in Pune by N. R. Narayana Murthy and six co-founders, with about US$250 of capital. Moved its headquarters to Bengaluru in 1983.',
    },
    {
      label: 'Known for',
      text: 'The Global Delivery Model: splitting a project between the client’s site and development centres in India, which changed how software outsourcing was done.',
    },
    { label: 'Scale', text: 'Over three lakh people in more than 50 countries.' },
  ],
  values: {
    name: 'C-LIFE',
    items: ['Client Value', 'Leadership by Example', 'Integrity and Transparency', 'Fairness', 'Excellence'],
  },
  culture: 'Highly structured, process-driven and meritocratic.',
  decisions:
    'Hierarchical but analytical. Decisions lean on numbers, compliance and structured risk checks, so an argument with data behind it travels further than an opinion.',
  learning:
    'New hires are trained in large batches at the Global Education Centre in Mysuru before they are put on a project.',

  gd: {
    format: 'Groups of 8 to 10 candidates, 15 minutes in all.',
    stages: [
      { name: 'Prepare', minutes: 2, what: 'Read the topic and plan your first point.' },
      { name: 'Discuss', minutes: 10, what: 'The open discussion.' },
      { name: 'Summarise', minutes: 3, what: 'One nominated speaker pulls the discussion together.' },
    ],
    rubric: [
      { name: 'Initiation', what: 'Opens or reframes the topic with a clear structure.' },
      { name: 'Constructive collaboration', what: 'Builds on other people’s points instead of shouting over them.' },
      { name: 'Active listening', what: 'Acknowledges the opposing view before answering it.' },
      { name: 'Summarising', what: 'Pulls the discussion together at the end.' },
    ],
    penalty: 'Interrupting aggressively, or dominating without substance, gets a candidate rejected on the spot.',
    topics: [
      {
        id: 'infy-genai-entry',
        text: 'Generative AI: will it replace entry-level software engineering roles?',
        category: 'Technology',
        frame:
          'Code assistants now write much of the routine code a fresher used to be hired for. The question is whether that removes the entry-level job or changes what it is, and who trains the next set of seniors if it goes.',
      },
      {
        id: 'infy-cloud-onprem',
        text: 'Cloud migration or on-premises: which carries the bigger security risk?',
        category: 'Technology',
        frame:
          'Moving to the cloud hands part of security to a provider; staying in-house keeps control, and keeps the cost and the skills problem too. Most firms run both, so the argument is about where the risk is easier to manage.',
      },
      {
        id: 'infy-open-source',
        text: 'Open-source software or proprietary enterprise stacks?',
        category: 'Technology',
        frame:
          'Open source is free to adopt and costly to support; a vendor stack is the reverse. The real question is who answers the phone when it breaks in production.',
      },
      {
        id: 'infy-hybrid-health',
        text: 'Hybrid work: good or bad for employee mental health and innovation?',
        category: 'Society',
        frame:
          'Hybrid work removed the commute and, for many people, the line between work and home. Whether it helps depends on who you ask and how far into their career they are.',
      },
      {
        id: 'infy-digital-divide',
        text: 'How do we bridge the digital divide in rural education?',
        category: 'Society',
        frame:
          'Devices and connectivity have spread faster than teachers trained to use them. Is the gap about hardware, about material in the right language, or about people?',
      },
      {
        id: 'infy-gig-vs-corporate',
        text: 'Gig work or a traditional corporate job: which is the better start in India?',
        category: 'Society',
        frame:
          'Gig work offers flexibility and fast entry; a salaried job offers protection and a ladder. The question is which should be the default for a young graduate.',
      },
    ],
  },

  hr: {
    looksFor: 'adaptability, cultural fit, stability and integrity',
    expects: 'STAR answers: the Situation, your Task, the Action you took, and the Result.',
    categories: [
      { id: 'A', name: 'Background and motivation' },
      { id: 'B', name: 'Flexibility, compliance and relocation' },
      { id: 'C', name: 'Situational and behavioural stress tests' },
    ],
    questions: [
      { cat: 'A', round: 3, text: 'Walk me through your resume, highlighting a project where you faced a major technical hurdle and how you resolved it.' },
      { cat: 'A', round: 1, text: 'Why Infosys specifically over other product or service enterprises? What do you know about our Mysuru training model?' },
      { cat: 'A', round: 2, text: 'Describe a time when you had a major disagreement with a project teammate. How did you resolve it professionally?' },
      { cat: 'B', round: 5, text: 'Are you completely comfortable relocating to any global delivery centre (Bengaluru, Pune, Hyderabad, Chennai, etc.) based on business requirements?' },
      { cat: 'B', round: 5, text: 'Our projects involve 24/7 rotational shifts and client-facing calls across US and European time zones. Are you prepared for this schedule?' },
      { cat: 'B', round: 5, text: 'Are you willing to sign a 12-month service agreement or undergo intensive foundational training before project allocation?' },
      { cat: 'C', round: 4, text: 'If a client rejects your code deployment 2 hours before the deadline, citing unexpected requirements, what is your immediate response?' },
      { cat: 'C', round: 2, text: 'What is your greatest professional failure, and what specific corrective steps did you take afterward?' },
      { cat: 'C', round: 5, text: 'Where do you see your technical and leadership trajectory in the next 3 to 5 years?' },
    ],
  },

  tracks: [
    {
      id: 'se',
      title: 'Systems Engineer',
      short: 'SE',
      about: 'Core IT development, application maintenance and enterprise support.',
      gate: 'Standard campus hiring through InfyTQ or the NQT.',
      ctc: { min: 3.6, max: 4.0 },
    },
    {
      id: 'dse',
      title: 'Digital Specialist Engineer',
      short: 'DSE',
      about: 'An advanced technical role in cloud, full-stack development and digital transformation.',
      gate: 'A higher-tier assessment than the standard route.',
      ctc: { min: 6.5, max: 8.0 },
    },
    {
      id: 'pp',
      title: 'Power Programmer',
      short: 'PP',
      about: 'The top software engineering track, for the strongest coders.',
      gate: 'HackWithInfy or advanced hackathons.',
      ctc: { min: 9.5, max: 11.0 },
    },
  ],
}

const TCS = {
  source: 'Knack research report, Infosys and TCS (2026)',
  history: [
    { label: 'Founded', text: 'Began in 1968 as a division of Tata Sons, and led India’s entry into global IT services.' },
    {
      label: 'Growth',
      text: 'Grew through steady execution, long client partnerships and very large delivery centres around the world. Listed on the stock exchanges in 2004.',
    },
    { label: 'Scale', text: 'The largest private-sector employer of IT professionals in India, with over six lakh people.' },
  ],
  values: {
    name: 'Tata values',
    items: ['Integrity', 'Responsibility', 'Excellence', 'Pioneering', 'Unity'],
  },
  culture: 'Built on the Tata Group’s values, with weight on stability, reliability and social responsibility.',
  decisions:
    'Formal, consensus-driven and careful about risk. Long-term client trust and security come before quick experiments.',
  learning: null,

  gd: {
    format:
      'Not always a classic GD: often a communication round with email writing plus an extempore or a short group discussion, testing clarity, grammar and concise business English.',
    stages: null,
    rubric: [
      { name: 'Polite demeanour', what: 'Respectful in tone, even while disagreeing.' },
      { name: 'Clear speech', what: 'Easy to follow, at a pace others can keep up with.' },
      { name: 'Plain language', what: 'Avoids piling on jargon.' },
      { name: 'Logical structure', what: 'A point, a reason, an example.' },
      { name: 'Respect for peers', what: 'Lets others finish and answers what they actually said.' },
    ],
    penalty: 'Aggressive dominance is marked down.',
    topics: [
      {
        id: 'tcs-perfection',
        text: 'Is perfection an enemy of progress?',
        category: 'Abstract',
        frame:
          'Shipping early gets feedback sooner; shipping something broken costs trust. In client work both mistakes have a price, and the argument is about which one to risk.',
      },
      {
        id: 'tcs-social-liability',
        text: 'Should social media platforms be held legally liable for misinformation?',
        category: 'Abstract',
        frame:
          'Platforms say they host speech rather than publish it. Making them liable would change what gets taken down, and who gets to decide.',
      },
      {
        id: 'tcs-cashless-seniors',
        text: 'A cashless economy: benefits and cybersecurity risks for senior citizens.',
        category: 'Business',
        frame:
          'Digital payments are faster and leave a record. They also assume a phone, a network and the confidence to spot a fraud call.',
      },
      {
        id: 'tcs-ai-healthcare',
        text: 'AI in healthcare: ethics or efficiency?',
        category: 'Business',
        frame:
          'A model can read a scan faster than a doctor. The question is who is accountable when it is wrong, and whether the patient is told a machine was involved.',
      },
    ],
  },

  hr: {
    looksFor: 'values, integrity, adaptability and clear communication',
    expects: 'Calm, structured answers with one real example each.',
    categories: [
      { id: 'A', name: 'Values and integrity' },
      { id: 'B', name: 'Adaptability and resilience' },
      { id: 'C', name: 'Career vision and closing' },
    ],
    questions: [
      { cat: 'A', round: 2, text: 'Tell me about a time when you witnessed someone behaving unethically or violating a rule. How did you handle it?' },
      { cat: 'A', round: 1, text: 'How do the Tata core values (Integrity, Excellence, Responsibility) resonate with your personal working ethics?' },
      { cat: 'A', round: 1, text: 'Why do you prefer a stable, established giant like TCS over a high-risk startup?' },
      { cat: 'B', round: 4, text: 'TCS operates across multiple domains. If you are assigned to a legacy technology support project instead of cutting-edge AI, how will you approach it?' },
      { cat: 'B', round: 2, text: 'How do you manage stress when handling multiple client deliverables with conflicting priority deadlines?' },
      { cat: 'B', round: 4, text: 'What does teamwork mean to you when working with distributed global teams across different cultures?' },
      { cat: 'C', round: 3, text: 'Can you explain your final year engineering project in 3 minutes as if explaining it to a non-technical client?' },
      { cat: 'C', round: 5, text: 'Do you have any questions for me regarding company policies, shift timings, or training schedules?' },
    ],
  },

  tracks: [
    {
      id: 'ninja',
      title: 'Ninja Cadre (ASE-T)',
      short: 'Ninja',
      about: 'Entry-level foundational IT training and core service delivery.',
      gate: 'The National Qualifier Test (NQT).',
      ctc: { min: 3.36, max: 3.6 },
    },
    {
      id: 'digital',
      title: 'Digital Cadre',
      short: 'Digital',
      about: 'Advanced digital engineering projects.',
      gate: 'A high score in the NQT.',
      ctc: { min: 7.0, max: 7.5 },
    },
    {
      id: 'prime',
      title: 'Prime Cadre',
      short: 'Prime',
      about: 'Top-tier engineering roles.',
      gate: 'Competitive programmers and hackathon winners.',
      ctc: { min: 9.0, max: 11.0 },
    },
  ],
}

export const RESEARCH = { infosys: INFOSYS, tcs: TCS }

/** Roles that hire into an engineering track. Product and HR roles do not. */
export const TRACK_ROLES = ['swe', 'data', 'qa']

export const researchFor = (companyId) => RESEARCH[companyId] ?? null

export function tracksFor(companyId, roleId) {
  const r = researchFor(companyId)
  if (!r?.tracks || (roleId && !TRACK_ROLES.includes(roleId))) return []
  return r.tracks
}

export const trackFor = (companyId, roleId, trackId) =>
  tracksFor(companyId, roleId).find((t) => t.id === trackId) ?? null

/**
 * The company's own interview question for a round, if it has one. Rotates
 * with the number of times the round has been run, so a retake hears the next
 * one rather than the same one again.
 */
export function companyQuestionFor(companyId, level, seed = 0) {
  const hr = researchFor(companyId)?.hr
  if (!hr) return null
  const pool = hr.questions.filter((q) => q.round === level)
  if (!pool.length) return null
  const q = pool[seed % pool.length]
  const cat = hr.categories.find((c) => c.id === q.cat)
  return { text: q.text, category: cat?.name ?? null }
}

/** The company's discussion topics, rotated and avoiding recent ones. */
export function companyTopic(companyId, n = 0, avoidTexts = []) {
  const topics = researchFor(companyId)?.gd?.topics
  if (!topics?.length) return null
  // Once every company topic has come up recently, hand back to the general
  // list rather than repeat one.
  const fresh = topics.filter((t) => !avoidTexts.includes(t.text))
  if (!fresh.length) return null
  return fresh[n % fresh.length]
}

/** What the discussion page shows about this company's format and marking. */
export function gdNoteFor(companyId, companyName) {
  const gd = researchFor(companyId)?.gd
  if (!gd) return null
  return { company: companyName, format: gd.format, stages: gd.stages, rubric: gd.rubric, penalty: gd.penalty }
}

/* ------------------------------------------------------ rubric check ---- */

const SUMMARY = /\b(to sum|summar|pull (it|this|that) together|overall|so far we|we (all )?agree|to conclude|in short|common ground|where we (have )?landed)/i
const STRUCTURE = /\b(first(ly)?|second(ly)?|two things|three things|on one hand|because|for example|for instance|which means)\b/i
const ACK = /\b(i see|fair point|i agree|you'?re right|i hear|that'?s true|granted|building on|as \w+ (said|mentioned)|good point)\b/i
const PEOPLE = /\b(Rohit|Anjali|Vikram|Sneha|Imran)\b/
const RUDE = /\b(nonsense|ridiculous|stupid|shut up|you don'?t know|rubbish|that'?s absurd)\b/i
const JARGON = /\b(synerg\w*|leverag\w*|paradigm\w*|bandwidth|circle back|value[- ]add\w*|ecosystem\w*|disrupt\w*)\b/gi

const sentences = (t) => t.split(/(?<=[.!?])\s+/).filter(Boolean)
const words = (t) => (t.match(/\S+/g) ?? []).length

/**
 * A plain check of what the trainee said against the company's own rubric.
 *
 * It reads the words, not the argument, so it is a mirror and not a grade: it
 * shows which of the things the evaluators listen for were visibly there. The
 * grade itself comes from the assessor.
 */
export function rubricCheck(companyId, { transcript = [], contributions = [] }) {
  const rubric = researchFor(companyId)?.gd?.rubric
  if (!rubric) return null
  const said = contributions.map((c) => c.text)
  const all = said.join(' ')
  const total = transcript.length || 1
  const first = contributions[0]
  const last = contributions.at(-1)
  const avgSentence = said.length
    ? sentences(all).reduce((s, x) => s + words(x), 0) / Math.max(1, sentences(all).length)
    : 0
  const jargon = (all.match(JARGON) ?? []).length
  const built = said.filter((t) => ACK.test(t) || PEOPLE.test(t)).length

  const checks = {
    Initiation: () =>
      first && first.after / total <= 0.4 && STRUCTURE.test(first.text)
        ? [true, 'You came in early with a structured point.']
        : first && first.after / total <= 0.4
          ? [false, 'You came in early, but without a clear structure. Try “two things matter here...”.']
          : [false, 'You entered late. Open or reframe the topic in the first few turns.'],
    'Constructive collaboration': () =>
      said.length && built / said.length >= 0.5
        ? [true, 'Most of what you said built on someone else’s point.']
        : [false, 'Name the person and the point you are building on before adding yours.'],
    'Active listening': () =>
      ACK.test(all) ? [true, 'You acknowledged another view before answering it.'] : [false, 'Acknowledge the opposing view first: “Fair point, but...”.'],
    Summarising: () =>
      last && last.after / total >= 0.6 && SUMMARY.test(last.text)
        ? [true, 'You pulled the discussion together at the end.']
        : [false, 'Offer the summary at the close: what the room agreed and what it did not.'],
    'Polite demeanour': () =>
      said.length && !RUDE.test(all) ? [true, 'Your tone stayed respectful.'] : [false, 'Keep the tone respectful even while disagreeing.'],
    'Clear speech': () =>
      said.length && avgSentence <= 24
        ? [true, 'Your sentences were short enough to follow.']
        : [false, 'Shorter sentences. One idea each.'],
    'Plain language': () =>
      said.length && jargon <= 1 ? [true, 'You kept the jargon down.'] : [false, 'Cut the buzzwords and say the plain thing.'],
    'Logical structure': () =>
      STRUCTURE.test(all) ? [true, 'Your points had a reason or an example behind them.'] : [false, 'Give each point a reason and an example: point, because, for example.'],
    'Respect for peers': () =>
      said.length && !RUDE.test(all) && (ACK.test(all) || PEOPLE.test(all))
        ? [true, 'You answered what others actually said.']
        : [false, 'Answer the person, by name, not just the topic.'],
  }

  return rubric.map((r) => {
    const [met, note] = said.length ? (checks[r.name]?.() ?? [false, '']) : [false, 'You did not speak, so none of this was visible.']
    return { name: r.name, met, note }
  })
}
