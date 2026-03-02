import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Trash2, XCircle, Search } from 'lucide-react';

const STATUSES = ['Pending', 'Payment Done', 'Product Shipping', 'Delivered'];
const ALL_TABS = ['All', 'Pending', 'Payment Done', 'Product Shipping', 'Delivered', 'Payment Failed'];
const STATUS_ORDER: Record<string, number> = { 'Pending': 0, 'Payment Failed': 1, 'Payment Done': 2, 'Product Shipping': 3, 'Delivered': 4 };

const statusColors: Record<string, string> = {
  Pending: 'bg-muted text-muted-foreground',
  'Payment Done': 'bg-blue-100 text-blue-800',
  'Payment Failed': 'bg-red-100 text-red-800',
  'Product Shipping': 'bg-amber-100 text-amber-800',
  Delivered: 'bg-green-100 text-green-800',
};

export default function AdminOrders() {
  const { isAdmin, isEditor } = useAuth();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');

  const { data: orders } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => {
      const { data } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .order('created_at', { ascending: false });
      
      // Fetch customer names
      if (data) {
        const userIds = [...new Set(data.map(o => o.user_id))];
        const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', userIds);
        const nameMap = Object.fromEntries((profiles ?? []).map(p => [p.id, p.full_name]));
        const mapped = data.map(o => ({ ...o, customer_name: nameMap[o.user_id] || 'N/A' }));
        return mapped.sort((a, b) => (STATUS_ORDER[a.status] ?? 99) - (STATUS_ORDER[b.status] ?? 99));
      }
      return data ?? [];
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from('orders').update({ status }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Status updated');
    },
  });

  const deleteOrder = useMutation({
    mutationFn: async (id: string) => {
      const { error: itemsErr } = await supabase.from('order_items').delete().eq('order_id', id);
      if (itemsErr) throw itemsErr;
      const { error } = await supabase.from('orders').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Order deleted');
    },
    onError: (e: any) => toast.error(e.message),
  });
  const filteredOrders = orders?.filter((order) => {
    const matchesTab = activeTab === 'All' || order.status === activeTab;
    const matchesSearch = !search || 
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      ((order as any).customer_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (order.trx_id || '').toLowerCase().includes(search.toLowerCase()) ||
      (order.sender_phone || '').toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold">Orders</h1>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by order ID, customer, TrxID, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4 flex flex-wrap h-auto gap-1">
          {ALL_TABS.map((tab) => (
            <TabsTrigger key={tab} value={tab} className="text-xs">
              {tab} ({orders?.filter(o => tab === 'All' ? true : o.status === tab).length ?? 0})
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {filteredOrders?.length === 0 && <p className="text-muted-foreground">No orders found.</p>}
      <div className="space-y-4">
        {filteredOrders?.map((order) => (
          <div key={order.id} className="rounded-lg border p-5 animate-fade-in">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <p className="font-semibold">Order #{order.id.slice(0, 8)}</p>
                <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleString()}</p>
                <p className="text-sm mt-1">Customer: {(order as any).customer_name || 'N/A'}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge className={statusColors[order.status] ?? 'bg-muted'}>{order.status}</Badge>
                {(isAdmin || isEditor) && (
                  <Select value={order.status} onValueChange={(v) => updateStatus.mutate({ id: order.id, status: v })}>
                    <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                )}
                {(isAdmin || isEditor) && order.status !== 'Payment Failed' && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        <XCircle className="h-3 w-3 mr-1" /> Payment Failed
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Mark as Payment Failed?</AlertDialogTitle>
                        <AlertDialogDescription>This will change the order status to "Payment Failed".</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => updateStatus.mutate({ id: order.id, status: 'Payment Failed' })} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Confirm</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            </div>

            {/* Payment Info */}
            <div className="mb-4 rounded bg-muted p-3 text-sm">
              <p><strong>Payment:</strong> {order.payment_method}</p>
              <p><strong>Sender Phone:</strong> {order.sender_phone}</p>
              <p><strong>TrxID:</strong> {order.trx_id}</p>
              <p><strong>Address:</strong> {order.shipping_address}</p>
            </div>

            {/* Items */}
            <div className="space-y-2">
              {(order.order_items as any[])?.map((item: any) => (
                <div key={item.id} className="flex items-center gap-3">
                  {item.product_image && <img src={item.product_image} className="h-12 w-10 rounded object-cover" alt="" />}
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.product_name}</p>
                    <p className="text-xs text-muted-foreground">{[item.size, item.color].filter(Boolean).join(' / ')} × {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold">৳{(Number(item.price) * item.quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 border-t pt-3 flex items-center justify-between">
              {isAdmin && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm"><Trash2 className="h-3 w-3 mr-1" /> Delete Order</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Order</AlertDialogTitle>
                      <AlertDialogDescription>This will permanently delete this order and all its items.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => deleteOrder.mutate(order.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
              <span className="font-bold text-accent">Total: ৳{Number(order.total_amount).toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
