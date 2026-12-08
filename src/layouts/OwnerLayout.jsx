import { useMemo, useState } from 'react';
import { Outlet, NavLink, useLocation, Link } from 'react-router-dom';
import { useOwnerLayoutData } from '@/hooks/useOwnerLayoutData';
import UserMenu from '@/components/UserMenu';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import {
  Activity, BookOpen, CalendarCheck, ChartNoAxesCombined, ChevronDown,
  ChevronLeft, ChevronRight, GraduationCap, LayoutDashboard, Menu, Search,
  Settings2, Users, X, Layers3, School
} from 'lucide-react';

const ICONS = {
  LayoutDashboard, GraduationCap, Users, PanelsTopLeft: Layers3, Layers3,
  BookOpen, ClipboardCheck: CalendarCheck, ChartNoAxesColumnIncreasing: ChartNoAxesCombined,
  ChartNoAxesCombined, Activity
};

const PROFILE_LABELS = {
  admin: 'Administrador', administrator: 'Administrador', teacher: 'Docente',
  student: 'Alumno', staff: 'Control escolar'
};

function getRoleLabel(profile) {
  const normalized = String(profile ?? '').toLowerCase().replace(/_c$/, '');
  return PROFILE_LABELS[normalized] || 'Usuario';
}

export default function OwnerLayout() {
  const { navItems, navGroups, displayName, initials, user } = useOwnerLayoutData();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const currentItem = navItems.find((item) => item.to === location.pathname || (item.to !== '/' && location.pathname.startsWith(item.to)));
  const pageTitle = currentItem?.label || 'Panel de control';
  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return navItems.slice(0, 6);
    return navItems.filter((item) => item.label.toLowerCase().includes(term));
  }, [navItems, search]);

  const sidebarContent = (
    <>
      <div className={`flex h-[76px] items-center border-b border-slate-200 px-4 dark:border-slate-800 ${collapsed ? 'justify-center' : 'gap-3'}`}>
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-700 text-white shadow-sm"><School size={21} strokeWidth={2.2} /></div>
        {!collapsed && <div className="min-w-0"><p className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">EduControl</p><p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400">Gestión escolar</p></div>}
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-5">
        {!collapsed && <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Espacio de trabajo</p>}
        <nav className="space-y-1">
          {(navGroups?.length ? navGroups.flatMap((group) => group.items ?? []) : navItems ?? []).map((item) => {
            const Icon = ICONS[item.icon] || LayoutDashboard;
            return (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} title={collapsed ? item.label : undefined}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `group flex min-h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${collapsed ? 'justify-center px-0' : ''} ${isActive ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'}`}>
                <Icon size={18} strokeWidth={1.8} className="shrink-0" />
                {!collapsed && <><span className="flex-1 truncate">{item.label === 'Grupos' ? 'Grupos y materias' : item.label}</span>{item.count && <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] text-slate-500 shadow-sm dark:bg-slate-700">{item.count}</span>}</>}
              </NavLink>
            );
          })}
        </nav>
        {!collapsed && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"><Activity size={15} className="text-blue-600" /> Tu institución</div>
            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">Administra la información académica desde un solo lugar.</p>
          </div>
        )}
      </div>
      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <button type="button" onClick={() => setCollapsed((value) => !value)} className="hidden w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 lg:flex dark:hover:bg-slate-800 dark:hover:text-slate-200">
          {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /> Contraer menú</>}
        </button>
        {!collapsed && <div className="mt-2 flex items-center gap-3 rounded-xl px-2 py-2">
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{initials || 'EC'}</div>
          <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">{displayName || 'Usuario'}</p><p className="mt-0.5 text-[10px] text-slate-400">{getRoleLabel(user?.profile)}</p></div>
        </div>}
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 dark:bg-slate-950 dark:text-slate-100 lg:flex">
      <aside className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-slate-200 bg-white transition-[width] duration-200 dark:border-slate-800 dark:bg-slate-900 lg:flex ${collapsed ? 'w-[76px]' : 'w-[252px]'}`}>
        {sidebarContent}
      </aside>

      {mobileOpen && <div className="fixed inset-0 z-50 lg:hidden">
        <button aria-label="Cerrar menú" onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]" />
        <aside className="absolute inset-y-0 left-0 flex w-[280px] flex-col border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
          <div className="absolute right-3 top-5 z-10"><button onClick={() => setMobileOpen(false)} className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X size={18} /></button></div>
          {sidebarContent}
        </aside>
      </div>}

      <div className={`flex min-h-screen min-w-0 flex-1 flex-col transition-[margin] duration-200 ${collapsed ? 'lg:ml-[76px]' : 'lg:ml-[252px]'}`}>
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-7 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" aria-label="Abrir menú" onClick={() => setMobileOpen(true)} className="grid size-9 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 lg:hidden dark:border-slate-700 dark:text-slate-300"><Menu size={18} /></button>
            <div className="min-w-0"><p className="hidden text-[10px] font-semibold uppercase tracking-[.15em] text-slate-400 sm:block">EduControl / Institución</p><h1 className="truncate text-base font-semibold tracking-tight text-slate-900 dark:text-white">{pageTitle}</h1></div>
          </div>
          <div className="flex min-w-0 items-center gap-2 md:gap-3">
            <div className="relative hidden sm:block">
              <div className="flex h-10 w-[min(34vw,290px)] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 transition focus-within:border-blue-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:focus-within:bg-slate-900">
                <Search size={16} className="shrink-0 text-slate-400" />
                <input value={search} onChange={(event) => { setSearch(event.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)} onKeyDown={(event) => { if (event.key === 'Escape') setSearchOpen(false); }} placeholder="Buscar módulos..." className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400" />
                <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] text-slate-400 md:inline dark:border-slate-700 dark:bg-slate-900">⌘ K</kbd>
              </div>
              {searchOpen && <><button aria-label="Cerrar resultados" className="fixed inset-0 z-10 cursor-default" onClick={() => setSearchOpen(false)} /><div className="absolute right-0 top-12 z-20 w-full min-w-[240px] rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                <p className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{search ? 'Resultados' : 'Accesos rápidos'}</p>
                {filteredItems.length ? filteredItems.map((item) => { const Icon = ICONS[item.icon] || LayoutDashboard; return <Link key={item.to} to={item.to} onClick={() => { setSearchOpen(false); setSearch(''); }} className="flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"><Icon size={16} className="text-slate-400" />{item.label}<ChevronRight size={14} className="ml-auto text-slate-300" /></Link>; }) : <p className="px-2 py-4 text-xs text-slate-400">No se encontraron módulos.</p>}
              </div></>}
            </div>
            <span className="hidden items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-[11px] font-semibold text-blue-700 sm:inline-flex dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300"><span className="size-1.5 rounded-full bg-blue-600" />{getRoleLabel(user?.profile)}</span>
            <div className="flex items-center gap-2 border-l border-slate-200 pl-2 dark:border-slate-700"><div className="hidden text-right sm:block"><p className="max-w-32 truncate text-xs font-semibold text-slate-800 dark:text-slate-100">{displayName || 'Usuario'}</p><p className="text-[10px] text-slate-400">Cuenta activa</p></div><UserMenu /></div>
          </div>
        </header>
        <main className="min-w-0 flex-1"><div className="mx-auto w-full max-w-[1600px] p-4 md:p-7 xl:p-8"><ErrorBoundary><Outlet /></ErrorBoundary></div></main>
      </div>
    </div>
  );
}
