import { Link } from 'react-router-dom';
import { useCartStore } from '@/lib/cart-store';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import AboutSection from '@/components/AboutSection';

export default function Cart() {
  const { items, removeItem, updateQuantity, total } = useCartStore();
  const { user } = useAuth();

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <ShoppingBag className="h-16 w-16 text-muted-foreground/40" />
        <h1 className="font-display text-2xl font-bold">Your cart is empty</h1>
        <Link to="/products"><Button variant="outline">Continue Shopping</Button></Link>
      </div>
    );
  }

  return (
    <div className="container max-w-3xl py-12">
      <h1 className="mb-8 font-display text-3xl font-bold">Shopping Cart</h1>
      <div className="space-y-4">
        {items.map((item, i) => (
          <div key={i} className="flex gap-4 rounded-lg border p-4 animate-fade-in">
            <div className="h-24 w-20 flex-shrink-0 overflow-hidden rounded-md bg-muted">
              {item.image ? <img src={item.image} alt={item.name} className="h-full w-full object-cover" /> : null}
            </div>
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <h3 className="font-semibold">{item.name}</h3>
                <p className="text-xs text-muted-foreground">{[item.size, item.color].filter(Boolean).join(' / ')}</p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQuantity(item.productId, item.size, item.color, Math.max(1, item.quantity - 1))}
                    className="rounded border p-1 hover:bg-muted"><Minus className="h-3 w-3" /></button>
                  <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, item.size, item.color, item.quantity + 1)}
                    className="rounded border p-1 hover:bg-muted"><Plus className="h-3 w-3" /></button>
                </div>
                <p className="font-semibold text-accent">৳{(item.price * item.quantity).toLocaleString()}</p>
                <button onClick={() => removeItem(item.productId, item.size, item.color)}
                  className="text-destructive hover:text-destructive/80"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between border-t pt-6">
        <p className="text-lg font-bold">Total: <span className="text-accent">৳{total().toLocaleString()}</span></p>
        {user ? (
          <Link to="/checkout"><Button size="lg" className="bg-accent text-accent-foreground hover:bg-gold-dark">Proceed to Checkout</Button></Link>
        ) : (
          <Link to="/auth"><Button size="lg" className="bg-accent text-accent-foreground hover:bg-gold-dark">Login to Checkout</Button></Link>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between border-t pt-6">
        <p className="text-lg font-bold">Total: <span className="text-accent">৳{total().toLocaleString()}</span></p>
        {user ? (
          <Link to="/checkout"><Button size="lg" className="bg-accent text-accent-foreground hover:bg-gold-dark">Proceed to Checkout</Button></Link>
        ) : (
          <Link to="/auth"><Button size="lg" className="bg-accent text-accent-foreground hover:bg-gold-dark">Login to Checkout</Button></Link>
        )}
      </div>
    </div>
  );
}
