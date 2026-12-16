'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { loadSearchIndex, search, type SearchEntry } from '@/lib/search';

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [entries, setEntries] = useState<SearchEntry[]>([]);
  const [results, setResults] = useState<SearchEntry[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      loadSearchIndex().then((data) => {
        setEntries(data);
        setResults(search('', data));
      });
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    setResults(search(query, entries));
  }, [query, entries]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 pt-20"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-bg border-border mx-4 w-full max-w-xl rounded border shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-border border-b p-3">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="search posts..."
            className="text-fg placeholder:text-muted w-full bg-transparent outline-none"
          />
        </div>
        <div className="max-h-80 overflow-y-auto">
          {results.length === 0 ? (
            <div className="text-muted p-4 text-sm">No results.</div>
          ) : (
            <ul>
              {results.map((r) => (
                <li key={r.slug} className="border-border border-b last:border-b-0">
                  <Link
                    href={`/posts/${r.slug}/`}
                    onClick={onClose}
                    className="hover:bg-code-bg block p-3 transition-colors"
                  >
                    <div className="font-medium">{r.title}</div>
                    {r.description && (
                      <div className="text-muted mt-1 line-clamp-2 text-xs">{r.description}</div>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border-border text-muted flex items-center justify-between border-t p-2 text-xs">
          <span>esc to close</span>
          <span>
            {results.length} result{results.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>
    </div>
  );
}
