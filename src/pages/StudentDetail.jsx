import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
export const route = { path: '/students/:id', layout: 'owner', access: 'authenticated' };
const FIELDS = ['Name', 'studentId_c', 'email_c', 'phone_c', 'group_c', 'status_c', 'enrollmentDate_c'];
export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(null);
  const { data: student, loading, error, run } = useFetch(() => sdk.table('students_c').select(FIELDS).get(id).then((r) => r.data), [id]);
  async function updateStudent(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const r = await sdk.table('students_c').update({ Id: id, ...form });
      if (r.messages?.length) toast.error(r.messages[0]);
      if (!r.data?.length) return;
      toast.success('Expediente actualizado');
      setEditing(false);
      run();
    } finally { setSaving(false); }
  }
  async function deleteStudent() {
    const r = await sdk.table('students_c').remove({ Id: id });
    if (r.messages?.length) toast.error(r.messages[0]);
    if (!r.data?.length) return;
    toast.success('Expediente eliminado');
    navigate('/students');
  }
  if (loading) return <div className="h-48 animate-pulse rounded-md bg-muted" />;
  if (error || !student) return <div><Link to="/students" className="text-sm text-primary">← Volver a alumnos</Link><p className="mt-5 text-sm text-muted-foreground">No fue posible encontrar este expediente.</p></div>;
  const value = form ?? student;
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link to="/students" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">← Volver a alumnos</Link>
      <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Expediente académico</p><h1 className="mt-2 text-3xl font-bold">{student.Name}</h1><p className="mt-1 font-mono text-sm text-muted-foreground">{student.studentId_c}</p></div>
        <div className="flex gap-2"><Button variant="outline" onClick={() => { setForm({ ...student }); setEditing(!editing); }}>{editing ? 'Cancelar' : 'Editar expediente'}</Button><AlertDialog><AlertDialogTrigger asChild><Button variant="destructive">Eliminar</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Eliminar expediente?</AlertDialogTitle><AlertDialogDescription>Se eliminará el registro de {student.Name}. Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={deleteStudent}>Eliminar expediente</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div>
      </header>
      <section className="border border-border bg-card p-6">{editing ? <form onSubmit={updateStudent} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Label>Nombre completo</Label><Input value={value.Name} onChange={(e) => setForm({ ...value, Name: e.target.value })} required /></div>
        <div><Label>Matrícula</Label><Input value={value.studentId_c || ''} onChange={(e) => setForm({ ...value, studentId_c: e.target.value })} required /></div>
        <div><Label>Teléfono</Label><Input value={value.phone_c || ''} onChange={(e) => setForm({ ...value, phone_c: e.target.value })} /></div>
        <div className="sm:col-span-2"><Label>Correo electrónico</Label><Input type="email" value={value.email_c || ''} onChange={(e) => setForm({ ...value, email_c: e.target.value })} /></div>
        <div><Label>Estado</Label><select className="h-10 w-full rounded-md border border-input bg-background px-3" value={value.status_c} onChange={(e) => setForm({ ...value, status_c: e.target.value })}><option>Activo</option><option>Baja</option><option>Egresado</option></select></div>
        <div className="sm:col-span-2"><Button disabled={saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</Button></div>
      </form> : <div className="grid gap-6 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">Correo electrónico</p><p className="mt-1 font-medium">{student.email_c || '—'}</p></div><div><p className="text-xs text-muted-foreground">Teléfono</p><p className="mt-1 font-medium">{student.phone_c || '—'}</p></div><div><p className="text-xs text-muted-foreground">Grupo</p><p className="mt-1 font-medium">{student.group_c?.Name || 'Sin asignar'}</p></div><div><p className="text-xs text-muted-foreground">Estado</p><p className="mt-1 font-medium">{student.status_c}</p></div><div><p className="text-xs text-muted-foreground">Fecha de inscripción</p><p className="mt-1 font-medium">{student.enrollmentDate_c || '—'}</p></div></div>}</section>
    </div>
  );
}
