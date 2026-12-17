import { useState } from 'react';
import {
  Activity,
  BarChart3,
  Dumbbell,
  Flame,
  Footprints,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Plus,
  PlusCircle,
  Settings,
  User,
  X,
} from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/analytics', label: 'Progress Analytics', icon: BarChart3 },
    ],
  },
  {
    title: 'Activity & Goals',
    items: [
      { to: '/add-activity', label: 'Add Activity', icon: PlusCircle },
      { to: '/activities', label: 'My Activities', icon: ListChecks },
      { to: '/steps', label: 'Steps Tracker', icon: Footprints },
      { to: '/workouts', label: 'Workout History', icon: Dumbbell },
      { to: '/calories', label: 'Calories', icon: Flame },
    ],
  },
  {
    title: 'Account',
    items: [
      { to: '/profile', label: 'My Profile', icon: User },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

const PAGE_TITLES = {
  '/dashboard': 'Performance Overview',
  '/activities': 'My Activities',
  '/add-activity': 'Log New Activity',
  '/steps': 'Steps Tracker',
  '/workouts': 'Workout History',
  '/calories': 'Calories & Energy',
  '/analytics': 'Progress Analytics',
  '/profile': 'Athlete Profile',
  '/settings': 'Preferences & Goals',
};

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout, isFirebaseConfigured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const pageTitle = PAGE_TITLES[location.pathname] || 'PulseTrack Studio';

  const SidebarContent = ({ onItemClick }) => (
    <div className="flex h-full flex-col justify-between bg-[#151821] text-zinc-100">
      <div className="overflow-y-auto">
        {/* Brand */}
        <div className="flex items-center justify-between px-4 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25">
              <Activity className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight text-white">PulseTrack</p>
              <p className="text-[11px] font-medium text-orange-400">Athletic Studio</p>
            </div>
          </div>
          {onItemClick && (
            <button
              type="button"
              onClick={onItemClick}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.08] lg:hidden"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Grouped Navigation */}
        <nav className="mt-1 space-y-5 px-3 pb-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                {group.title}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onItemClick}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${
                          isActive
                            ? 'bg-orange-500/15 text-orange-300 font-semibold'
                            : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-orange-500" />
                          )}
                          <Icon
                            className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-105 ${
                              isActive ? 'text-orange-400' : ''
                            }`}
                          />
                          <span>{item.label}</span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Footer user & logout */}
      <div className="border-t border-white/[0.08] p-3 space-y-2">
        <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.04] p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500/25 to-indigo-500/25 text-xs font-bold text-teal-300 border border-teal-400/25">
            {getInitials(user?.fullName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {user?.fullName || 'Athlete'}
            </p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isFirebaseConfigured ? 'bg-teal-400' : 'bg-orange-400'
                }`}
              />
              <span className="truncate text-[10px] text-zinc-400">
                {isFirebaseConfigured ? 'Cloud Synced' : 'Local Mode'}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/15"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f3ee] text-[#151821]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-[#232734] bg-[#151821] lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 border-r border-[#232734] bg-[#151821]">
            <SidebarContent onItemClick={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#e4e2da] bg-[#f4f3ee]/90 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-[#dcd9cf] bg-white p-2 text-[#151821] hover:bg-stone-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold tracking-tight text-[#151821]">
                {pageTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <NavLink to="/add-activity" className="btn-primary whitespace-nowrap min-h-[36px] py-1.5 px-3 text-xs">
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Quick Log</span>
            </NavLink>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-3.5 py-5 pb-24 sm:px-6 sm:py-6 lg:px-8 lg:pb-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Quick Dock */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[#e4e2da] bg-white/95 px-1 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
        {[
          { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
          { to: '/steps', label: 'Steps', icon: Footprints },
          { to: '/add-activity', label: 'Log', icon: PlusCircle, highlight: true },
          { to: '/workouts', label: 'Workouts', icon: Dumbbell },
          { to: '/analytics', label: 'Stats', icon: BarChart3 },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-semibold transition ${
                  item.highlight
                    ? 'text-orange-600'
                    : isActive
                    ? 'text-[#151821]'
                    : 'text-stone-400'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
