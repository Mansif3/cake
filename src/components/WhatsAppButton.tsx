import { MessageCircle } from 'lucide-react';
import { useSiteSettings } from '@/hooks/useSiteSettings';

export default function WhatsAppButton() {
  const settings = useSiteSettings();
  const number = settings?.whatsapp_number;
  if (!number) return null;

  // Use the link as-is if it looks like a URL, otherwise build wa.me link from number
  const trimmed = number.trim();
  const isUrl = /^https?:\/\//i.test(trimmed) || /^wa\.me\//i.test(trimmed);
  const href = isUrl ? (trimmed.startsWith('http') ? trimmed : `https://${trimmed}`) : `https://wa.me/${trimmed.replace(/[^0-9+]/g, '')}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-20 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] shadow-lg transition-transform hover:scale-110"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle className="h-7 w-7 text-[#fff]" />
    </a>
  );
}
