import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Link } from 'react-router-dom';
import ApperIcon from '@/components/ApperIcon';
import { StatsSkeleton } from '@/components/PageSkeleton';
export const route = { path: '/', layout: 'owner', access: 'authenticated' };
export const nav = { icon: 'LayoutDashboard', label: 'Resumen', order: 1, profiles: null };
const FIELDS = ['Name', 'status_c'];
export default function Home() {
  const { data: students, loading: studentsLoading } = useFetch(() => sdk.table('students_c').select(FIELDS).fetch().then((r) => { if (!r.success) throw new Error(r.message); return r.data; }), []);
  const { data: teachers, loading: teachersLoading } = useFetch(() => sdk.table('teachers_c').select(FIELDS).fetch().then((r) => { if (!r.success) throw new Error(r.message); return r.data; }), []);
  const { data: groups, loading: groupsLoading } = useFetch(() => sdk.table('groups_c').select(FIELDS).fetch().then((r) => { if (!r.success) throw new Error(r.message); return r.data; }), []);
  const { data: subjects, loading: subjectsLoading } = useFetch(() => sdk.table('subjects_c').select(FIELDS).fetch().then((r) => { if (!r.success) throw new Error(r.message); return r.data; }), []);
  const { data: attendance } = useFetch(() => sdk.table('attendance_c').select(['Name', 'date_c', 'status_c']).fetch().then((r) => { if (!r.success) throw new Error(r.message); return r.data; }), []);
  const { data: grades } = useFetch(() => sdk.table('grades_c').select(['Name', 'score_c', 'status_c']).fetch().then((r) => { if (!r.success) throw new Error(r.message); return r.data; }), []);
  const metrics = [
    { label: 'Alumnos activos', value: students?.length ?? 0, icon: 'GraduationCap', hint: 'Expedientes registrados' },
    { label: 'Docentes', value: teachers?.length ?? 0, icon: 'Users', hint: 'Personal académico' },
    { label: 'Grupos', value: groups?.length ?? 0, icon: 'PanelsTopLeft', hint: 'Grupos escolares' },
    { label: 'Materias', value: subjects?.length ?? 0, icon: 'BookOpen', hint: 'Oferta académica' },
  ];
  const loading = studentsLoading || teachersLoading || groupsLoading || subjectsLoading;
  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-7 md:flex-row md:items-end">
        <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">Centro de operaciones</p><h1 className="text-3xl font-bold md:text-4xl">Resumen escolar<span className="text-highlight">.</span></h1><p className="mt-2 max-w-xl text-sm text-muted-foreground">Toda la operación académica, en un solo lugar.</p></div>
        <div className="rounded-md border border-border bg-card px-4 py-3 text-sm"><p className="text-xs text-muted-foreground">Ciclo escolar</p><p className="font-semibold">2026 – 2027</p></div>
      </header>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? <StatsSkeleton count={4} /> : metrics.map((metric) => <article key={metric.label} className="border border-border bg-card p-5"><div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{metric.label}</p><ApperIcon name={metric.icon} size={18} className="text-primary" /></div><p className="metric-value my-3 text-5xl font-bold tracking-tight">{metric.value.toString().padStart(2, '0')}</p><p className="text-xs text-muted-foreground">{metric.hint}</p></article>)}
      </section>
      <section className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <article className="border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4"><div><h2 className="text-lg font-semibold">Actividad académica</h2><p className="text-xs text-muted-foreground">Registros disponibles del ciclo</p></div><span className="rounded-sm bg-secondary px-2 py-1 text-xs">Actualizado</span></div>
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="rounded-md bg-surface-tint p-4"><p className="text-xs uppercase tracking-wider text-muted-foreground">Registros de asistencia</p><p className="metric-value my-2 text-4xl font-bold">{attendance?.length ?? 0}</p><p className="text-xs text-muted-foreground">Sesiones capturadas</p></div>
            <div className="rounded-md bg-surface-tint p-4"><p className="text-xs uppercase tracking-wider text-muted-foreground">Calificaciones</p><p className="metric-value my-2 text-4xl font-bold">{grades?.length ?? 0}</p><p className="text-xs text-muted-foreground">Evaluaciones registradas</p></div>
          </div>
          <div className="border-t border-border p-5"><p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Accesos frecuentes</p><div className="grid gap-2 sm:grid-cols-2">
            {[['/students','Registrar alumno'],['/attendance','Tomar asistencia'],['/grades','Capturar calificaciones'],['/reports','Ver reportes']].map(([path,label]) => <Link key={path} to={path} className="flex items-center justify-between rounded-md border border-border p-3 text-sm transition-colors hover:bg-accent">{label}<ApperIcon name="ArrowUpRight" size={16} /></Link>)}
          </div></div>
        </article>
        <article className="flex flex-col justify-between border border-border bg-primary p-6 text-primary-foreground"><div><div className="mb-8 inline-flex rounded-md border border-primary-foreground/20 p-3"><ApperIcon name="School" size={24} /></div><p className="text-xs uppercase tracking-[0.2em] opacity-70">EduControl · Plataforma</p><h2 className="mt-3 text-2xl font-semibold leading-snug">La información escolar, conectada.</h2><p className="mt-3 text-sm leading-relaxed opacity-80">Administra expedientes, grupos y resultados académicos con un flujo claro y centralizado.</p></div><div className="mt-10 border-t border-primary-foreground/20 pt-4 text-xs opacity-70">Un solo espacio para toda tu comunidad educativa.</div></article>
      </section>
    </div>
  );
}
