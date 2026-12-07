import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
export const route = { path: '/subjects/:id', layout: 'owner', access: 'authenticated' };
const FIELDS = ['Name', 'code_c', 'semester_c', 'credits_c', 'status_c'];
export default function SubjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const { data: subject, loading, run } = useFetch(() => sdk.table('subjects_c').select(FIELDS).get(id).then((r) => r.data), [id]);
  async function update(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const r = await sdk.table('subjects_c').update({ Id: id, ...form, semester_c: Number(form.semester_c), credits_c: Number(form.credits_c) });
      if (r.messages?.length) toast.error(r.messages[0]);
      if (!r.data?.length) return;
      toast.success('Materia actualizada');
      setEditing(false);
      run();
    } finally { setSaving(false); }
  }
  async function remove() {
    const r = await sdk.table('subjects_c').remove({ Id: id });
    if (r.messages?.length) toast.error(r.messages[0]);
    if (!r.data?.length) return;
    toast.success('Materia eliminada');
    navigate('/subjects');
  }
  if (loading) return <div className="h-48 animate-pulse rounded-md bg-muted" />;
  if (!subject) return <Link to="/subjects">Volver a materias</Link>;
  const value = form ?? subject;
  return <div className="mx-auto max-w-3xl space-y-6"><Link to="/subjects" className="text-sm text-muted-foreground">← Volver a materias</Link><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs uppercase tracking-wider text-primary">Ficha de materia</p><h1 className="mt-2 text-3xl font-bold">{subject.Name}</h1><p className="font-mono text-xs text-muted-foreground">{subject.code_c}</p></div><div className="flex gap-2"><Button variant="outline" onClick={() => { setForm({ ...subject }); setEditing(!editing); }}>{editing ? 'Cancelar' : 'Editar'}</Button><AlertDialog><AlertDialogTrigger asChild><Button variant="destructive">Eliminar</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Eliminar materia?</AlertDialogTitle><AlertDialogDescription>Se eliminará {subject.Name} del catálogo.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={remove}>Eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div></header><section className="border border-border bg-card p-6">{editing ? <form onSubmit={update} className="space-y-4"><div><Label>Nombre</Label><Input value={value.Name} onChange={(e) => setForm({ ...value, Name: e.target.value })} /></div><div><Label>Clave</Label><Input value={value.code_c || ''} onChange={(e) => setForm({ ...value, code_c: e.target.value })} /></div><div className="grid grid-cols-2 gap-3"><div><Label>Periodo</Label><Input type="number" value={value.semester_c} onChange={(e) => setForm({ ...value, semester_c: e.target.value })} /></div><div><Label>Créditos</Label><Input type="number" value={value.credits_c} onChange={(e) => setForm({ ...value, credits_c: e.target.value })} /></div></div><Button disabled={saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</Button></form> : <div className="grid gap-5 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">Periodo</p><p>{subject.semester_c}</p></div><div><p className="text-xs text-muted-foreground">Créditos</p><p>{subject.credits_c}</p></div><div><p className="text-xs text-muted-foreground">Estado</p><p>{subject.status_c}</p></div></div>}</section></div>;
}
