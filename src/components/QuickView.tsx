import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/lib/cart-store';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { ShoppingBag, ShoppingCart, Plus, Minus } from 'lucide-react';

interface QuickViewProps {
  product: {
    id: string;
    name: string;
    price: number;
    previous_price?: number | null;
    image_url: string | null;
    category?: string | null;
    description?: string | null;
    sizes?: string[] | null;
    colors?: string[] | null;
    color_images?: Record<string, string> | null;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function QuickView({ product, open, onOpenChange }: QuickViewProps) {
  const navigate = useNavigate();
  const addItem = useCartStore(s => s.addItem);
  const { user } = useAuth();
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  const sizes = product.sizes ?? [];
  const colors = product.colors ?? [];
  const colorImages = (product.color_images as Record<string, string>) ?? {};
  const displayImage = selectedColor && colorImages[selectedColor] ? colorImages[selectedColor] : product.image_url;
  const showDiscount = product.previous_price && product.previous_price > product.price;
  const discountPercent = showDiscount ? Math.round(((product.previous_price! - product.price) / product.previous_price!) * 100) : 0;

  const handleAdd = () => {
    if (sizes.length > 0 && !selectedSize) { toast.error('Please select a size'); return; }
    if (colors.length > 0 && !selectedColor) { toast.error('Please select a color'); return; }
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      size: selectedSize,
      color: selectedColor,
      quantity,
      image: product.image_url ?? '',
    });
    toast.success('Added to cart!');
    onOpenChange(false);
  };

  const handleBuyNow = () => {
    if (sizes.length > 0 && !selectedSize) { toast.error('Please select a size'); return; }
    if (colors.length > 0 && !selectedColor) { toast.error('Please select a color'); return; }
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      size: selectedSize,
      color: selectedColor,
      quantity,
      image: product.image_url ?? '',
    });
    onOpenChange(false);
    navigate(user ? '/checkout' : '/auth');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm sm:max-w-md max-h-[90vh] overflow-y-auto p-4">
        {/* Image */}
        <div className="aspect-square overflow-hidden rounded-lg bg-muted relative">
          {displayImage ? (
            <img src={displayImage} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground text-xs">No image</div>
          )}
          {showDiscount && (
            <span className="absolute top-2 left-2 rounded bg-destructive px-2 py-0.5 text-xs font-bold text-destructive-foreground">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Info */}
        <div className="space-y-3 mt-2">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{product.category}</p>
          <h3 className="font-display text-lg font-bold leading-tight">{product.name}</h3>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-accent">৳{product.price.toLocaleString()}</span>
            {showDiscount && (
              <span className="text-sm text-muted-foreground line-through">৳{product.previous_price!.toLocaleString()}</span>
            )}
          </div>
          {product.description && <p className="text-xs text-muted-foreground line-clamp-3">{product.description}</p>}

          {/* Sizes */}
          {sizes.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-medium">Size</p>
              <div className="flex flex-wrap gap-1.5">
                {sizes.map(s => (
                  <button key={s} onClick={() => setSelectedSize(s)}
                    className={`rounded border px-3 py-1 text-xs font-medium transition-colors ${selectedSize === s ? 'border-accent bg-accent text-accent-foreground' : 'hover:border-accent'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Colors */}
          {colors.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-medium">Color</p>
              <div className="flex flex-wrap gap-1.5">
                {colors.map(c => (
                  <button key={c} onClick={() => setSelectedColor(c)}
                    className={`rounded border px-3 py-1 text-xs font-medium transition-colors ${selectedColor === c ? 'border-accent bg-accent text-accent-foreground' : 'hover:border-accent'}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-2">
            <p className="text-xs font-medium">Qty:</p>
            <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="rounded border p-1 hover:bg-muted"><Minus className="h-3 w-3" /></button>
            <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
            <button onClick={() => setQuantity(Math.min(100, quantity + 1))} className="rounded border p-1 hover:bg-muted"><Plus className="h-3 w-3" /></button>
          </div>

          {/* Buttons */}
          <div className="flex gap-2">
            <Button onClick={handleAdd} className="flex-1 gap-1.5 text-xs bg-accent text-accent-foreground hover:bg-accent/90" size="sm">
              <ShoppingBag className="h-3.5 w-3.5" /> Add to Cart
            </Button>
            <Button onClick={handleBuyNow} variant="outline" className="flex-1 gap-1.5 text-xs border-accent text-accent hover:bg-accent/10" size="sm">
              <ShoppingCart className="h-3.5 w-3.5" /> Buy Now
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
