import { Link, Outlet, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Package, ShoppingCart, Users, Settings, MessageCircle, LayoutGrid, Layers, Image } from 'lucide-react';
import { useUnreadChat } from '@/hooks/useUnreadChat';

const allLinks = [
  { to: '/admin/chat', icon: MessageCircle, label: 'Chat', roles: ['admin', 'editor'] },
  { to: '/admin/orders', icon: ShoppingCart, label: 'Orders', roles: ['admin', 'editor'] },
  { to: '/admin/customers', icon: Users, label: 'Customers', roles: ['admin'] },
  { to: '/admin/products', icon: Package, label: 'Products', roles: ['admin', 'editor'] },
  { to: '/admin/categories', icon: LayoutGrid, label: 'Categories', roles: ['admin', 'editor'] },
  { to: '/admin/collections', icon: Layers, label: 'Collections', roles: ['admin', 'editor'] },
  { to: '/admin/banners', icon: Image, label: 'Shop Banners', roles: ['admin', 'editor'] },
  { to: '/admin/settings', icon: Settings, label: 'Settings', roles: ['admin'] },
];

export default function AdminLayout() {
  const { isAdmin, isEditor, role, loading } = useAuth();
  const location = useLocation();
  const chatUnread = useUnreadChat();

  if (loading) return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  if (!isAdmin && !isEditor) return <Navigate to="/" replace />;

  const allowedEditorPaths = ['/admin/products', '/admin/orders', '/admin/chat', '/admin/categories', '/admin/collections', '/admin/banners'];
  if (isEditor && !allowedEditorPaths.includes(location.pathname)) {
    return <Navigate to="/admin/orders" replace />;
  }

  const visibleLinks = allLinks.filter(l => l.roles.includes(role));

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <aside className="hidden w-56 border-r bg-card p-4 md:block">
        <h2 className="mb-6 font-display text-lg font-bold">Admin Panel</h2>
        <nav className="space-y-1">
          {visibleLinks.map(l => (
            <Link
              key={l.to}
              to={l.to}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                location.pathname === l.to ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              <l.icon className="h-4 w-4" />
              <span className="flex-1">{l.label}</span>
              {l.to === '/admin/chat' && chatUnread > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                  {chatUnread}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
