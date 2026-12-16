import Link from 'next/link';
import type { PostSummary } from '@/lib/types';

export function PrevNext({ prev, next }: { prev: PostSummary | null; next: PostSummary | null }) {
  if (!prev && !next) return null;
  return (
    <nav className="border-border mt-12 grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-2">
      <div>
        {prev ? (
          <Link
            href={`/posts/${prev.slug}/`}
            className="border-border hover:border-accent group block rounded border p-3 transition-colors"
          >
            <div className="text-muted text-xs">&lt;- previous</div>
            <div className="group-hover:text-accent mt-1 transition-colors">{prev.title}</div>
          </Link>
        ) : (
          <div />
        )}
      </div>
      <div>
        {next ? (
          <Link
            href={`/posts/${next.slug}/`}
            className="border-border hover:border-accent group block rounded border p-3 transition-colors sm:text-right"
          >
            <div className="text-muted text-xs">next -&gt;</div>
            <div className="group-hover:text-accent mt-1 transition-colors">{next.title}</div>
          </Link>
        ) : (
          <div />
        )}
      </div>
    </nav>
  );
}
