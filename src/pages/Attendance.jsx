import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { ListSkeleton } from '@/components/PageSkeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { CalendarDays, Check, CheckCircle2, Clock3, Filter, Plus, Search, XCircle } from 'lucide-react';

export const route = { path: '/attendance', layout: 'owner', access: 'authenticated' };
export const nav = { icon: 'ClipboardCheck', label: 'Asistencias', order: 6, profiles: null };
const FIELDS = ['Name', 'student_c', 'group_c', 'date_c', 'status_c', 'notes_c'];
const STATUS_OPTIONS = [
  { value: 'Presente', label: 'Presente', Icon: CheckCircle2, active: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300' },
  { value: 'Retardo', label: 'Retardo', Icon: Clock3, active: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300' },
  { value: 'Falta', label: 'Falta', Icon: XCircle, active: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300' },
];

function statusTone(status) {
  const value = String(status ?? '').toLowerCase();
  if (value === 'presente' || value === 'justificada') return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300';
  if (value === 'retardo') return 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300';
  return 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300';
}

export default function Attendance() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Todos');
  const [page, setPage] = useState(1);
  const [savingId, setSavingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ Name: '', student_c: '', group_c: '', date_c: new Date().toISOString().slice(0, 10), status_c: 'Presente', notes_c: '' });

  const { data, loading, error, run } = useFetch(() => sdk.table('attendance_c').select(FIELDS).orderByDesc('CreatedOn').fetch().then((r) => {
    if (!r.success) throw new Error(r.message);
    return r.data;
  }), []);
  const rows = data ?? [];
  const filteredRows = useMemo(() => rows.filter((record) => {
    const term = search.trim().toLowerCase();
    const matchesSearch = !term || [record.Name, record.student_c?.Name, record.student_c?.studentId_c, record.group_c?.Name]
      .some((value) => String(value ?? '').toLowerCase().includes(term));
    const matchesFilter = filter === 'Todos' || String(record.status_c ?? '').toLowerCase() === filter.toLowerCase();
    return matchesSearch && matchesFilter;
  }), [rows, search, filter]);
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const visibleRows = filteredRows.slice((page - 1) * pageSize, page * pageSize);

  async function changeStatus(record, status) {
    if (record.status_c === status || savingId) return;
    setSavingId(record.Id);
    try {
      const result = await sdk.table('attendance_c').update({ Id: record.Id, status_c: status });
      if (result.messages?.length) toast.error(result.messages[0]);
      if (!result.data?.length) return;
      toast.success('Asistencia actualizada');
      run();
    } catch (err) {
      toast.error(err.message || 'No se pudo actualizar la asistencia');
    } finally {
      setSavingId(null);
    }
  }

  async function createAttendance(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await sdk.table('attendance_c').create(form);
      if (result.messages?.length) toast.error(result.messages[0]);
      if (!result.data?.length) return;
      toast.success('Asistencia registrada');
      setForm({ Name: '', student_c: '', group_c: '', date_c: new Date().toISOString().slice(0, 10), status_c: 'Presente', notes_c: '' });
      setOpen(false);
      run();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">Seguimiento diario</p><h1 className="mt-2 text-3xl font-bold tracking-tight">Asistencias</h1><p className="mt-2 text-sm text-muted-foreground">Registra y actualiza la asistencia con un toque.</p></div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="h-10 gap-2 rounded-xl px-4"><Plus size={16} /> Nuevo registro</Button></DialogTrigger>
          <DialogContent className="rounded-2xl sm:max-w-lg">
            <DialogHeader><DialogTitle>Registrar asistencia</DialogTitle></DialogHeader>
            <form onSubmit={createAttendance} className="space-y-4 pt-2">
              <div><Label htmlFor="attendance-title">Referencia del registro *</Label><Input id="attendance-title" required placeholder="Ej. Lista 3A - Matemáticas" value={form.Name} onChange={(e) => setForm({ ...form, Name: e.target.value })} /></div>
              <div className="grid gap-3 sm:grid-cols-2"><div><Label htmlFor="attendance-student">ID de alumno</Label><Input id="attendance-student" placeholder="ID del expediente" value={form.student_c} onChange={(e) => setForm({ ...form, student_c: e.target.value })} /></div><div><Label htmlFor="attendance-group">ID de grupo</Label><Input id="attendance-group" placeholder="ID del grupo" value={form.group_c} onChange={(e) => setForm({ ...form, group_c: e.target.value })} /></div></div>
              <div className="grid gap-3 sm:grid-cols-2"><div><Label htmlFor="attendance-date">Fecha</Label><Input id="attendance-date" type="date" value={form.date_c} onChange={(e) => setForm({ ...form, date_c: e.target.value })} /></div><div><Label>Estado inicial</Label><div className="flex gap-1 rounded-lg bg-muted p-1">{STATUS_OPTIONS.map(({ value, label }) => <button type="button" key={value} onClick={() => setForm({ ...form, status_c: value })} className={`flex-1 rounded-md px-2 py-2 text-[11px] font-semibold ${form.status_c === value ? 'bg-white text-primary shadow-sm dark:bg-slate-800' : 'text-muted-foreground'}`}>{label}</button>)}</div></div></div>
              <Button className="w-full rounded-xl" disabled={saving}>{saving ? 'Guardando…' : 'Guardar registro'}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Presentes', value: rows.filter((r) => ['presente', 'justificada'].includes(String(r.status_c).toLowerCase())).length, tone: 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300', Icon: CheckCircle2 },
          { label: 'Retardos', value: rows.filter((r) => String(r.status_c).toLowerCase() === 'retardo').length, tone: 'text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300', Icon: Clock3 },
          { label: 'Faltas', value: rows.filter((r) => String(r.status_c).toLowerCase() === 'falta').length, tone: 'text-rose-700 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-300', Icon: XCircle },
        ].map((item) => <div key={item.label} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"><span className={`grid size-10 place-items-center rounded-xl ${item.tone}`}><item.Icon size={19} /></span><div><p className="text-xl font-bold tabular-nums">{item.value}</p><p className="text-xs text-muted-foreground">{item.label}</p></div></div>)}
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-4 md:flex-row md:items-center md:justify-between md:px-5">
          <div><h2 className="text-sm font-semibold">Registro de asistencia</h2><p className="mt-1 text-xs text-muted-foreground">{filteredRows.length} registros encontrados</p></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex h-10 items-center gap-2 rounded-xl border border-border bg-background px-3"><Search size={15} className="text-muted-foreground" /><Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Buscar alumno o matrícula..." className="h-8 w-full border-0 bg-transparent p-0 text-xs shadow-none focus-visible:ring-0 sm:w-52" /></div>
            <div className="flex items-center gap-1 rounded-xl border border-border bg-background p-1"><Filter size={14} className="ml-2 text-muted-foreground" />{['Todos', 'Presente', 'Retardo', 'Falta'].map((value) => <button type="button" key={value} onClick={() => { setFilter(value); setPage(1); }} className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${filter === value ? 'bg-blue-600 text-white shadow-sm' : 'text-muted-foreground hover:bg-muted'}`}>{value}</button>)}</div>
          </div>
        </div>

        {loading ? <div className="p-5"><ListSkeleton rows={6} /></div> : error ? <div className="p-8 text-center text-sm text-destructive">{error.message} <Button variant="outline" onClick={run}>Reintentar</Button></div> : visibleRows.length === 0 ? <div className="p-12 text-center"><CalendarDays size={28} className="mx-auto text-muted-foreground" /><p className="mt-3 text-sm font-semibold">No hay registros para mostrar</p><p className="mt-1 text-xs text-muted-foreground">Ajusta los filtros o registra una nueva asistencia.</p></div> : (
          <div className="divide-y divide-border">
            {visibleRows.map((record) => <div key={record.Id} className="flex flex-col gap-3 px-4 py-4 transition hover:bg-slate-50/70 md:flex-row md:items-center md:px-5 dark:hover:bg-slate-800/40">
              <div className="min-w-0 flex-1"><Link to={`/attendance/${record.Id}`} className="block truncate text-sm font-semibold text-slate-800 hover:text-primary dark:text-slate-100">{record.student_c?.Name || record.Name || 'Registro de asistencia'}</Link><p className="mt-1 truncate text-xs text-muted-foreground">{record.student_c?.studentId_c || record.group_c?.Name || 'Sin grupo'} · {record.date_c || 'Sin fecha'}</p></div>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusTone(record.status_c)}`}>{record.status_c || 'Sin estado'}</span>
                <div className="flex items-center gap-1 rounded-xl border border-border bg-background p-1">
                  {STATUS_OPTIONS.map(({ value, label, Icon, active }) => <button key={value} type="button" disabled={savingId === record.Id || Boolean(savingId)} onClick={() => changeStatus(record, value)} title={label} aria-label={label} aria-pressed={record.status_c === value} className={`flex h-8 items-center gap-1.5 rounded-lg border border-transparent px-2 text-[10px] font-semibold transition disabled:opacity-50 ${record.status_c === value ? active : 'text-slate-400 hover:bg-muted hover:text-slate-700 dark:hover:text-slate-200'}`}><Icon size={14} /><span className="hidden sm:inline">{label}</span>{record.status_c === value && <Check size={12} />}</button>)}
                </div>
              </div>
            </div>)}
          </div>
        )}
        <div className="flex flex-col justify-between gap-3 border-t border-border bg-slate-50/60 px-4 py-3 sm:flex-row sm:items-center dark:bg-slate-900/40">
          <p className="text-xs text-muted-foreground">Página {Math.min(page, pageCount)} de {pageCount}</p>
          <div className="flex items-center gap-2"><Button size="sm" variant="outline" className="h-8 rounded-lg" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Anterior</Button><Button size="sm" variant="outline" className="h-8 rounded-lg" disabled={page >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}>Siguiente</Button></div>
        </div>
      </section>
    </div>
  );
}
