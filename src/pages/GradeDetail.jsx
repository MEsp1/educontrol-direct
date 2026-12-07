import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
export const route = { path: '/grades/:id', layout: 'owner', access: 'authenticated' };
const FIELDS = ['Name', 'student_c', 'subject_c', 'period_c', 'score_c', 'status_c', 'observations_c'];
export default function GradeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const { data: grade, loading, run } = useFetch(() => sdk.table('grades_c').select(FIELDS).get(id).then((r) => r.data), [id]);
  async function update(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const r = await sdk.table('grades_c').update({ Id: id, ...form, score_c: Number(form.score_c) });
      if (r.messages?.length) toast.error(r.messages[0]);
      if (!r.data?.length) return;
      toast.success('Calificación actualizada');
      setEditing(false);
      run();
    } finally { setSaving(false); }
  }
  async function remove() {
    const r = await sdk.table('grades_c').remove({ Id: id });
    if (r.messages?.length) toast.error(r.messages[0]);
    if (!r.data?.length) return;
    toast.success('Calificación eliminada');
    navigate('/grades');
  }
  if (loading) return <div className="h-48 animate-pulse rounded-md bg-muted" />;
  if (!grade) return <Link to="/grades">Volver a calificaciones</Link>;
  const value = form ?? grade;
  return <div className="mx-auto max-w-3xl space-y-6"><Link to="/grades" className="text-sm text-muted-foreground">← Volver a calificaciones</Link><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs uppercase tracking-wider text-primary">Registro de evaluación</p><h1 className="mt-2 text-3xl font-bold">{grade.Name}</h1><p className="text-sm text-muted-foreground">{grade.period_c}</p></div><div className="flex gap-2"><Button variant="outline" onClick={() => { setForm({ ...grade }); setEditing(!editing); }}>{editing ? 'Cancelar' : 'Editar'}</Button><AlertDialog><AlertDialogTrigger asChild><Button variant="destructive">Eliminar</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Eliminar calificación?</AlertDialogTitle><AlertDialogDescription>Se eliminará este registro académico.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={remove}>Eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div></header><section className="border border-border bg-card p-6">{editing ? <form onSubmit={update} className="space-y-4"><div><Label>Descripción</Label><Input value={value.Name} onChange={(e) => setForm({ ...value, Name: e.target.value })} /></div><div><Label>Periodo</Label><select className="h-10 w-full rounded-md border border-input bg-background px-3" value={value.period_c} onChange={(e) => setForm({ ...value, period_c: e.target.value })}><option>Primer parcial</option><option>Segundo parcial</option><option>Tercer parcial</option><option>Final</option></select></div><div><Label>Calificación (0-10)</Label><Input type="number" min="0" max="10" step="0.1" value={value.score_c} onChange={(e) => setForm({ ...value, score_c: e.target.value })} /></div><Button disabled={saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</Button></form> : <div className="grid gap-5 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">Alumno</p><p>{grade.student_c?.Name || '—'}</p></div><div><p className="text-xs text-muted-foreground">Materia</p><p>{grade.subject_c?.Name || '—'}</p></div><div><p className="text-xs text-muted-foreground">Calificación</p><p className="metric-value text-3xl font-bold">{Number(grade.score_c).toFixed(1)} / 10</p></div><div><p className="text-xs text-muted-foreground">Observaciones</p><p>{grade.observations_c || '—'}</p></div></div>}</section></div>;
}
