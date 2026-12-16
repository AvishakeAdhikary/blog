'use client';

export function Hamburger({ open, onClick }: { open: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={open ? 'close menu' : 'open menu'}
      aria-expanded={open}
      className="border-border hover:border-accent flex flex-col gap-1 rounded border px-2 py-1 transition-colors md:hidden"
    >
      <span className="bg-fg block h-px w-4" />
      <span className="bg-fg block h-px w-4" />
      <span className="bg-fg block h-px w-4" />
    </button>
  );
}
