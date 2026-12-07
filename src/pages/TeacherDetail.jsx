import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
export const route = { path: '/teachers/:id', layout: 'owner', access: 'authenticated' };
const FIELDS = ['Name', 'employeeId_c', 'email_c', 'phone_c', 'specialty_c', 'status_c'];
export default function TeacherDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const { data: teacher, loading, run } = useFetch(() => sdk.table('teachers_c').select(FIELDS).get(id).then((r) => r.data), [id]);
  async function update(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const r = await sdk.table('teachers_c').update({ Id: id, ...form });
      if (r.messages?.length) toast.error(r.messages[0]);
      if (!r.data?.length) return;
      toast.success('Docente actualizado');
      setEditing(false);
      run();
    } finally { setSaving(false); }
  }
  async function remove() {
    const r = await sdk.table('teachers_c').remove({ Id: id });
    if (r.messages?.length) toast.error(r.messages[0]);
    if (!r.data?.length) return;
    toast.success('Docente eliminado');
    navigate('/teachers');
  }
  if (loading) return <div className="h-48 animate-pulse rounded-md bg-muted" />;
  if (!teacher) return <Link to="/teachers">Volver a docentes</Link>;
  const value = form ?? teacher;
  return <div className="mx-auto max-w-3xl space-y-6"><Link to="/teachers" className="text-sm text-muted-foreground">← Volver a docentes</Link><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs uppercase tracking-wider text-primary">Expediente docente</p><h1 className="mt-2 text-3xl font-bold">{teacher.Name}</h1><p className="font-mono text-xs text-muted-foreground">{teacher.employeeId_c}</p></div><div className="flex gap-2"><Button variant="outline" onClick={() => { setForm({ ...teacher }); setEditing(!editing); }}>{editing ? 'Cancelar' : 'Editar'}</Button><AlertDialog><AlertDialogTrigger asChild><Button variant="destructive">Eliminar</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Eliminar docente?</AlertDialogTitle><AlertDialogDescription>Se eliminará el expediente de {teacher.Name}.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={remove}>Eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div></header><section className="border border-border bg-card p-6">{editing ? <form onSubmit={update} className="space-y-4"><div><Label>Nombre</Label><Input value={value.Name} onChange={(e) => setForm({ ...value, Name: e.target.value })} /></div><div><Label>Número de empleado</Label><Input value={value.employeeId_c || ''} onChange={(e) => setForm({ ...value, employeeId_c: e.target.value })} /></div><div><Label>Correo</Label><Input value={value.email_c || ''} onChange={(e) => setForm({ ...value, email_c: e.target.value })} /></div><div><Label>Especialidad</Label><Input value={value.specialty_c || ''} onChange={(e) => setForm({ ...value, specialty_c: e.target.value })} /></div><Button disabled={saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</Button></form> : <div className="grid gap-5 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">Correo</p><p>{teacher.email_c || '—'}</p></div><div><p className="text-xs text-muted-foreground">Teléfono</p><p>{teacher.phone_c || '—'}</p></div><div><p className="text-xs text-muted-foreground">Especialidad</p><p>{teacher.specialty_c || '—'}</p></div><div><p className="text-xs text-muted-foreground">Estado</p><p>{teacher.status_c}</p></div></div>}</section></div>;
}
