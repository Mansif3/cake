import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useCartStore } from '@/lib/cart-store';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Copy, Plus, Minus, Trash2, ArrowLeft } from 'lucide-react';

interface PaymentMethod { name: string; number: string; }

export default function Checkout() {
  const { items, total, clearCart, updateQuantity, removeItem } = useCartStore();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [method, setMethod] = useState<string>('');
  const [phone, setPhone] = useState('');
  const [trxId, setTrxId] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ['site-settings'],
    queryFn: async () => {
      const { data } = await supabase.from('site_settings').select('*').limit(1).single();
      return data;
    },
  });

  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data } = await supabase.from('profiles').select('suspended').eq('id', user.id).single();
      return data;
    },
    enabled: !!user,
  });

  const isSuspended = profile?.suspended === true;
  const deliveryCharge = Number((settings as any)?.delivery_charge ?? 0);
  const grandTotal = total() + deliveryCharge;
  const paymentMethods: PaymentMethod[] = ((settings as any)?.payment_methods as PaymentMethod[]) ?? [];

  const getNumber = (m: string) => {
    const pm = paymentMethods.find(p => p.name === m);
    return pm?.number ?? '';
  };

  const handleGoToPayment = () => {
    if (!address) {
      toast.error('Please enter your shipping address');
      return;
    }
    if (address.length > 500) {
      toast.error('Address must be under 500 characters');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !method || !phone || !trxId) {
      toast.error('Please fill all fields');
      return;
    }
    if (isSuspended) {
      toast.error('Your account is suspended. You cannot place orders.');
      return;
    }
    if (phone.length > 20 || !/^0\d{9,13}$/.test(phone)) {
      toast.error('Enter a valid phone number (e.g. 01XXXXXXXXX)');
      return;
    }
    if (trxId.length > 50) {
      toast.error('Transaction ID must be under 50 characters');
      return;
    }
    setLoading(true);
    try {
      const { data: order, error: orderErr } = await supabase.from('orders').insert({
        user_id: user.id,
        total_amount: grandTotal,
        payment_method: method,
        sender_phone: phone,
        trx_id: trxId,
        shipping_address: address,
      }).select().single();

      if (orderErr) throw orderErr;

      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.productId,
        product_name: item.name,
        product_image: item.image,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        price: item.price,
      }));

      const { error: itemsErr } = await supabase.from('order_items').insert(orderItems);
      if (itemsErr) throw itemsErr;

      clearCart();
      toast.success('Order placed successfully!');
      navigate('/orders');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="container max-w-2xl py-12">
      {/* Step indicator */}
      <div className="mb-8 flex items-center gap-3">
        <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${step >= 1 ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground'}`}>1</div>
        <div className={`h-0.5 flex-1 ${step >= 2 ? 'bg-accent' : 'bg-border'}`} />
        <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${step >= 2 ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground'}`}>2</div>
      </div>

      {step === 1 && (
        <div className="space-y-8">
          <h1 className="font-display text-3xl font-bold">Checkout</h1>

          {/* Shipping */}
          <div className="space-y-4 rounded-lg border p-6">
            <h2 className="font-display text-xl font-semibold">Shipping Address</h2>
            <Textarea value={address} onChange={e => setAddress(e.target.value)} placeholder="Enter your full address" required />
          </div>

          {/* Summary */}
          <div className="rounded-lg border p-6">
            <h2 className="font-display text-xl font-semibold mb-4">Order Summary</h2>
            {items.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm py-2">
                <div className="flex-1">
                  <span>{item.name} {item.size && `(${item.size})`} {item.color && `- ${item.color}`}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => updateQuantity(item.productId, item.size, item.color, Math.max(1, item.quantity - 1))}
                    className="rounded border p-0.5 hover:bg-muted"><Minus className="h-3 w-3" /></button>
                  <span className="w-6 text-center font-medium">{item.quantity}</span>
                  <button type="button" onClick={() => updateQuantity(item.productId, item.size, item.color, Math.min(100, item.quantity + 1))}
                    className="rounded border p-0.5 hover:bg-muted"><Plus className="h-3 w-3" /></button>
                </div>
                <span className="w-24 text-right font-medium">৳{(item.price * item.quantity).toLocaleString()}</span>
                <button type="button" onClick={() => removeItem(item.productId, item.size, item.color)}
                  className="ml-2 text-destructive hover:text-destructive/80"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
            {deliveryCharge > 0 && (
              <div className="flex justify-between text-sm py-1 text-muted-foreground">
                <span>Delivery Charge</span>
                <span>৳{deliveryCharge.toLocaleString()}</span>
              </div>
            )}
            {deliveryCharge === 0 && (
              <div className="flex justify-between text-sm py-1 text-green-600">
                <span>Delivery</span>
                <span>Free</span>
              </div>
            )}
            <div className="mt-4 flex justify-between border-t pt-4 font-bold text-lg">
              <span>Total</span>
              <span className="text-accent">৳{grandTotal.toLocaleString()}</span>
            </div>
          </div>

          {isSuspended && (
            <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-center text-destructive font-medium">
              Your account is suspended. You cannot place orders.
            </div>
          )}

          <Button type="button" size="lg" className="w-full bg-accent text-accent-foreground hover:bg-gold-dark" disabled={isSuspended} onClick={handleGoToPayment}>
            Go To Payment
          </Button>
        </div>
      )}

      {step === 2 && (
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setStep(1)} className="rounded-full border p-2 hover:bg-muted transition-colors">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h1 className="font-display text-3xl font-bold">Payment</h1>
          </div>

          {/* Amount to pay */}
          <div className="rounded-lg border p-6 text-center">
            <p className="text-sm text-muted-foreground">Amount to Pay</p>
            <p className="text-3xl font-bold text-accent">৳{grandTotal.toLocaleString()}</p>
          </div>

          {/* Payment Method */}
          <div className="space-y-4 rounded-lg border p-6">
            <h2 className="font-display text-xl font-semibold">Payment Method</h2>
            <div className="grid grid-cols-2 gap-3">
              {paymentMethods.map(m => (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => setMethod(m.name)}
                  className={`rounded-lg border-2 p-4 text-center font-semibold transition-colors ${
                    method === m.name ? 'border-accent bg-accent/10' : 'border-border hover:border-accent/50'
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>

            {method && (
              <div className="mt-4 space-y-4 rounded-md bg-muted p-4 animate-fade-in">
                <p className="text-sm font-medium flex items-center gap-2 flex-wrap">
                  Send Money to: <span className="font-bold text-accent">{getNumber(method) || 'Not set by admin'}</span>
                  {getNumber(method) && (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(getNumber(method));
                        toast.success('Number copied!');
                      }}
                      className="inline-flex items-center gap-1 rounded bg-accent/20 px-2 py-0.5 text-xs font-semibold text-accent hover:bg-accent/30 transition-colors"
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">
                  Open your {method} app → Send Money → Enter the number above → Amount: ৳{grandTotal.toLocaleString()} → Confirm
                </p>
                <div className="space-y-3">
                  <div>
                    <Label>Your {method} Phone Number</Label>
                    <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="01XXXXXXXXX" required />
                  </div>
                  <div>
                    <Label>Transaction ID (TrxID)</Label>
                    <Input value={trxId} onChange={e => setTrxId(e.target.value)} placeholder="Enter TrxID" required />
                  </div>
                </div>
              </div>
            )}
          </div>

          {isSuspended && (
            <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-center text-destructive font-medium">
              Your account is suspended. You cannot place orders.
            </div>
          )}

          <Button type="submit" size="lg" className="w-full bg-accent text-accent-foreground hover:bg-gold-dark" disabled={loading || isSuspended}>
            {loading ? 'Placing Order...' : 'Place Order'}
          </Button>
        </form>
      )}
    </div>
  );
}
