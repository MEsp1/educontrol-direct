import { useState } from 'react';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Link } from 'react-router-dom';
import ApperIcon from '@/components/ApperIcon';
import { ListSkeleton } from '@/components/PageSkeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
export const route = { path: '/subjects', layout: 'owner', access: 'authenticated' };
export const nav = { icon: 'BookOpen', label: 'Materias', order: 5, profiles: null };
const FIELDS = ['Name', 'code_c', 'semester_c', 'credits_c', 'status_c'];
export default function Subjects() {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ Name: '', code_c: '', semester_c: 1, credits_c: 5, status_c: 'Activa' });
  const { data, loading, error, run } = useFetch(() => sdk.table('subjects_c').select(FIELDS).orderByDesc('CreatedOn').fetch().then((r) => { if (!r.success) throw new Error(r.message); return r.data; }), []);
  const rows = data ?? [];
  async function createSubject(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const r = await sdk.table('subjects_c').create({ ...form, semester_c: Number(form.semester_c), credits_c: Number(form.credits_c) });
      if (r.messages?.length) toast.error(r.messages[0]);
      if (!r.data?.length) return;
      toast.success('Materia registrada');
      setOpen(false);
      run();
    } finally { setSaving(false); }
  }
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Plan de estudios</p><h1 className="mt-2 text-3xl font-bold">Materias<span className="text-highlight">.</span></h1><p className="mt-2 text-sm text-muted-foreground">Catálogo de asignaturas y créditos.</p></div>
        <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="gap-2"><ApperIcon name="Plus" size={16} /> Nueva materia</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Registrar materia</DialogTitle></DialogHeader><form onSubmit={createSubject} className="space-y-4">
          <div><Label htmlFor="subject-name">Nombre de la materia *</Label><Input id="subject-name" required placeholder="Ej. Transferencia de calor" value={form.Name} onChange={(e) => setForm({ ...form, Name: e.target.value })} /></div>
          <div><Label htmlFor="subject-code">Clave *</Label><Input id="subject-code" required placeholder="MEC-301" value={form.code_c} onChange={(e) => setForm({ ...form, code_c: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="subject-semester">Cuatrimestre/semestre</Label><Input id="subject-semester" type="number" min="1" value={form.semester_c} onChange={(e) => setForm({ ...form, semester_c: e.target.value })} /></div><div><Label htmlFor="subject-credits">Créditos</Label><Input id="subject-credits" type="number" min="1" value={form.credits_c} onChange={(e) => setForm({ ...form, credits_c: e.target.value })} /></div></div>
          <Button className="w-full" disabled={saving}>{saving ? 'Guardando…' : 'Guardar materia'}</Button>
        </form></DialogContent></Dialog>
      </header>
      <div className="overflow-hidden border border-border bg-card"><div className="grid grid-cols-[1.3fr_0.7fr_0.6fr_0.5fr] gap-3 border-b border-border bg-surface-tint px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"><span>Materia</span><span>Clave</span><span>Periodo</span><span>Créditos</span></div>{loading ? <div className="p-4"><ListSkeleton rows={5} /></div> : error ? <p className="p-8 text-sm text-destructive">{error.message}</p> : rows.length === 0 ? <p className="p-10 text-center text-sm text-muted-foreground">No hay materias registradas.</p> : rows.map((subject) => <Link key={subject.Id} to={`/subjects/${subject.Id}`} className="grid grid-cols-[1.3fr_0.7fr_0.6fr_0.5fr] items-center gap-3 border-b border-border px-4 py-4 text-sm last:border-0 hover:bg-accent"><span className="font-semibold">{subject.Name}</span><span className="font-mono text-xs">{subject.code_c}</span><span>{subject.semester_c}</span><span>{subject.credits_c}</span></Link>)}</div>
    </div>
  );
}
