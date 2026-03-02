import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/badge';
import { useEffect } from 'react';
import AboutSection from '@/components/AboutSection';

const statusColors: Record<string, string> = {
  Pending: 'bg-muted text-muted-foreground',
  'Payment Done': 'bg-blue-100 text-blue-800',
  'Payment Failed': 'bg-red-100 text-red-800',
  'Product Shipping': 'bg-amber-100 text-amber-800',
  Delivered: 'bg-green-100 text-green-800',
};

export default function Orders() {
  const { user } = useAuth();

  const { data: orders, refetch } = useQuery({
    queryKey: ['my-orders', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!user,
  });

  // Realtime subscription for order updates
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel('my-orders')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `user_id=eq.${user.id}` }, () => {
        refetch();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, refetch]);

  if (!user) return <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">Please login to view orders.</div>;

  return (
    <div className="container max-w-3xl py-12">
      <h1 className="mb-8 font-display text-3xl font-bold">My Orders</h1>
      {orders?.length === 0 && <p className="text-muted-foreground">No orders yet.</p>}
      <div className="space-y-6">
        {orders?.map(order => (
          <div key={order.id} className="rounded-lg border p-6 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <p className="text-xs text-muted-foreground">Order #{order.id.slice(0, 8)}</p>
                <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</p>
              </div>
              <Badge className={statusColors[order.status] ?? 'bg-muted'}>{order.status}</Badge>
            </div>
            <div className="space-y-2">
              {(order.order_items as any[])?.map((item: any) => (
                <div key={item.id} className="flex items-center gap-3">
                  {item.product_image && (
                    <img src={item.product_image} alt="" className="h-12 w-10 rounded object-cover" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.product_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {[item.size, item.color].filter(Boolean).join(' / ')} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">৳{(Number(item.price) * item.quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-between border-t pt-3">
              <span className="text-sm text-muted-foreground">{order.payment_method}</span>
              <span className="font-bold text-accent">৳{Number(order.total_amount).toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
