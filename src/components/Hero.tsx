import Link from 'next/link';
import { siteConfig } from '@/lib/site';
import { EncryptedText } from './aceternity/EncryptedText';
import { Spotlight } from './aceternity/Spotlight';
import { GridBackground } from './aceternity/GridBackground';

export function Hero() {
  return (
    <GridBackground className="border-border border-b py-20 sm:py-28" fade>
      <Spotlight />
      <div className="relative z-10">
        <p className="text-muted mb-5 font-mono text-xs tracking-[0.2em] uppercase">
          machine learning engineer
        </p>
        <h1 className="text-5xl leading-none font-bold tracking-tight sm:text-7xl">
          <EncryptedText text="monolog" trigger="mount" speed={30} />
          <span className="text-accent animate-blink-caret ml-0.5 inline-block">_</span>
        </h1>
        <p className="text-muted mt-5 max-w-lg text-sm leading-relaxed sm:text-base">
          {siteConfig.description}
        </p>
        <div className="mt-8 flex flex-wrap gap-3 font-mono text-sm">
          <Link
            href="/posts"
            className="border-accent text-accent hover:bg-accent border px-5 py-2 transition-colors duration-150 hover:text-white"
          >
            read posts
          </Link>
          <Link
            href="/about"
            className="border-border text-muted hover:border-accent hover:text-accent border px-5 py-2 transition-colors duration-150"
          >
            about
          </Link>
          <a
            href={siteConfig.social.github}
            target="_blank"
            rel="noreferrer"
            className="border-border text-muted hover:border-fg hover:text-fg border px-5 py-2 transition-colors duration-150"
          >
            github ↗
          </a>
        </div>
      </div>
    </GridBackground>
  );
}
