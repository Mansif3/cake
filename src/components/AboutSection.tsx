import { Mail, Phone, MapPin } from 'lucide-react';
import { useSiteSettings } from '@/hooks/useSiteSettings';

export default function AboutSection() {
  const { about_email, about_phone, about_address, about_text } = useSiteSettings();

  if (!about_email && !about_phone && !about_address && !about_text) return null;

  return (
    <section className="mt-0 mb-0 border-t border-border" style={{ backgroundColor: 'hsl(var(--footer))', color: 'hsl(var(--footer-foreground))' }}>
      <div className="container max-w-2xl py-8 pb-20 px-4 text-center space-y-4">
        <h3 className="font-display text-lg font-bold">About Us</h3>
        {about_text && <p className="text-sm opacity-80 leading-relaxed">{about_text}</p>}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm">
          {about_email && (
            <a href={`mailto:${about_email}`} className="flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity">
              <Mail className="h-4 w-4" /> {about_email}
            </a>
          )}
          {about_phone && (
            <a href={`tel:${about_phone}`} className="flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity">
              <Phone className="h-4 w-4" /> {about_phone}
            </a>
          )}
          {about_address && (
            <span className="flex items-center gap-1.5 opacity-80">
              <MapPin className="h-4 w-4" /> {about_address}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
