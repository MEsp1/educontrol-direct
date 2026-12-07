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
export const route = { path: '/groups', layout: 'owner', access: 'authenticated' };
export const nav = { icon: 'PanelsTopLeft', label: 'Grupos', order: 4, profiles: null };
const FIELDS = ['Name', 'gradeLevel_c', 'shift_c', 'schoolYear_c', 'capacity_c', 'status_c'];
export default function Groups() {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ Name: '', gradeLevel_c: '', shift_c: 'Matutino', schoolYear_c: '2026-2027', capacity_c: 30, status_c: 'Activo' });
  const { data, loading, error, run } = useFetch(() => sdk.table('groups_c').select(FIELDS).orderByDesc('CreatedOn').fetch().then((r) => { if (!r.success) throw new Error(r.message); return r.data; }), []);
  const rows = data ?? [];
  async function createGroup(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const r = await sdk.table('groups_c').create({ ...form, capacity_c: Number(form.capacity_c) });
      if (r.messages?.length) toast.error(r.messages[0]);
      if (!r.data?.length) return;
      toast.success('Grupo creado');
      setOpen(false);
      run();
    } finally { setSaving(false); }
  }
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Organización académica</p><h1 className="mt-2 text-3xl font-bold">Grupos<span className="text-highlight">.</span></h1><p className="mt-2 text-sm text-muted-foreground">Estructura los grupos por nivel y turno.</p></div>
        <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="gap-2"><ApperIcon name="Plus" size={16} /> Nuevo grupo</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Crear grupo</DialogTitle></DialogHeader><form onSubmit={createGroup} className="space-y-4">
          <div><Label htmlFor="group-name">Nombre del grupo *</Label><Input id="group-name" required placeholder="Ej. 3A - Ingeniería" value={form.Name} onChange={(e) => setForm({ ...form, Name: e.target.value })} /></div>
          <div><Label htmlFor="group-level">Nivel o carrera *</Label><Input id="group-level" required placeholder="Ingeniería Mecánica" value={form.gradeLevel_c} onChange={(e) => setForm({ ...form, gradeLevel_c: e.target.value })} /></div>
          <div><Label htmlFor="group-shift">Turno</Label><select id="group-shift" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={form.shift_c} onChange={(e) => setForm({ ...form, shift_c: e.target.value })}><option>Matutino</option><option>Vespertino</option><option>Mixto</option></select></div>
          <div><Label htmlFor="group-capacity">Capacidad</Label><Input id="group-capacity" type="number" min="1" value={form.capacity_c} onChange={(e) => setForm({ ...form, capacity_c: e.target.value })} /></div>
          <Button className="w-full" disabled={saving}>{saving ? 'Guardando…' : 'Crear grupo'}</Button>
        </form></DialogContent></Dialog>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{loading ? <ListSkeleton rows={6} /> : error ? <p className="text-sm text-destructive">{error.message}</p> : rows.length === 0 ? <div className="border border-border p-10 text-sm text-muted-foreground">Todavía no hay grupos creados.</div> : rows.map((group) => <Link key={group.Id} to={`/groups/${group.Id}`} className="border border-border bg-card p-5 transition-colors hover:bg-accent"><div className="flex items-start justify-between"><span className="rounded-md bg-brand-pale p-2 text-primary"><ApperIcon name="PanelsTopLeft" size={18} /></span><span className="text-xs text-muted-foreground">{group.schoolYear_c}</span></div><h2 className="mt-5 text-xl font-semibold">{group.Name}</h2><p className="mt-1 text-sm text-muted-foreground">{group.gradeLevel_c}</p><div className="mt-5 flex justify-between border-t border-border pt-3 text-xs"><span>{group.shift_c}</span><span>Capacidad: {group.capacity_c}</span></div></Link>)}</div>
    </div>
  );
}
