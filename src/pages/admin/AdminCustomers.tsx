import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { useState } from 'react';
import { Pencil, Trash2, User, Phone, Mail, MapPin, Search, Shield } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

type Customer = {
  id: string;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  avatar_url: string | null;
  suspended: boolean;
  email?: string | null;
  role?: string;
};

export default function AdminCustomers() {
  const qc = useQueryClient();
  const { user: currentUser } = useAuth();
  const [editing, setEditing] = useState<Customer | null>(null);
  const [viewing, setViewing] = useState<Customer | null>(null);
  const [editForm, setEditForm] = useState({ full_name: '', email: '', password: '' });
  const [search, setSearch] = useState('');
  const { data: customers, isLoading } = useQuery({
    queryKey: ['admin-customers'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('admin-update-user', {
        body: { action: 'list' },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return (data?.users ?? []) as Customer[];
    },
  });

  const toggleSuspend = useMutation({
    mutationFn: async ({ id, suspended }: { id: string; suspended: boolean }) => {
      const { error } = await supabase.from('profiles').update({ suspended }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-customers'] });
      toast.success('Customer updated');
    },
  });

  const updateUser = useMutation({
    mutationFn: async () => {
      if (!editing) return;
      const body: Record<string, string> = { user_id: editing.id };
      if (editForm.full_name.trim()) body.full_name = editForm.full_name.trim();
      if (editForm.email.trim()) body.email = editForm.email.trim();
      if (editForm.password.trim()) body.password = editForm.password.trim();

      const { data, error } = await supabase.functions.invoke('admin-update-user', { body });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-customers'] });
      toast.success('Customer updated successfully');
      setEditing(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteUser = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.functions.invoke('admin-update-user', { body: { user_id: id, action: 'delete' } });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-customers'] });
      toast.success('Customer deleted');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const changeRole = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) => {
      const { data, error } = await supabase.functions.invoke('admin-update-user', {
        body: { user_id: id, action: 'set_role', role },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-customers'] });
      toast.success('Role updated');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const openEdit = (c: Customer) => {
    setEditing(c);
    setEditForm({ full_name: c.full_name || '', email: c.email || '', password: '' });
  };

  const getAvatarUrl = (url: string | null) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    const { data } = supabase.storage.from('avatars').getPublicUrl(url);
    return data.publicUrl;
  };

  const filtered = customers?.filter(c => {
    const q = search.toLowerCase();
    if (!q) return true;
    return (c.full_name?.toLowerCase().includes(q)) || (c.email?.toLowerCase().includes(q)) || (c.phone?.includes(q)) || (c.address?.toLowerCase().includes(q));
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold">Customers</h1>
        <div className="relative w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search customers..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>
      {isLoading ? (
        <p className="text-center text-muted-foreground py-8">Loading customers...</p>
      ) : (
        <div className="grid gap-4">
          {filtered?.map(c => (
            <div key={c.id} className="rounded-lg border bg-card p-4">
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <Avatar className="h-14 w-14 shrink-0">
                  {getAvatarUrl(c.avatar_url) ? (
                    <AvatarImage src={getAvatarUrl(c.avatar_url)!} alt={c.full_name || 'Customer'} />
                  ) : null}
                  <AvatarFallback className="bg-muted text-muted-foreground">
                    <User className="h-6 w-6" />
                  </AvatarFallback>
                </Avatar>

                {/* Details */}
                <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-base">{c.full_name || 'Unnamed'}</h3>
                      <Badge className={c.suspended ? 'bg-destructive text-destructive-foreground' : 'bg-green-100 text-green-800'}>
                        {c.suspended ? 'Suspended' : 'Active'}
                      </Badge>
                      <div className="flex items-center gap-1.5">
                        <Shield className="h-3.5 w-3.5 text-muted-foreground" />
                        {c.id === currentUser?.id ? (
                          <Badge variant="outline" className="text-xs h-7 px-2">{c.role || 'customer'}</Badge>
                        ) : (
                          <Select value={c.role || 'customer'} onValueChange={(val) => changeRole.mutate({ id: c.id, role: val })}>
                            <SelectTrigger className="h-7 w-28 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="customer">Normal</SelectItem>
                              <SelectItem value="editor">Editor</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{c.email || '—'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 shrink-0" />
                      <span>{c.phone || '—'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 sm:col-span-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{c.address || '—'}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <Button variant="outline" size="sm" onClick={() => openEdit(c)}>
                    <Pencil className="h-3 w-3 mr-1" /> Edit
                  </Button>
                  {c.id !== currentUser?.id && (
                    <Button variant="outline" size="sm" onClick={() => toggleSuspend.mutate({ id: c.id, suspended: !c.suspended })}>
                      {c.suspended ? 'Unsuspend' : 'Suspend'}
                    </Button>
                  )}
                  {c.id !== currentUser?.id && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm"><Trash2 className="h-3 w-3 mr-1" /> Delete</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Customer</AlertDialogTitle>
                        <AlertDialogDescription>This will permanently delete this customer account and cannot be undone.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteUser.mutate(c.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  )}
                </div>
              </div>
            </div>
          ))}
          {customers?.length === 0 && <p className="p-6 text-center text-muted-foreground">No customers yet.</p>}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Customer</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); updateUser.mutate(); }} className="space-y-4">
            <div>
              <Label>Full Name</Label>
              <Input value={editForm.full_name} onChange={e => setEditForm({ ...editForm, full_name: e.target.value })} />
            </div>
            <div>
              <Label>New Email</Label>
              <Input type="email" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} placeholder="Leave empty to keep current" />
            </div>
            <div>
              <Label>New Password</Label>
              <Input type="password" value={editForm.password} onChange={e => setEditForm({ ...editForm, password: e.target.value })} placeholder="Leave empty to keep current" minLength={6} />
            </div>
            <Button type="submit" className="w-full" disabled={updateUser.isPending}>
              {updateUser.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
