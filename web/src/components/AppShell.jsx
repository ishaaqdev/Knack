import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'
import { DemoBar } from './DemoBar'
import { IconHome, IconBranch, IconSpeech, IconBuilding, IconUser } from './Icons'
import { cx } from '../lib/ui'

/*
 * Five places, named for what they are. The journey is the app; the company
 * is who you are preparing for; practice is everything with nothing at stake,
 * the two-minute skill drills included.
 */
const NAV = [
  { to: '/dashboard', label: 'Home', Icon: IconHome },
  { to: '/career', label: 'Journey', Icon: IconBranch, also: ['/gd', '/interview', '/office', '/offer', '/joining', '/people', '/badges'] },
  { to: '/company', label: 'Company', Icon: IconBuilding },
  { to: '/practice', label: 'Practice', Icon: IconSpeech, also: ['/tracks', '/quest'] },
  { to: '/profile', label: 'Profile', Icon: IconUser },
]

const activeFor = (item, pathname, isActive) =>
  isActive || (item.also ?? []).some((p) => pathname.startsWith(p))

/** Mobile only — no sidebar anywhere, per the design constraints. */
function BottomNav() {
  const { pathname } = useLocation()
  return (
    <nav className="safe-b fixed inset-x-0 bottom-0 z-40 border-t border-hair bg-ink/92 backdrop-blur-xl md:hidden">
      <div className="mx-auto flex max-w-2xl">
        {NAV.map((item) => {
          const { to, label, Icon } = item
          return (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cx(
                'relative flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition-colors',
                activeFor(item, pathname, isActive) ? 'text-ember' : 'text-faint hover:text-dim'
              )
            }
          >
            {({ isActive }) => (
              <>
                {activeFor(item, pathname, isActive) && (
                  <span className="absolute top-0 h-0.5 w-8 rounded-full bg-ember shadow-[0_0_10px_var(--color-ember)]" />
                )}
                <Icon size={21} />
                {label}
              </>
            )}
          </NavLink>
          )
        })}
      </div>
    </nav>
  )
}

/** Top-only navigation on desktop. */
function DeskNav() {
  const { pathname } = useLocation()
  return (
    <div className="hidden border-b border-hair bg-ink md:block">
      <div className="mx-auto flex max-w-2xl gap-1 px-6">
        {NAV.map((item) => {
          const { to, label, Icon } = item
          return (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cx(
                  'flex items-center gap-2 border-b-2 px-3 py-2.5 text-[13.5px] font-semibold transition-colors',
                  activeFor(item, pathname, isActive)
                    ? 'border-ember text-text'
                    : 'border-transparent text-faint hover:text-dim'
                )
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          )
        })}
      </div>
    </div>
  )
}

export function AppShell() {
  const { pathname } = useLocation()
  // The quest and feedback flows are focus modes — nav would invite bailing out.
  // A discussion and an interview are performances — nav would invite bailing.
  const focusMode =
    pathname.startsWith('/quest') || pathname.startsWith('/feedback') || pathname.startsWith('/gd')

  return (
    <div className="min-h-dvh bg-ink">
      <Header />
      {!focusMode && <DeskNav />}
      <DemoBar />
      {/* Keyed so each route remounts and replays its own entry animation. */}
      <Outlet key={pathname} />
      {!focusMode && <BottomNav />}
    </div>
  )
}
