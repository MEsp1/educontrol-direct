import { Outlet, NavLink } from 'react-router-dom';
import { useOwnerLayoutData } from '@/hooks/useOwnerLayoutData';
import UserMenu from '@/components/UserMenu';
import ApperIcon from '@/components/ApperIcon';
import { ErrorBoundary } from '@/components/ui/error-boundary';
export default function OwnerLayout() {
  const { navItems, navGroups, displayName, initials } = useOwnerLayoutData();
  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="flex min-h-screen flex-col border-r border-sidebar-border bg-sidebar">
        <div className="flex h-20 items-center gap-3 border-b border-sidebar-border px-6">
          <div className="brand-mark grid h-10 w-10 place-items-center rounded-md bg-primary text-lg font-bold text-primary-foreground">E</div>
          <div><p className="brand-mark text-lg font-bold">EduControl</p><p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Gestión escolar</p></div>
        </div>
        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Plataforma</p>
          <nav className="space-y-1">
            {(navGroups?.length ? navGroups.flatMap((group) => group.items ?? []) : navItems ?? []).map((item) => (
              <NavLink key={item.path} to={item.path} end={item.path === '/'} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isActive ? 'bg-primary text-primary-foreground' : 'text-sidebar-foreground hover:bg-sidebar-accent'}`}>
                <ApperIcon name={item.icon || 'Circle'} size={17} /><span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="mt-auto border-t border-sidebar-border p-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-secondary text-xs font-semibold">{initials || 'EC'}</div>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{displayName || 'Usuario'}</p><p className="text-xs text-muted-foreground">Espacio institucional</p></div>
          </div>
          <UserMenu />
        </div>
      </aside>
      <main className="min-w-0"><div className="mx-auto w-full max-w-[1500px] p-5 md:p-8"><ErrorBoundary><Outlet /></ErrorBoundary></div></main>
    </div>
  );
}
