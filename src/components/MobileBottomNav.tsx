import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, ShoppingCart, MessageCircle, User, ClipboardList } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { useAuth } from '@/hooks/useAuth';
import { useUnreadChat } from '@/hooks/useUnreadChat';

export default function MobileBottomNav() {
  const location = useLocation();
  const items = useCartStore((s) => s.items);
  const { user } = useAuth();
  const count = items.reduce((s, i) => s + i.quantity, 0);
  const chatUnread = useUnreadChat();

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/products', icon: LayoutGrid, label: 'Shop' },
    { to: '/cart', icon: ShoppingCart, label: 'Cart', badge: count },
    ...(user ? [{ to: '/orders', icon: ClipboardList, label: 'My Orders' }] : []),
    { to: user ? '/chat' : '/auth', icon: MessageCircle, label: 'Live Chat', badge: chatUnread },
    { to: user ? '/profile' : '/auth', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50" style={{ borderTop: '2.5px solid hsl(var(--navbar))', backgroundColor: 'hsl(var(--background))' }}>
      <div className="flex items-center justify-around py-2.5">
        {navItems.map((item) => {
          const active = !('external' in item) && isActive(item.to);
          const Icon = item.icon;

          if ('external' in item) {
            return (
              <a
                key={item.label}
                href={item.to}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-0.5 px-2 text-muted-foreground"
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </a>
            );
          }

          return (
            <Link
              key={item.label}
              to={item.to}
              className={`relative flex flex-col items-center gap-0.5 px-2 transition-colors ${
                active ? 'text-accent' : 'text-muted-foreground'
              }`}
            >
              <Icon className="h-5 w-5" />
              {'badge' in item && item.badge! > 0 && (
                <span className="absolute -top-1 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[9px] font-bold text-accent-foreground">
                  {item.badge}
                </span>
              )}
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
