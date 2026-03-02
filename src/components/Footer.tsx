import { useSiteSettings } from '@/hooks/useSiteSettings';

export default function Footer() {
  const { site_first_name, site_last_name, site_name } = useSiteSettings();
  const name = `${site_first_name || site_name} ${site_last_name || ''}`.trim();

  return (
    <footer className="mt-auto border-t bg-footer text-footer-foreground">
      <div className="container py-8 text-center">
        <p className="font-display text-lg font-bold">{name}</p>
        <p className="mt-2 text-sm opacity-70">© {new Date().getFullYear()} {name}. All rights reserved.</p>
      </div>
    </footer>
  );
}
