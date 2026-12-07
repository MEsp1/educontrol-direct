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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
export const route = { path: '/students', layout: 'owner', access: 'authenticated' };
export const nav = { icon: 'GraduationCap', label: 'Alumnos', order: 2, profiles: null };
const FIELDS = ['Name', 'studentId_c', 'email_c', 'phone_c', 'group_c', 'status_c', 'enrollmentDate_c'];
export default function Students() {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ Name: '', studentId_c: '', email_c: '', phone_c: '', group_c: '', status_c: 'Activo', enrollmentDate_c: new Date().toISOString().slice(0, 10) });
  const { data, loading, error, run } = useFetch(() => {
    let query = sdk.table('students_c').select(FIELDS).orderByDesc('CreatedOn');
    if (search) query = query.where(window.ApperSDK.CoreSDK.contains('Name', search));
    return query.fetch().then((result) => { if (!result.success) throw new Error(result.message); return result.data; });
  }, [search]);
  const rows = data ?? [];
  async function createStudent(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await sdk.table('students_c').create(form);
      if (result.messages?.length) toast.error(result.messages[0]);
      if (!result.data?.length) return;
      toast.success('Alumno registrado');
      setForm({ Name: '', studentId_c: '', email_c: '', phone_c: '', group_c: '', status_c: 'Activo', enrollmentDate_c: new Date().toISOString().slice(0, 10) });
      setOpen(false);
      run();
    } finally { setSaving(false); }
  }
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Comunidad escolar</p><h1 className="mt-2 text-3xl font-bold">Alumnos<span className="text-highlight">.</span></h1><p className="mt-2 text-sm text-muted-foreground">Expedientes e información de inscripción.</p></div>
        <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="gap-2"><ApperIcon name="Plus" size={16} /> Nuevo alumno</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Registrar alumno</DialogTitle></DialogHeader><form onSubmit={createStudent} className="space-y-4">
          <div><Label htmlFor="student-name">Nombre completo *</Label><Input id="student-name" required placeholder="Ej. Andrea López Hernández" value={form.Name} onChange={(e) => setForm({ ...form, Name: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="student-id">Matrícula *</Label><Input id="student-id" required placeholder="UTT-2026-001" value={form.studentId_c} onChange={(e) => setForm({ ...form, studentId_c: e.target.value })} /></div><div><Label htmlFor="student-phone">Teléfono</Label><Input id="student-phone" placeholder="771 000 0000" value={form.phone_c} onChange={(e) => setForm({ ...form, phone_c: e.target.value })} /></div></div>
          <div><Label htmlFor="student-email">Correo electrónico *</Label><Input id="student-email" type="email" required placeholder="alumno@institucion.edu.mx" value={form.email_c} onChange={(e) => setForm({ ...form, email_c: e.target.value })} /></div>
          <div><Label>Estado</Label><Select value={form.status_c} onValueChange={(value) => setForm({ ...form, status_c: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Activo">Activo</SelectItem><SelectItem value="Baja">Baja</SelectItem><SelectItem value="Egresado">Egresado</SelectItem></SelectContent></Select></div>
          <Button className="w-full" disabled={saving}>{saving ? 'Guardando…' : 'Guardar alumno'}</Button>
        </form></DialogContent></Dialog>
      </header>
      <div className="flex items-center gap-3 border border-border bg-card px-3"><ApperIcon name="Search" size={17} className="text-muted-foreground" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nombre…" className="border-0 shadow-none focus-visible:ring-0" /><span className="whitespace-nowrap text-xs text-muted-foreground">{rows.length} registros</span></div>
      <div className="overflow-hidden border border-border bg-card">
        <div className="grid grid-cols-[1.2fr_0.8fr_1fr_0.7fr] gap-3 border-b border-border bg-surface-tint px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"><span>Alumno</span><span>Matrícula</span><span>Correo</span><span>Estado</span></div>
        {loading ? <div className="p-4"><ListSkeleton rows={6} /></div> : error ? <div className="p-8 text-center text-sm text-destructive">{error.message} <Button variant="outline" onClick={run}>Reintentar</Button></div> : rows.length === 0 ? <div className="p-12 text-center"><ApperIcon name="GraduationCap" size={28} className="mx-auto text-muted-foreground" /><p className="mt-3 font-medium">No hay alumnos para mostrar</p><p className="mt-1 text-sm text-muted-foreground">Registra el primer expediente o ajusta tu búsqueda.</p></div> : rows.map((student) => <Link key={student.Id} to={`/students/${student.Id}`} className="grid grid-cols-[1.2fr_0.8fr_1fr_0.7fr] items-center gap-3 border-b border-border px-4 py-4 text-sm last:border-0 hover:bg-accent"><span className="truncate font-semibold">{student.Name}</span><span className="truncate font-mono text-xs">{student.studentId_c}</span><span className="truncate text-muted-foreground">{student.email_c}</span><span className="text-xs">{student.status_c}</span></Link>)}
      </div>
    </div>
  );
}
