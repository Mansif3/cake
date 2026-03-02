import { Link } from 'react-router-dom';
import { Eye, Share2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import QuickView from './QuickView';

interface Props {
  id: string;
  name: string;
  price: number;
  previousPrice?: number | null;
  image: string | null;
  category: string;
  description?: string | null;
  sizes?: string[] | null;
  colors?: string[] | null;
  color_images?: Record<string, string> | null;
}

export default function ProductCard({ id, name, price, previousPrice, image, category, description, sizes, colors, color_images }: Props) {
  const [quickView, setQuickView] = useState(false);
  const showDiscount = previousPrice && previousPrice > price;
  const discountPercent = showDiscount ? Math.round(((previousPrice - price) / previousPrice) * 100) : 0;

  return (
    <>
      <div className="group relative block animate-fade-in bg-card rounded-lg overflow-hidden border border-border shadow-sm hover:shadow-md transition-shadow">
        <Link to={`/products/${id}`}>
          <div className="aspect-square overflow-hidden bg-muted relative">
            {image ? (
              <img
                src={image}
                alt={name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground text-xs">No image</div>
            )}
            {showDiscount && (
              <span className="absolute top-1.5 left-1.5 rounded bg-destructive px-1.5 py-0.5 text-[9px] font-bold text-destructive-foreground leading-none">
                {discountPercent}% OFF
              </span>
            )}
          </div>
        </Link>
        {/* Quick View button */}
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQuickView(true); }}
          className="absolute top-1.5 right-1.5 rounded-full bg-background/80 backdrop-blur-sm p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-background z-10"
          aria-label="Quick View"
        >
          <Eye className="h-3.5 w-3.5 text-foreground" />
        </button>
        {/* Share button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const url = `${window.location.origin}/products/${id}`;
            if (navigator.share) {
              navigator.share({ title: name, url }).catch(() => {});
            } else {
              navigator.clipboard.writeText(url).then(() => toast.success('Link copied!'));
            }
          }}
          className="absolute bottom-12 right-1.5 rounded-full bg-background/80 backdrop-blur-sm p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-background z-10"
          aria-label="Share"
        >
          <Share2 className="h-3.5 w-3.5 text-foreground" />
        </button>
        <Link to={`/products/${id}`}>
          <div className="p-2 space-y-1">
            <h3 className="text-[11px] sm:text-xs font-medium leading-tight line-clamp-2 text-foreground">{name}</h3>
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs sm:text-sm font-bold text-foreground">৳{price.toLocaleString()}</span>
                {showDiscount && (
                  <span className="text-[10px] text-muted-foreground line-through">৳{previousPrice.toLocaleString()}</span>
                )}
              </div>
              {showDiscount && (
                <span className="text-[9px] font-bold text-destructive whitespace-nowrap">{discountPercent}%</span>
              )}
            </div>
          </div>
        </Link>
      </div>

      <QuickView
        product={{ id, name, price, previous_price: previousPrice, image_url: image, category, description, sizes, colors, color_images }}
        open={quickView}
        onOpenChange={setQuickView}
      />
    </>
  );
}
