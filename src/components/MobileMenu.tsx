'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CurrentYear } from './CurrentYear';
import Link from 'next/link';
import { siteConfig } from '@/lib/site';

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[200] md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
    >
      {/* Solid backdrop — fully covers everything */}
      <div className="bg-bg absolute inset-0" style={{ opacity: 0.97 }} onClick={onClose} />
      {/* Menu content */}
      <div className="relative z-10 flex h-full flex-col px-6 py-6">
        {/* Top row: logo + close */}
        <div className="border-border flex items-center justify-between border-b pb-4">
          <span className="text-lg font-bold">
            mono<span className="text-accent">log</span>
          </span>
          <button
            onClick={onClose}
            className="text-muted hover:text-fg p-1 text-2xl leading-none transition-colors"
            aria-label="Close menu"
          >
            ×
          </button>
        </div>
        {/* Nav links */}
        <nav className="mt-8 flex flex-col gap-1">
          {siteConfig.navLinks.map((link, i) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className="border-border hover:text-accent group flex items-center gap-3 border-b py-4 text-xl transition-colors"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span className="text-accent w-5 font-mono text-xs opacity-50 transition-opacity group-hover:opacity-100">
                {String(i + 1).padStart(2, '0')}
              </span>
              {link.label}
            </Link>
          ))}
        </nav>
        {/* Footer */}
        <div className="text-muted mt-auto pt-6 text-xs">
          © <CurrentYear built={new Date().getFullYear()} /> {siteConfig.author}
        </div>
      </div>
    </div>,
    document.body
  );
}
