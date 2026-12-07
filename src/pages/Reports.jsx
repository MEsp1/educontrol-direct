import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import ApperIcon from '@/components/ApperIcon';
import { StatsSkeleton } from '@/components/PageSkeleton';
export const route = { path: '/reports', layout: 'owner', access: 'authenticated' };
export const nav = { icon: 'ChartNoAxesCombined', label: 'Reportes', order: 8, profiles: null };
export default function Reports() {
  const { data: students, loading: loadingStudents } = useFetch(() => sdk.table('students_c').select(['Name', 'status_c', 'group_c']).fetch().then((r) => r.data ?? []), []);
  const { data: attendance, loading: loadingAttendance } = useFetch(() => sdk.table('attendance_c').select(['Name', 'date_c', 'status_c']).fetch().then((r) => r.data ?? []), []);
  const { data: grades, loading: loadingGrades } = useFetch(() => sdk.table('grades_c').select(['Name', 'score_c', 'status_c']).fetch().then((r) => r.data ?? []), []);
  const { data: groups } = useFetch(() => sdk.table('groups_c').select(['Name', 'capacity_c']).fetch().then((r) => r.data ?? []), []);
  const present = attendance?.filter((item) => ['Presente', 'Retardo'].includes(item.status_c)).length ?? 0;
  const attendanceRate = attendance?.length ? Math.round((present / attendance.length) * 100) : 0;
  const average = grades?.length ? grades.reduce((sum, grade) => sum + Number(grade.score_c || 0), 0) / grades.length : 0;
  const activeStudents = students?.filter((student) => student.status_c === 'Activo').length ?? 0;
  const loading = loadingStudents || loadingAttendance || loadingGrades;
  return (
    <div className="space-y-7">
      <header><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Indicadores institucionales</p><h1 className="mt-2 text-3xl font-bold">Reportes<span className="text-highlight">.</span></h1><p className="mt-2 text-sm text-muted-foreground">Lectura general del avance escolar y la operación académica.</p></header>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{loading ? <StatsSkeleton count={4} /> : [
        { label: 'Alumnos activos', value: activeStudents.toString(), icon: 'GraduationCap', note: 'Expedientes vigentes' },
        { label: 'Asistencia', value: attendanceRate + '%', icon: 'ClipboardCheck', note: 'Presente o retardo' },
        { label: 'Promedio general', value: average.toFixed(1), icon: 'Award', note: 'Escala de 0 a 10' },
        { label: 'Grupos', value: (groups?.length ?? 0).toString(), icon: 'PanelsTopLeft', note: 'Grupos registrados' },
      ].map((metric) => <article key={metric.label} className="border border-border bg-card p-5"><div className="flex justify-between"><p className="text-sm text-muted-foreground">{metric.label}</p><ApperIcon name={metric.icon} size={18} className="text-primary" /></div><p className="metric-value my-3 text-4xl font-bold">{metric.value}</p><p className="text-xs text-muted-foreground">{metric.note}</p></article>)}</section>
      <section className="grid gap-5 lg:grid-cols-2">
        <article className="border border-border bg-card p-5"><h2 className="font-semibold">Distribución de asistencia</h2><p className="mt-1 text-xs text-muted-foreground">Porcentaje calculado sobre los registros disponibles.</p><div className="my-7 flex items-end gap-2"><p className="metric-value text-6xl font-bold">{attendanceRate}</p><span className="mb-2 text-xl text-muted-foreground">%</span></div><div className="h-3 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-all" style={{ width: attendanceRate + '%' }} /></div><div className="mt-3 flex justify-between text-xs text-muted-foreground"><span>{present} asistencias o retardos</span><span>{attendance?.length ?? 0} registros</span></div></article>
        <article className="border border-border bg-card p-5"><h2 className="font-semibold">Resultados académicos</h2><p className="mt-1 text-xs text-muted-foreground">Calificaciones capturadas en la plataforma.</p><div className="mt-6 space-y-4">{['Aprobación (≥ 7)', 'En riesgo (< 7)'].map((label, index) => { const value = index === 0 ? (grades?.filter((g) => Number(g.score_c) >= 7).length ?? 0) : (grades?.filter((g) => Number(g.score_c) < 7).length ?? 0); return <div key={label}><div className="mb-2 flex justify-between text-sm"><span>{label}</span><strong>{value}</strong></div><div className="h-2 rounded-full bg-secondary"><div className={index === 1 ? 'h-full rounded-full bg-highlight' : 'h-full rounded-full bg-primary'} style={{ width: (grades?.length ? value / grades.length * 100 : 0) + '%' }} /></div></div>; })}</div></article>
      </section>
      <p className="text-xs text-muted-foreground">Los indicadores se calculan a partir de los registros disponibles. Verifica que los periodos y grupos estén completos antes de usar estos datos para decisiones oficiales.</p>
    </div>
  );
}
