import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
export const route = { path: '/attendance/:id', layout: 'owner', access: 'authenticated' };
const FIELDS = ['Name', 'student_c', 'group_c', 'date_c', 'status_c', 'notes_c'];
export default function AttendanceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const { data: record, loading, run } = useFetch(() => sdk.table('attendance_c').select(FIELDS).get(id).then((r) => r.data), [id]);
  async function update(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const r = await sdk.table('attendance_c').update({ Id: id, ...form });
      if (r.messages?.length) toast.error(r.messages[0]);
      if (!r.data?.length) return;
      toast.success('Asistencia actualizada');
      setEditing(false);
      run();
    } finally { setSaving(false); }
  }
  async function remove() {
    const r = await sdk.table('attendance_c').remove({ Id: id });
    if (r.messages?.length) toast.error(r.messages[0]);
    if (!r.data?.length) return;
    toast.success('Registro eliminado');
    navigate('/attendance');
  }
  if (loading) return <div className="h-48 animate-pulse rounded-md bg-muted" />;
  if (!record) return <Link to="/attendance">Volver a asistencias</Link>;
  const value = form ?? record;
  return <div className="mx-auto max-w-3xl space-y-6"><Link to="/attendance" className="text-sm text-muted-foreground">← Volver a asistencias</Link><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs uppercase tracking-wider text-primary">Detalle de asistencia</p><h1 className="mt-2 text-3xl font-bold">{record.Name}</h1><p className="text-sm text-muted-foreground">{record.date_c}</p></div><div className="flex gap-2"><Button variant="outline" onClick={() => { setForm({ ...record }); setEditing(!editing); }}>{editing ? 'Cancelar' : 'Editar'}</Button><AlertDialog><AlertDialogTrigger asChild><Button variant="destructive">Eliminar</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Eliminar asistencia?</AlertDialogTitle><AlertDialogDescription>El registro será eliminado permanentemente.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={remove}>Eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div></header><section className="border border-border bg-card p-6">{editing ? <form onSubmit={update} className="space-y-4"><div><Label>Referencia</Label><Input value={value.Name} onChange={(e) => setForm({ ...value, Name: e.target.value })} /></div><div><Label>Fecha</Label><Input type="date" value={value.date_c || ''} onChange={(e) => setForm({ ...value, date_c: e.target.value })} /></div><div><Label>Estado</Label><select className="h-10 w-full rounded-md border border-input bg-background px-3" value={value.status_c} onChange={(e) => setForm({ ...value, status_c: e.target.value })}><option>Presente</option><option>Retardo</option><option>Falta</option><option>Justificada</option></select></div><Button disabled={saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</Button></form> : <div className="grid gap-5 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">Alumno</p><p>{record.student_c?.Name || '—'}</p></div><div><p className="text-xs text-muted-foreground">Grupo</p><p>{record.group_c?.Name || '—'}</p></div><div><p className="text-xs text-muted-foreground">Estado</p><p>{record.status_c}</p></div><div><p className="text-xs text-muted-foreground">Observaciones</p><p>{record.notes_c || '—'}</p></div></div>}</section></div>;
}
