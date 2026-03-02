import { Link, useNavigate } from 'react-router-dom';
import AboutSection from '@/components/AboutSection';
import { ArrowRight, Truck, RotateCcw, Clock, BadgePercent, ChevronLeft, ChevronRight, ShoppingBag, ShieldCheck, Heart, Star, Gift, Zap, CreditCard, Package, ThumbsUp, Award, Headphones, Lock, LucideIcon } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import ProductCard from '@/components/ProductCard';
import { useSiteSettings, loadGoogleFont } from '@/hooks/useSiteSettings';
import { useAuth } from '@/hooks/useAuth';
import { useState, useEffect, useRef, useCallback } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';

const ICON_MAP: Record<string, LucideIcon> = {
  Truck, RotateCcw, Clock, BadgePercent, ShieldCheck, Heart, Star, Gift, Zap, CreditCard, Package, ThumbsUp, Award, Headphones, Lock,
};

function CollectionBannerCarousel({ collectionId }: { collectionId: string }) {
  const [index, setIndex] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const { data: banners = [] } = useQuery({
    queryKey: ['collection-banners-active', collectionId],
    queryFn: async () => {
      const { data } = await supabase
        .from('collection_banners')
        .select('*')
        .eq('collection_id', collectionId)
        .eq('active', true)
        .order('sort_order');
      return data ?? [];
    },
  });

  const startTimer = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    if (banners.length > 1) {
      timer.current = setInterval(() => {
        setIndex(prev => (prev + 1) % banners.length);
      }, 4000);
    }
  }, [banners.length]);

  useEffect(() => {
    startTimer();
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [startTimer]);

  if (banners.length === 0) return null;

  const goTo = (i: number) => { setIndex(i); startTimer(); };

  return (
    <div className="relative mt-2 rounded-lg overflow-hidden">
      {banners.map((banner, idx) => (
        <div
          key={banner.id}
          className={`${idx === index ? 'relative opacity-100' : 'absolute inset-0 opacity-0 pointer-events-none'} transition-opacity duration-700`}
        >
          {banner.link_url ? (
            <Link to={banner.link_url}>
              <img src={banner.image_url} alt="Banner" className="w-full h-auto object-contain" loading="lazy" />
            </Link>
          ) : (
            <img src={banner.image_url} alt="Banner" className="w-full h-auto object-contain" loading="lazy" />
          )}
        </div>
      ))}
      {banners.length > 1 && (
        <>
          <button onClick={() => goTo((index - 1 + banners.length) % banners.length)} className="absolute left-2 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/40 p-1 text-white">
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => goTo((index + 1) % banners.length)} className="absolute right-2 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/40 p-1 text-white">
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex gap-1 z-10">
            {banners.map((_, idx) => (
              <button key={idx} onClick={() => goTo(idx)} className={`h-1.5 rounded-full transition-all ${idx === index ? 'w-3.5 bg-white' : 'w-1.5 bg-white/50'}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function CollectionProductsCarousel({ products }: { products: any[] }) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: 'start', slidesToScroll: 1, dragFree: true },
    [Autoplay({ delay: 2500, stopOnInteraction: false, stopOnMouseEnter: true })]
  );

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  if (!products.length) return null;

  return (
    <div className="relative mt-2">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex gap-2">
          {products.map((p: any) => (
            <div key={p.id} className="min-w-0 shrink-0 grow-0 basis-[130px]">
              <ProductCard
                id={p.id}
                name={p.name}
                price={Number(p.price)}
                previousPrice={p.previous_price ? Number(p.previous_price) : null}
                image={p.image_url}
                category={p.category ?? 'General'}
                description={p.description}
                sizes={p.sizes}
                colors={p.colors}
                color_images={p.color_images as Record<string, string> | null}
              />
            </div>
          ))}
        </div>
      </div>
      <button onClick={scrollPrev} className="absolute left-1 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/40 p-1 text-white">
        <ChevronLeft className="h-3.5 w-3.5" />
      </button>
      <button onClick={scrollNext} className="absolute right-1 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/40 p-1 text-white">
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function SwipeToShopButton({ onComplete }: { onComplete: () => void }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [completed, setCompleted] = useState(false);
  const startX = useRef(0);
  const maxX = useRef(0);

  const THUMB_SIZE = 40;

  const handleStart = (clientX: number) => {
    if (completed) return;
    setDragging(true);
    startX.current = clientX - dragX;
    if (trackRef.current) {
      maxX.current = trackRef.current.offsetWidth - THUMB_SIZE - 8;
    }
  };

  const handleMove = (clientX: number) => {
    if (!dragging || completed) return;
    const newX = Math.max(0, Math.min(clientX - startX.current, maxX.current));
    setDragX(newX);
  };

  const handleEnd = () => {
    if (!dragging || completed) return;
    setDragging(false);
    if (dragX >= maxX.current * 0.5) {
      setDragX(maxX.current);
      setCompleted(true);
      setTimeout(() => onComplete(), 400);
    } else {
      setDragX(0);
    }
  };

  const progress = maxX.current > 0 ? dragX / maxX.current : 0;

  return (
    <div
      ref={trackRef}
      className="relative h-12 rounded-full overflow-hidden select-none touch-none"
      style={{ backgroundColor: 'hsl(var(--navbar))' }}
      onMouseMove={(e) => handleMove(e.clientX)}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      onTouchMove={(e) => handleMove(e.touches[0].clientX)}
      onTouchEnd={handleEnd}
    >
      {/* Animated arrows background */}
      <div className="absolute inset-0 flex items-center justify-center gap-1 pointer-events-none" style={{ opacity: 1 - progress }}>
        <span className="text-[11px] font-semibold tracking-wide" style={{ color: 'hsl(var(--navbar-foreground))', opacity: 0.9 }}>
          Go to view All Products
        </span>
        <ArrowRight className="h-3.5 w-3.5 animate-pulse" style={{ color: 'hsl(var(--navbar-foreground))', opacity: 0.6 }} />
        <ArrowRight className="h-3.5 w-3.5 animate-pulse" style={{ color: 'hsl(var(--navbar-foreground))', opacity: 0.4, animationDelay: '0.15s' }} />
      </div>

      {/* Swipe fill */}
      <div
        className="absolute top-0 left-0 h-full rounded-full transition-none"
        style={{
          width: dragX + THUMB_SIZE + 4,
          backgroundColor: 'hsl(var(--accent))',
          opacity: 0.25,
          transition: dragging ? 'none' : 'width 0.3s ease',
        }}
      />

      {/* Thumb */}
      <div
        className="absolute top-[3px] left-[3px] flex items-center justify-center rounded-full shadow-md cursor-grab active:cursor-grabbing"
        style={{
          width: THUMB_SIZE,
          height: THUMB_SIZE - 2,
          transform: `translateX(${dragX}px)`,
          transition: dragging ? 'none' : 'transform 0.3s ease',
          backgroundColor: completed ? 'hsl(var(--accent))' : 'hsl(var(--background))',
          color: completed ? 'hsl(var(--accent-foreground))' : 'hsl(var(--navbar))',
        }}
        onMouseDown={(e) => handleStart(e.clientX)}
        onTouchStart={(e) => handleStart(e.touches[0].clientX)}
      >
        {completed ? (
          <ShoppingBag className="h-4 w-4" />
        ) : (
          <ArrowRight className="h-4 w-4" />
        )}
      </div>
    </div>
  );
}

export default function Index() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bannerIndex, setBannerIndex] = useState(0);
  const bannerTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const siteSettings = useSiteSettings();
  const {
    site_name, hero_image_url,
    hero_tagline, hero_tagline_font, hero_tagline_color,
    hero_subtitle, hero_subtitle_font, hero_subtitle_color,
    hero_name_first_font, hero_name_first_size, hero_name_first_color,
    hero_name_last_font, hero_name_last_size, hero_name_last_color,
    site_first_name, site_last_name,
    featured_label, featured_label_font, featured_label_color,
    featured_heading, featured_heading_font, featured_heading_color,
    about_email, about_phone, about_address, about_text,
  } = siteSettings;
  const firstName = site_first_name || site_name;
  const lastName = site_last_name || '';

  const { data: products } = useQuery({
    queryKey: ['products-featured'],
    queryFn: async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('in_stock', true)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(24);
      return data ?? [];
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('*').order('sort_order', { ascending: true });
      return data ?? [];
    },
  });

  const { data: banners = [] } = useQuery({
    queryKey: ['banners-active'],
    queryFn: async () => {
      const { data } = await supabase.from('banners').select('*').eq('active', true).order('sort_order');
      return data ?? [];
    },
  });

  const { data: collections = [] } = useQuery({
    queryKey: ['collections-active'],
    queryFn: async () => {
      const { data } = await supabase.from('collections').select('*').eq('active', true).order('sort_order');
      return data ?? [];
    },
  });

  const { data: collectionProductsMap = {} } = useQuery({
    queryKey: ['collection-products-all', collections.map(c => c.id).join(',')],
    enabled: collections.length > 0,
    queryFn: async () => {
      const map: Record<string, any[]> = {};
      for (const col of collections) {
        const { data: cpData } = await supabase
          .from('collection_products')
          .select('product_id')
          .eq('collection_id', col.id)
          .order('sort_order');
        if (cpData && cpData.length > 0) {
          const productIds = cpData.map(cp => cp.product_id);
          const { data: prods } = await supabase
            .from('products')
            .select('*')
            .in('id', productIds)
            .is('deleted_at', null);
          map[col.id] = productIds
            .map(pid => prods?.find(p => p.id === pid))
            .filter(Boolean);
        }
      }
      return map;
    },
  });

  // Banner auto-rotation
  const startBannerTimer = useCallback(() => {
    if (bannerTimer.current) clearInterval(bannerTimer.current);
    if (banners.length > 1) {
      bannerTimer.current = setInterval(() => {
        setBannerIndex(prev => (prev + 1) % banners.length);
      }, 4000);
    }
  }, [banners.length]);

  useEffect(() => {
    startBannerTimer();
    return () => { if (bannerTimer.current) clearInterval(bannerTimer.current); };
  }, [startBannerTimer]);

  const goToBanner = (idx: number) => {
    setBannerIndex(idx);
    startBannerTimer();
  };

  // Load collection title fonts dynamically
  useEffect(() => {
    collections.forEach(col => {
      if (col.title_font) loadGoogleFont(col.title_font);
    });
  }, [collections]);

  const filteredProducts = products;

  return (
    <div className="pb-0">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-muted" style={{ minHeight: '280px' }}>
        {hero_image_url && <img src={hero_image_url} alt={site_name} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />}
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative z-10 w-full text-center px-4 pt-24 pb-8">
          {!user && (
            <div className="flex items-center justify-end gap-2 mb-3">
              <Link to="/auth" className="text-xs font-medium underline" style={{ color: 'hsl(var(--navbar-foreground))' }}>Log In</Link>
              <span className="text-xs opacity-60" style={{ color: 'hsl(var(--navbar-foreground))' }}>or</span>
              <Link to="/auth">
                <Button size="sm" className="rounded-full bg-background text-xs font-semibold h-7 px-3" style={{ color: 'hsl(var(--navbar))' }}>
                  Sign Up
                </Button>
              </Link>
            </div>
          )}
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.25em]" style={{ fontFamily: hero_tagline_font ? `"${hero_tagline_font}", sans-serif` : undefined, color: hero_tagline_color || 'rgba(255,255,255,0.8)' }}>{hero_tagline}</p>
          <h1 className="font-display leading-tight">
            <span className="block" style={{ fontFamily: hero_name_first_font ? `"${hero_name_first_font}", serif` : undefined, fontSize: hero_name_first_size || '2.2rem', color: hero_name_first_color || '#ffffff', fontWeight: 700 }}>{firstName}</span>
            {lastName && <span className="block" style={{ fontFamily: hero_name_last_font ? `"${hero_name_last_font}", serif` : undefined, fontSize: hero_name_last_size || '3rem', color: hero_name_last_color || '#ffffff', fontWeight: 900 }}>{lastName}</span>}
          </h1>
          <p className="mx-auto mt-1 max-w-sm text-xs" style={{ fontFamily: hero_subtitle_font ? `"${hero_subtitle_font}", sans-serif` : undefined, color: hero_subtitle_color || 'rgba(255,255,255,0.85)' }}>
            {hero_subtitle}
          </p>
        </div>
      </section>

      {/* Service Highlights */}
      <section className="border-b border-border bg-card">
        <div className="flex items-center justify-around py-2.5 px-2">
          {(siteSettings.service_highlights || []).map((item, idx) => {
            const IconComp = ICON_MAP[item.icon] || Truck;
            return (
              <div key={idx} className="flex flex-col items-center gap-1 text-center">
                <IconComp className="h-4 w-4 text-accent" />
                <span className="text-[9px] sm:text-[10px] font-medium text-muted-foreground leading-tight">{item.label}</span>
              </div>
            );
          })}
        </div>
      </section>


      {/* Collection Sections with their own banners */}
      {collections.map((col) => {
        const colProducts = collectionProductsMap[col.id];
        const hasProducts = colProducts && colProducts.length > 0;
        if (!hasProducts) return null;
        return (
          <section key={col.id} className="pt-4">
            <div className="mb-2 px-3 text-center">
              <h2 className="font-display font-bold" style={{
                color: col.title_color || undefined,
                fontFamily: col.title_font ? `"${col.title_font}", serif` : undefined,
                fontSize: col.title_size || '1rem',
              }}>{col.name}</h2>
            </div>
            <CollectionBannerCarousel collectionId={col.id} />
            <CollectionProductsCarousel products={colProducts} />
          </section>
        );
      })}

      {/* Swipe to Shop Button */}
      <section className="py-3 flex justify-center"><div className="w-1/2">
        <SwipeToShopButton onComplete={() => navigate('/products')} />
      </div></section>

      <AboutSection />
    </div>
  );
}