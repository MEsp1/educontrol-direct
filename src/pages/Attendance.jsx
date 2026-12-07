import { useState } from 'react';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Link } from 'react-router-dom';
import ApperIcon from '@/components/ApperIcon';
import { ListSkeleton } from '@/components/PageSkeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
export const route = { path: '/attendance', layout: 'owner', access: 'authenticated' };
export const nav = { icon: 'ClipboardCheck', label: 'Asistencias', order: 6, profiles: null };
const FIELDS = ['Name', 'student_c', 'group_c', 'date_c', 'status_c', 'notes_c'];
export default function Attendance() {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ Name: '', student_c: '', group_c: '', date_c: new Date().toISOString().slice(0, 10), status_c: 'Presente', notes_c: '' });
  const { data, loading, error, run } = useFetch(() => sdk.table('attendance_c').select(FIELDS).orderByDesc('CreatedOn').fetch().then((r) => { if (!r.success) throw new Error(r.message); return r.data; }), []);
  const rows = data ?? [];
  async function createAttendance(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const r = await sdk.table('attendance_c').create(form);
      if (r.messages?.length) toast.error(r.messages[0]);
      if (!r.data?.length) return;
      toast.success('Asistencia registrada');
      setOpen(false);
      run();
    } finally { setSaving(false); }
  }
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Seguimiento diario</p><h1 className="mt-2 text-3xl font-bold">Asistencias<span className="text-highlight">.</span></h1><p className="mt-2 text-sm text-muted-foreground">Registro de asistencia y puntualidad.</p></div>
        <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="gap-2"><ApperIcon name="Plus" size={16} /> Registrar asistencia</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Nueva asistencia</DialogTitle></DialogHeader><form onSubmit={createAttendance} className="space-y-4">
          <div><Label htmlFor="attendance-title">Referencia del registro *</Label><Input id="attendance-title" required placeholder="Ej. Lista 3A - Matemáticas" value={form.Name} onChange={(e) => setForm({ ...form, Name: e.target.value })} /></div>
          <div><Label htmlFor="attendance-student">ID de alumno</Label><Input id="attendance-student" placeholder="Identificador del expediente" value={form.student_c} onChange={(e) => setForm({ ...form, student_c: e.target.value })} /></div>
          <div><Label htmlFor="attendance-group">ID de grupo</Label><Input id="attendance-group" placeholder="Identificador del grupo" value={form.group_c} onChange={(e) => setForm({ ...form, group_c: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="attendance-date">Fecha</Label><Input id="attendance-date" type="date" value={form.date_c} onChange={(e) => setForm({ ...form, date_c: e.target.value })} /></div><div><Label htmlFor="attendance-status">Estado</Label><select id="attendance-status" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={form.status_c} onChange={(e) => setForm({ ...form, status_c: e.target.value })}><option>Presente</option><option>Retardo</option><option>Falta</option><option>Justificada</option></select></div></div>
          <Button className="w-full" disabled={saving}>{saving ? 'Guardando…' : 'Guardar asistencia'}</Button>
        </form></DialogContent></Dialog>
      </header>
      <div className="overflow-hidden border border-border bg-card"><div className="grid grid-cols-[1.1fr_0.8fr_0.7fr_0.7fr] gap-3 border-b border-border bg-surface-tint px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"><span>Registro</span><span>Alumno</span><span>Fecha</span><span>Estado</span></div>{loading ? <div className="p-4"><ListSkeleton rows={6} /></div> : error ? <p className="p-8 text-sm text-destructive">{error.message}</p> : rows.length === 0 ? <p className="p-10 text-center text-sm text-muted-foreground">Todavía no hay asistencias registradas.</p> : rows.map((record) => <Link key={record.Id} to={`/attendance/${record.Id}`} className="grid grid-cols-[1.1fr_0.8fr_0.7fr_0.7fr] items-center gap-3 border-b border-border px-4 py-4 text-sm last:border-0 hover:bg-accent"><span className="truncate font-semibold">{record.Name}</span><span className="truncate text-muted-foreground">{record.student_c?.Name || '—'}</span><span className="font-mono text-xs">{record.date_c}</span><span className="text-xs">{record.status_c}</span></Link>)}</div>
    </div>
  );
}
