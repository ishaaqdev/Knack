import { isDemo } from './settings.js'

/**
 * Open access: every phase and every level, without earning it.
 *
 * Two ways in:
 *  - an admin account, one whose email is listed in KNACK_ADMIN_EMAILS (comma
 *    separated, in server/.env);
 *  - demo mode, a machine-wide switch (see settings.js) that opens everything
 *    for every account, so the journey can be shown end to end.
 *
 * With open access all five interview rounds are open and need no mock first,
 * any internship level (5 to 30) can be played, and the career can be moved to
 * any phase. The scoring is unchanged.
 *
 * Neither is a column on purpose. Nothing a request carries can make one
 * account an admin, and demo mode is a property of the machine, not the user.
 */
export const adminEmails = () =>
  (process.env.KNACK_ADMIN_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)

const listed = (user) => !!user?.email && adminEmails().includes(String(user.email).toLowerCase())

/** True when this account has every phase and level open. */
export const isAdmin = (user) => !!user && (listed(user) || isDemo())

/** Why the account has open access, for the label the client shows. */
export const accessMode = (user) => (listed(user) ? 'admin' : user && isDemo() ? 'demo' : null)

/** Express guard for open-access-only routes. */
export function requireAdmin(req, res, next) {
  if (!isAdmin(req.user)) return res.status(403).json({ error: 'This needs demo mode or an admin account.' })
  next()
}
