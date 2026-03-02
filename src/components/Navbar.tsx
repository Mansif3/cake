import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, User, Menu, X, Shield, Search } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useCartStore } from '@/lib/cart-store';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');
  const { user, isAdmin, isEditor, signOut } = useAuth();
  const items = useCartStore((s) => s.items);
  const { site_name, site_first_name, site_last_name, logo_url, site_name_first_font, site_name_first_size, site_name_first_color, site_name_last_font, site_name_last_size, site_name_last_color } = useSiteSettings();
  const firstName = site_first_name || site_name;
  const lastName = site_last_name || '';
  const count = items.reduce((s, i) => s + i.quantity, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <>
      {/* Transparent overlay navbar */}
      <nav className="absolute top-0 left-0 right-0 z-50 text-white">
        <div className={`container flex h-12 items-center justify-between ${location.pathname !== '/' ? '[&_.nav-icons]:text-black' : '[&_.nav-icons]:text-white'}`}>
          {!isAdminPage && (
            <>
              <div className="flex items-center gap-3">
                <button className="md:hidden" onClick={() => setOpen(!open)}>
                  {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
                <Link to="/" className="flex items-center gap-1.5 font-display text-lg font-bold tracking-tight">
                  {logo_url ? <img src={logo_url} alt={site_name} className="h-7 w-auto object-contain" /> : null}
                  <span style={{ fontFamily: site_name_first_font ? `"${site_name_first_font}", serif` : undefined, fontSize: site_name_first_size || undefined, color: site_name_first_color || 'inherit' }}>{firstName}</span>
                  {lastName && <span style={{ fontFamily: site_name_last_font ? `"${site_name_last_font}", serif` : undefined, fontSize: site_name_last_size || undefined, color: site_name_last_color || 'inherit' }}>{lastName}</span>}
                </Link>
              </div>
              <div className="nav-icons flex items-center gap-1">
                {/* Inline search on non-home pages */}
                {location.pathname !== '/' && location.pathname !== '/profile' && location.pathname !== '/chat' && (
                  <form onSubmit={handleSearch} className="hidden sm:flex items-center overflow-hidden rounded-full bg-white/90 backdrop-blur-sm shadow-sm mr-2">
                    <input
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Search..."
                      className="w-32 bg-transparent px-2.5 py-1 text-xs text-foreground outline-none placeholder:text-muted-foreground"
                    />
                    <button type="submit" className="mr-0.5 rounded-full p-1.5 bg-foreground text-background hover:opacity-90 transition-opacity">
                      <Search className="h-3 w-3" />
                    </button>
                  </form>
                )}
                {(isAdmin || isEditor) && (
                  <Link to="/admin" className="flex flex-col items-center px-2 opacity-90 hover:opacity-100 transition-opacity">
                    <Shield className="h-5 w-5" />
                    <span className="text-[10px] font-medium hidden sm:block">Admin</span>
                  </Link>
                )}
                <Link to={user ? '/profile' : '/auth'} className="flex flex-col items-center px-2 opacity-90 hover:opacity-100 transition-opacity">
                  <User className="h-5 w-5" />
                  <span className="text-[10px] font-medium hidden sm:block">Profile</span>
                </Link>
                <Link to="/cart" className="relative flex flex-col items-center px-2 opacity-90 hover:opacity-100 transition-opacity">
                  <ShoppingBag className="h-5 w-5" />
                  {count > 0 && (
                    <span className="absolute -top-1 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-foreground text-[9px] font-bold text-background">
                      {count}
                    </span>
                  )}
                  <span className="text-[10px] font-medium hidden sm:block">Cart</span>
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Search bar - only on homepage, centered below */}
        {!isAdminPage && location.pathname === '/' && (
        <div className="px-4 pb-2">
          <form onSubmit={handleSearch} className="flex items-center overflow-hidden rounded-full bg-white/90 backdrop-blur-sm shadow-sm max-w-md mx-auto">
            <Search className="ml-3 h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="flex-1 bg-transparent px-2 py-1.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            <button type="submit" className="mr-1 rounded-full px-3 py-1 text-xs font-semibold bg-foreground text-background">
              Search
            </button>
          </form>
        </div>
        )}

        {/* Mobile dropdown */}
        {open && (
          <div className="border-t border-white/20 md:hidden animate-fade-in bg-black/70 backdrop-blur-sm">
            <div className="container flex flex-col gap-4 py-4">
              <Link to="/" onClick={() => setOpen(false)} className="text-sm font-medium uppercase">Home</Link>
              <Link to="/products" onClick={() => setOpen(false)} className="text-sm font-medium uppercase">Shop</Link>
              {user && <Link to="/orders" onClick={() => setOpen(false)} className="text-sm font-medium uppercase">My Orders</Link>}
              {user ? (
                <button onClick={() => { signOut(); setOpen(false); }} className="text-left text-sm font-medium uppercase">Logout</button>
              ) : (
                <Link to="/auth" onClick={() => setOpen(false)} className="text-sm font-medium uppercase">Login / Sign Up</Link>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
