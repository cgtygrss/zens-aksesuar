'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Share2, Copy, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ShareDialogProps {
  url: string;
  title: string;
  description?: string;
  locale?: string;
}

export function ShareDialog({ url, title, description, locale = 'tr' }: ShareDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const t = locale === 'tr'
    ? { share: 'Paylaş', copyLink: 'Bağlantıyı Kopyala', linkCopied: 'Kopyalandı!' }
    : { share: 'Share', copyLink: 'Copy Link', linkCopied: 'Copied!' };

  const fullUrl = typeof window !== 'undefined' ? `${window.location.origin}${url}` : url;

  const shareOptions = [
    {
      name: 'WhatsApp',
      color: 'bg-green-500 hover:bg-green-600',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>
      ),
      href: `https://wa.me/?text=${encodeURIComponent(`${title} - ${fullUrl}`)}`,
    },
    {
      name: 'X (Twitter)',
      color: 'bg-black hover:bg-gray-800',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(fullUrl)}`,
    },
    {
      name: 'Facebook',
      color: 'bg-blue-600 hover:bg-blue-700',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullUrl)}`,
    },
    {
      name: 'Pinterest',
      color: 'bg-red-600 hover:bg-red-700',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 0a12 12 0 0 0-4.373 23.178c-.07-.937-.134-2.377.028-3.401.146-.926.943-5.965.943-5.965s-.24-.482-.24-1.193c0-1.117.648-1.951 1.455-1.951.686 0 1.018.516 1.018 1.133 0 .69-.44 1.722-.666 2.677-.19.8.401 1.453 1.19 1.453 1.428 0 2.525-1.505 2.525-3.676 0-1.922-1.381-3.264-3.354-3.264-2.285 0-3.626 1.714-3.626 3.487 0 .69.266 1.43.598 1.833a.24.24 0 0 1 .056.23c-.061.253-.197.8-.223.912-.035.145-.115.176-.266.106-1-.465-1.624-1.926-1.624-3.1 0-2.523 1.833-4.839 5.287-4.839 2.775 0 4.932 1.977 4.932 4.62 0 2.757-1.738 4.976-4.151 4.976-.811 0-1.573-.421-1.834-.919l-.498 1.902c-.181.695-.669 1.566-.995 2.097A12 12 0 1 0 12 0z" />
        </svg>
      ),
      href: `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(fullUrl)}&description=${encodeURIComponent(description || title)}`,
    },
  ];

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const el = document.createElement('textarea');
      el.value = fullUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: description, url: fullUrl });
      } catch {
        setIsOpen(true);
      }
    } else {
      setIsOpen(true);
    }
  };

  return (
    <>
      <Button variant="outline" size="icon" onClick={handleNativeShare} title={t.share}>
        <Share2 className="h-5 w-5" />
      </Button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[100]"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-elevated p-6 z-[101] w-full max-w-sm"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-semibold text-lg">{t.share}</h3>
                <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-background-secondary rounded-lg">
                  <X className="h-5 w-5 text-foreground-muted" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-3 mb-5">
                {shareOptions.map((opt) => (
                  <a
                    key={opt.name}
                    href={opt.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-2 group"
                    onClick={() => setIsOpen(false)}
                  >
                    <div className={`w-12 h-12 rounded-full ${opt.color} text-white flex items-center justify-center transition-transform group-hover:scale-110`}>
                      {opt.icon}
                    </div>
                    <span className="text-[10px] text-foreground-muted">{opt.name}</span>
                  </a>
                ))}
              </div>

              <button
                onClick={handleCopyLink}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-background-secondary hover:bg-warm-cream rounded-xl transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-success" />
                    <span className="text-sm font-medium text-success">{t.linkCopied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-foreground-secondary" />
                    <span className="text-sm font-medium text-foreground-secondary">{t.copyLink}</span>
                  </>
                )}
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
