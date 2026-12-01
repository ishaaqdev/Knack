import { db } from './db.js'

/**
 * Server-wide switches that have to survive a restart.
 *
 * Knack runs on the trainee's own machine, one server to one person, so a
 * setting here is the trainee's setting. Kept in the database rather than in
 * `.env` because someone on a train with no signal should be able to flip this
 * from the app, not from a text editor.
 *
 * The statements are prepared on first use, not at import: admin.js reads the
 * demo switch, and db.js imports admin.js, so this module is loaded while
 * db.js is still being set up.
 */

let stmts = null
const q = () =>
  (stmts ??= {
    get: db.prepare('SELECT value FROM app_settings WHERE key = ?'),
    put: db.prepare(
      `INSERT INTO app_settings (key, value, updatedAt) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updatedAt = excluded.updatedAt`
    ),
  })

export const getSetting = (key, fallback = null) => q().get.get(key)?.value ?? fallback
export const setSetting = (key, value) => q().put.run(key, String(value), new Date().toISOString())

const TRUE = /^(1|true|yes|on)$/i
const FALSE = /^(0|false|no|off)$/i

/** Set in the environment, the app cannot undo it: that is the point of setting it there. */
export const offlineLockedByEnv = () => TRUE.test(process.env.KNACK_OFFLINE ?? '')

/**
 * Offline means no request leaves this machine. Not "try the model and fall
 * back" — the model is never asked, so nothing is sent, nothing waits on a
 * timeout, and a trainee on a flaky connection gets the same speed every time.
 */
export const isOffline = () => offlineLockedByEnv() || TRUE.test(getSetting('offline', ''))

/* ------------------------------------------------------------ demo mode --- */

/**
 * Demo mode opens every phase and every level for every account on this
 * machine, so the whole journey can be shown in one sitting: all five
 * interview rounds with no mock first, any internship level, the offer and
 * full-time. Nothing is faked: the scores, feedback and attributes are the
 * real ones, only the gates are open.
 *
 * It is on by default, because this build is shown far more often than it is
 * used for a full placement season. Switch it off in Profile, or pin it either
 * way with KNACK_DEMO=1 or KNACK_DEMO=0 in server/.env.
 */
export const demoLockedByEnv = () => {
  const v = process.env.KNACK_DEMO ?? ''
  return TRUE.test(v) || FALSE.test(v)
}

export function isDemo() {
  const env = process.env.KNACK_DEMO ?? ''
  if (TRUE.test(env)) return true
  if (FALSE.test(env)) return false
  return !FALSE.test(getSetting('demo', '1'))
}

export function settingsStatus() {
  return {
    offline: isOffline(),
    lockedByEnv: offlineLockedByEnv(),
    hasKey: !!process.env.OPENROUTER_API_KEY,
    demo: isDemo(),
    demoLockedByEnv: demoLockedByEnv(),
  }
}

/** Kept for older callers. */
export const offlineStatus = settingsStatus
