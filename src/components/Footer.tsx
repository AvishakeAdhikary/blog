import { siteConfig, withBasePath } from '@/lib/site';
import { CurrentYear } from './CurrentYear';
import { Container } from './Container';

export function Footer() {
  return (
    <footer className="border-border text-muted mt-16 border-t py-8 text-sm">
      <Container size="lg">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            (c) <CurrentYear built={new Date().getFullYear()} /> {siteConfig.author}. built with next.js.
          </div>
          <div className="flex items-center gap-4">
            {siteConfig.social.github && (
              <a
                className="hover:text-accent transition-colors"
                href={siteConfig.social.github}
                target="_blank"
                rel="noreferrer"
              >
                github
              </a>
            )}
            {siteConfig.social.rss && (
              // A file, not a route: a plain link, so Next does not prefetch it as a page.
              <a
                className="hover:text-accent transition-colors"
                href={withBasePath(siteConfig.social.rss)}
                type="application/rss+xml"
              >
                rss
              </a>
            )}
          </div>
        </div>
      </Container>
    </footer>
  );
}
