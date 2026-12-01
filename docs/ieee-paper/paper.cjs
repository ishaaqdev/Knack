// Content of the IEEE paper. Facts come from the repository at commit 138dfda
// (see PROJECT_RESEARCH_DOSSIER.md and the files named in comments); nothing
// here is taken from the reference paper, which supplied only the layout.
// Markup: **bold**, *italic*, _{sub}, ^{sup}, [@key] citations.

const affiliation = ['Department of Information Science', 'and Engineering', 'BGS College of Engineering and Technology', 'Bengaluru, India']

module.exports = {
  title: 'Knack: An Offline-Capable Career Simulation for Campus Placement Preparation',

  // Order confirmed by the team: the four students, then the guide.
  authors: [
    { name: 'D KARTHIK RAJ', affiliation, email: '1mp23is018@gmail.com' },
    { name: 'KIRANRAJ', affiliation, email: '1mp23is027@gmail.com' },
    { name: 'MOHAMMED ISHAAQ', affiliation, email: '1mp23is030@gmail.com' },
    { name: 'ULLAS M', affiliation, email: '1mp23is058@gmail.com' },
    { name: 'DR. CHAITRA NAVEEN', affiliation },
  ],

  abstract:
    'Campus recruitment in engineering colleges is decided largely through group discussions and interviews, yet students rarely rehearse these conversations under realistic conditions: a discussion needs several partners, an interview needs someone familiar with the employer, and most preparation material does not respond to the learner. This paper presents Knack, a web-based career simulation that takes a single student through six gated phases: a group discussion, five interview rounds, joining a team, an internship from level 5 to level 30, an offer with negotiation, and full-time promotion. A phase opens only when scored performance clears a threshold. Each interview round is preceded by a mock test whose options are explained after answering and whose answer key never leaves the server, and a five-member discussion panel sets its pressure from the student’s recorded confidence while a rule-based reader reports the mood of the room. Language-model calls are optional: each has a local question bank, script or rubric as a fallback, so the complete path runs offline with all data in a local SQLite database. The prototype, built with React, Express and SQLite, passes 37 of 37 offline end-to-end checks and answers seven measured endpoints with median latencies of 0.6–1.0 ms on one machine. In a seeded simulation of 2,000 synthetic learners per policy, its question selection serves 41% fewer already-mastered items than an unseen-first baseline without improving simulated learning. A scripted 211-step play-through reached promotion and exposed six defects, which were then fixed. Effects on real students remain to be measured.',

  keywords: 'career simulation, placement preparation, group discussion, mock interview, gamification, spaced practice, large language models, offline-first software',

  body: ({ heading, subheading, para, bullets, figure, equation, table, AlignmentType: A }) => [
    /* ---------------------------------------------------------------- I -- */
    heading(1, 'Introduction'),
    para('Campus recruitment gives many engineering students their first experience of being assessed in conversation. After a written screening, candidates commonly face a leaderless group discussion, a format long used to observe how people contribute to and influence a group [@bass], followed by one or more interviews, whose reliability depends on how structured they are [@levashina]. Both reward a skill that is learned mainly by practice, and practice is exactly what is difficult to arrange: a discussion requires several willing participants, and a realistic interview requires an interviewer who has read the student’s résumé and knows how the employer hires.'),
    para('Psychological research explains why such rehearsal matters. Interview anxiety can be measured and is associated with poorer interview performance [@mccarthy], coaching is associated with higher interview scores [@maurer], and successful experience of a task, termed mastery experience, is the strongest source of self-efficacy [@bandura]. Question lists and recorded videos provide content but not the experience of answering under mild pressure, while a generic chat session responds to the student but does not by itself keep a record of earlier practice, stand in for a discussion panel, or work without a network connection and an available model.'),
    para('Knack is a single-player simulation built around these observations. Rather than offering isolated drills, it models the path from the first group discussion to a full-time role as a sequence of phases, each opened by demonstrated performance. The system teaches before it tests, adapts pressure and question selection to the individual, remembers the student and the simulated colleagues across sessions, and continues to work when no network or language model is available. The main contributions of this work are:'),
    ...bullets([
      'a six-phase career simulation in which every phase is opened by a scored competency gate rather than by accumulated points;',
      'a mock-before-interview design in which each option is explained after it is chosen while the scoring key stays on the server;',
      'a solo group-discussion room with five profiled panelists, pressure calibrated to the student’s confidence, and a deterministic room-mood reader;',
      'a persistent workplace model with named colleagues, delayed consequences and ten professional attributes that can fall as well as rise;',
      'an offline-first architecture in which every language-model call has a local fallback, and an evaluation that reports functional, timing, simulation and play-through results, including negative findings.',
    ]),
    para('Section II reviews related work. Section III states the problem and the objectives, Section IV describes the design and Section V the implementation. Section VI presents and discusses the results, and Sections VII and VIII give the conclusion and the future scope.'),

    /* --------------------------------------------------------------- II -- */
    heading(2, 'Literature Review'),
    para('Hoque et al. (2013) [@hoque] developed MACH, a virtual agent that conducts mock interviews and gives feedback on facial expressions, prosody and speaking rate; in their evaluation, participants who practiced with MACH showed improved interview performance as rated by career counselors. Anderson et al. (2013) [@anderson] described TARDIS, a serious-game framework in which virtual recruiters coach young job seekers using social signal processing. Both systems show that learners accept a simulated interviewer, but both center on a single interviewer, rely on audio-visual sensing and end with the interview; neither rehearses the group discussion or the employer-specific context of campus recruitment.'),
    para('Research on interviews indicates what practice should contain. Maurer et al. (1998) [@maurer] found that coaching was related to better performance in situational employment interviews, and Levashina et al. (2014) [@levashina] reviewed evidence that structured interviews, with standard questions and anchored rating scales, are more reliable and valid than unstructured ones. McCarthy and Goffin (2004) [@mccarthy] developed a multidimensional measure of interview anxiety and reported its negative relationship with interview performance, while Bandura (1977) [@bandura] identified mastery experience as the most influential source of self-efficacy. Bass (1954) [@bass] reviewed the leaderless group discussion as an assessment method. These studies describe what a training tool should provide, namely structured, repeated and low-stakes success, but they do not provide such a tool.'),
    para('Feedback must be designed with care. Hattie and Timperley (2007) [@hattie] model effective feedback as answering where the learner is going, how they are going and what to do next, and the meta-analysis of Kluger and DeNisi (1996) [@kluger] found that over one third of feedback interventions reduced performance, particularly when the feedback drew attention to the self rather than to the task. Knack therefore comments on the response and names a next step instead of judging the student.'),
    para('Hamari et al. (2014) [@hamari] reviewed empirical studies of gamification and found mostly positive effects that depended on context and on the users, and the meta-analysis of Sailer and Homner (2020) [@sailerhomner] reported small positive effects of gamification on cognitive, motivational and behavioral learning outcomes. Connolly et al. (2012) [@connolly] found that computer and serious games were most often associated with knowledge acquisition and with affective and motivational outcomes. For a placement simulator this suggests that the rule that opens each level matters more than decorative rewards.'),
    para('Roediger and Karpicke (2006) [@roediger] showed that retrieval practice through testing improves long-term retention more than restudy, and the review of Cepeda et al. (2006) [@cepeda] established that distributing practice across sessions improves recall. Learner models such as Bayesian knowledge tracing [@corbett] and the half-life regression model of Settles and Meeder (2016) [@settles] estimate what a learner knows in order to schedule practice, but both need response data to fit their parameters. Knack instead uses transparent heuristic weights that need no fitted parameters and can be shown to the student.'),
    para('Large language models can generate varied scenarios and dialogue. Park et al. (2023) [@park] showed that agents equipped with memory, reflection and planning produce believable social behavior, and Kasneci et al. (2023) [@kasneci] discussed the opportunities and risks of such models in education. Their limitations are also documented: generated text can contain hallucinated content [@ji], and models used as judges show position, verbosity and self-enhancement biases [@zheng]. Knack therefore uses a model only as an optional generator and keeps scoring keys and fallback rubrics in its own code.'),
    para('Kleppmann et al. (2019) [@kleppmann] argued for local-first software that works offline and keeps data under the user’s control, a property that matters for students whose network access is unreliable. For reading a discussion, Russell’s circumplex model [@russell] organizes affect along valence and arousal, and rule-based methods such as VADER [@hutto] estimate sentiment transparently from lexicons, although cues such as irony remain difficult for them.'),
    para('In summary, the reviewed work addresses separate parts of placement preparation: a single interviewer, the psychology of anxiety and feedback, game design, practice scheduling, language generation and offline software. The authors are not aware of a system that combines solo group-discussion practice, company-aware interview practice, history-based adaptation, workplace progression and fully offline operation in one application. Knack is designed to fill this gap; whether the combination improves preparation is the subject of planned work (Section VIII).'),

    /* -------------------------------------------------------------- III -- */
    heading(3, 'Problem Statement'),
    para('Engineering students preparing for campus recruitment need repeated practice in group discussions, interviews and early workplace conversations, with feedback that refers to their own answers and with progress that persists between sessions. Commonly available material, such as question lists, videos and generic mock-interview or chat tools, does not let a student rehearse the whole path from the first discussion to the workplace, applies the same difficulty to every student and, where a language model is involved, depends on a network connection and a model quota that may not be available.'),
    para('The problem addressed in this work is therefore to build a single-user simulation that (i) rehearses the placement path in order, (ii) teaches before it tests, (iii) calibrates pressure and question selection to the individual student, (iv) remembers the student and the simulated colleagues, and (v) remains fully usable, with all student data stored locally, when no network or model is available, while keeping the scoring logic on the server so that answers cannot be obtained before responding.'),
    heading(0, 'Objectives'),
    para('The objectives implemented in the analyzed version of the software are as follows:', { tight: true }),
    ...bullets([
      'To implement a six-phase career simulation in which each phase opens only after a scored gate is cleared.',
      'To precede every interview round with an explained mock test and to keep the round locked until its mock is complete.',
      'To provide a discussion room with five profiled panelists whose pressure follows the student’s confidence, together with a deterministic reader of the room’s mood.',
      'To model the workplace with persistent colleagues, delayed consequences and ten attributes that change only with a stated reason.',
      'To personalize practice from the student’s profile, optional résumé and GitHub portfolio, and practice history.',
      'To give every model call a local fallback so that the complete path works offline.',
      'To verify functional behavior, response time and fallback behavior with reproducible scripts.',
    ]),
    para('A pilot study with students, which is needed to test whether the simulation improves preparation, is planned and is not part of the results reported here.'),

    /* --------------------------------------------------------------- IV -- */
    heading(4, 'Design Technique'),
    para('The design follows a small set of principles: competence rather than points opens a phase; the student is taught before being tested; pressure rises with demonstrated competence; feedback addresses the response and names one next step [@hattie; @kluger]; simulated people are consistent and remember; and every quantity the system holds about the student is visible and computed by plain arithmetic. The following design techniques were used.'),

    subheading('1. System Architecture'),
    para('Knack uses a layered client–server design (Fig. 1). A React single-page client renders the phase pages, the level map, the characters and the room-mood view, and accepts typed or spoken answers through the browser’s Web Speech API [@webspeech]. It exchanges JSON with an Express server bound to the loopback interface. Route handlers check the session, the profile and the phase gate before delegating to domain engines, which own the scoring logic and the answer keys. All state is held in an embedded SQLite database. A model layer may call free-tier models through OpenRouter [@openrouter]; when it does not, local content answers instead.'),
    ...figure('fig1-architecture.png', 242, 'Fig. 1. System Architecture of the Proposed System'),

    subheading('2. Career Phases and Competency Gates'),
    para('Before the first phase the student chooses a company and a role from sixteen company profiles, thirteen modeled on employers in the Indian market and three fictional; the openings shown are simulated. The career then proceeds through six phases (Fig. 2). The group discussion is cleared at a score of 6/10. Each of the five interview rounds asks three questions and is cleared at 6/10, and a round can be started only after its mock is complete. Joining introduces five colleagues whom the student names. The internship runs from level 5 to level 30 in three difficulty bands, and a level is earned only when its score is at least 5/10, so attendance alone does not advance the student. Reaching level 30 opens a performance review and an offer, after which a five-grade ladder governs promotion. Experience points, streaks and 24 badges are recorded for motivation but never open a phase.'),
    ...figure('fig2-phases.png', 242, 'Fig. 2. Career Phases and the Gate That Opens Each Phase'),

    subheading('3. Personalization and Question Selection'),
    para('Onboarding records the student’s year of study, branch, target role, experience, preferred work setting, focus areas and self-rated confidence, from which ten professional attributes are seeded. An optional résumé (PDF, DOCX or TXT) and a public GitHub username add a portfolio summary to the prompts. Each mock draws five questions from a hand-written bank of 84 items. Every option carries a score of 9, 6, 3 or 1, which the client receives, with an explanation, only after the student has answered. Questions are drawn without replacement with probability proportional to a weight *w*(*q*) built from a bonus *b*(*q*):', { tight: true }),
    ...equation(({ mr, MathRoundBrackets }) => [mr('b'), new MathRoundBrackets({ children: [mr('q')] }), mr('=2u+1.5m+0.3r−0.8g−0.6f+1.5k')]),
    ...equation(({ mr, fn, MathRoundBrackets }) => [mr('w'), new MathRoundBrackets({ children: [mr('q')] }), mr('='), fn('max', [mr('0.15, 1+b'), new MathRoundBrackets({ children: [mr('q')] })])]),
    para('where *u* = 1 if item *q* has never been served; *m* = 1 if it was last answered with a score of 3 or less more than 12 h ago, and *r* = 1 for such a miss within 12 h; *g* = 1 if its last score was 9; *f* = 1 if it was served within the last 6 h; *k* = 1 if its topic is one of the student’s weak topics; and each indicator is 0 otherwise. Unseen items are thus preferred, missed items return after an interval in line with spaced and retrieval practice [@cepeda; @roediger], recently mastered items are set aside, and the random draw prevents two students with the same history from receiving identical sequences.', { indent: 0 }),

    subheading('4. Group-Discussion Panel and Room Mood'),
    para('The discussion room contains five panelists with distinct profiles, who speak in turn and react to the student. The pressure of the panel is set from the student’s confidence and communication attributes,', { tight: true }),
    ...equation(({ mr, frac, sub }) => [mr('ν='), frac([sub('a', 'conf'), mr('+'), sub('a', 'comm')], [mr('2')])]),
    para('giving a gentle panel when *ν* < 42, a tough panel when *ν* > 66 and a steady one otherwise; the reason is shown to the student. The mood of the room is read without a model from the last six turns, along two axes of Russell’s circumplex [@russell] together with a measure of cohesion:', { indent: 0, tight: true }),
    ...equation(({ mr, sub }) => [mr('T=15+16'), sub('n', 'c'), mr('+4'), sub('n', 'q'), mr('−9'), sub('n', 'w'), mr('−8'), sub('n', 'b')]),
    ...equation(({ mr, sub }) => [mr('W=35+14'), sub('n', 'w'), mr('+14'), sub('n', 'b'), mr('−9'), sub('n', 'c')]),
    ...equation(({ mr, sub, MathRoundBrackets }) => [mr('E=25+8n+5'), sub('n', 'q'), mr('+'), new MathRoundBrackets({ children: [mr('ℓ−12')] })]),
    para('where *n*_{c}, *n*_{w} and *n*_{b} count turns that match lexicons of clashing, warm and bridging phrases, *n*_{q} counts question marks, *n* is the number of turns in the window and *ℓ* their mean length in words; each value is clipped to [0, 100]. The room is labeled heated when *T* ≥ 66, tense when *T* ≥ 45 and *E* ≥ 55, warm when *W* ≥ 62, lively when *E* ≥ 62, flat when *E* < 38, and calm otherwise.', { indent: 0 }),

    subheading('5. Workplace, Attributes and Offer'),
    para('Each workday consists of three timed beats, a message, a conversation or a decision, with one of five persistent colleagues whose relationship values and memories are stored. Notable decisions are scheduled to return as consequences two or three levels later, and from the third day the simulated company itself changes every third day through promotions, transfers and new joiners. An outcome with score *s* on the 1–10 scale changes the attributes exercised by the situation:', { tight: true }),
    ...equation(({ mr, sub, frac }) => [sub('Δ', '1'), mr('='), frac([mr('s−5.5')], [mr('1.8')]), mr(',   '), sub('Δ', 'j'), mr('=0.6'), sub('Δ', '1')]),
    para('for the primary attribute and for each secondary attribute *j* respectively; interview debriefs use similar divisors. Every change is clipped to ±5 points and logged with its source and reason, so attributes can fall as well as rise. At level 30 a review aggregates four competencies, each the mean of two attributes, and the offer multiplier is', { indent: 0, tight: true }),
    ...equation(({ mr, frac }) => [mr('M′=1+0.55'), frac([mr('A−50')], [mr('100')]), mr('+'), frac([mr('L−5.5')], [mr('20')]), mr('+'), frac([mr('R−50')], [mr('250')])]),
    ...equation(({ mr, fn }) => [mr('M='), fn('min', [mr('1.35, '), fn('max', [mr('0.78, M′')])]), mr(',   C=BM')]),
    para('where *A* is the mean attribute value, *L* the mean level score, *R* the mean relationship value, *B* a base package that depends on the type of company and the role, and *C* the offered cost to company. The student may negotiate at most twice. In the full-time phase, promotion from grade *i* to *i* + 1 requires a role-specific number of levels since joining, a leadership value of at least 45 + 10*i* and a mean attribute value of at least 55 + 5*i*.', { indent: 0 }),

    subheading('6. Offline-First Model Layer'),
    para('Every operation that can use a language model, including scenario generation and evaluation, interview questions and debriefs, discussion turns and debriefs, workday beats, reviews and negotiation replies, has a local counterpart (Fig. 3). Prompts combine a bounded profile brief, the learner context and a scenario shape sampled from 18,480 combinations of counterpart, medium, trigger and pressure, so that variety is enforced by construction rather than requested from the model. The model chain is walked under a per-request limit of 8–30 s and a per-task budget of 45–70 s, and it stops at the first rate-limit response. A failure, an unusable reply or an enabled offline switch sends the request to the local bank, script or rubric. The offline rubrics for open answers, interview debriefs and discussions cap their scores at 7 because they measure only length, specificity and structure. Every string returned by a model passes through a post-filter that removes stock phrasing before a person reads it.'),
    ...figure('fig3-pipeline.png', 242, 'Fig. 3. Processing of a Model Request with Local Fallback'),

    subheading('7. Data Model'),
    para('The SQLite store runs in write-ahead-logging mode with foreign keys enforced. Its 20 tables hold accounts and sessions, attempts, learner context and training statistics, mock, interview and discussion runs, attributes with their change log, characters and their events, consequences, workdays, company events, offers, badges and application settings. Migrations only add columns or tables, so existing rows are preserved, and an alternative database path can be supplied for testing.'),

    /* ---------------------------------------------------------------- V -- */
    heading(5, 'Implementation'),
    para('Knack is written in JavaScript (ES modules) as separate client and server packages; the source code, scripts and measurement outputs are available in the project repository [@repo]. The client uses React 19 with Vite 7, Tailwind CSS 4, React Router 7, Framer Motion and Zustand. Fonts are bundled so that the interface renders without network access, and characters are drawn as parametric SVG. The server uses Node.js with Express 5 and better-sqlite3 and binds to 127.0.0.1 on port 5190 by default; a production build can also serve the client from the same port.'),
    para('Passwords are hashed with scrypt [@scrypt] and session tokens are stored only as hashes. Route guards reject requests that skip onboarding, a mock or a phase. Mock options are shuffled for each run, and the server returns an option’s score and explanation only after the choice has been recorded; repeated submissions of the same answer are idempotent. Résumé files are parsed on the server and a distilled summary is used in prompts, and the GitHub reader uses the public API with an optional token. Table I summarizes the main modules.'),
    ...table('Main Modules of the Implementation', ['Module', 'Responsibility'], [
      ['Authentication and profile', 'Sign-up, sessions, onboarding, résumé and GitHub intake'],
      ['Personalization', 'Learner context, training statistics, weighted selection'],
      ['Mock and interview', '84-item bank, mocks, five rounds, rubrics, debriefs'],
      ['Group discussion', 'Panel, pressure, room mood, scripted and generated turns'],
      ['Career and company', 'Phase gates, 16 company profiles, simulated openings'],
      ['Workplace', 'Workdays, colleagues, relationships, consequences, company events'],
      ['Attributes and rewards', 'Ten attributes with logged reasons, XP, streaks, 24 badges'],
      ['Offer and promotion', 'Review, offer, negotiation, five-grade ladders'],
      ['Model client and fallback', 'Model chain, local content, post-filter, offline switch'],
      ['Database', 'SQLite schema, indexes, additive migrations'],
    ], { widths: [34, 66] }),
    para('Standalone scripts support the evaluation. A smoke script exercises the API against a running offline server, a measurement script times endpoints and reports bundle sizes, a selection simulator runs the production selection code against synthetic learners, and a play-through script drives one account through every phase while capturing screens. No test framework or continuous-integration service is used. Measurements were taken on a laptop with an Intel Core Ultra 9 285H processor (16 threads) and 63 GB of RAM, running Windows (build 10.0.26200) and Node.js 24.18.0. The server comprises 14,163 lines of source code and the client 10,319; the production client bundle is 574 kB of JavaScript (171 kB compressed with gzip) and 52 kB of CSS (10 kB compressed), with 176 kB of fonts.'),

    /* --------------------------------------------------------------- VI -- */
    heading(6, 'Results'),
    para('The results are of four kinds: functional checks, timing, a synthetic simulation and a scripted play-through, together with two small tests of individual components. None of them involves students, and none should be read as evidence of a learning gain.'),

    subheading('1. Functional Verification'),
    para('The smoke script performs 37 checks covering sign-up and onboarding, the company catalog and simulated openings, the discussion panel and room mood, the withholding of the mock answer key and idempotent answers, the mock-before-interview lock, training statistics, and the offline switch, including the rule that an offline mode locked by an environment variable cannot be turned off from the application. Run against a fresh database at the analyzed commit (138dfda) with the server forced offline, all 37 checks passed.'),

    subheading('2. Server Response Time'),
    para('Table II lists response times for seven endpoints, each called 200 times in sequence over the loopback interface with model calls disabled. Median times were 0.6–1.0 ms and 95th-percentile times 1.0–1.7 ms, with no errors; the largest single value, 6.1 ms, occurred when a mock answer was recorded. The local path therefore adds negligible delay. These figures do not, however, measure concurrent load, network latency or model response time.'),
    ...table('Server Response Time over 200 Sequential Calls', ['Endpoint', 'p50 (ms)', 'p95 (ms)', 'Max (ms)'], [
      ['GET /api/user', '1.0', '1.7', '2.4'],
      ['GET /api/career', '0.8', '1.3', '2.4'],
      ['GET /api/career/companies/tcs', '0.6', '1.0', '2.6'],
      ['POST /api/mock/start', '0.7', '1.3', '1.8'],
      ['POST /api/mock/answer', '0.8', '1.3', '6.1'],
      ['POST /api/gd/start', '0.8', '1.2', '1.9'],
      ['POST /api/gd/turn', '0.6', '1.1', '1.5'],
    ], { widths: [52, 16, 16, 16], align: [A.LEFT, A.CENTER, A.CENTER, A.CENTER] }),

    subheading('3. Question-Selection Simulation'),
    para('The selection rule of (1) and (2) was compared with random selection and with an unseen-first rule on 2,000 seeded synthetic learners per policy, over five rounds of four mocks drawn from a pool of 12 items per round. Each simulated learner has a latent ability per topic, and seeing an item with its explanation raises the probability of a strong answer on that item by a fraction *L* of the remaining gap. The Knack policy runs the production code on a temporary database. Table III and Fig. 4 give the main scenario, with one day between mocks and *L* = 0.35.'),
    ...table('Question Selection over 2,000 Synthetic Learners', ['Policy', 'Coverage at mock 3', 'Mastered served again', 'Missed served again', 'Mock-4 score (of 9)'], [
      ['Random', '0.801', '0.348', '0.152', '7.44'],
      ['Unseen-first', '1.000', '0.267', '0.145', '7.37'],
      ['Knack', '0.928', '0.158', '0.233', '7.31'],
    ], { widths: [24, 19, 19, 19, 19], align: [A.LEFT, A.CENTER, A.CENTER, A.CENTER, A.CENTER] }),
    para('The Knack rule served already-mastered items 41% less often than the unseen-first rule (0.158 against 0.267) and 55% less often than random selection, and it brought missed items back more often (0.233 against 0.145). It did not, however, raise the simulated score on the fourth mock (7.31 against 7.37), and the final probability of a strong answer across the pool was practically the same as under the unseen-first rule (0.752 against 0.751). The same pattern held for a slower learning rate (*L* = 0.15) and for retakes ten minutes apart. The rule therefore spends practice time more efficiently in this model, but the model cannot show a learning benefit because every item is learned at the same rate.'),
    ...figure('fig4-selection.png', 242, 'Fig. 4. Question-Selection Simulation, Main Scenario: (a) Share of Served Items Already Mastered; (b) Mean Score on the Fourth Mock'),

    subheading('4. Room-Mood Reader and Post-Filter'),
    para('The mood reader was given eight constructed transcripts (Table IV). Six were written to have an unambiguous reading, and all six were labeled as intended; in addition, addressing the student by name produced the note that the room had turned towards them, whereas a generic “you” did not. Two transcripts were written to probe known weaknesses of lexicon methods [@hutto], and both were misread: a negated disagreement raised tension to 47, and sarcastic praise was read as warm. The reader is therefore adequate for describing the room to the student, but it is not a sentiment classifier and influences nothing that is scored. In a separate test of the post-filter, all five strings written in a stock style were changed and one plain string was left unchanged.'),
    ...table('Mood Reader on Eight Constructed Transcripts', ['Transcript', 'Label', 'T', 'W', 'E'], [
      ['Two speakers clashing', 'Heated', '83', '0', '60'],
      ['Agreement and bridging', 'Warm', '0', '91', '59'],
      ['Two short lines', 'Flat', '15', '35', '31'],
      ['Empty transcript', 'Flat', '15', '35', '13'],
      ['Student addressed by name', 'Calm', '19', '35', '42'],
      ['Generic “you”', 'Flat', '15', '35', '37'],
      ['Negated disagreement', 'Flat (wrong)', '47', '17', '37'],
      ['Sarcastic praise', 'Warm (wrong)', '0', '63', '37'],
    ], { widths: [46, 24, 10, 10, 10], align: [A.LEFT, A.LEFT, A.CENTER, A.CENTER, A.CENTER] }),

    subheading('5. Model Availability and Fallback'),
    para('A one-day live probe of the free model chain, made while the project report was being prepared, found every request rate-limited, unavailable or over its time budget. All six probed tasks therefore fell back to the local path and were tagged offline. The student waited 40–60 s per step before the fallback answered but never saw an error page. This is the behavior the design anticipates, and it shows that the free model chain alone cannot be relied on; the result is specific to that day and is not a general measure of availability.'),

    subheading('6. End-to-End Play-Through'),
    para('A scripted play-through drove one account offline through every phase using the application’s API and pages: 211 steps and 457 API calls (289 from the script and 168 from the page) in 135 s, from the first discussion to a promotion. The answers were written to satisfy the rubrics and every gate was cleared at the first attempt, so the scores describe the gates rather than a student. The run produced 30 screens, four of which appear in Figs. 5 and 6, and it exposed six defects that the smoke suite did not cover (Table V). All six were fixed in the analyzed commit; the play-through has not yet been repeated after the fixes.'),
    ...table('Defects Found by the Play-Through', ['ID', 'Symptom', 'Effect'], [
      ['D1', 'Interview debrief showed the error screen', 'Debrief unreadable; results still saved'],
      ['D2', 'Review counted quest levels but not workdays', 'Offer 7.6 instead of 10.7 LPA in the run'],
      ['D3', 'A value of 90 labeled “Critical Development”', 'Wrong tier label at boundaries'],
      ['D4', 'Periodic reviews never displayed', 'Six-level reviews invisible'],
      ['D5', 'Implausible titles in company news', 'For example, a duplicated “Senior”'],
      ['D6', 'Offer title differed from accepted grade', 'Inconsistent job title'],
    ], { widths: [10, 48, 42], align: [A.CENTER, A.LEFT, A.LEFT] }),
    ...figure('fig5-screens-gd.png', 236, 'Fig. 5. Play-Through Screens: (a) Discussion Room with Room Mood and a Panelist Profile; (b) Mock Interview Option Explained after It Was Chosen'),
    ...figure('fig6-screens-work.png', 236, 'Fig. 6. Internship Screens: (a) Conversation with a Colleague at Level 14; (b) Decision at Level 25 in the Advanced Band'),

    subheading('7. Discussion'),
    para('The results support three conclusions. First, the gating, key-withholding and offline rules behave as specified at the analyzed commit, and the local path is fast enough that any delay a student experiences comes from model calls rather than from the application. Second, design choices that look sound in isolation still require end-to-end testing: the play-through found six defects that the checks had missed, one of which lowered a simulated offer by about 29%. Third, the free model chain was unreliable on the day it was probed, which confirms that the fallback path is a requirement rather than an option.'),
    para('The limitations are equally clear. No student has yet used the system in a study, so its effects on anxiety, self-efficacy and interview performance are unknown. Attribute values and rubric scores are authored heuristics that have not been validated against human raters, and the offline rubric, which rewards only length, specificity and structure, is capped for that reason. The simulation rests on an assumed learner model, and the timings come from one machine under sequential load. Finally, speech recognition is provided by the browser: Chrome and Edge may send audio to the vendor’s service even when Knack itself is offline, and Firefox does not offer the API.'),

    /* -------------------------------------------------------------- VII -- */
    heading(7, 'Conclusion'),
    para('This paper presented Knack, a career simulation that lets an engineering student rehearse the path from a group discussion, through five interview rounds and an internship, to an offer and a promotion, with every phase opened by demonstrated performance. The design teaches before it tests, calibrates discussion pressure and question selection to the individual, keeps colleagues and consequences consistent over time, and treats language models as optional by giving every call a local fallback, so that the whole path runs offline with the data held on the student’s machine.'),
    para('At the analyzed commit the prototype passed all 37 offline end-to-end checks, and its measured endpoints answered in about a millisecond. In simulation, its selection rule served 41% fewer already-mastered items than an unseen-first baseline without improving simulated learning, and a complete play-through reached promotion while exposing six defects that have since been fixed. These results show that the software behaves as designed; they do not show that it improves placement preparation, which requires a study with students.'),

    /* ------------------------------------------------------------- VIII -- */
    heading(8, 'Future Scope'),
    para('The next step is a pilot study with students. The planned design is a two-arm comparison over three weeks between Knack and self-study with question lists and videos, measuring blind-rated group-discussion and mock-interview performance, interview anxiety [@mccarthy], self-efficacy and usability with the System Usability Scale [@brooke], with voluntary participation and informed consent. Further planned features are spoken replies from the panel and the interviewer, model-based sentiment analysis for the discussion, larger question banks and company catalogs, and a native mobile application.'),
    para('The present limitations suggest further work: measuring agreement between the rubrics and human raters and checking the scores for bias across groups of students; testing usability, accessibility and voice input across browsers and devices; refreshing the company data from dated sources; load-testing a hosted multi-user deployment, which would also require a review of authentication including protection against cross-site request forgery and rate limiting; and adding the play-through to the automated checks so that defects of the kind reported here are found earlier.'),
  ],

  // IEEE style. DOIs and online sources were checked on 1 Dec. 2026.
  references: {
    bass: 'B. M. Bass, “The leaderless group discussion,” *Psychol. Bull.*, vol. 51, no. 5, pp. 465–492, 1954, doi: 10.1037/h0056881.',
    levashina: 'J. Levashina, C. J. Hartwell, F. P. Morgeson, and M. A. Campion, “The structured employment interview: Narrative and quantitative review of the research literature,” *Personnel Psychol.*, vol. 67, no. 1, pp. 241–293, 2014, doi: 10.1111/peps.12052.',
    mccarthy: 'J. McCarthy and R. Goffin, “Measuring job interview anxiety: Beyond weak knees and sweaty palms,” *Personnel Psychol.*, vol. 57, no. 3, pp. 607–637, 2004, doi: 10.1111/j.1744-6570.2004.00002.x.',
    maurer: 'T. Maurer, J. Solamon, and D. Troxtel, “Relationship of coaching with performance in situational employment interviews,” *J. Appl. Psychol.*, vol. 83, no. 1, pp. 128–136, 1998, doi: 10.1037/0021-9010.83.1.128.',
    bandura: 'A. Bandura, “Self-efficacy: Toward a unifying theory of behavioral change,” *Psychol. Rev.*, vol. 84, no. 2, pp. 191–215, 1977, doi: 10.1037/0033-295X.84.2.191.',
    hoque: 'M. E. Hoque, M. Courgeon, J.-C. Martin, B. Mutlu, and R. W. Picard, “MACH: My automated conversation coach,” in *Proc. ACM Int. Joint Conf. Pervasive and Ubiquitous Computing (UbiComp)*, 2013, pp. 697–706, doi: 10.1145/2493432.2493502.',
    anderson: 'K. Anderson *et al.*, “The TARDIS framework: Intelligent virtual agents for social coaching in job interviews,” in *Advances in Computer Entertainment (ACE 2013)*, Lecture Notes in Computer Science, vol. 8253. Cham, Switzerland: Springer, 2013, pp. 476–491, doi: 10.1007/978-3-319-03161-3_35.',
    hattie: 'J. Hattie and H. Timperley, “The power of feedback,” *Rev. Educ. Res.*, vol. 77, no. 1, pp. 81–112, 2007, doi: 10.3102/003465430298487.',
    kluger: 'A. N. Kluger and A. DeNisi, “The effects of feedback interventions on performance: A historical review, a meta-analysis, and a preliminary feedback intervention theory,” *Psychol. Bull.*, vol. 119, no. 2, pp. 254–284, 1996, doi: 10.1037/0033-2909.119.2.254.',
    hamari: 'J. Hamari, J. Koivisto, and H. Sarsa, “Does gamification work? A literature review of empirical studies on gamification,” in *Proc. 47th Hawaii Int. Conf. System Sciences (HICSS)*, 2014, pp. 3025–3034, doi: 10.1109/HICSS.2014.377.',
    sailerhomner: 'M. Sailer and L. Homner, “The gamification of learning: A meta-analysis,” *Educ. Psychol. Rev.*, vol. 32, no. 1, pp. 77–112, 2020, doi: 10.1007/s10648-019-09498-w.',
    connolly: 'T. M. Connolly, E. A. Boyle, E. MacArthur, T. Hainey, and J. M. Boyle, “A systematic literature review of empirical evidence on computer games and serious games,” *Comput. Educ.*, vol. 59, no. 2, pp. 661–686, 2012, doi: 10.1016/j.compedu.2012.03.004.',
    roediger: 'H. L. Roediger III and J. D. Karpicke, “Test-enhanced learning: Taking memory tests improves long-term retention,” *Psychol. Sci.*, vol. 17, no. 3, pp. 249–255, 2006, doi: 10.1111/j.1467-9280.2006.01693.x.',
    cepeda: 'N. J. Cepeda, H. Pashler, E. Vul, J. T. Wixted, and D. Rohrer, “Distributed practice in verbal recall tasks: A review and quantitative synthesis,” *Psychol. Bull.*, vol. 132, no. 3, pp. 354–380, 2006, doi: 10.1037/0033-2909.132.3.354.',
    corbett: 'A. T. Corbett and J. R. Anderson, “Knowledge tracing: Modeling the acquisition of procedural knowledge,” *User Model. User-Adapt. Interact.*, vol. 4, no. 4, pp. 253–278, 1994, doi: 10.1007/BF01099821.',
    settles: 'B. Settles and B. Meeder, “A trainable spaced repetition model for language learning,” in *Proc. 54th Annu. Meeting Assoc. Comput. Linguistics (ACL)*, 2016, pp. 1848–1858, doi: 10.18653/v1/P16-1174.',
    park: 'J. S. Park, J. C. O’Brien, C. J. Cai, M. R. Morris, P. Liang, and M. S. Bernstein, “Generative agents: Interactive simulacra of human behavior,” in *Proc. 36th Annu. ACM Symp. User Interface Software and Technology (UIST)*, 2023, pp. 1–22, doi: 10.1145/3586183.3606763.',
    kasneci: 'E. Kasneci *et al.*, “ChatGPT for good? On opportunities and challenges of large language models for education,” *Learn. Individ. Differ.*, vol. 103, Art. no. 102274, 2023, doi: 10.1016/j.lindif.2023.102274.',
    ji: 'Z. Ji *et al.*, “Survey of hallucination in natural language generation,” *ACM Comput. Surv.*, vol. 55, no. 12, Art. no. 248, 2023, doi: 10.1145/3571730.',
    zheng: 'L. Zheng *et al.*, “Judging LLM-as-a-judge with MT-Bench and Chatbot Arena,” in *Advances in Neural Information Processing Systems*, vol. 36, 2023, arXiv:2306.05685.',
    kleppmann: 'M. Kleppmann, A. Wiggins, P. van Hardenberg, and M. McGranaghan, “Local-first software: You own your data, in spite of the cloud,” in *Proc. ACM SIGPLAN Int. Symp. New Ideas, New Paradigms, and Reflections on Programming and Software (Onward!)*, 2019, pp. 154–178, doi: 10.1145/3359591.3359737.',
    russell: 'J. A. Russell, “A circumplex model of affect,” *J. Pers. Soc. Psychol.*, vol. 39, no. 6, pp. 1161–1178, 1980, doi: 10.1037/h0077714.',
    hutto: 'C. J. Hutto and E. Gilbert, “VADER: A parsimonious rule-based model for sentiment analysis of social media text,” in *Proc. 8th Int. AAAI Conf. Weblogs and Social Media (ICWSM)*, 2014, pp. 216–225, doi: 10.1609/icwsm.v8i1.14550.',
    webspeech: 'W3C Web Speech API Community Group, “Web Speech API,” Draft Community Group Report. Accessed: Dec. 1, 2026. [Online]. Available: https://webaudio.github.io/web-speech-api/',
    openrouter: 'OpenRouter, “OpenRouter documentation.” Accessed: Dec. 1, 2026. [Online]. Available: https://openrouter.ai/docs',
    repo: 'Knack project team, “Knack: Source code, scripts and measurements,” GitHub repository, 2026. Accessed: Dec. 1, 2026. [Online]. Available: https://github.com/ishaaqdev/Knack',
    scrypt: 'C. Percival and S. Josefsson, “The scrypt password-based key derivation function,” IETF RFC 7914, Aug. 2016, doi: 10.17487/RFC7914.',
    brooke: 'J. Brooke, “SUS: A ‘quick and dirty’ usability scale,” in *Usability Evaluation in Industry*, P. W. Jordan, B. Thomas, B. A. Weerdmeester, and I. L. McClelland, Eds. London, U.K.: Taylor & Francis, 1996, pp. 189–194.',
  },
}
