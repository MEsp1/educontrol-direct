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
export const route = { path: '/teachers', layout: 'owner', access: 'authenticated' };
export const nav = { icon: 'Users', label: 'Docentes', order: 3, profiles: null };
const FIELDS = ['Name', 'employeeId_c', 'email_c', 'phone_c', 'specialty_c', 'status_c'];
export default function Teachers() {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ Name: '', employeeId_c: '', email_c: '', phone_c: '', specialty_c: '', status_c: 'Activo' });
  const { data, loading, error, run } = useFetch(() => {
    let query = sdk.table('teachers_c').select(FIELDS).orderByDesc('CreatedOn');
    if (search) query = query.where(window.ApperSDK.CoreSDK.contains('Name', search));
    return query.fetch().then((r) => { if (!r.success) throw new Error(r.message); return r.data; });
  }, [search]);
  const rows = data ?? [];
  async function createTeacher(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const r = await sdk.table('teachers_c').create(form);
      if (r.messages?.length) toast.error(r.messages[0]);
      if (!r.data?.length) return;
      toast.success('Docente registrado');
      setOpen(false);
      setForm({ Name: '', employeeId_c: '', email_c: '', phone_c: '', specialty_c: '', status_c: 'Activo' });
      run();
    } finally { setSaving(false); }
  }
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Personal académico</p><h1 className="mt-2 text-3xl font-bold">Docentes<span className="text-highlight">.</span></h1><p className="mt-2 text-sm text-muted-foreground">Directorio de profesores y especialidades.</p></div>
        <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="gap-2"><ApperIcon name="Plus" size={16} /> Nuevo docente</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Registrar docente</DialogTitle></DialogHeader><form onSubmit={createTeacher} className="space-y-4">
          <div><Label htmlFor="teacher-name">Nombre completo *</Label><Input id="teacher-name" required placeholder="Nombre y apellidos" value={form.Name} onChange={(e) => setForm({ ...form, Name: e.target.value })} /></div>
          <div><Label htmlFor="teacher-code">Número de empleado *</Label><Input id="teacher-code" required placeholder="DOC-001" value={form.employeeId_c} onChange={(e) => setForm({ ...form, employeeId_c: e.target.value })} /></div>
          <div><Label htmlFor="teacher-email">Correo electrónico *</Label><Input id="teacher-email" type="email" required placeholder="docente@institucion.edu.mx" value={form.email_c} onChange={(e) => setForm({ ...form, email_c: e.target.value })} /></div>
          <div><Label htmlFor="teacher-specialty">Especialidad</Label><Input id="teacher-specialty" placeholder="Ej. Matemáticas" value={form.specialty_c} onChange={(e) => setForm({ ...form, specialty_c: e.target.value })} /></div>
          <Button className="w-full" disabled={saving}>{saving ? 'Guardando…' : 'Guardar docente'}</Button>
        </form></DialogContent></Dialog>
      </header>
      <div className="flex items-center gap-3 border border-border bg-card px-3"><ApperIcon name="Search" size={17} className="text-muted-foreground" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar docente…" className="border-0 shadow-none focus-visible:ring-0" /><span className="text-xs text-muted-foreground">{rows.length} registros</span></div>
      <div className="overflow-hidden border border-border bg-card"><div className="grid grid-cols-[1.2fr_0.8fr_1fr_0.8fr] gap-3 border-b border-border bg-surface-tint px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"><span>Docente</span><span>No. empleado</span><span>Correo</span><span>Especialidad</span></div>
        {loading ? <div className="p-4"><ListSkeleton rows={6} /></div> : error ? <p className="p-8 text-sm text-destructive">{error.message}</p> : rows.length === 0 ? <p className="p-12 text-center text-sm text-muted-foreground">No hay docentes registrados todavía.</p> : rows.map((teacher) => <Link key={teacher.Id} to={`/teachers/${teacher.Id}`} className="grid grid-cols-[1.2fr_0.8fr_1fr_0.8fr] items-center gap-3 border-b border-border px-4 py-4 text-sm last:border-0 hover:bg-accent"><span className="truncate font-semibold">{teacher.Name}</span><span className="font-mono text-xs">{teacher.employeeId_c}</span><span className="truncate text-muted-foreground">{teacher.email_c}</span><span className="truncate">{teacher.specialty_c}</span></Link>)}
      </div>
    </div>
  );
}
