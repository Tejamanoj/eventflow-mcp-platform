import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  CalendarDays,
  Clock,
  LayoutDashboard,
  LogOut,
  Menu,
  PlugZap,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/events', label: 'Events', icon: CalendarDays, end: false },
  { to: '/dashboard/registrations', label: 'Registrations', icon: Users, end: false },
  { to: '/dashboard/schedule', label: 'Schedule', icon: Clock, end: false },
  { to: '/dashboard/analytics', label: 'Analytics', icon: BarChart3, end: false },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings, end: false },
];

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="bg-dot-grid min-h-screen bg-[#FFFDFD]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-rose-200/70 bg-white/85 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded-xl p-2 text-[#B84A62] hover:bg-rose-50 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border-b-4 border-[#8F3247] bg-gradient-to-b from-[#C5546D] to-[#B84A62] text-white shadow-sm">
                <PlugZap className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-extrabold tracking-tight text-[#9F3A52]">
                    EventFlow
                  </span>
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                </div>
                <span className="hidden text-[11px] font-medium text-rose-500 sm:block">
                  {user?.organization.name} · {user?.organization.plan}
                </span>
              </div>
            </div>
          </div>

          {/* Center Horizontal Pill Navigation (Desktop) */}
          <nav className="hidden items-center gap-1 rounded-2xl border border-rose-200/70 bg-[#FFF7F9] p-1 shadow-inner lg:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                      isActive
                        ? 'border-b-2 border-[#8F3247] bg-[#B84A62] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-[#9F3A52]'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right User & Live Sync & Sign out */}
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/90 px-2.5 py-1 text-[11px] font-bold text-emerald-700 md:inline-flex">
              <span className="h-2 w-2 animate-ping rounded-full bg-emerald-500" />
              Auto-Sync Live
            </div>
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-slate-800">{user?.name}</p>
              <p className="text-[11px] text-slate-500">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-3d-white inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileOpen ? (
          <nav className="border-t border-rose-100 bg-white px-4 py-3 lg:hidden">
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold ${
                        isActive
                          ? 'bg-[#B84A62] text-white'
                          : 'bg-rose-50/50 text-slate-700 hover:bg-rose-50'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </nav>
        ) : null}
      </header>

      {/* Main Content */}
      <main className="animate-enter mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
