import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import ApperIcon from '@/components/ApperIcon';
import { StatsSkeleton } from '@/components/PageSkeleton';
import {
  Activity, ArrowDownToLine, ArrowUpRight, BookOpen, CalendarDays,
  CheckCircle2, ChevronRight, ClipboardCheck, GraduationCap, Layers3,
  Plus, Search, Sparkles, TrendingUp, Users
} from 'lucide-react';

export const route = { path: '/', layout: 'owner', access: 'authenticated' };
export const nav = { icon: 'LayoutDashboard', label: 'Resumen', order: 1, profiles: null };

const STUDENT_FIELDS = ['Name', 'studentId_c', 'status_c', 'group_c'];
const SIMPLE_FIELDS = ['Name', 'status_c'];

function getInitials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'AL';
}

function formatDate(date) {
  return date.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function isAttendancePresent(status = '') {
  return ['presente', 'retardo', 'justificada'].includes(String(status).toLowerCase());
}

export default function Home() {
  const [search, setSearch] = useState('');
  const { data: students, loading: studentsLoading, error: studentsError } = useFetch(
    () => sdk.table('students_c').select(STUDENT_FIELDS).orderByDesc('CreatedOn').fetch().then((r) => {
      if (!r.success) throw new Error(r.message);
      return r.data;
    }), []
  );
  const { data: teachers, loading: teachersLoading } = useFetch(
    () => sdk.table('teachers_c').select(SIMPLE_FIELDS).fetch().then((r) => {
      if (!r.success) throw new Error(r.message);
      return r.data;
    }), []
  );
  const { data: groups, loading: groupsLoading } = useFetch(
    () => sdk.table('groups_c').select(SIMPLE_FIELDS).fetch().then((r) => {
      if (!r.success) throw new Error(r.message);
      return r.data;
    }), []
  );
  const { data: subjects, loading: subjectsLoading } = useFetch(
    () => sdk.table('subjects_c').select(SIMPLE_FIELDS).fetch().then((r) => {
      if (!r.success) throw new Error(r.message);
      return r.data;
    }), []
  );
  const { data: attendance } = useFetch(
    () => sdk.table('attendance_c').select(['Name', 'date_c', 'status_c']).fetch().then((r) => {
      if (!r.success) throw new Error(r.message);
      return r.data;
    }), []
  );
  const { data: grades } = useFetch(
    () => sdk.table('grades_c').select(['Name', 'score_c', 'status_c']).fetch().then((r) => {
      if (!r.success) throw new Error(r.message);
      return r.data;
    }), []
  );

  const loading = studentsLoading || teachersLoading || groupsLoading || subjectsLoading;
  const studentRows = students ?? [];
  const attendanceRows = attendance ?? [];
  const gradeRows = grades ?? [];
  const activeStudents = studentRows.filter((item) => String(item.status_c ?? '').toLowerCase() !== 'baja').length;
  const today = new Date();
  const attendanceRate = attendanceRows.length
    ? Math.round((attendanceRows.filter((item) => isAttendancePresent(item.status_c)).length / attendanceRows.length) * 100)
    : null;
  const todayKey = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  const todayAttendance = attendanceRows.filter((item) => String(item.date_c ?? '').slice(0, 10) === todayKey);
  const todayAttendanceRate = todayAttendance.length
    ? Math.round((todayAttendance.filter((item) => isAttendancePresent(item.status_c)).length / todayAttendance.length) * 100)
    : null;
  const activeGroups = (groups ?? []).filter((item) => String(item.status_c ?? 'activo').toLowerCase() !== 'inactivo').length;
  const numericGrades = gradeRows.map((item) => Number(item.score_c)).filter((value) => Number.isFinite(value));
  const averageGrade = numericGrades.length
    ? (numericGrades.reduce((sum, value) => sum + value, 0) / numericGrades.length).toFixed(1)
    : null;

  const weekDays = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setHours(0, 0, 0, 0);
      date.setDate(today.getDate() - (6 - index));
      const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
      const count = attendanceRows.filter((record) => String(record.date_c ?? '').slice(0, 10) === key).length;
      return { key, label: date.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', ''), count };
    });
  }, [attendanceRows]);
  const maxDayCount = Math.max(1, ...weekDays.map((day) => day.count));

  const filteredStudents = studentRows.filter((student) => {
    const term = search.toLowerCase().trim();
    return !term || [student.Name, student.studentId_c, student.group_c?.Name, student.group_c]
      .some((value) => String(value ?? '').toLowerCase().includes(term));
  }).slice(0, 5);

  const metrics = [
    { label: 'Total de alumnos', value: loading ? '—' : activeStudents.toLocaleString('es-MX'), detail: 'Estudiantes activos', icon: GraduationCap, tone: 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300' },
    { label: 'Promedio general', value: averageGrade ?? '—', detail: numericGrades.length ? numericGrades.length + ' calificaciones' : 'Sin calificaciones', icon: BookOpen, tone: 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300' },
    { label: 'Asistencia de hoy', value: todayAttendanceRate === null ? '—' : todayAttendanceRate + '%', detail: todayAttendance.length ? todayAttendance.length + ' registros de hoy' : 'Aún sin registros hoy', icon: ClipboardCheck, tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' },
    { label: 'Grupos activos', value: loading ? '—' : activeGroups.toLocaleString('es-MX'), detail: 'Grupos en operación', icon: Layers3, tone: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300' },
  ];

  const greeting = today.getHours() < 12 ? 'Buenos días' : today.getHours() < 19 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <div className="space-y-7">
      <header className="flex flex-col justify-between gap-5 border-b border-border pb-6 md:flex-row md:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
            <Sparkles size={13} /> Centro de operaciones
          </div>
          <h1 className="text-3xl font-bold tracking-tight md:text-[2.15rem]">{greeting}, administrador<span className="text-highlight">.</span></h1>
          <p className="mt-2 text-sm text-muted-foreground">Consulta el estado de tu institución y continúa con las tareas del día.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-muted-foreground shadow-sm">
            <CalendarDays size={16} className="text-primary" />
            <span className="capitalize">{formatDate(today)}</span>
          </div>
          <Link to="/students" className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:brightness-110">
            <Plus size={16} /> Nuevo alumno
          </Link>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? <StatsSkeleton count={4} /> : metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <article key={metric.label} className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-sm font-medium text-muted-foreground">{metric.label}</p><p className="mt-3 text-3xl font-bold tracking-tight">{metric.value}</p></div>
                <div className={`grid h-11 w-11 place-items-center rounded-xl ${metric.tone}`}><Icon size={21} strokeWidth={1.8} /></div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
                <span className="text-xs text-muted-foreground">{metric.detail}</span>
                <span className="text-xs text-muted-foreground transition group-hover:translate-x-0.5"><ArrowUpRight size={15} /></span>
              </div>
            </article>
          );
        })}
      </section>

      {studentsError && (
        <div className="flex items-center gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          <Activity size={18} /><span>No fue posible cargar la información de alumnos: {studentsError.message}</span>
        </div>
      )}

      <section className="grid gap-5 xl:grid-cols-[1.45fr_0.85fr]">
        <article className="rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h2 className="text-lg font-semibold tracking-tight">Actividad de asistencia</h2><p className="mt-1 text-xs text-muted-foreground">Registros capturados durante los últimos siete días</p></div>
            <Link to="/attendance" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">Ver asistencias <ChevronRight size={14} /></Link>
          </div>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-3xl font-bold tracking-tight">{attendanceRows.length.toLocaleString('es-MX')}</p><p className="mt-1 text-xs text-muted-foreground">Registros totales</p></div>
            <div className="flex items-center gap-2 rounded-lg bg-secondary/70 px-3 py-2 text-xs text-muted-foreground"><TrendingUp size={14} className="text-success" /> {attendanceRate === null ? 'Aún sin datos' : attendanceRate + '% de asistencia registrada'}</div>
          </div>
          <div className="mt-6 grid h-36 grid-cols-7 items-end gap-2 border-b border-border pb-2 sm:gap-4">
            {weekDays.map((day, index) => (
              <div key={day.key} className="flex h-full flex-col items-center justify-end gap-2">
                <div className="flex h-full w-full items-end justify-center">
                  <div title={day.count + ' registros'} className={`w-full max-w-10 rounded-t-lg transition-all ${index === 6 ? 'bg-primary' : 'bg-primary/20'}`} style={{ height: day.count ? Math.max(8, (day.count / maxDayCount) * 100) + '%' : '3px' }} />
                </div>
                <span className="text-[10px] font-medium capitalize text-muted-foreground">{day.label}</span>
              </div>
            ))}
          </div>
          {!attendanceRows.length && <p className="mt-3 text-center text-xs text-muted-foreground">Cuando registres asistencias, aquí verás la actividad semanal.</p>}
        </article>

        <article className="relative overflow-hidden rounded-2xl bg-primary p-6 text-primary-foreground shadow-sm">
          <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full border-[28px] border-primary-foreground/5" />
          <div className="absolute -bottom-20 -left-12 h-44 w-44 rounded-full bg-primary-foreground/5" />
          <div className="relative">
            <div className="mb-6 flex items-center justify-between"><span className="rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">Ciclo escolar</span><BookOpen size={20} className="opacity-80" /></div>
            <p className="text-xs font-medium text-primary-foreground/70">Periodo académico actual</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">2026 – 2027</h2>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-primary-foreground/75">Mantén la información académica organizada y al día desde un solo espacio.</p>
            <div className="mt-7 grid grid-cols-2 gap-3 border-t border-primary-foreground/15 pt-5">
              <div><p className="text-2xl font-bold">{subjects?.length ?? '—'}</p><p className="mt-1 text-[11px] text-primary-foreground/70">Materias</p></div>
              <div><p className="text-2xl font-bold">{averageGrade ?? '—'}</p><p className="mt-1 text-[11px] text-primary-foreground/70">Promedio general</p></div>
            </div>
          </div>
        </article>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.35fr_0.9fr]">
        <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-border p-5 sm:flex-row sm:items-center md:px-6">
            <div><h2 className="text-lg font-semibold tracking-tight">Alumnos recientes</h2><p className="mt-1 text-xs text-muted-foreground">Últimos expedientes registrados</p></div>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2">
              <Search size={15} className="text-muted-foreground" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar alumno..." className="w-full bg-transparent text-xs outline-none placeholder:text-muted-foreground sm:w-40" />
            </div>
          </div>
          {loading ? <div className="p-5"><StatsSkeleton count={2} /></div> : filteredStudents.length ? (
            <div className="divide-y divide-border/70">
              {filteredStudents.map((student, index) => (
                <Link key={student.Id ?? student.studentId_c ?? index} to={student.Id ? `/students/${student.Id}` : '/students'} className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-accent/60 md:px-6">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">{getInitials(student.Name)}</div>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{student.Name || 'Alumno sin nombre'}</p><p className="mt-0.5 truncate text-xs text-muted-foreground">{student.studentId_c || 'Sin matrícula'} · {student.group_c?.Name || student.group_c || 'Sin grupo asignado'}</p></div>
                  <span className={`hidden rounded-full px-2.5 py-1 text-[10px] font-semibold sm:inline-flex ${String(student.status_c).toLowerCase() === 'activo' ? 'bg-success/10 text-success' : 'bg-secondary text-muted-foreground'}`}>{student.status_c || 'Sin estado'}</span>
                  <ChevronRight size={16} className="text-muted-foreground" />
                </Link>
              ))}
            </div>
          ) : <div className="p-10 text-center"><GraduationCap size={28} className="mx-auto text-muted-foreground" /><p className="mt-3 text-sm font-semibold">No hay alumnos para mostrar</p><p className="mt-1 text-xs text-muted-foreground">Registra un alumno o cambia el término de búsqueda.</p></div>}
          <div className="border-t border-border bg-muted/30 px-5 py-3.5 md:px-6"><Link to="/students" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">Abrir directorio de alumnos <ArrowUpRight size={14} /></Link></div>
        </article>

        <article className="rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6">
          <div className="mb-5"><h2 className="text-lg font-semibold tracking-tight">Accesos rápidos</h2><p className="mt-1 text-xs text-muted-foreground">Continúa con una tarea frecuente</p></div>
          <div className="grid gap-2">
            {[
              { to: '/students', label: 'Gestionar alumnos', description: 'Expedientes e inscripciones', icon: GraduationCap, tone: 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300' },
              { to: '/attendance', label: 'Registrar asistencia', description: 'Seguimiento diario', icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' },
              { to: '/grades', label: 'Capturar calificaciones', description: 'Evaluación académica', icon: BookOpen, tone: 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300' },
              { to: '/reports', label: 'Consultar reportes', description: 'Indicadores y resultados', icon: Activity, tone: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300' },
            ].map((item) => {
              const Icon = item.icon;
              return <Link key={item.to} to={item.to} className="group flex items-center gap-3 rounded-xl border border-border/80 p-3 transition hover:border-primary/30 hover:bg-accent/50">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${item.tone}`}><Icon size={19} /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{item.label}</span><span className="mt-0.5 block text-[11px] text-muted-foreground">{item.description}</span></span>
                <ChevronRight size={16} className="text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
              </Link>;
            })}
          </div>
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-secondary/60 p-3.5">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-card text-primary"><CalendarDays size={16} /></div>
            <div><p className="text-xs font-semibold">Organización académica</p><p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">Revisa grupos, docentes y materias para mantener tu ciclo escolar actualizado.</p></div>
          </div>
        </article>
      </section>

      <footer className="flex flex-col justify-between gap-2 border-t border-border pt-4 text-[11px] text-muted-foreground sm:flex-row">
        <span>EduControl · Sistema de gestión escolar</span><span>Información actualizada desde los registros de la institución</span>
      </footer>
    </div>
  );
}
