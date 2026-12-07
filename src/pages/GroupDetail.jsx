import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
export const route = { path: '/groups/:id', layout: 'owner', access: 'authenticated' };
const FIELDS = ['Name', 'gradeLevel_c', 'shift_c', 'schoolYear_c', 'capacity_c', 'status_c'];
export default function GroupDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const { data: group, loading, run } = useFetch(() => sdk.table('groups_c').select(FIELDS).get(id).then((r) => r.data), [id]);
  async function update(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const r = await sdk.table('groups_c').update({ Id: id, ...form, capacity_c: Number(form.capacity_c) });
      if (r.messages?.length) toast.error(r.messages[0]);
      if (!r.data?.length) return;
      toast.success('Grupo actualizado');
      setEditing(false);
      run();
    } finally { setSaving(false); }
  }
  async function remove() {
    const r = await sdk.table('groups_c').remove({ Id: id });
    if (r.messages?.length) toast.error(r.messages[0]);
    if (!r.data?.length) return;
    toast.success('Grupo eliminado');
    navigate('/groups');
  }
  if (loading) return <div className="h-48 animate-pulse rounded-md bg-muted" />;
  if (!group) return <Link to="/groups">Volver a grupos</Link>;
  const value = form ?? group;
  return <div className="mx-auto max-w-3xl space-y-6"><Link to="/groups" className="text-sm text-muted-foreground">← Volver a grupos</Link><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs uppercase tracking-wider text-primary">Ficha de grupo</p><h1 className="mt-2 text-3xl font-bold">{group.Name}</h1><p className="text-sm text-muted-foreground">{group.gradeLevel_c}</p></div><div className="flex gap-2"><Button variant="outline" onClick={() => { setForm({ ...group }); setEditing(!editing); }}>{editing ? 'Cancelar' : 'Editar'}</Button><AlertDialog><AlertDialogTrigger asChild><Button variant="destructive">Eliminar</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Eliminar grupo?</AlertDialogTitle><AlertDialogDescription>Se eliminará el grupo {group.Name}.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={remove}>Eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div></header><section className="border border-border bg-card p-6">{editing ? <form onSubmit={update} className="space-y-4"><div><Label>Nombre del grupo</Label><Input value={value.Name} onChange={(e) => setForm({ ...value, Name: e.target.value })} /></div><div><Label>Nivel</Label><Input value={value.gradeLevel_c || ''} onChange={(e) => setForm({ ...value, gradeLevel_c: e.target.value })} /></div><div><Label>Turno</Label><select className="h-10 w-full rounded-md border border-input bg-background px-3" value={value.shift_c} onChange={(e) => setForm({ ...value, shift_c: e.target.value })}><option>Matutino</option><option>Vespertino</option><option>Mixto</option></select></div><div><Label>Capacidad</Label><Input type="number" value={value.capacity_c} onChange={(e) => setForm({ ...value, capacity_c: e.target.value })} /></div><Button disabled={saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</Button></form> : <div className="grid gap-5 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">Turno</p><p>{group.shift_c}</p></div><div><p className="text-xs text-muted-foreground">Ciclo escolar</p><p>{group.schoolYear_c}</p></div><div><p className="text-xs text-muted-foreground">Capacidad</p><p>{group.capacity_c} alumnos</p></div><div><p className="text-xs text-muted-foreground">Estado</p><p>{group.status_c}</p></div></div>}</section></div>;
}
