import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Camera, Save, Loader2, LogOut } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import AboutSection from '@/components/AboutSection';

export default function Profile() {
  const { user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState({ full_name: '', phone: '', address: '', avatar_url: '' });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setEmail(user.email ?? '');
    supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
      if (data) {
        setProfile({
          full_name: data.full_name ?? '',
          phone: data.phone ?? '',
          address: data.address ?? '',
          avatar_url: (data as any).avatar_url ?? '',
        });
      }
    });
  }, [user]);

  if (authLoading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  if (!user) return <Navigate to="/auth" replace />;

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be under 2MB'); return; }

    setUploading(true);
    const ext = file.name.split('.').pop();
    const path = `${user.id}/avatar.${ext}`;

    const { error: uploadErr } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
    if (uploadErr) { toast.error('Upload failed'); setUploading(false); return; }

    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path);
    const avatarUrl = `${publicUrl}?t=${Date.now()}`;

    await supabase.from('profiles').update({ avatar_url: avatarUrl } as any).eq('id', user.id);
    setProfile(p => ({ ...p, avatar_url: avatarUrl }));
    toast.success('Photo updated!');
    setUploading(false);
  };

  const handleSaveProfile = async () => {
    const name = profile.full_name.trim();
    const phone = profile.phone.trim();
    const addr = profile.address.trim();
    if (name && name.length > 100) { toast.error('Name must be under 100 characters'); return; }
    if (phone && phone.length > 20) { toast.error('Phone must be under 20 characters'); return; }
    if (addr && addr.length > 500) { toast.error('Address must be under 500 characters'); return; }

    setSaving(true);
    try {
      const { error } = await supabase.from('profiles').update({
        full_name: name || null,
        phone: phone || null,
        address: addr || null,
      }).eq('id', user.id);
      if (error) throw error;
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    setSaving(false);
  };

  const handleUpdateEmail = async () => {
    if (!email.trim()) return;
    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ email: email.trim() });
      if (error) throw error;
      toast.success('Confirmation email sent to your new address');
    } catch (e: any) { toast.error(e.message); }
    setSaving(false);
  };

  const handleUpdatePassword = async () => {
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (password !== confirmPassword) { toast.error('Passwords do not match'); return; }
    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success('Password updated!');
      setPassword('');
      setConfirmPassword('');
    } catch (e: any) { toast.error(e.message); }
    setSaving(false);
  };

  const initials = (profile.full_name || user.email || '?').slice(0, 2).toUpperCase();

  return (
    <div className="container max-w-2xl py-8 space-y-6">
      

      {/* Avatar */}
      <Card>
        <CardContent className="flex items-center gap-6 pt-6">
          <div className="relative group cursor-pointer" onClick={() => fileRef.current?.click()}>
            <Avatar className="h-24 w-24">
              {profile.avatar_url ? <AvatarImage src={profile.avatar_url} /> : null}
              <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
            </Avatar>
            <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
              {uploading ? <Loader2 className="h-6 w-6 text-white animate-spin" /> : <Camera className="h-6 w-6 text-white" />}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </div>
          <div>
            <p className="font-semibold text-lg">{profile.full_name || 'Set your name'}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </CardContent>
      </Card>

      {/* Profile Info */}
      <Card>
        <CardHeader><CardTitle>Personal Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Full Name</Label>
            <Input value={profile.full_name} onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))} />
          </div>
          <div>
            <Label>Phone</Label>
            <Input value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} />
          </div>
          <div>
            <Label>Address</Label>
            <Input value={profile.address} onChange={e => setProfile(p => ({ ...p, address: e.target.value }))} />
          </div>
          <Button onClick={handleSaveProfile} disabled={saving}>
            <Save className="h-4 w-4 mr-2" /> {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </CardContent>
      </Card>

      {/* Email */}
      <Card>
        <CardHeader><CardTitle>Change Email</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>New Email</Label>
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <Button onClick={handleUpdateEmail} disabled={saving}>Update Email</Button>
        </CardContent>
      </Card>

      {/* Password */}
      <Card>
        <CardHeader><CardTitle>Change Password</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>New Password</Label>
            <Input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={6} placeholder="At least 6 characters" />
          </div>
          <div>
            <Label>Confirm Password</Label>
            <Input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Repeat password" />
          </div>
          <Button onClick={handleUpdatePassword} disabled={saving}>Update Password</Button>
        </CardContent>
      </Card>

      {/* Logout */}
      <Button
        variant="destructive"
        className="w-full gap-2"
        onClick={async () => { await signOut(); navigate('/'); }}
      >
        <LogOut className="h-4 w-4" /> Logout
      </Button>
    </div>
  );
}
