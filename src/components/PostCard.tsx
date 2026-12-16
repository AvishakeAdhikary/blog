import Link from 'next/link';
import { formatDate } from '@/lib/date';
import { TagBadge } from './TagBadge';
import { CardHover3D } from './aceternity/CardHover3D';
import type { PostSummary } from '@/lib/types';

export function PostCard({ post }: { post: PostSummary }) {
  return (
    <CardHover3D intensity={4} className="border-border group border-b">
      <article className="py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-xl font-bold">
            <Link
              href={`/posts/${post.slug}/`}
              className="hover:text-accent transition-colors duration-150"
            >
              {post.title}
            </Link>
          </h2>
          <time className="hud shrink-0 tabular-nums" dateTime={post.date}>
            {formatDate(post.date)}
          </time>
        </div>
        {post.description && (
          <p className="text-muted mt-2 line-clamp-2 text-sm leading-relaxed">{post.description}</p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="hud tabular-nums">{post.readingTime.text}</span>
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {post.tags.map((t) => (
                <TagBadge key={t} tag={t} />
              ))}
            </div>
          )}
        </div>
      </article>
    </CardHover3D>
  );
}
