import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import ProductCard from '@/components/ProductCard';
import { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useSearchParams, Link } from 'react-router-dom';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import AboutSection from '@/components/AboutSection';

export default function Products() {
  const { show_gender_filter } = useSiteSettings();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [genderFilter, setGenderFilter] = useState<string | null>(null);
  const [bannerIndex, setBannerIndex] = useState(0);
  const bannerTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  useEffect(() => {
    const s = searchParams.get('search');
    const c = searchParams.get('category');
    if (s) setSearch(s);
    if (c) setCategory(c);
  }, [searchParams]);

  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const { data } = await supabase.from('products').select('*').eq('in_stock', true).is('deleted_at', null).order('created_at', { ascending: false });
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

  const { data: dbCategories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('*').order('sort_order', { ascending: true });
      return data ?? [];
    },
  });

  const productCategories = ['All', ...new Set(products?.map(p => p.category ?? 'General'))];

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

  const filtered = products?.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'All' || p.category === category;
    const matchGender = !genderFilter || (p as any).gender === genderFilter || !(p as any).gender;
    return matchSearch && matchCat && matchGender;
  });

  return (
    <div className="pb-4 pt-14">
      {/* Mobile Search */}
      <div className="px-4 py-1.5 sm:hidden">
        <form onSubmit={handleSearch} className="flex items-center overflow-hidden rounded-full bg-white/90 backdrop-blur-sm shadow-sm max-w-md mx-auto">
          <Search className="ml-3 h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search..."
            className="flex-1 bg-transparent px-2 py-1.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <button type="submit" className="mr-1 rounded-full px-3 py-1 text-xs font-semibold bg-foreground text-background">
            Search
          </button>
        </form>
      </div>

      {/* Banner Carousel */}
      {banners.length > 0 && (
        <section className="relative overflow-hidden">
          <div className="relative">
            {banners.map((banner, idx) => (
              <div
                key={banner.id}
                className={`${idx === bannerIndex ? 'relative opacity-100' : 'absolute inset-0 opacity-0 pointer-events-none'} transition-opacity duration-700`}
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
                <button onClick={() => goToBanner((bannerIndex - 1 + banners.length) % banners.length)} className="absolute left-2 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/40 p-1 text-white">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button onClick={() => goToBanner((bannerIndex + 1) % banners.length)} className="absolute right-2 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/40 p-1 text-white">
                  <ChevronRight className="h-4 w-4" />
                </button>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                  {banners.map((_, idx) => (
                    <button key={idx} onClick={() => goToBanner(idx)} className={`h-1.5 rounded-full transition-all ${idx === bannerIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}`} />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* Category Circles */}
      {dbCategories.length > 0 && (
        <section className="py-3 border-b border-border">
          <div className="flex items-center">
            <div className="overflow-x-auto scrollbar-hide flex-1">
              <div className="flex gap-3 px-4 min-w-max">
                {dbCategories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(category === cat.name ? 'All' : cat.name)}
                    className={`group flex shrink-0 flex-col items-center gap-1 ${category === cat.name ? 'opacity-100' : 'opacity-70'}`}
                  >
                    <div className={`h-14 w-14 sm:h-16 sm:w-16 overflow-hidden rounded-full border-2 shadow-sm transition-transform group-hover:scale-105 bg-card ${category === cat.name ? 'border-accent' : 'border-border'}`}>
                      {cat.image_url ? (
                        <img src={cat.image_url} alt={cat.name} className="h-full w-full object-cover" loading="lazy" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground text-[9px]">No img</div>
                      )}
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-medium text-center max-w-[60px] truncate">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>
            {show_gender_filter && (
            <div className="flex flex-col shrink-0 gap-2 px-3 border-l border-border">
              {['Women', 'Men'].map(g => (
                <button
                  key={g}
                  onClick={() => setGenderFilter(genderFilter === g ? null : g)}
                  className={`rounded-full px-5 py-2.5 text-xs font-bold transition-colors ${
                    genderFilter === g
                      ? 'bg-foreground text-background'
                      : 'bg-foreground/80 text-background hover:bg-foreground'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            )}
          </div>
        </section>
      )}


      {/* Product Grid */}
      <div className="px-2">
        {filtered && filtered.length > 0 ? (
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {filtered.map(p => (
              <ProductCard
                key={p.id}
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
            ))}
          </div>
        ) : (
          <p className="py-20 text-center text-muted-foreground text-sm">No products found.</p>
        )}
      </div>
      <AboutSection />
    </div>
  );
}