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
export const route = { path: '/grades', layout: 'owner', access: 'authenticated' };
export const nav = { icon: 'ChartNoAxesColumnIncreasing', label: 'Calificaciones', order: 7, profiles: null };
const FIELDS = ['Name', 'student_c', 'subject_c', 'period_c', 'score_c', 'status_c', 'observations_c'];
export default function Grades() {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ Name: '', student_c: '', subject_c: '', period_c: 'Primer parcial', score_c: 0, status_c: 'Capturada', observations_c: '' });
  const { data, loading, error, run } = useFetch(() => sdk.table('grades_c').select(FIELDS).orderByDesc('CreatedOn').fetch().then((r) => { if (!r.success) throw new Error(r.message); return r.data; }), []);
  const rows = data ?? [];
  async function createGrade(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const r = await sdk.table('grades_c').create({ ...form, score_c: Number(form.score_c) });
      if (r.messages?.length) toast.error(r.messages[0]);
      if (!r.data?.length) return;
      toast.success('Calificación guardada');
      setOpen(false);
      run();
    } finally { setSaving(false); }
  }
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Evaluación académica</p><h1 className="mt-2 text-3xl font-bold">Calificaciones<span className="text-highlight">.</span></h1><p className="mt-2 text-sm text-muted-foreground">Captura y consulta de resultados por periodo.</p></div>
        <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="gap-2"><ApperIcon name="Plus" size={16} /> Nueva calificación</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Registrar calificación</DialogTitle></DialogHeader><form onSubmit={createGrade} className="space-y-4">
          <div><Label htmlFor="grade-name">Descripción *</Label><Input id="grade-name" required placeholder="Ej. Parcial 1 - Termodinámica" value={form.Name} onChange={(e) => setForm({ ...form, Name: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="grade-student">ID de alumno</Label><Input id="grade-student" placeholder="Identificador de alumno" value={form.student_c} onChange={(e) => setForm({ ...form, student_c: e.target.value })} /></div><div><Label htmlFor="grade-subject">ID de materia</Label><Input id="grade-subject" placeholder="Identificador de materia" value={form.subject_c} onChange={(e) => setForm({ ...form, subject_c: e.target.value })} /></div></div>
          <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="grade-period">Periodo</Label><select id="grade-period" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={form.period_c} onChange={(e) => setForm({ ...form, period_c: e.target.value })}><option>Primer parcial</option><option>Segundo parcial</option><option>Tercer parcial</option><option>Final</option></select></div><div><Label htmlFor="grade-score">Calificación (0-10)</Label><Input id="grade-score" type="number" min="0" max="10" step="0.1" required value={form.score_c} onChange={(e) => setForm({ ...form, score_c: e.target.value })} /></div></div>
          <Button className="w-full" disabled={saving}>{saving ? 'Guardando…' : 'Guardar calificación'}</Button>
        </form></DialogContent></Dialog>
      </header>
      <div className="overflow-hidden border border-border bg-card"><div className="grid grid-cols-[1.2fr_0.8fr_0.7fr_0.5fr] gap-3 border-b border-border bg-surface-tint px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"><span>Evaluación</span><span>Alumno</span><span>Periodo</span><span>Nota</span></div>{loading ? <div className="p-4"><ListSkeleton rows={6} /></div> : error ? <p className="p-8 text-sm text-destructive">{error.message}</p> : rows.length === 0 ? <p className="p-10 text-center text-sm text-muted-foreground">No hay calificaciones capturadas.</p> : rows.map((grade) => <Link key={grade.Id} to={`/grades/${grade.Id}`} className="grid grid-cols-[1.2fr_0.8fr_0.7fr_0.5fr] items-center gap-3 border-b border-border px-4 py-4 text-sm last:border-0 hover:bg-accent"><span className="truncate font-semibold">{grade.Name}</span><span className="truncate text-muted-foreground">{grade.student_c?.Name || '—'}</span><span className="text-xs">{grade.period_c}</span><span className="metric-value text-lg font-bold">{Number(grade.score_c).toFixed(1)}</span></Link>)}</div>
    </div>
  );
}
