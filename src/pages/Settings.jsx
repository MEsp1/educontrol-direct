import { useProfile } from '@/hooks/useProfile';
import { PROFILES } from '@/services/userPermissions';
import ApperIcon from '@/components/ApperIcon';
export const route = { path: '/settings', layout: 'owner', access: 'authenticated' };
export const nav = { icon: 'Settings2', label: 'Configuración', order: 9, profiles: null };
export default function Settings() {
  const { profile, hasProfile } = useProfile();
  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <header><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Administración</p><h1 className="mt-2 text-3xl font-bold">Configuración<span className="text-highlight">.</span></h1><p className="mt-2 text-sm text-muted-foreground">Preferencias generales y estructura de acceso de EduControl.</p></header>
      <section className="border border-border bg-card p-6"><div className="flex items-center gap-3"><div className="rounded-md bg-brand-pale p-3 text-primary"><ApperIcon name="School" size={20} /></div><div><h2 className="font-semibold">Institución educativa</h2><p className="text-xs text-muted-foreground">Datos generales del espacio escolar</p></div></div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">Nombre del sistema</p><p className="mt-1 font-semibold">EduControl</p></div><div><p className="text-xs text-muted-foreground">Ciclo escolar predeterminado</p><p className="mt-1 font-semibold">2026 – 2027</p></div><div><p className="text-xs text-muted-foreground">Almacenamiento objetivo</p><p className="mt-1 font-semibold">MongoDB Atlas</p></div><div><p className="text-xs text-muted-foreground">Tecnologías de aplicación</p><p className="mt-1 font-semibold">React + Node.js</p></div></div>
      </section>
      <section className="border border-border bg-card p-6"><div className="flex items-center justify-between"><div><h2 className="font-semibold">Perfiles de acceso</h2><p className="mt-1 text-xs text-muted-foreground">Estructura de permisos prevista para la institución.</p></div><ApperIcon name="ShieldCheck" size={20} className="text-primary" /></div>
        <div className="mt-5 divide-y divide-border">{PROFILES.map((item) => <div key={item.name} className="flex items-start gap-3 py-4"><div className="rounded-md bg-secondary p-2"><ApperIcon name={item.name === 'Admin' ? 'Shield' : item.name === 'Teacher' ? 'Presentation' : item.name === 'Student' ? 'GraduationCap' : 'ClipboardList'} size={17} /></div><div><p className="text-sm font-semibold">{item.label}</p><p className="mt-1 text-xs text-muted-foreground">{item.description}</p></div></div>)}</div>
        <p className="mt-4 rounded-md bg-warning-soft p-3 text-xs leading-relaxed text-warning-foreground">Los perfiles describen la matriz funcional prevista. La app requiere conectar y validar el backend y la autenticación antes de utilizar expedientes reales.</p>
      </section>
      {hasProfile && <p className="text-xs text-muted-foreground">Perfil de sesión detectado: {profile?.name || 'Sin perfil asignado'}.</p>}
    </div>
  );
}
